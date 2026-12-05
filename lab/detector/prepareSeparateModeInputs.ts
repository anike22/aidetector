/**
 * Separate, untrained calibration input contracts for the two original modes.
 * Laboratory only. Consumes the trusted in-process evidence collector's result;
 * this is not an authentication boundary for externally submitted reports.
 * No model parameters, fitted weights, thresholds, final scores or verdicts.
 */
import type {collectDualProviderEvidence} from './collectDualProviderEvidence';
import {EXPECTED_MODEL as GEMINI_MODEL,PROMPT_VERSION as GEMINI_PROMPT} from './geminiEvidence';
import {EXPECTED_MODEL as OPENAI_MODEL,PROMPT_VERSION as OPENAI_PROMPT} from './openaiEvidence';

export const MODE_CONTRACT_VERSION='separate-mode-calibration-input-v1';
type Collected=Awaited<ReturnType<typeof collectDualProviderEvidence>>;
type Observed=Extract<Collected,{status:'observations_only'}>;
type Provider=Observed['gemini']|Observed['openai'];
const score=(x:unknown):x is number=>typeof x==='number'&&Number.isFinite(x)&&x>=0&&x<=100;
const directions=['ai','human','mixed','inconclusive'];
const strengths=['weak','moderate','strong'];
const verdicts=['likely-ai','mostly-ai-human-edited','likely-human','mostly-human-ai-assisted','mixed','inconclusive','insufficient-text'];
const cues=['repetition','syntactic_uniformity','generic_elaboration','specific_context','style_variation','boundary_change','revision_signal','counterevidence'];
const fail=(reason:string)=>({
  status:'blocked' as const,version:MODE_CONTRACT_VERSION,reason,
  balanced:null,highSensitivity:null,combinedScore:null,combinedVerdict:null,
  calibrationAuthorized:false as const,productionAuthorized:false as const,
});
function validProvider(p:Provider|undefined,name:string,model:string,prompt:string,n:number):boolean{
  if(!p||p.provider!==name||p.returnedModel!==model||p.promptVersion!==prompt||
    !score(p.provisionalAiLikelihood)||!directions.includes(p.verdict)||!strengths.includes(p.strength)||
    !Array.isArray(p.evidence)||p.evidence.length>6)return false;
  if(p.verdict==='inconclusive'&&p.strength!=='weak')return false;
  const seen=new Set<string>();
  for(const e of p.evidence){
    if(!e||!Number.isSafeInteger(e.start)||!Number.isSafeInteger(e.end)||
      e.start<0||e.end>n||e.end-e.start<8||e.end-e.start>160||
      !Number.isSafeInteger(e.segment_id)||e.segment_id<0||
      !cues.includes(e.cue)||!['ai','human','mixed'].includes(e.direction))return false;
    const k=e.start+':'+e.end;if(seen.has(k))return false;seen.add(k);
  }
  const has=(d:string)=>p.evidence.some(e=>e.direction===d);
  return p.verdict==='inconclusive'||(p.verdict==='mixed'?(has('mixed')||(has('ai')&&has('human'))):has(p.verdict));
}
/** Coverage of a union of intervals: repeated or overlapping evidence is
 * not counted twice. This is an observed quote-coverage feature, not
 * an estimate of the fraction of AI-written text. */
function unionChars(ranges:{start:number;end:number}[]){
  let total=0,start=-1,end=-1;
  for(const r of [...ranges].sort((a,b)=>a.start-b.start||a.end-b.end)){
    if(start<0){start=r.start;end=r.end;}
    else if(r.start<=end){end=Math.max(end,r.end);}
    else{total+=end-start;start=r.start;end=r.end;}
  }
  return start<0?0:total+end-start;
}
function providerFeatures(p:Provider,n:number){
  return {
    provisionalAiLikelihood:p.provisionalAiLikelihood,
    verdict:p.verdict,strength:p.strength,
    evidenceCount:p.evidence.length,
    distinctCueCount:new Set(p.evidence.map(e=>e.cue)).size,
    aiQuoteCoverage:unionChars(p.evidence.filter(e=>e.direction==='ai'))/n,
    humanQuoteCoverage:unionChars(p.evidence.filter(e=>e.direction==='human'))/n,
    mixedQuoteCoverage:unionChars(p.evidence.filter(e=>e.direction==='mixed'))/n,
  };
}
export function prepareSeparateModeInputs(c:Collected){
  if(!c||c.status!=='observations_only')return fail('incomplete_observations');
  if(c.version!=='dual-provider-collection-lab-v1'||c.combinedScore!==null||
    c.combinedVerdict!==null||c.calibrationAuthorized!==false||c.productionAuthorized!==false)
    return fail('unexpected_collection_version_or_state');
  const n=c.documentChars;
  if(!Number.isSafeInteger(n)||n<=0||n>18000)return fail('invalid_document_length');
  if(!validProvider(c.gemini,'gemini',GEMINI_MODEL,GEMINI_PROMPT,n)||
    !validProvider(c.openai,'openai',OPENAI_MODEL,OPENAI_PROMPT,n))return fail('invalid_provider_observations');
  const b=c.local?.balanced,s=c.local?.strict;
  if(c.local?.version!=='2.5.1'||!b||!s||
    ![b.ai,b.human,b.mixed,s.ai,s.human].every(score)||
    Math.abs(b.ai+b.human+b.mixed-100)>2||s.ai+s.human!==100||
    !verdicts.includes(b.verdict)||!['Low','Medium','High'].includes(s.risk))
    return fail('invalid_local_observations');
  if(!Array.isArray(c.sentenceEvidence)||!c.sentenceEvidence.length)return fail('missing_sentence_observations');
  let cursor=0,covered=0,weightedAi=0,aiChars=0;
  for(let i=0;i<c.sentenceEvidence.length;i++){
    const row=c.sentenceEvidence[i];
    if(!row||row.index!==i||!Number.isSafeInteger(row.start)||!Number.isSafeInteger(row.end)||
      row.start<cursor||row.end<=row.start||row.end>n||!score(row.localAiScore)||!verdicts.includes(row.localVerdict))
      return fail('invalid_sentence_observations');
    const len=row.end-row.start;
    covered+=len;weightedAi+=row.localAiScore*len;
    if(['likely-ai','mostly-ai-human-edited'].includes(row.localVerdict))aiChars+=len;
    cursor=row.end;
  }
  if(!covered||covered>n)return fail('invalid_sentence_coverage');
  const providers=()=>({gemini:providerFeatures(c.gemini,n),openai:providerFeatures(c.openai,n)});
  const disagreement=c.gemini.verdict==='ai'&&c.openai.verdict==='human'||c.gemini.verdict==='human'&&c.openai.verdict==='ai';
  const shared=()=>({...providers(),providerDisagreement:disagreement});
  return {
    status:'untrained_inputs_only' as const,version:MODE_CONTRACT_VERSION,
    combinedScore:null,combinedVerdict:null,calibrationAuthorized:false as const,productionAuthorized:false as const,
    balanced:{
      mode:'balanced' as const,contract:'balanced-native-plus-both-providers-v1',
      local:{ai:b.ai,human:b.human,mixed:b.mixed,verdict:b.verdict,
        sentenceCount:c.sentenceEvidence.length,sentenceCoverage:covered/n,
        characterWeightedSentenceAi:weightedAi/covered,
        localAiFlaggedCharacterShare:aiChars/covered},
      ...shared(),score:null,verdict:null,parameters:null,
    },
    highSensitivity:{
      mode:'high_sensitivity' as const,contract:'medo-native-plus-both-providers-v1',
      // MeDo has no native mixed or sentence probability. Do not inject
      // Balanced's document or sentence scores into this mode.
      local:{ai:s.ai,human:s.human,risk:s.risk},
      ...shared(),score:null,verdict:null,parameters:null,
    },
  };
}
