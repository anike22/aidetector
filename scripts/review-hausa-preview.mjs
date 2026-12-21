import path from 'node:path';
import {writeFile} from 'node:fs/promises';

// Run on the isolated Vercel preview only. Never interact with the detector.
export async function reviewHausa(page, dist, browserErrors) {
  const widths = {};
  // Measure the saved document separately from Vite's first pass over the empty SPA shell.
  const replay=await page.context().newPage();
  try {
    const failures=[];
    replay.on('pageerror',e=>failures.push(e.name));
    replay.on('console',m=>{if(/hydration|hydrating|error #(418|423|425)/i.test(m.text()))failures.push('hydration')});
    replay.on('response',res=>{if(res.status()===401)failures.push('401 '+new URL(res.url()).pathname.split('/').slice(0,4).join('/'))});
    await replay.route(page.url(),route=>route.fulfill({path:path.join(dist,'prerender/hausa-ai-detector/index.html'),contentType:'text/html; charset=utf-8'}));
    await replay.addInitScript(()=>{
      window.haMetrics={shiftSum:0};
      for(const type of ['layout-shift','largest-contentful-paint']){
        if(!PerformanceObserver.supportedEntryTypes.includes(type))continue;
        new PerformanceObserver(list=>{
          for(const entry of list.getEntries()){
            if(type==='largest-contentful-paint')window.haMetrics.lcp=entry.startTime;
            else if(!entry.hadRecentInput)window.haMetrics.shiftSum+=entry.value;
          }
        }).observe({type,buffered:true});
      }
    });
    await replay.goto(page.url(),{waitUntil:'domcontentloaded',timeout:30000});
    await replay.waitForTimeout(4000);
    const metrics=await replay.evaluate(()=>({...window.haMetrics,h1:document.querySelector('h1')?.textContent,
      fcp:performance.getEntriesByName('first-contentful-paint')[0]?.startTime,
      ttfb:performance.getEntriesByType('navigation')[0].responseStart}));
    console.log('[hausa-replay]', JSON.stringify({metrics,failures}));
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
  console.log('[hausa-timing]',JSON.stringify(timing));
  const checks = await page.evaluate(async()=>{
    const root = document.querySelector('.ha-page article.al-guide');
    const all = selector=>[...root.querySelectorAll(selector)];
    const tick=()=>new Promise(r=>setTimeout(r,55));
    const copied=[];
    Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async value=>copied.push(value)}});
    const tabs=all('#examples [role=tab]');
    for(const tab of tabs){
      tab.click();
      await tick();
      root.querySelector('.ha-example:not([hidden]) button').click();
    }
    tabs[0].click();
    const readings=[];
    for(const section of ['scripts','letters']){
      const controls=all('#'+section+' .ha-controls button');
      for(const btn of controls){
        btn.click();
        await tick();
        const start=copied.length;
        all('#'+section+' > div > div:not([hidden]) .ha-copy button').forEach(b=>b.click());
        readings.push(copied.slice(start).join('/'));
      }
      controls[0].click();
    }
    delete navigator.clipboard;
    let regions=0;
    for(const g of all('.ha-map g[role=button]')){
      g.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}));
      await tick();
      if(g.getAttribute('aria-pressed')==='true' && root.querySelector('.ha-map [role=status] b').textContent===g.getAttribute('aria-label'))regions++;
    }
    root.querySelector('.ha-map button').click();
    const rtl=root.querySelector('[lang="ha-Arab"]');
    return {rtl:getComputedStyle(rtl).direction,regions,examples:new Set(copied.slice(0,tabs.length)).size,readings,faq:all('#faq details').length,
      fcp:performance.getEntriesByName('first-contentful-paint')[0]?.startTime,
      ttfb:performance.getEntriesByType('navigation')[0].responseStart};
  });
  const first=page.locator('.ha-page #faq summary').first();
  await first.press('Enter',{timeout:5000});
  checks.open=await page.locator('.ha-page #faq details[open]').count();
  await first.press('Enter');
  console.log('[hausa-check]',JSON.stringify(checks));
  console.log('[hausa-console]',JSON.stringify([...new Set(browserErrors.map(s=>s.replace(/https?:[^ ]+/g,'[url]').slice(0,95)))]));
  // Restore pristine controls for the captures, without loading or submitting a document.
  await page.waitForFunction(()=>![...document.querySelectorAll('.ha-copy small')].some(el=>el.textContent==='Copied'),null,{timeout:5000});
  await page.evaluate(()=>document.activeElement?.blur());
  for (const width of [320,360,375,390,414,768,1024,1280,1440,1920]) {
    await page.setViewportSize({width,height:width < 768 ? 844 : 1024});
    await page.evaluate(() => document.fonts.ready);
    widths[width] = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    if ([390,1440].includes(width)) {
      for (const section of ['.al-hero','#scripts','#examples','#dialects','#letters']) {
        await page.evaluate(() => {document.documentElement.style.scrollBehavior='auto'});
        await page.locator(section).evaluate(el=> window.scrollTo(0,el.matches('.al-hero') ? 0 : window.scrollY+el.getBoundingClientRect().top-88));
        const file = 'hausa-'+width+'-'+section.slice(1);
        const shot = await page.screenshot({path:path.join(dist,file+'.png'),animations:'disabled'});
        // Protected preview exports for review clients that read text only.
        const encoded = shot.toString('base64');
        for (let i=0; i<encoded.length; i+=90000) {
          await writeFile(path.join(dist,file+'-'+i/90000+'.txt'),encoded.slice(i,i+90000));
        }
        console.log('[hausa-shot]', file, Math.ceil(encoded.length/90000));
      }
    }
  }
  console.log('[hausa-widths]',JSON.stringify(widths));
}
