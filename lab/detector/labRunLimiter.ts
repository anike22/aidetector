/**
 * Experimental laboratory run limiter. No production imports or deployment.
 * Admission reserves BOTH providers before any request can be attempted.
 * A reservation is a conservative planning estimate, NOT a provider invoice,
 * a hard USD billing cap, or a customer-credit deduction. Rates and input
 * token ceilings must be supplied by an authorized operator and verified
 * against provider billing/model configuration before any live use.
 *
 * In-memory, single-process lifetime only: not a distributed quota system.
 * No retries, no fallback, no automatically released reservations.
 */
import {collectDualProviderEvidence,MAX_LAB_CHARS} from './collectDualProviderEvidence';
import {MAX_OUTPUT_TOKENS as G_OUTPUT,MODEL_ALIAS as G_MODEL} from './geminiEvidence';
import {MAX_OUTPUT_TOKENS as O_OUTPUT} from './openaiEvidence';

export const RUN_LIMITER_VERSION='dual-provider-run-limiter-lab-v1';
type Provider='gemini'|'openai';
type Rate={inputNanoUsdPerToken:number;outputNanoUsdPerToken:number;reservedInputTokens:number;maxRequestBytes:number};
type Policy={
  maxPairs:number;maxConcurrentPairs:number;maxReservedNanoUsd:number;
  timeoutMs:number;maxResponseBytes:number;
  gemini:Rate;openai:Rate;
};
type Config=Parameters<typeof collectDualProviderEvidence>[1];
const positive=(n:unknown,max=Number.MAX_SAFE_INTEGER):n is number=>typeof n==='number'&&Number.isSafeInteger(n)&&n>0&&n<=max;
const nonnegative=(n:unknown):n is number=>typeof n==='number'&&Number.isSafeInteger(n)&&n>=0;
const outputs={gemini:G_OUTPUT,openai:O_OUTPUT};
const fail=(reason:string)=>({status:'blocked' as const,version:RUN_LIMITER_VERSION,reason,combinedScore:null,combinedVerdict:null,calibrationAuthorized:false as const,productionAuthorized:false as const});
function rateValid(r:Rate|undefined){
  return !!r&&positive(r.inputNanoUsdPerToken,1_000_000_000)&&positive(r.outputNanoUsdPerToken,1_000_000_000)&&
    positive(r.reservedInputTokens,1_000_000)&&positive(r.maxRequestBytes,1_000_000)&&
    // Raw serialized UTF-8 bytes are a conservative planning proxy for
    // text tokens, not a guaranteed provider-specific token count.
    r.reservedInputTokens>=r.maxRequestBytes;
}
function price(r:Rate,p:Provider){
  return r.reservedInputTokens*r.inputNanoUsdPerToken+outputs[p]*r.outputNanoUsdPerToken;
}
function checkPolicy(p:Policy){
  return !!p&&positive(p.maxPairs,10_000)&&positive(p.maxConcurrentPairs,p.maxPairs)&&positive(p.maxReservedNanoUsd)&&
    positive(p.timeoutMs,18_000)&&positive(p.maxResponseBytes,1_000_000)&&rateValid(p.gemini)&&rateValid(p.openai)&&
    positive(price(p.gemini,'gemini')+price(p.openai,'openai'));
}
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
export class LabRunLimiter {
  private readonly policy:Policy;
  private readonly pairReserve:number;
  private admitted=0;
  private active=0;
  private reserved=0;
  private attempts={gemini:0,openai:0};
  private stopped=false;
  private stopReason:string|null=null;
  constructor(policy:Policy){
    if(!checkPolicy(policy))throw Error('Invalid explicit laboratory policy');
    this.policy={...policy,gemini:{...policy.gemini},openai:{...policy.openai}};
    this.pairReserve=price(this.policy.gemini,'gemini')+price(this.policy.openai,'openai');
  }
  snapshot(){
    return {version:RUN_LIMITER_VERSION,admittedPairs:this.admitted,activePairs:this.active,
      reservedNanoUsd:this.reserved,estimatedPairReservationNanoUsd:this.pairReserve,
      attempts:{...this.attempts},stopped:this.stopped,stopReason:this.stopReason,
      billingVerified:false,distributed:false};
  }
  stop(reason:string){this.stopped=true;this.stopReason??=reason;}
  async collect(text:string,config:Config){
    if(this.stopped)return fail('run_stopped');
    if(config?.authorization?.enabled!==true||config.authorization.transmissionAuthorized!==true||
      !['synthetic','licensed_benchmark'].includes(config.authorization.purpose))return fail('unauthorized');
    if(typeof config.geminiKey!=='string'||!config.geminiKey.trim()||typeof config.openaiKey!=='string'||!config.openaiKey.trim())return fail('missing_credentials');
    if(typeof text!=='string'||text.trim().split(/\s+/u).length<20||text.length>MAX_LAB_CHARS)return fail('invalid_input');
    if(this.active>=this.policy.maxConcurrentPairs)return fail('concurrency_limit');
    if(this.admitted>=this.policy.maxPairs)return fail('pair_limit');
    if(this.pairReserve>this.policy.maxReservedNanoUsd-this.reserved)return fail('reservation_limit');
    // No await between check and reservation. Retain reserved amount even on
    // timeout or failed response: the actual provider charge may be unknown.
    this.admitted++;this.active++;this.reserved+=this.pairReserve;
    const faults:{provider:Provider;reason:string}[]=[];
    const guard=(p:Provider,t:typeof fetch)=>boundedTransport(t,p,this.policy,()=>{this.attempts[p]++;},reason=>{faults.push({provider:p,reason});this.stop(reason);});
    try{
      const r=await collectDualProviderEvidence(text,{
        authorization:{...config.authorization},geminiKey:config.geminiKey,openaiKey:config.openaiKey,
        geminiTransport:guard('gemini',config.geminiTransport??fetch),openaiTransport:guard('openai',config.openaiTransport??fetch),
      });
      if(faults.length)return fail('transport_guard_failure');
      if(r.status==='blocked'){this.stop('collection_failure_billing_unverified');return {...fail('collection_failure'),failures:r.failures};}
      // Usage is required to continue an admitted run. Actual usage beyond
      // planning ceilings triggers a stop; it cannot retroactively undo spend.
      for(const p of ['gemini','openai'] as const){
        const u=r[p].usage;
        if(!nonnegative(u.input)||!nonnegative(u.output)||!nonnegative(u.total)||
          u.total!==u.input+u.output||u.input>this.policy[p].reservedInputTokens||u.output>outputs[p]){
          this.stop('usage_missing_or_outside_reservation');return fail('usage_unverified');
        }
      }
      return {status:'observations_only' as const,version:RUN_LIMITER_VERSION,observations:r,
        combinedScore:null,combinedVerdict:null,calibrationAuthorized:false as const,productionAuthorized:false as const};
    }catch{
      this.stop('unexpected_collection_failure');return fail('collection_failure');
    }finally{this.active--;}
  }
}
