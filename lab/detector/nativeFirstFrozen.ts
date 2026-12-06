/**
 * Frozen native-first laboratory candidate. The authoritative result is
 * delivered before optional provider work is scheduled. Its separate promise
 * must never be awaited by the result rendering path or serialized in JSON.
 * Both providers remain mandatory for optional paired evidence only.
 * No production integration, calibration or score changes.
 */
import {analyzeAdvancedText} from '../../src/lib/detection/engine';
import {runAggressiveDetector} from '../../src/lib/detection/aggressiveDetectorService';
import {LabRunLimiter} from './labRunLimiter';
import {prepareSeparateModeInputs} from './prepareSeparateModeInputs';

type Mode='balanced'|'high_sensitivity';
type Supporting=Parameters<LabRunLimiter['collect']>[1];
type Options={support?:{limiter:LabRunLimiter;config:Supporting}};
type Observation={cue:string;direction:string;start:number;end:number};
type ProviderEvidence={provider:string;promptVersion:string;model:string;observations:Observation[]};
type FinalSupport={status:'unavailable';evidence:null}|{status:'observations_only';evidence:{gemini:ProviderEvidence;openai:ProviderEvidence}};
export const NATIVE_FIRST_VERSION='native-first-frozen-lab-v2-nonblocking';
const unavailable=():FinalSupport=>({status:'unavailable',evidence:null});

export async function runNativeFirstLab(text:string,mode:Mode,options:Options={}){
 if(mode!=='balanced'&&mode!=='high_sensitivity')throw Error('Invalid native mode');
 const native=mode==='balanced'
  ? {mode:'balanced' as const,result:await analyzeAdvancedText(text)}
  : {mode:'high_sensitivity' as const,result:await runAggressiveDetector(text)};
 const base={version:NATIVE_FIRST_VERSION,native,scoreAdjustment:null,calibrationAuthorized:false as const,productionAuthorized:false as const};
 const support=options.support;
 const notChecked=()=>({...base,support:{status:'not_checked' as const,evidence:null},supportCompletion:null});
 if(!support||!(support.limiter instanceof LabRunLimiter)||support.config?.authorization?.enabled!==true||
   support.config.authorization.transmissionAuthorized!==true||
   !['synthetic','licensed_benchmark'].includes(support.config.authorization.purpose))return notChecked();
 // Snapshot only the immutable inputs needed to compare the authoritative result.
 const expected=native.mode==='balanced'
  ? {mode:'balanced' as const,ai:native.result.overall.aiProbability,human:native.result.overall.humanProbability,mixed:native.result.overall.mixedProbability,verdict:native.result.overall.verdict}
  : {mode:'high_sensitivity' as const,ai:native.result.ai,human:native.result.human,risk:native.result.risk};
 const limiter=support.limiter;
 const config={...support.config,authorization:{...support.config.authorization}};
 const collect=async():Promise<FinalSupport>=>{
  try{
   const paired=await limiter.collect(text,config);
   if(paired.status!=='observations_only')return unavailable();
   const o=paired.observations,inputs=prepareSeparateModeInputs(o);
   if(inputs.status!=='untrained_inputs_only'||o.documentChars!==text.length)return unavailable();
   if(expected.mode==='balanced'){
    const b=o.local.balanced;
    if(expected.ai!==b.ai||expected.human!==b.human||expected.mixed!==b.mixed||expected.verdict!==b.verdict)return unavailable();
   }else{
    const b=o.local.strict;
    if(expected.ai!==b.ai||expected.human!==b.human||expected.risk!==b.risk)return unavailable();
   }
   const evidence=(r:typeof o.gemini|typeof o.openai):ProviderEvidence=>({
    provider:r.provider,promptVersion:r.promptVersion,model:r.returnedModel,
    observations:r.evidence.map(e=>({cue:e.cue,direction:e.direction,start:e.start,end:e.end})),
   });
   return {status:'observations_only',evidence:{gemini:evidence(o.gemini),openai:evidence(o.openai)}};
  }catch{return unavailable();}
 };
 // Separate task, not a microtask: caller receives native result before even
 // the supporting collector's local work or provider transports begin.
 // The bounded existing limiter handles deadlines, spend and no retries.
 const supportCompletion=new Promise<FinalSupport>(resolve=>{
  setTimeout(()=>{void collect().then(resolve,()=>resolve(unavailable()));},0);
 });
 return {...base,support:{status:'pending' as const,evidence:null},supportCompletion};
}
