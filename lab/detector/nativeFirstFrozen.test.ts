import assert from 'node:assert/strict';
import {analyzeAdvancedText} from '../../src/lib/detection/engine';
import {runAggressiveDetector} from '../../src/lib/detection/aggressiveDetectorService';
import {runNativeFirstLab} from './nativeFirstFrozen';
import {LabRunLimiter} from './labRunLimiter';
const text='The wooden door stood open beside the old stone wall. We walked across the garden before the rain began. Several people had left their coats on the chairs, and the caretaker carried them inside. At noon the clouds cleared, and the visitors returned to finish their conversation.';
let implicit=0,checks=0;
globalThis.fetch=async()=>{implicit++;throw Error('Live network forbidden')};
const assertEqual=(a,b)=>{assert.deepEqual(a,b);checks++};
const baseB=await analyzeAdvancedText(text),baseM=await runAggressiveDetector(text);
const extract=x=>x.native.mode==='balanced'?x.native.result.overall:x.native.result;
const expected=(mode)=>mode==='balanced'?baseB.overall:baseM;
const policy={maxPairs:1,maxConcurrentPairs:1,maxReservedNanoUsd:20720000,timeoutMs:18000,maxResponseBytes:100000,gemini:{inputNanoUsdPerToken:600,outputNanoUsdPerToken:5000,reservedInputTokens:12000,maxRequestBytes:12000},openai:{inputNanoUsdPerToken:300,outputNanoUsdPerToken:1200,reservedInputTokens:12000,maxRequestBytes:12000}};
const authorization={enabled:true,purpose:'synthetic' as const,transmissionAuthorized:true};
const response=(p,valid=true)=>async()=>new Response(JSON.stringify(p==='gemini'?{modelVersion:'gemini-3.5-flash-lite',candidates:[{finishReason:'STOP',content:{parts:[{text:JSON.stringify(valid?{verdict:'ai',ai_likelihood:99,strength:'strong',evidence:[{cue:'repetition',direction:'ai',segment_id:0,quote:'The wooden door'}]}:{bad:true})}]}}],usageMetadata:{promptTokenCount:500,candidatesTokenCount:20,totalTokenCount:520}}:{model:'gpt-4o-mini-2024-07-18',choices:[{finish_reason:'stop',message:{content:JSON.stringify({verdict:'human',ai_likelihood:1,strength:'strong',evidence:[{cue:'specific_context',direction:'human',segment_id:0,quote:'the caretaker carried them inside'}]}),refusal:null}}],usage:{prompt_tokens:500,completion_tokens:20,total_tokens:520}}));
for(const mode of ['balanced','high_sensitivity'] as const){
 const plain=await runNativeFirstLab(text,mode);
 assertEqual(extract(plain),expected(mode));assertEqual(plain.support.status,'not_checked');assertEqual(plain.supportCompletion,null);
 const limiter=new LabRunLimiter(policy);
 const config={authorization,geminiKey:'offline-test',openaiKey:'offline-test',geminiTransport:response('gemini'),openaiTransport:response('openai')};
 const unauthorized=await runNativeFirstLab(text,mode,{support:{limiter,config:{...config,authorization:{...authorization,transmissionAuthorized:false}}}});
 assertEqual(extract(unauthorized),expected(mode));assertEqual(unauthorized.support.status,'not_checked');assertEqual(unauthorized.supportCompletion,null);assertEqual(limiter.snapshot().attempts,{gemini:0,openai:0});
 const observed=await runNativeFirstLab(text,mode,{support:{limiter,config}});
 assertEqual(extract(observed),expected(mode));assertEqual(observed.support.status,'pending');assertEqual(limiter.snapshot().attempts,{gemini:0,openai:0});
 const support=await observed.supportCompletion;assertEqual(support?.status,'observations_only');
 assertEqual(observed.scoreAdjustment,null);assertEqual(observed.productionAuthorized,false);
 assertEqual(limiter.snapshot().attempts,{gemini:1,openai:1});
 assert.ok(!JSON.stringify(support).includes('ai_likelihood'));assert.ok(!JSON.stringify(support).includes('provisionalAiLikelihood'));
 assert.ok(!JSON.stringify(support).includes('verdict'));checks+=3;
 const failed=await runNativeFirstLab(text,mode,{support:{limiter:new LabRunLimiter(policy),config:{...config,geminiTransport:response('gemini',false)}}});
 assertEqual(extract(failed),expected(mode));assertEqual(failed.support.status,'pending');assertEqual((await failed.supportCompletion)?.status,'unavailable');
 const exhausted=await runNativeFirstLab(text,mode,{support:{limiter,config}});
 assertEqual(extract(exhausted),expected(mode));assertEqual(exhausted.support.status,'pending');assertEqual((await exhausted.supportCompletion)?.status,'unavailable');
 assertEqual(limiter.snapshot().attempts,{gemini:1,openai:1});
 // Both transports are held behind an explicit gate. A watchdog prevents a
 // regression from hanging CI. The native result must arrive before either
 // transport starts and before the gate is released.
 let release!:()=>void,started=0;
 const gate=new Promise<void>(r=>{release=r});
 const slow=(p:string):typeof fetch=>async()=>{started++;await gate;return response(p)()};
 const slowLimiter=new LabRunLimiter(policy);
 let watchdog:ReturnType<typeof setTimeout>|undefined;
 const delayed=await Promise.race([
  runNativeFirstLab(text,mode,{support:{limiter:slowLimiter,config:{...config,geminiTransport:slow('gemini'),openaiTransport:slow('openai')}}}),
  new Promise<never>((_,reject)=>{watchdog=setTimeout(()=>reject(Error('Native result waited for provider gate')),2000)})
 ]).finally(()=>{if(watchdog)clearTimeout(watchdog)});
 assertEqual(extract(delayed),expected(mode));assertEqual(delayed.support.status,'pending');assertEqual(started,0);
 let settled=false;void delayed.supportCompletion!.then(()=>{settled=true});
 // Wait only for mock request admission, never for provider responses.
 for(let i=0;i<200&&started<2;i++)await new Promise(r=>setTimeout(r,5));
 assertEqual(started,2);assertEqual(settled,false);
 release();assertEqual((await delayed.supportCompletion)?.status,'observations_only');
 assertEqual(extract(delayed),expected(mode));assertEqual(delayed.support.status,'pending');
 const network:typeof fetch=async()=>{throw Error('offline network failure')};
 const http=(status:number):typeof fetch=>async()=>new Response(null,{status});
 for(const [name,patch] of [
  ['gemini_down',{geminiTransport:http(503)}],
  ['openai_down',{openaiTransport:http(503)}],
  ['both_down',{geminiTransport:network,openaiTransport:network}],
  ['gemini_quota',{geminiTransport:http(429)}],
  ['openai_quota',{openaiTransport:http(429)}],
  ['authentication',{openaiTransport:http(401)}],
  ['missing_key',{geminiKey:''}],
  ['invalid_openai',{openaiTransport:async()=>new Response('invalid json')}],
 ] as const){
  const l=new LabRunLimiter(policy);
  const r=await runNativeFirstLab(text,mode,{support:{limiter:l,config:{...config,...patch}}});
  assertEqual(extract(r),expected(mode));assertEqual(r.support.status,'pending');
  assertEqual(l.snapshot().attempts,{gemini:0,openai:0});
  assertEqual((await r.supportCompletion)?.status,'unavailable');
  assertEqual(extract(r),expected(mode));
  assert.ok(l.snapshot().attempts.gemini<=1&&l.snapshot().attempts.openai<=1,name);checks++;
 }
 // A transport that ignores abort must still be bounded by the limiter.
 const hangs:typeof fetch=async()=>new Promise<Response>(()=>{});
 for(const p of ['gemini','openai','both']){
  const l=new LabRunLimiter({...policy,timeoutMs:40});
  const r=await runNativeFirstLab(text,mode,{support:{limiter:l,config:{...config,
   ...(p!=='openai'?{geminiTransport:hangs}:{}),...(p!=='gemini'?{openaiTransport:hangs}:{})}}});
  assertEqual(extract(r),expected(mode));assertEqual(r.support.status,'pending');assertEqual(l.snapshot().attempts,{gemini:0,openai:0});
  assertEqual((await r.supportCompletion)?.status,'unavailable');assertEqual(extract(r),expected(mode));
  assertEqual(l.snapshot().attempts,{gemini:1,openai:1});
 }
}
assertEqual(implicit,0);
console.log('NATIVE_FIRST_FREEZE '+JSON.stringify({checks,liveCalls:implicit,scoreAdjustment:null,calibrationAuthorized:false,productionAuthorized:false}));
