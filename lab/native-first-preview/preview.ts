import {runNativeFirstLab} from '../detector/nativeFirstFrozen';
import {LabRunLimiter} from '../detector/labRunLimiter';
const $=<T extends HTMLElement=HTMLElement>(id:string)=>document.getElementById(id) as T;
const input=$<HTMLTextAreaElement>('input'),mode=$<HTMLSelectElement>('mode'),scenario=$<HTMLSelectElement>('scenario');
const button=$<HTMLButtonElement>('analyze');
let revision=0;
const words=(v:string)=>v.trim()?v.trim().split(/\s+/u).length:0;
const updateCount=()=>{$('count').textContent=words(input.value)+' words · '+input.value.length+' characters'};
input.addEventListener('input',updateCount);
$('demo').addEventListener('click',()=>{input.value='The wooden door stood open beside the old stone wall. We walked across the garden before the rain began. Several people had left their coats on the chairs, and the caretaker carried them inside. At noon the clouds cleared, and the visitors returned to finish their conversation.';updateCount()});
const policy={maxPairs:1,maxConcurrentPairs:1,maxReservedNanoUsd:20720000,timeoutMs:10000,maxResponseBytes:100000,gemini:{inputNanoUsdPerToken:600,outputNanoUsdPerToken:5000,reservedInputTokens:12000,maxRequestBytes:12000},openai:{inputNanoUsdPerToken:300,outputNanoUsdPerToken:1200,reservedInputTokens:12000,maxRequestBytes:12000}};
const sleep=(ms:number)=>new Promise<void>(r=>setTimeout(r,ms));
const mock=(provider:'gemini'|'openai',condition:string):typeof fetch=>async(_url,init)=>{
 if(condition==='slow')await sleep(3000);
 if(init?.signal?.aborted)throw new Error('simulated abort');
 if(condition==='both'||condition===provider)return new Response(null,{status:503});
 if(condition==='quota')return new Response(null,{status:429});
 if(condition==='invalid')return new Response('invalid JSON');
 const value=JSON.stringify({verdict:'inconclusive',ai_likelihood:50,strength:'weak',evidence:[]});
 return new Response(JSON.stringify(provider==='gemini'?{modelVersion:'gemini-3.5-flash-lite',candidates:[{finishReason:'STOP',content:{parts:[{text:value}]}}],usageMetadata:{promptTokenCount:500,candidatesTokenCount:20,totalTokenCount:520}}:{model:'gpt-4o-mini-2024-07-18',choices:[{finish_reason:'stop',message:{content:value,refusal:null}}],usage:{prompt_tokens:500,completion_tokens:20,total_tokens:520}}));
};
function score(label:string,v:number){const tile=document.createElement('div');tile.className='score';const name=document.createElement('span');name.textContent=label;const value=document.createElement('strong');value.textContent=v+'%';tile.append(name,value);$('scores').append(tile)}
button.addEventListener('click',async()=>{
 const id=++revision,t=input.value,m=mode.value as 'balanced'|'high_sensitivity',condition=scenario.value;
 $('error').textContent='';$('results').hidden=true;
 if(words(t)<20){$('error').textContent='Enter at least 20 words.';return}
 button.disabled=true;$('busy').textContent='Running native engine…';
 const start=performance.now();
 try{
  const config={authorization:{enabled:true,purpose:'synthetic' as const,transmissionAuthorized:true},geminiKey:'offline-mock-only',openaiKey:'offline-mock-only',geminiTransport:mock('gemini',condition),openaiTransport:mock('openai',condition)};
  const result=await runNativeFirstLab(t,m,condition==='off'?{}:{support:{limiter:new LabRunLimiter(policy),config}});
  if(id!==revision)return;
  $('scores').replaceChildren();
  if(result.native.mode==='balanced'){const a=result.native.result.overall;score('AI',a.aiProbability);score('Human',a.humanProbability);score('Mixed',a.mixedProbability);$('verdict').textContent='Native verdict: '+a.verdict;}
  else {const a=result.native.result;score('AI',a.ai);score('Human',a.human);$('verdict').textContent='Native risk: '+a.risk;}
  $('time').textContent='Native result delivered in '+Math.round(performance.now()-start)+' ms';
  $('raw').textContent=JSON.stringify(result.native.result,null,2);
  $('support').textContent=result.support.status==='pending'?'Native result delivered. Simulated optional evidence pending…':'Optional evidence disabled.';
  $('results').hidden=false;
  // No await here: user gets native results and can begin a new submission.
  if(result.supportCompletion)void result.supportCompletion.then(s=>{if(id!==revision)return;$('support').textContent=(s.status==='observations_only'?'Simulated paired evidence completed (no real API assessment).':'Simulated optional evidence unavailable.')+' Native scores remain unchanged. '+Math.round(performance.now()-start)+' ms total.';},()=>{if(id===revision)$('support').textContent='Optional evidence unavailable; native scores unchanged.'});
 }catch(e){if(id===revision)$('error').textContent=e instanceof Error?e.message:'Native analysis failed';}
 finally{if(id===revision){button.disabled=false;$('busy').textContent='';}}
});
