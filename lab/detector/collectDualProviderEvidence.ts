/**
 * Laboratory-only evidence collection, NOT a calibrated detector.
 * No route imports this module. Never returns a combined score or verdict.
 * Both providers are mandatory; no fallback and no automatic retries.
 * Caller authorization is a server-side laboratory responsibility.
 */
import {analyzeAdvancedText,DETECTOR_VERSION} from '../../src/lib/detection/engine';
import {runAggressiveDetector} from '../../src/lib/detection/aggressiveDetectorService';
import {analyzeGeminiLab, MAX_DOCUMENT_CHARS as GEMINI_LIMIT, type LabAuthorization} from './geminiEvidence';
import {analyzeOpenAILab, MAX_DOCUMENT_CHARS as OPENAI_LIMIT} from './openaiEvidence';
import {mapTrimmedSentenceRanges} from './sentenceOffsetMapping';

export const COLLECTION_VERSION='dual-provider-collection-lab-v1';
export const MAX_LAB_CHARS=Math.min(GEMINI_LIMIT,OPENAI_LIMIT);
type Config={
  authorization:LabAuthorization;
  geminiKey:string;
  openaiKey:string;
  geminiTransport?:typeof fetch;
  openaiTransport?:typeof fetch;
};
type Direction='ai'|'human'|'mixed'|'inconclusive';
const finiteScore=(n:unknown):n is number=>typeof n==='number'&&Number.isFinite(n)&&n>=0&&n<=100;
const localDirection=(v:string):Direction=>{
  if(v==='likely-ai'||v==='mostly-ai-human-edited')return 'ai';
  if(v==='likely-human'||v==='mostly-human-ai-assisted')return 'human';
  if(v==='mixed')return 'mixed';
  return 'inconclusive';
};
const allowedVerdicts=new Set(['likely-ai','mostly-ai-human-edited','likely-human','mostly-human-ai-assisted','mixed','inconclusive','insufficient-text']);
type BlockReason='disabled'|'unauthorized'|'missing_credentials'|'invalid_input'|'input_limit'|'local_engine_failure'|'local_mapping_failure'|'provider_failure'|'evidence_integrity_failure';
const blocked=(reason:BlockReason,failures:readonly {layer:string;code:string;retryable:boolean}[]=[])=>({
  status:'blocked' as const,version:COLLECTION_VERSION,reason,failures,
  combinedScore:null,combinedVerdict:null,calibrationAuthorized:false as const,productionAuthorized:false as const,
});
function validRange(text:string,e:{start:number;end:number;quote:string}){
  const splitsPair=(p:number)=>p>0&&p<text.length&&text.charCodeAt(p-1)>=0xd800&&text.charCodeAt(p-1)<=0xdbff&&text.charCodeAt(p)>=0xdc00&&text.charCodeAt(p)<=0xdfff;
  return Number.isSafeInteger(e.start)&&Number.isSafeInteger(e.end)&&e.start>=0&&e.end>e.start&&e.end<=text.length&&!splitsPair(e.start)&&!splitsPair(e.end)&&text.slice(e.start,e.end)===e.quote;
}
/** The only successful state is a collection of uncalibrated observations.
 * Neither agreement nor disagreement determines actual authorship.
 */
export async function collectDualProviderEvidence(text:string,config:Config){
  if(config?.authorization?.enabled!==true)return blocked('disabled');
  if(config.authorization.transmissionAuthorized!==true||!['synthetic','licensed_benchmark'].includes(config.authorization.purpose))return blocked('unauthorized');
  if(typeof config.geminiKey!=='string'||!config.geminiKey.trim()||typeof config.openaiKey!=='string'||!config.openaiKey.trim())return blocked('missing_credentials');
  if(typeof text!=='string'||!text.trim()||text.trim().split(/\s+/u).length<20)return blocked('invalid_input');
  if(text.length>MAX_LAB_CHARS)return blocked('input_limit');
  // Run the actual preserved browser algorithms first. An invalid local
  // result must not consume provider credits. Do not alter local output.
  let b:Awaited<ReturnType<typeof analyzeAdvancedText>>;
  let s:Awaited<ReturnType<typeof runAggressiveDetector>>;
  try{
    [b,s]=await Promise.all([analyzeAdvancedText(text),runAggressiveDetector(text)]);
    const o=b.overall;
    if(DETECTOR_VERSION!=='2.5.1'||!b.textSufficiency.sufficient||
      ![o.aiProbability,o.humanProbability,o.mixedProbability,o.confidence,s.ai,s.human].every(finiteScore)||
      Math.abs(o.aiProbability+o.humanProbability+o.mixedProbability-100)>2||
      s.ai+s.human!==100||!allowedVerdicts.has(o.verdict)||!['Low','Medium','High'].includes(s.risk)||
      !Array.isArray(b.sentences)||!b.sentences.length||
      b.sentences.some(x=>![x.aiProbability,x.humanProbability,x.mixedProbability,x.confidence].every(finiteScore)||!allowedVerdicts.has(x.verdict)))return blocked('local_engine_failure');
  }catch{return blocked('local_engine_failure');}
  const mapped=mapTrimmedSentenceRanges(text,b.sentences);
  if(!mapped.ok)return blocked('local_mapping_failure',[{layer:'balanced',code:mapped.code,retryable:false}]);
  // Snapshot authorization. Both receive precisely the same original text,
  // without labels, previous predictions, or the other provider's findings.
  const authorization={...config.authorization};
  const responses=await Promise.allSettled([
    analyzeGeminiLab(text,{apiKey:config.geminiKey,authorization,transport:config.geminiTransport}),
    analyzeOpenAILab(text,{apiKey:config.openaiKey,authorization,transport:config.openaiTransport}),
  ] as const);
  const failures:{layer:string;code:string;retryable:boolean}[]=[];
  for(let i=0;i<responses.length;i++){
    const r=responses[i],layer=i===0?'gemini':'openai';
    if(r.status==='rejected')failures.push({layer,code:'unexpected_rejection',retryable:false});
    else if(!r.value.ok)failures.push({layer,code:r.value.code,retryable:r.value.retryable});
  }
  if(failures.length)return blocked('provider_failure',failures);
  const gr=responses[0],or=responses[1];
  if(gr.status!=='fulfilled'||or.status!=='fulfilled'||!gr.value.ok||!or.value.ok)return blocked('provider_failure');
  const g=gr.value,o=or.value;
  if(g.provider!=='gemini'||o.provider!=='openai'||
     [g,o].some(r=>r.documentChars!==text.length||r.analyzedChars!==text.length||
       !finiteScore(r.assessment.ai_likelihood)||r.assessment.evidence.some(e=>!validRange(text,e))))return blocked('evidence_integrity_failure');
  const directions={balanced:localDirection(b.overall.verdict),strict:s.risk==='High'?'ai' as const:s.risk==='Low'?'human' as const:'inconclusive' as const,gemini:g.assessment.verdict,openai:o.assessment.verdict};
  const values=Object.values(directions);
  // Do not infer mixed authorship from conflicting document-level verdicts.
  // This flag describes opposition, not statistical independence or proof.
  const disagreement=values.includes('ai')&&values.includes('human');
  const sentenceEvidence=mapped.sentences.map((sentence,index)=>{
    // Overlap association only; a quote does not classify an entire sentence.
    const overlaps=(e:{start:number;end:number})=>Math.max(0,Math.min(sentence.end,e.end)-Math.max(sentence.start,e.start));
    const associate=(r:typeof g|typeof o)=>r.assessment.evidence.flatMap((e,i)=>{
      const overlapChars=overlaps(e);
      return overlapChars?[{evidenceIndex:i,overlapChars,direction:e.direction}]:[];
    });
    return {index,start:sentence.start,end:sentence.end,localAiScore:sentence.aiProbability,localVerdict:sentence.verdict,gemini:associate(g),openai:associate(o)};
  });
  // Return only structured laboratory metadata; no source text or quotes,
  // credentials, raw provider response, or consolidated probability.
  const providerSummary=(r:typeof g|typeof o)=>({
    provider:r.provider,promptVersion:r.promptVersion,requestedModel:r.requestedModel,returnedModel:r.returnedModel,
    verdict:r.assessment.verdict,provisionalAiLikelihood:r.assessment.ai_likelihood,strength:r.assessment.strength,
    evidence:r.assessment.evidence.map(({quote,...e})=>e),usage:r.usage,elapsedMs:r.elapsedMs,
  });
  return {
    status:'observations_only' as const,version:COLLECTION_VERSION,combinedScore:null,combinedVerdict:null,
    calibrationAuthorized:false as const,productionAuthorized:false as const,
    documentChars:text.length,directions,disagreement,hasInconclusive:values.includes('inconclusive'),
    local:{version:DETECTOR_VERSION,balanced:{ai:b.overall.aiProbability,human:b.overall.humanProbability,mixed:b.overall.mixedProbability,verdict:b.overall.verdict},strict:{ai:s.ai,human:s.human,risk:s.risk}},
    gemini:providerSummary(g),openai:providerSummary(o),sentenceEvidence,
  };
}
