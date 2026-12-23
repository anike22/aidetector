import path from 'node:path';
import {writeFile} from 'node:fs/promises';

// Run on the isolated Vercel preview only. Never interact with the detector.
export async function reviewAfricaPreview(page, dist, browserErrors) {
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
  console.log('[africa-timing]',JSON.stringify(timing));
  const check = await page.evaluate(() => {
    const one = selector => document.querySelectorAll(selector).length === 1;
    const graph = [...document.querySelectorAll('script[type="application/ld+json"]')].map(s=>JSON.parse(s.textContent)['@graph']).find(g=>g?.some(n=>n['@type']==='FAQPage'));
    const entries = graph?.find(n=>n['@type']==='FAQPage').mainEntity;
    return {
      faq: entries?.length === 26 && [...document.querySelectorAll('.al-guide details')].every((d,i)=>d.querySelector('summary').textContent===entries[i].name && d.querySelector('p').textContent===entries[i].acceptedAnswer.text),
      unique: ['title','h1','meta[name="description"]','link[rel="canonical"]','meta[property="og:image"]','meta[name="twitter:image"]'].every(one),
      og: document.querySelector('meta[property="og:image"]').content === document.querySelector('meta[name="twitter:image"]').content,
      canonical:document.querySelector('link[rel="canonical"]').href,
      detectorLink: one('#check a[href="/#detector-input"]') && !document.querySelector('#check textarea')
    };
  });
  console.log('[africa-check]',JSON.stringify(check));
  console.log('[africa-console]',JSON.stringify([...new Set(browserErrors.map(msg => msg.replace(/https?:[^ ]+/g, '[url]').slice(0,100)))]));
  await page.locator('.al-filters input').evaluate(input=>{
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(input,'Yoruba');
    input.dispatchEvent(new Event('input',{bubbles:true}));
  });
  await page.locator('.al-cards article').first().waitFor({state:'attached'});
  const matches = await page.locator('.al-cards article').count();
  await page.locator('.al-filters button').last().evaluate(b=>b.click());
  await page.locator('.al-explore path[role="button"]').first().press('Enter',{timeout:5000});
  const north = await page.locator('.al-cards article').count();
  await page.locator('.al-filters button').last().evaluate(b=>b.click());
  console.log('[africa-filters]', JSON.stringify({matches,north,reset:await page.locator('.al-cards article').count()}));
  const faq = page.locator('.al-guide summary').first();
  await faq.press('Enter');
  const expanded = await page.locator('.al-guide details[open]').count();
  await faq.press('Enter');
  console.log('[africa-keyboard]', expanded);
  for (const width of [320,360,375,390,414,768,1024,1280,1440,1920]) {
    await page.setViewportSize({width,height:width < 768 ? 844 : 1024});
    await page.evaluate(() => document.fonts.ready);
    widths[width] = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    if ([390,1440].includes(width)) {
      for (const section of ['.al-hero','#languages']) {
        await page.evaluate(() => {document.documentElement.style.scrollBehavior='auto'});
        await page.locator(section).evaluate(el=> window.scrollTo(0,el.matches('.al-hero') ? 0 : window.scrollY+el.getBoundingClientRect().top-88));
        const file = 'africa-'+width+'-'+section.slice(1);
        const shot = await page.screenshot({path:path.join(dist,file+'.png'),animations:'disabled'});
        // Protected preview exports for review clients that read text only.
        const encoded = shot.toString('base64');
        for (let i=0; i<encoded.length; i+=90000) {
          await writeFile(path.join(dist,file+'-'+i/90000+'.txt'),encoded.slice(i,i+90000));
        }
        console.log('[africa-shot]', file, Math.ceil(encoded.length/90000));
      }
    }
  }
  const stats = await page.evaluate(() => ({
    words: document.querySelector('.al-guide').textContent.trim().split(/\s+/).length,
    faq: document.querySelectorAll('.al-guide details').length,
    cards: document.querySelectorAll('.al-cards article').length,
    h1: document.querySelectorAll('h1').length,
    description:document.querySelectorAll('meta[name="description"]').length,
    title:document.title, image:document.querySelector('meta[property="og:image"]')?.content,
    schema:[...document.querySelectorAll('script[type="application/ld+json"]')].flatMap(s=>JSON.parse(s.textContent)['@graph']?.map(n=>n['@type'])||[]),
    localTTFB:performance.getEntriesByType('navigation')[0].responseStart,
    fcp:performance.getEntriesByName('first-contentful-paint')[0]?.startTime
  }));
  console.log('[africa-preview]', JSON.stringify({widths,stats,errors:browserErrors.length}));
}
