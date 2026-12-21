import path from 'node:path';
import {writeFile} from 'node:fs/promises';

// Run on the isolated Vercel preview only. Never interact with the detector.
export async function reviewAmharic(page, dist, browserErrors) {
  const widths = {};
  // Measure the saved document separately from Vite's first pass over the empty SPA shell.
  const replay=await page.context().newPage();
  try {
    const failures=[];
    replay.on('pageerror',e=>failures.push(e.name));
    replay.on('console',m=>{if(/hydration|hydrating|error #(418|423|425)/i.test(m.text()))failures.push('hydration')});
    replay.on('response',res=>{if(res.status()===401)failures.push('401 '+new URL(res.url()).pathname.split('/').slice(0,4).join('/'))});
    await replay.route(page.url(),route=>route.fulfill({path:path.join(dist,'prerender/amharic-ai-detector/index.html'),contentType:'text/html; charset=utf-8'}));
    await replay.addInitScript(()=>{
      window.pcmMetrics={shiftSum:0};
      for(const type of ['layout-shift','largest-contentful-paint']){
        if(!PerformanceObserver.supportedEntryTypes.includes(type))continue;
        new PerformanceObserver(list=>{
          for(const entry of list.getEntries()){
            if(type==='largest-contentful-paint')window.pcmMetrics.lcp=entry.startTime;
            else if(!entry.hadRecentInput)window.pcmMetrics.shiftSum+=entry.value;
          }
        }).observe({type,buffered:true});
      }
    });
    await replay.goto(page.url(),{waitUntil:'domcontentloaded',timeout:30000});
    await replay.waitForTimeout(4000);
    const metrics=await replay.evaluate(()=>({...window.pcmMetrics,h1:document.querySelector('h1')?.textContent,
      fcp:performance.getEntriesByName('first-contentful-paint')[0]?.startTime,
      ttfb:performance.getEntriesByType('navigation')[0].responseStart}));
    console.log('[amharic-replay]', JSON.stringify({metrics,failures}));
  } finally { await replay.close(); await page.bringToFront(); }
  const timing = await page.evaluate(async () => {
    const metrics = {};
    const observers = [];
    for (const type of ['largest-contentful-paint','layout-shift']) {
      if (!PerformanceObserver.supportedEntryTypes.includes(type)) continue;
      const observer = new PerformanceObserver(list=>{
        for (const entry of list.getEntries()) {
          if (type === 'largest-contentful-paint') metrics.lcp = entry.startTime;
          else if (!entry.hadRecentInput) metrics.shiftSum = (metrics.shiftSum || 0) + entry.value;
        }
      });
      observer.observe({type,buffered:true});
      observers.push(observer);
    }
    await new Promise(resolve => setTimeout(resolve,150));
    observers.forEach(observer=>observer.disconnect());
    return metrics;
  });
  console.log('[amharic-timing]',JSON.stringify(timing));
  const checks = await page.evaluate(async()=>{
    const root = document.querySelector('.am-page article.al-guide');
    const all = selector=>[...root.querySelectorAll(selector)];
    const tick=()=>new Promise(r=>setTimeout(r,55));
    const copied=[];
    Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async value=>copied.push(value)}});
    const result={};
    for(const id of ['examples','compare','punctuation','grammar']){
      const tabs=all('#'+id+' [role=tab]');
      const start=copied.length;
      for(const tab of tabs){
        tab.click();
        await tick();
        const panel=root.querySelector('#'+id+' [role=tabpanel]:not([hidden])');
        if(panel.id===tab.getAttribute('aria-controls'))panel.querySelectorAll('button').forEach(b=>b.click());
      }
      tabs[0].click();
      result[id]=copied.length-start;
    }
    const input=root.querySelector('#dictionary .pcm-search input');
    const change=async value=>{
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(input,value);
      input.dispatchEvent(new Event('input',{bubbles:true}));
      await tick();
    };
    const count=()=>all('.pcm-list strong').length;
    const start=copied.length;
    all('.pcm-list button').forEach(b=>b.click());
    result.dictionaryCopies=new Set(copied.slice(start)).size;
    const fid=root.querySelector('#fidel');
    const letters=()=>all('.am-chart button');
    result.letters=letters().length;
    result.font=(await document.fonts.load('18px AmFidel','ሰላም።')).length;
    const family=fid.querySelector('select');
    family.value='ለ';
    family.dispatchEvent(new Event('change',{bubbles:true}));
    await tick();result.family=letters().map(b=>b.textContent).join('');
    const field=fid.querySelector('input');
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(field,'ቤ');
    field.dispatchEvent(new Event('input',{bubbles:true}));
    await tick();
    result.found=fid.querySelector('.am-read b')?.textContent;
    fid.querySelector('.am-read button')?.click();
    result.copied=copied.at(-1);
    fid.querySelector('.pcm-search button').click();await tick();
    result.selected=0;
    for(const btn of letters()){
      btn.click();await new Promise(r=>setTimeout(r,4));
      if(btn.getAttribute('aria-pressed')==='true' && fid.querySelector('.am-read b')?.textContent===btn.textContent)result.selected++;
    }
    fid.querySelector('.pcm-search button').click();await tick();
    delete navigator.clipboard;
    await change('memhir');result.roman=count();await change('መምህር');result.expression=count();
    await change('teacher');result.meaning=count();
    await change('zzzz');result.empty=count();
    await change('');
    const select=root.querySelector('#dictionary .pcm-search select');
    select.value='Education';
    select.dispatchEvent(new Event('change',{bubbles:true}));
    await tick();result.category=count();
    all('.pcm-alpha button').find(b=>b.textContent==='መ').click();
    await tick();result.letter=all('.pcm-list strong').map(el=>el.textContent);
    root.querySelector('#dictionary .pcm-search button').click();
    await tick();result.reset=count();
    let regions=0;
    for(const button of all('.pcm-map button')){
      button.click();await tick();
      if(root.querySelector('.pcm-map [role=status] b').textContent===button.textContent)regions++;
    }
    root.querySelector('.pcm-map button').click();
    return {...result,regions,faq:all('#faq details').length,
      fcp:performance.getEntriesByName('first-contentful-paint')[0]?.startTime,
      ttfb:performance.getEntriesByType('navigation')[0].responseStart};
  });
  const active=page.locator('.am-chart [aria-pressed=true]');
  await active.press('ArrowRight',{timeout:5000});
  checks.arrow=await active.textContent();
  await active.press('Home');
  await page.locator('.am-chart').evaluate(el=>{el.scrollTop=0});
  const tab=page.locator('#grammar [role=tab]').first();
  await tab.press('ArrowRight',{timeout:5000});
  checks.keyboard=await page.locator('#grammar [aria-selected=true]').textContent();
  await page.locator('#grammar [aria-selected=true]').press('Home');
  const first=page.locator('.am-page #faq summary').first();
  await first.press('Enter',{timeout:5000});
  checks.open=await page.locator('.am-page #faq details[open]').count();
  await first.press('Enter');
  console.log('[amharic-check]',JSON.stringify(checks));
  console.log('[amharic-console]',JSON.stringify([...new Set(browserErrors.map(s=>s.replace(/https?:[^ ]+/g,'[url]').slice(0,95)))]));
  // Restore pristine controls for the captures, without loading or submitting a document.
  await page.waitForFunction(()=>![...document.querySelectorAll('.pcm-copy small')].some(el=>el.textContent==='Copied'),null,{timeout:5000});
  await page.evaluate(()=>document.activeElement?.blur());
  for (const width of [320,360,375,390,414,768,1024,1280,1440,1920]) {
    await page.setViewportSize({width,height:width < 768 ? 844 : 1024});
    await page.evaluate(() => document.fonts.ready);
    widths[width] = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    if ([390,1440].includes(width)) {
      for (const section of ['.al-hero','#dictionary','#compare','#punctuation','#grammar','#fidel','#amharic','#examples','#regions']) {
        await page.evaluate(() => {document.documentElement.style.scrollBehavior='auto'});
        await page.locator(section).evaluate(el=> window.scrollTo(0,el.matches('.al-hero') ? 0 : window.scrollY+el.getBoundingClientRect().top-88));
        const file = 'amharic-'+width+'-'+section.slice(1);
        const shot = await page.screenshot({path:path.join(dist,file+'.png'),animations:'disabled'});
        // Protected preview exports for review clients that read text only.
        const encoded = shot.toString('base64');
        for (let i=0; i<encoded.length; i+=90000) {
          await writeFile(path.join(dist,file+'-'+i/90000+'.txt'),encoded.slice(i,i+90000));
        }
        console.log('[amharic-shot]', file, Math.ceil(encoded.length/90000));
      }
    }
  }
  console.log('[amharic-widths]',JSON.stringify(widths));
}
