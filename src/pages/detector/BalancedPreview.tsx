import { useEffect, useState } from 'react';

function formatScore(p: number) {
 const percent = Math.round(p * 100);
 if (percent === 100 && p < 1) return '>99%';
 if (percent === 0 && p > 0) return '<1%';
 return percent + '%';
}

export default function BalancedPreview({text}:{text:string}) {
 const [result,setResult]=useState<{text:string; value:number|null}>();
 const clean=text.trim().replace(/\s+/gu,' ');
 const valid=clean.split(' ').length>=50 && text.length<=100000;
 useEffect(()=>{
   if(!valid)return;
   let cancelled=false;
   import('./biePreviewModel').then(({score})=>{
     if(!cancelled)setResult({text:clean,value:score(clean)});
   }).catch(()=>{ if(!cancelled)setResult({text:clean,value:null}); });
   return ()=>{cancelled=true};
 },[clean,valid]);
 const p=result?.text===clean?result.value:undefined;
 return <section aria-label="Balanced V2 comparison" className="my-5 rounded-2xl border border-indigo-200 bg-white p-5 text-left text-slate-900 shadow-sm" aria-live="polite">
   <div className="flex flex-wrap items-center justify-between gap-2"><strong className="text-xl">Balanced V2</strong><span className="rounded-full bg-indigo-50 px-3 py-1 text-sm text-indigo-700">Preview only</span></div>
   {!valid?<p>Use at least 50 words and up to 100,000 characters for V2.</p>:p===undefined?<p>Checking with V2…</p>:p===null||!Number.isFinite(p)?<p>V2 is unavailable. Your regular results are below.</p>:<>
   <div className="my-3 text-sm">Model score <strong className="ml-2 text-xl">{formatScore(p)}</strong></div>
   <div className="mb-3 h-2 overflow-hidden rounded-full bg-indigo-100"><div className="h-full bg-indigo-600" style={{width:p*100+'%'}}/></div>
   {([['Standard',0.5],['Human-protective',0.99746454]] as const).map(([label,cut])=><div key={label} className="flex flex-wrap justify-between gap-2 border-t py-3 text-sm"><span>{label}</span><strong className={p>cut?'text-amber-700':'text-teal-700'}>{p>cut?'AI signal flagged':'No AI flag'}</strong></div>)}
   <p className="text-sm text-slate-600">Both settings use the unrounded score. Human-protective requires stronger evidence. The score does not measure the percentage of AI writing or prove authorship.</p></>}
   <p className="mt-2 text-xs text-slate-500">Your regular Balanced and High-Sensitivity results appear below. Reports and history still use the regular results.</p>
 </section>
}
