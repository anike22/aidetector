import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const src=readFileSync('public/chrome-extension/humanizer.js','utf8');
const context=vm.createContext({AbortController,setTimeout,clearTimeout,Intl,console});
vm.runInContext(src+'\nthis.H=ChromeHumanizer;',context);
const H=context.H;
assert.deepEqual(Array.from(H.SLOTS,s=>s[0]),['Most Faithful','Most Natural','Most Concise']);
assert.deepEqual(Array.from(H.OPTIONS,s=>s[0]),['style','level','tone','audience','readingLevel']);
assert.equal(H.DEFAULTS.level,'balanced');assert.equal(H.DEFAULTS.preserveFacts,true);assert.equal(H.DEFAULTS.useAmericanEnglish,true);
const settings=H.settingsPayload({style:'academic',level:'strong',tone:'formal',wordsToPreserve:'AIDetector.cx, 2026'});
assert.deepEqual(Array.from(settings.lockedTerms),['AIDetector.cx','2026']);assert.equal(settings.style,'academic');assert.equal(settings.preserveCitations,true);
assert(!H.isReady({status:'Completed',text:'Original   text'},'Original text'));
assert(!H.isReady({status:'Provider Failed',text:'Other'},'Original text'));
assert(H.isReady({status:'Completed',text:'Genuine rewrite'},'Original text'));
const calls=[],errors=[];
const alts=Array.from(H.SLOTS,([type],i)=>({alternative_type:type,status:'Completed',text:'Rewritten '+i,scores:{humanization_score:89+i,ai_signal_after:8+i}}));
const opts={baseUrl:'https://example.invalid/functions/v1',getToken:async()=> 'test-token',handleHttpError:async(...x)=>errors.push(x),fetcher:async(url,req)=>{
 const payload=JSON.parse(req.body);calls.push({url,payload,headers:req.headers});
 if(payload.action==='create_job'&&payload.text==='Original text')return {ok:true,status:200,json:async()=>({success:true,job:{job_id:'job-1',status:'analyzing'}})};
 if(payload.action==='process_job')return {ok:true,status:200,json:async()=>({success:true,job:{job_id:'job-1',status:'completed',alternatives:alts,saved:true}})};
 if(payload.action==='select_alternative')return {ok:true,status:200,json:async()=>({success:true,job:{job_id:'job-1',humanized_text:alts[1].text}})};
 return {ok:false,status:403,json:async()=>({error_code:'DAILY_LIMIT_REACHED',error:'Daily limit reached'})};
}};
let job=await H.invoke('create_job',{text:'Original text',settings},opts);assert.equal(job.job_id,'job-1');
job=await H.invoke('process_job',{job_id:job.job_id},opts);assert.equal(job.alternatives.length,3);assert.equal(job.alternatives[2].scores.humanization_score,91);
const final=await H.invoke('select_alternative',{job_id:job.job_id,alternative_type:'Most Natural'},opts);assert.equal(final.humanized_text,'Rewritten 1');
await assert.rejects(H.invoke('create_job',{text:'other'},opts),/Daily limit reached/);assert.equal(errors[0][0],403);
assert(calls.every(c=>c.url.endsWith('/humanizer-pipeline')&&c.headers.Authorization==='Bearer test-token'));
assert.equal(calls[1].payload.job_id,calls[2].payload.job_id);
const popup=readFileSync('public/chrome-extension/popup.js','utf8');assert(!popup.includes('/run-humanizer'));assert(popup.includes('/chrome-refined-detector'));assert(popup.includes('ChromeHumanizer.mount'));assert(popup.includes('creditNoticeFor(status,payload)'));
const html=readFileSync('public/chrome-extension/popup.html','utf8');assert(html.includes('id="humanizerWorkspace"')&&html.includes('src="humanizer.js"'));
const css=readFileSync('public/chrome-extension/humanizer.css','utf8');assert(css.includes('repeat(3,minmax(0,1fr))'));
console.log('Website Humanizer configuration, three alternatives, real score mapping, unchanged rejection, single-job pipeline and credit error routing passed.');

// The popup viewport must not shrink or resize when switching to Humanizer.
assert.match(html,/body\s*\{\s*width:\s*560px;\s*max-width:\s*100%/);
assert.doesNotMatch(css,/(?:^|\n)\s*(?:body|html)(?:[.\s:{#]|$)[^{]*\{[^}]*\b(?:width|min-width|max-width)\s*:/m);
console.log('Detector and Humanizer share the original popup width.');
