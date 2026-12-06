/** One-time V3 development accuracy measurement. No combined detector score. */
import {readFileSync,readdirSync,mkdirSync,writeFileSync,appendFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {analyzeAdvancedText,DETECTOR_VERSION} from '../../src/lib/detection/engine';
import {runAggressiveDetector} from '../../src/lib/detection/aggressiveDetectorService';
import {analyzeGeminiLabV3} from './geminiEvidenceV3';
import {analyzeOpenAILabV3} from './openaiEvidenceV3';
import {guardedV3,MAX_PAIRS,MAX_ATTEMPTS,PAIR_RESERVE,MAX_RESERVATION} from './v3AccuracyTransport';
const dir='lab/detector/fixtures/v3-accuracy';
const rows=readdirSync(dir).filter(x=>x.endsWith('.json')).sort().flatMap(x=>JSON.parse(readFileSync(dir+'/'+x,'utf8')));
const ids=['h01','h02','h03','h04','h05','a01','a02','a03','a04','a05','r01','r02','r03','r04','r05'];
assert.equal(rows.length,15);assert.deepEqual(rows.map(r=>r.id).sort(),[...ids].sort());
const norm=s=>s.normalize('NFKC').toLowerCase().replace(/\s+/gu,' ').trim();
const old=JSON.parse(readFileSync('lab/detector/fixtures/gemini-development-pilot.json','utf8')).cases;
const oldSet=new Set(old.map(r=>norm(r.text)));
assert.equal(new Set(rows.map(r=>norm(r.text))).size,15);
for(const r of rows){
 assert.equal(r.label,r.id[0]==='h'?'human':r.id[0]==='a'?'ai':'ai_refined');
 assert.ok(typeof r.source==='string'&&r.source&&r.text.trim().split(/\s+/u).length>=60&&r.text.length<=18000&&!oldSet.has(norm(r.text)));
 if(r.label==='human')assert.ok(/^https:\/\/(www\.archives\.gov|obamawhitehouse\.archives\.gov|www\.nasa\.gov|www\.usgs\.gov)\//.test(r.url));
 if(r.label==='ai_refined')assert.ok(typeof r.draft==='string'&&norm(r.draft)!==norm(r.text));
}
// Interleave classes, deterministically; never send source, label, draft or ID.
const cases=[0,1,2,3,4].flatMap(i=>['h','a','r'].map(p=>rows.find(r=>r.id===p+'0'+(i+1))));
const sha=s=>createHash('sha256').update(s,'utf8').digest('hex');
assert.equal(DETECTOR_VERSION,'2.5.1');assert.equal(MAX_PAIRS,15);assert.equal(MAX_ATTEMPTS,15);
assert.equal(PAIR_RESERVE*MAX_PAIRS,310800000);assert.ok(PAIR_RESERVE*MAX_PAIRS<=MAX_RESERVATION);
const realFetch=globalThis.fetch.bind(globalThis);globalThis.fetch=async()=>{throw Error('Uncontrolled network forbidden')};
const auth={enabled:true,transmissionAuthorized:true,purpose:'licensed_benchmark' as const};
const adapters={gemini:analyzeGeminiLabV3,openai:analyzeOpenAILabV3};
const native=async(text)=>{
 const [b,m]=await Promise.all([analyzeAdvancedText(text),runAggressiveDetector(text)]);
 const o=b.overall;
 assert.ok([o.aiProbability,o.humanProbability,o.mixedProbability,m.ai,m.human].every(v=>Number.isFinite(v)&&v>=0&&v<=100));
 const bv=o.verdict,balanced=['likely-ai','mostly-ai-human-edited'].includes(bv)?'ai':['likely-human','mostly-human-ai-assisted'].includes(bv)?'human':'inconclusive';
 return {balanced:{status:'valid',verdict:balanced,nativeVerdict:bv,ai:o.aiProbability},medo:{status:'valid',verdict:m.risk==='High'?'ai':m.risk==='Low'?'human':'inconclusive',nativeRisk:m.risk,ai:m.ai}};
};
const local=await Promise.all(cases.map(async c=>({id:c.id,label:c.label,sha256:sha(c.text),source:c.source,words:c.text.trim().split(/\s+/u).length,...await native(c.text)})));
const fake=(p,assessment)=>async()=>new Response(JSON.stringify(p==='gemini'?{modelVersion:'gemini-3.5-flash-lite',candidates:[{finishReason:'STOP',content:{parts:[{text:JSON.stringify(assessment)}]}}],usageMetadata:{promptTokenCount:500,candidatesTokenCount:20,thoughtsTokenCount:3,totalTokenCount:523}}:{model:'gpt-4o-mini-2024-07-18',choices:[{finish_reason:'stop',message:{content:JSON.stringify(assessment),refusal:null}}],usage:{prompt_tokens:500,completion_tokens:20,total_tokens:520}}));
for(const p of ['gemini','openai'] as const){
 let n=0;const t=cases[0].text;
 const guard=guardedV3(p,t,fake(p,{verdict:'inconclusive',ai_likelihood:50,strength:'weak',evidence:[]}),()=>{n++});
 const a=await adapters[p](t,{authorization:auth,apiKey:'offline-only',transport:guard.fetcher});
 assert.ok(a.ok);assert.equal(a.assessment.verdict,'inconclusive');assert.equal(n,1);assert.equal(guard.snapshot().fault,null);assert.ok(guard.snapshot().usage);
 const invalid=guardedV3(p,t,fake(p,{verdict:'ai',ai_likelihood:90,strength:'strong',evidence:[{cue:'repetition',direction:'ai',segment_id:0,quote:'invented quotation that does not occur'}]}),()=>{});
 const rejected=await adapters[p](t,{authorization:auth,apiKey:'offline-only',transport:invalid.fetcher});
 assert.ok(!rejected.ok);assert.ok(invalid.snapshot().usage);assert.equal(invalid.snapshot().fault,null);
}
mkdirSync('lab-v3-out',{recursive:true});
writeFileSync('lab-v3-out/native-controls.json',JSON.stringify(local,null,2)+'\n');
if(process.argv[2]==='--preflight'){console.log(JSON.stringify({preflight:'passed',documents:15,nativeControls:15,liveCalls:0,maxCalls:30,reservedNanoUsd:310800000}));process.exit(0);}
assert.equal(process.argv[2],'--execute');
assert.equal(process.env.GITHUB_RUN_ATTEMPT,'1');
const keys={gemini:process.env.GEMINI_API_KEY,openai:process.env.OPENAI_API_KEY};
assert.ok(keys.gemini?.trim()&&keys.openai?.trim(),'missing lab credentials');
const attempts={gemini:0,openai:0};let reserved=0,stopReason=null;
const out=[];
const record=x=>appendFileSync('lab-v3-out/observations.jsonl',JSON.stringify(x)+'\n');
record({type:'start',approval:'2026-12-06 user approved 30 direct requests, max reservation $0.50',sourceCommit:process.env.GITHUB_SHA,runId:process.env.GITHUB_RUN_ID,maxCalls:30,maxReservedNanoUsd:500000000,planned:15,calibrationAuthorized:false,productionAuthorized:false});
for(let i=0;i<cases.length;i++){
 const c=cases[i];if(stopReason)break;
 assert.ok(i<MAX_PAIRS&&reserved+PAIR_RESERVE<=MAX_RESERVATION);
 reserved+=PAIR_RESERVE;
 record({type:'admission',id:c.id,sha256:sha(c.text),reserved,attempts:{...attempts}});
 const responses=await Promise.all((['gemini','openai'] as const).map(async p=>{
  const guard=guardedV3(p,c.text,realFetch,()=>{if(attempts[p]>=MAX_ATTEMPTS)throw Error('attempt limit');attempts[p]++;});
  const r=await adapters[p](c.text,{authorization:auth,apiKey:keys[p]!,transport:guard.fetcher});
  const s=guard.snapshot();
  if(s.fault||!s.usage)stopReason=s.fault??'usage_unverified';
  if(!r.ok)return [p,{status:'invalid',reason:r.code,http:s.http,usage:s.usage,guardFault:s.fault}];
  if(s.fault||!s.usage)return [p,{status:'invalid',reason:'guard_rejected',http:s.http,usage:s.usage,guardFault:s.fault}];
  return [p,{status:'valid',verdict:r.assessment.verdict,ai:r.assessment.ai_likelihood,strength:r.assessment.strength,evidenceCount:r.assessment.evidence.length,model:r.returnedModel,usage:s.usage,http:s.http}];
 }));
 const row={...local[i],...Object.fromEntries(responses)};
 out.push(row);record({type:'observation',...row});
 console.log('V3_CASE '+JSON.stringify(row));
}
function metrics(name,subset){
 const records=subset.map(r=>({label:r.label,p:r[name]}));
 const n=records.length,valid=records.filter(x=>x.p?.status==='valid'),decisive=valid.filter(x=>['ai','human'].includes(x.p.verdict)),correct=decisive.filter(x=>x.p.verdict===(x.label==='human'?'human':'ai')).length;
 return {n,valid:valid.length,decisive:decisive.length,correct,falsePositive:decisive.filter(x=>x.label==='human'&&x.p.verdict==='ai').length,falseNegative:decisive.filter(x=>x.label!=='human'&&x.p.verdict==='human').length,abstain:valid.length-decisive.length,invalid:n-valid.length,strictAccuracy:n?correct/n:null,conditionalAccuracy:decisive.length?correct/decisive.length:null};
}
const names=['balanced','medo','gemini','openai'];
const summary={planned:15,attempted:out.length,attempts,reservedNanoUsd:reserved,stopReason,allNativeControls:Object.fromEntries(names.slice(0,2).map(n=>[n,metrics(n,local)])),sameAttemptedDocuments:Object.fromEntries(names.map(n=>[n,metrics(n,out)])),byLabel:Object.fromEntries(['human','ai','ai_refined'].map(l=>[l,Object.fromEntries(names.map(n=>[n,metrics(n,out.filter(r=>r.label===l))]))])),calibrationAuthorized:false,productionAuthorized:false,scope:'Small English development pilot; 5 historical/modern official human excerpts, 5 new ChatGPT synthetic texts, 5 distinct ChatGPT rewrites. No external generator diversity or proof of generalizable accuracy. Invalid and abstaining responses count as not correct in strict accuracy. No combined scoring.'};
record({type:'end',...summary});
writeFileSync('lab-v3-out/summary.json',JSON.stringify(summary,null,2)+'\n');
console.log('V3_SUMMARY '+JSON.stringify(summary));
if(stopReason||out.length!==15)process.exitCode=3;
