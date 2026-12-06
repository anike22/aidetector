/**
 * Independent text provenance observation, laboratory only.
 * Official Mistral detection API, not a generative-model prompt.
 * Documentation: https://docs.mistral.ai/api/endpoint/watermarking
 * No customer inputs, no score changes, no retries, no production authorization.
 */
export const WATERMARK_ENDPOINT='https://api.mistral.ai/v1/watermarking/detect';
export const WATERMARK_VERSION='mistral-text-watermark-lab-v1';
const MAX_CHARS=18000,MAX_REQUEST_BYTES=110000,MAX_RESPONSE_BYTES=16384;
type State='detected'|'not_detected'|'inconclusive'|'unavailable'|'not_checked';
type Reason='provider_detected'|'provider_not_detected'|'provider_undecided'|'disabled'|'unauthorized'|'missing_key'|'invalid_input'|'input_limit'|'timeout'|'network'|'http_error'|'invalid_response';
type Config={enabled:boolean;transmissionAuthorized:boolean;purpose:'synthetic'|'licensed_benchmark';apiKey:string;transport?:typeof fetch};
const report=(status:State,reason:Reason)=>({
  version:WATERMARK_VERSION,provider:'mistral' as const,signal:'text_watermark' as const,status,reason,
  scoreAdjustment:null,authorshipConclusion:null,productionAuthorized:false as const
});
export async function checkMistralTextWatermark(text:string,c:Config){
  if(c?.enabled!==true)return report('not_checked','disabled');
  if(c.transmissionAuthorized!==true||!['synthetic','licensed_benchmark'].includes(c.purpose))return report('not_checked','unauthorized');
  if(typeof c.apiKey!=='string'||!c.apiKey.trim())return report('not_checked','missing_key');
  if(typeof text!=='string'||!text.trim())return report('not_checked','invalid_input');
  if(text.length>MAX_CHARS)return report('not_checked','input_limit');
  const body=JSON.stringify({text});
  if(new TextEncoder().encode(body).length>MAX_REQUEST_BYTES)return report('not_checked','input_limit');
  const controller=new AbortController();
  let timer:ReturnType<typeof setTimeout>|undefined;
  const deadline=new Promise<ReturnType<typeof report>>(resolve=>{
    timer=setTimeout(()=>{controller.abort();resolve(report('unavailable','timeout'));},12000);
  });
  const operation=async()=>{
    try{
      const res=await (c.transport??fetch)(WATERMARK_ENDPOINT,{
        method:'POST',headers:{Authorization:'Bearer '+c.apiKey,'Content-Type':'application/json'},
        body,redirect:'error',signal:controller.signal
      });
      if(!res.ok){void res.body?.cancel().catch(()=>{});return report('unavailable','http_error');}
      if(!res.body)return report('unavailable','invalid_response');
      const reader=res.body.getReader();
      let size=0;const chunks:Uint8Array[]=[];
      try{
        for(;;){
          const r=await reader.read();if(r.done)break;
          size+=r.value.byteLength;
          if(size>MAX_RESPONSE_BYTES){void reader.cancel().catch(()=>{});return report('unavailable','invalid_response');}
          chunks.push(r.value);
        }
      }finally{reader.releaseLock();}
      const bytes=new Uint8Array(size);let pos=0;for(const chunk of chunks){bytes.set(chunk,pos);pos+=chunk.length;}
      let x:unknown;try{x=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));}catch{return report('unavailable','invalid_response');}
      if(!x||typeof x!=='object'||Array.isArray(x))return report('unavailable','invalid_response');
      const o=x as Record<string,unknown>;
      if(!Object.hasOwn(o,'watermarked')||!Object.hasOwn(o,'watermarked_reason')||
        (o.watermarked_reason!==null&&typeof o.watermarked_reason!=='string')||
        o.metadata_valid!==null||
        (o.metadata_reason!==null&&typeof o.metadata_reason!=='string'))return report('unavailable','invalid_response');
      if(o.watermarked==='true')return report('detected','provider_detected');
      if(o.watermarked==='false')return report('not_detected','provider_not_detected');
      if(o.watermarked===null)return report('inconclusive','provider_undecided');
      return report('unavailable','invalid_response');
    }catch{return report('unavailable',controller.signal.aborted?'timeout':'network');}
  };
  try{return await Promise.race([operation(),deadline]);}finally{if(timer!==undefined)clearTimeout(timer);}
}
