/** Offline/one-time evaluation transport. Bounded transport copied verbatim from pinned labRunLimiter.ts; no production usage. */
import {MODEL_ALIAS as G_MODEL,MAX_OUTPUT_TOKENS as G_OUTPUT} from './geminiEvidenceV3';
import {MODEL_ALIAS as O_MODEL,MAX_OUTPUT_TOKENS as O_OUTPUT} from './openaiEvidenceV3';
import {SYSTEM_V3} from './evidenceQualityV3';
type Provider='gemini'|'openai';
type Policy={timeoutMs:number;maxResponseBytes:number;gemini:{maxRequestBytes:number};openai:{maxRequestBytes:number}};
const outputs={gemini:G_OUTPUT,openai:O_OUTPUT};
function boundedTransport(
  transport:typeof fetch,provider:Provider,policy:Policy,onAttempt:()=>void,onFault:(reason:string)=>void
):typeof fetch{
  let called=false;
  return async (url,init)=>{
    if(called){onFault('duplicate_provider_attempt');throw Error('Provider attempt limit');}
    called=true;
    if(init?.method!=='POST'||typeof init.body!=='string'||init.redirect!=='error'){
      onFault('request_shape');throw Error('Unexpected request');
    }
    const expected=provider==='gemini'?'https://generativelanguage.googleapis.com/v1beta/models/'+G_MODEL+':generateContent':'https://api.openai.com/v1/chat/completions';
    if(String(url)!==expected){onFault('endpoint_mismatch');throw Error('Unexpected endpoint');}
    if(new TextEncoder().encode(init.body).length>policy[provider].maxRequestBytes){
      onFault('request_byte_limit');throw Error('Request size limit');
    }
    let body:any;
    try{body=JSON.parse(init.body);}catch{onFault('request_shape');throw Error('Invalid request');}
    if((provider==='gemini'?body?.generationConfig?.maxOutputTokens:body?.max_completion_tokens)!==outputs[provider]||
       (provider==='openai'&&body?.store!==false)){
      onFault('request_shape');throw Error('Unexpected provider options');
    }
    if(init.signal?.aborted){onFault('request_aborted');throw Error('Request aborted');}
    const controller=new AbortController();
    const parent=init.signal;
    let timer:ReturnType<typeof setTimeout>|undefined;
    let parentListener:(()=>void)|undefined;
    const deadline=new Promise<never>((_,reject)=>{
      const abort=(reason:string)=>{
        onFault(reason);controller.abort();reject(Error('Provider request stopped'));
      };
      parentListener=()=>abort('request_aborted');
      parent?.addEventListener('abort',parentListener,{once:true});
      timer=setTimeout(()=>abort('deadline_exceeded'),policy.timeoutMs);
    });
    const operation=async()=>{
      onAttempt();
      const res=await transport(url,{...init,signal:controller.signal,redirect:'error'});
      if(controller.signal.aborted)throw Error('Provider request stopped');
      // Keep non-OK status only, never read or retain a provider error body.
      if(!res.ok){
        void res.body?.cancel().catch(()=>{});
        return new Response(null,{status:res.status});
      }
      const header=res.headers.get('content-length');
      if(header!==null&&(!/^\d+$/.test(header)||Number(header)>policy.maxResponseBytes)){
        onFault('response_byte_limit');controller.abort();void res.body?.cancel().catch(()=>{});throw Error('Response size limit');
      }
      if(!res.body){onFault('missing_response_body');throw Error('Missing response body');}
      const reader=res.body.getReader();
      const chunks:Uint8Array[]=[];let total=0;
      try{
        while(true){
          const {value,done}=await reader.read();
          if(controller.signal.aborted)throw Error('Provider request stopped');
          if(done)break;
          total+=value.length;
          if(total>policy.maxResponseBytes){
            onFault('response_byte_limit');controller.abort();void reader.cancel().catch(()=>{});throw Error('Response size limit');
          }
          chunks.push(value);
        }
      }finally{reader.releaseLock();}
      const bytes=new Uint8Array(total);let at=0;
      for(const c of chunks){bytes.set(c,at);at+=c.length;}
      return new Response(bytes,{status:res.status,headers:{'content-type':'application/json'}});
    };
    try{return await Promise.race([operation(),deadline]);}
    finally{
      if(timer!==undefined)clearTimeout(timer);
      if(parentListener)parent?.removeEventListener('abort',parentListener);
    }
  };
}

export const MAX_PAIRS=15,MAX_ATTEMPTS=15,PAIR_RESERVE=20720000,MAX_RESERVATION=500000000;
export const policy={timeoutMs:18000,maxResponseBytes:100000,gemini:{maxRequestBytes:12000},openai:{maxRequestBytes:12000}};
export function guardedV3(p:Provider,text:string,transport:typeof fetch,onAttempt:()=>void){
 let fault:string|null=null,usage:null|{input:number;output:number;total:number}=null,http:number|null=null;
 const bounded=boundedTransport(transport,p,policy,onAttempt,r=>{fault=r});
 const fetcher:typeof fetch=async(url,init)=>{
  const b=JSON.parse(String(init?.body));
  const gem=p==='gemini';
  const doc=JSON.parse(gem?b.contents[0].parts[0].text:b.messages[1].content);
  if(Object.keys(doc).join()!=='document_segments'||!Array.isArray(doc.document_segments)||doc.document_segments.some((s:any,i:number)=>Object.keys(s).sort().join()!=='segment_id,text'||s.segment_id!==i||typeof s.text!=='string')||doc.document_segments.map((s:any)=>s.text).join('')!==text||(gem?b.systemInstruction.parts[0].text:b.messages[0].content)!==SYSTEM_V3||(!gem&&b.model!==O_MODEL)){fault='request_identity';throw Error('request identity');}
  const response=await bounded(url,init);http=response.status;
  if(!response.ok){fault='provider_http';return response;}
  try{
   const envelope=await response.clone().json();
   const m=gem?envelope.usageMetadata:envelope.usage;
   const input=gem?m.promptTokenCount:m.prompt_tokens;
   const out=gem?m.candidatesTokenCount:m.completion_tokens;
   const thinking=gem?(m.thoughtsTokenCount===undefined?0:m.thoughtsTokenCount):0;
   const output=out+thinking,total=gem?m.totalTokenCount:m.total_tokens;
   if(![input,out,thinking,output,total].every(x=>Number.isSafeInteger(x)&&x>=0)||input>12000||output>outputs[p]||total!==input+output||(gem?envelope.modelVersion:envelope.model)!==(gem?G_MODEL:O_MODEL))throw Error('usage');
   usage={input,output,total};
  }catch{fault='usage_or_model_unverified';}
  return response;
 };
 return {fetcher,snapshot:()=>({fault,http,usage})};
}
