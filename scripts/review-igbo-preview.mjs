import path from 'node:path';
import {writeFile} from 'node:fs/promises';

// Run on the isolated Vercel preview only. Never interact with the detector.
export async function reviewIgbo(page, dist, browserErrors) {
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
  console.log('[igbo-timing]',JSON.stringify(timing));
  const checks = await page.evaluate(async()=>{
    const root = document.querySelector('.ig-page');
    const tabs = [...root.querySelectorAll('[role="tab"]')];
    const buttons = [...root.querySelectorAll('.ig-letters button')];
    const results = [];
    Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async value=>{results.push(value)}}});
    const tick = () => new Promise(resolve=>setTimeout(resolve,60));
    for (const tab of tabs) {
      tab.click();
      await tick();
      root.querySelector('[role="tabpanel"]:not([hidden]) button')?.click();
    }
    tabs[0].click();
    buttons.forEach(btn=>btn.click());
    await tick();
    delete navigator.clipboard;
    const enter = node=>node.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}));
    const states = [...root.querySelectorAll('.ig-map g[role="button"]')];
    for(const el of states){ enter(el); await tick(); }
    const rivers = states.at(-1)?.getAttribute('aria-pressed');
    enter(states[0]);
    return {examples:results.slice(0,6).length,letters:results.slice(6).join(''),rivers,states:states.length,
      h1:document.querySelectorAll('h1').length,faq:root.querySelectorAll('details').length,encoding:root.textContent.includes('Asụsụ Igbo') || root.textContent.includes('Asụsụ'),
      fcp:performance.getEntriesByName('first-contentful-paint')[0]?.startTime,
      ttfb:performance.getEntriesByType('navigation')[0].responseStart};
  });
  const first=page.locator('.ig-page summary').first();
  await first.press('Enter',{timeout:5000});
  checks.open=await page.locator('.ig-page details[open]').count();
  await first.press('Enter');
  console.log('[igbo-check]',JSON.stringify(checks));
  console.log('[igbo-console]',JSON.stringify([...new Set(browserErrors.map(s=>s.replace(/https?:[^ ]+/g,'[url]').slice(0,95)))]));
  // Restore pristine controls for the captures, without loading or submitting a document.
  await page.waitForFunction(()=>![...document.querySelectorAll('.ig-copy small')].some(el=>el.textContent==='Copied'),null,{timeout:5000});
  await page.evaluate(()=>document.activeElement?.blur());
  for (const width of [320,360,375,390,414,768,1024,1280,1440,1920]) {
    await page.setViewportSize({width,height:width < 768 ? 844 : 1024});
    await page.evaluate(() => document.fonts.ready);
    widths[width] = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    if ([390,1440].includes(width)) {
      for (const section of ['.al-hero','#examples','#dialects']) {
        await page.evaluate(() => {document.documentElement.style.scrollBehavior='auto'});
        await page.locator(section).evaluate(el=> window.scrollTo(0,el.matches('.al-hero') ? 0 : window.scrollY+el.getBoundingClientRect().top-88));
        const file = 'igbo-'+width+'-'+section.slice(1);
        const shot = await page.screenshot({path:path.join(dist,file+'.png'),animations:'disabled'});
        // Protected preview exports for review clients that read text only.
        const encoded = shot.toString('base64');
        for (let i=0; i<encoded.length; i+=90000) {
          await writeFile(path.join(dist,file+'-'+i/90000+'.txt'),encoded.slice(i,i+90000));
        }
        console.log('[igbo-shot]', file, Math.ceil(encoded.length/90000));
      }
    }
  }
  console.log('[igbo-widths]',JSON.stringify(widths));
}
