import path from 'node:path';
import {writeFile} from 'node:fs/promises';

// Run on the isolated Vercel preview only. Never interact with the detector.
export async function reviewYoruba(page, dist, browserErrors) {
  const widths = {};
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
  console.log('[yoruba-timing]',JSON.stringify(timing));
  const checks = await page.evaluate(async()=>{
    const root = document.querySelector('.yo-page article.al-guide');
    const all = selector=>[...root.querySelectorAll(selector)];
    const tick=()=>new Promise(r=>setTimeout(r,55));
    const copied=[];
    Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async value=>copied.push(value)}});
    const tabs=all('#examples [role=tab]');
    for(const tab of tabs){
      tab.click();
      await tick();
      root.querySelector('.yo-example:not([hidden]) button').click();
    }
    tabs[0].click();
    const readings=[];
    for(const section of ['tones','letters']){
      const controls=all('#'+section+' .yo-controls button');
      for(const btn of controls){
        btn.click();
        await tick();
        const start=copied.length;
        all('#'+section+' .yo-copy button').forEach(b=>b.click());
        readings.push(copied.slice(start).join('/'));
      }
      controls[0].click();
    }
    delete navigator.clipboard;
    let regions=0;
    for(const g of all('.yo-map g[role=button]')){
      g.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}));
      await tick();
      if(g.getAttribute('aria-pressed')==='true' && root.querySelector('.yo-map [role=status] b').textContent===g.getAttribute('aria-label'))regions++;
    }
    root.querySelector('.yo-map button').click();
    return {regions,examples:new Set(copied.slice(0,tabs.length)).size,readings,faq:all('#faq details').length,
      fcp:performance.getEntriesByName('first-contentful-paint')[0]?.startTime,
      ttfb:performance.getEntriesByType('navigation')[0].responseStart};
  });
  const first=page.locator('.yo-page #faq summary').first();
  await first.press('Enter',{timeout:5000});
  checks.open=await page.locator('.yo-page #faq details[open]').count();
  await first.press('Enter');
  console.log('[yoruba-check]',JSON.stringify(checks));
  console.log('[yoruba-console]',JSON.stringify([...new Set(browserErrors.map(s=>s.replace(/https?:[^ ]+/g,'[url]').slice(0,95)))]));
  // Restore pristine controls for the captures, without loading or submitting a document.
  await page.waitForFunction(()=>![...document.querySelectorAll('.yo-copy small')].some(el=>el.textContent==='Copied'),null,{timeout:5000});
  await page.evaluate(()=>document.activeElement?.blur());
  for (const width of [320,360,375,390,414,768,1024,1280,1440,1920]) {
    await page.setViewportSize({width,height:width < 768 ? 844 : 1024});
    await page.evaluate(() => document.fonts.ready);
    widths[width] = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    if ([390,1440].includes(width)) {
      for (const section of ['.al-hero','#tones','#examples','#dialects','#letters']) {
        await page.evaluate(() => {document.documentElement.style.scrollBehavior='auto'});
        await page.locator(section).evaluate(el=> window.scrollTo(0,el.matches('.al-hero') ? 0 : window.scrollY+el.getBoundingClientRect().top-88));
        const file = 'yoruba-'+width+'-'+section.slice(1);
        const shot = await page.screenshot({path:path.join(dist,file+'.png'),animations:'disabled'});
        // Protected preview exports for review clients that read text only.
        const encoded = shot.toString('base64');
        for (let i=0; i<encoded.length; i+=90000) {
          await writeFile(path.join(dist,file+'-'+i/90000+'.txt'),encoded.slice(i,i+90000));
        }
        console.log('[yoruba-shot]', file, Math.ceil(encoded.length/90000));
      }
    }
  }
  console.log('[yoruba-widths]',JSON.stringify(widths));
}
