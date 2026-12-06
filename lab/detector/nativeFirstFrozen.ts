/**
 * Final frozen native-first laboratory candidate.
 * Preserve the existing selected-mode result. Provider evidence may only be
 * displayed separately; no provider score, verdict, weight, or override.
 * Existing LabRunLimiter performs the optional, explicitly authorized paired
 * evidence experiment. No new inference path or production authorization.
 */
import {analyzeAdvancedText} from '../../src/lib/detection/engine';
import {runAggressiveDetector} from '../../src/lib/detection/aggressiveDetectorService';
import {LabRunLimiter} from './labRunLimiter';
import {prepareSeparateModeInputs} from './prepareSeparateModeInputs';

type Mode='balanced'|'high_sensitivity';
type Supporting=Parameters<LabRunLimiter['collect']>[1];
type Options={support?:{limiter:LabRunLimiter;config:Supporting}};
export const NATIVE_FIRST_VERSION='native-first-frozen-lab-v1';
export async function runNativeFirstLab(text:string,mode:Mode,options:Options={}){
 if(mode!=='balanced'&&mode!=='high_sensitivity')throw Error('Invalid native mode');
 // Preserve the actual native output without recomputing or modifying scores.
 const native=mode==='balanced'
  ? {mode:'balanced' as const,result:await analyzeAdvancedText(text)}
  : {mode:'high_sensitivity' as const,result:await runAggressiveDetector(text)};
 const base={version:NATIVE_FIRST_VERSION,native,scoreAdjustment:null,calibrationAuthorized:false as const,productionAuthorized:false as const};
 const support=options.support;
 const empty=(status:'not_checked'|'unavailable')=>({...base,support:{status,evidence:null}});
 if(!support)return empty('not_checked');
 if(!(support.limiter instanceof LabRunLimiter)||support.config?.authorization?.enabled!==true||
   support.config.authorization.transmissionAuthorized!==true||
   !['synthetic','licensed_benchmark'].includes(support.config.authorization.purpose))return empty('not_checked');
 try{
  const paired=await support.limiter.collect(text,support.config);
  if(paired.status!=='observations_only')return empty('unavailable');
  const o=paired.observations,inputs=prepareSeparateModeInputs(o);
  if(inputs.status!=='untrained_inputs_only'||o.documentChars!==text.length)return empty('unavailable');
  // Confirm the second native run matches the authoritative first run.
  if(native.mode==='balanced'){
   const a=native.result.overall,b=o.local.balanced;
   if(a.aiProbability!==b.ai||a.humanProbability!==b.human||a.mixedProbability!==b.mixed||a.verdict!==b.verdict)return empty('unavailable');
  }else{
   const a=native.result,b=o.local.strict;
   if(a.ai!==b.ai||a.human!==b.human||a.risk!==b.risk)return empty('unavailable');
  }
  const evidence=(r:typeof o.gemini|typeof o.openai)=>({
   provider:r.provider,promptVersion:r.promptVersion,model:r.returnedModel,
   observations:r.evidence.map(e=>({cue:e.cue,direction:e.direction,start:e.start,end:e.end})),
   // Findings are uncalibrated provider observations, not independent proof.
  });
  return {...base,support:{status:'observations_only' as const,evidence:{gemini:evidence(o.gemini),openai:evidence(o.openai)}}};
 }catch{return empty('unavailable');}
}
