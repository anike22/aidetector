import { chromium } from 'playwright';
import serverChromium from '@sparticuz/chromium';
import { preview } from 'vite';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { routeShellMetadata, routeShellDestination } from './route-shell-metadata.mjs';
const dedicatedDescriptions = JSON.parse(await readFile(new URL('../src/data/public-page-descriptions.json', import.meta.url), 'utf8'));
const dist = path.resolve('dist');
// Preserve the compiled client entry before index.html becomes the rendered homepage.
const builtEntry = await readFile(path.join(dist, 'index.html'), 'utf8');
const xml = await readFile(path.join(dist, 'sitemap.xml'), 'utf8');
const paths = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(([, url]) => new URL(url).pathname);
// Serve the production build with Vite's own preview server. This keeps SPA
// fallback, MIME types and asset handling identical to the built application.
const previewServer = await preview({
  preview: { host: '127.0.0.1', port: 0, strictPort: true },
});
const address = previewServer.httpServer.address();
if (!address || typeof address === 'string') throw new Error('Unable to determine prerender preview server address');
const origin = `http://127.0.0.1:${address.port}`;
let browser;
const maxRenderAttempts = 3;
async function launchPrerenderBrowser() {
  return chromium.launch({headless:true, executablePath:await serverChromium.executablePath(), args:serverChromium.args.filter(arg => !['--single-process', '--disable-web-security', '--allow-running-insecure-content'].includes(arg))});
}
async function resetPrerenderBrowser() {
  const previous = browser;
  browser = undefined;
  if (previous) await previous.close().catch(error => console.warn('[prerender-browser-close]', String(error).slice(0, 300)));
  browser = await launchPrerenderBrowser();
}
try {
  await resetPrerenderBrowser();
  async function createPrerenderContext() {
    const context = await browser.newContext();
    // No build-time visitors, lead submissions, usage deductions, ads or analytics.
    await context.route('**/*', async route => {
      const request = route.request();
      if (request.method() === 'OPTIONS' && new URL(request.url()).hostname.endsWith('.supabase.co')) {
        return route.fulfill({status:204, headers:{'access-control-allow-origin':'*', 'access-control-allow-methods':'GET, HEAD, OPTIONS', 'access-control-allow-headers':request.headers()['access-control-request-headers'] || '*'}});
      }
      if (!['GET','HEAD'].includes(request.method()) || /googlesyndication|google-analytics|doubleclick/.test(request.url())) return route.abort();
      if (new URL(request.url()).hostname.endsWith('.supabase.co')) {
        try {
          const response = await fetch(request.url(), {headers:request.headers(), signal:AbortSignal.timeout(15000)});
          return route.fulfill({status:response.status, contentType:response.headers.get('content-type') || 'application/json', headers:{'access-control-allow-origin':'*'}, body:Buffer.from(await response.arrayBuffer())});
        } catch {
          // Public prerender content must not depend on a slow external data request.
          return route.abort();
        }
      }
      return route.continue();
    });
    return context;
  }

  async function renderPage(pathname) {
    let context;
    let page;
    let lastError;
    let browserErrors = [];
    for (let attempt = 1; attempt <= maxRenderAttempts; attempt++) {
      browserErrors = [];
      const assetRequests = new Map();
      let navigationStatus = null;
      try {
        // A fresh browser process (not merely a fresh context) is required after a failed render.
        if (!browser?.isConnected()) await resetPrerenderBrowser();
        context = await createPrerenderContext();
        page = await context.newPage();
        const localAssetPath = request => {
          const url = new URL(request.url());
          return url.origin === origin && ['document', 'script', 'stylesheet'].includes(request.resourceType()) ? url.pathname : null;
        };
        page.on('request', request => {
          const asset = localAssetPath(request);
          if (asset) assetRequests.set(asset, 'pending');
        });
        page.on('response', response => {
          const asset = localAssetPath(response.request());
          if (asset) assetRequests.set(asset, 'HTTP ' + response.status());
        });
        page.on('requestfailed', request => {
          const asset = localAssetPath(request);
          if (asset) assetRequests.set(asset, 'failed: ' + (request.failure()?.errorText || 'unknown'));
        });
        page.on('pageerror', error => browserErrors.push(String(error).slice(0, 600)));
        page.on('requestfailed', request => {
          if (browserErrors.length < 12) browserErrors.push(`Failed request: ${request.url().slice(0, 180)} (${request.failure()?.errorText || 'unknown'})`);
        });
        page.on('console', message => {
          if (message.type() === 'error') browserErrors.push(message.text().slice(0, 600));
        });
        // Commit confirms the local route responded; the H1/content checks below prove the app rendered.
        const navigation = await page.goto(origin + pathname, {waitUntil:'domcontentloaded',timeout:45000});
        navigationStatus = navigation?.status() ?? null;
        if (!navigation?.ok()) throw new Error('Local preview navigation failed: HTTP ' + navigationStatus);
        await page.waitForSelector('h1', {state:'attached', timeout:45000});
        if (pathname === '/') {
          await page.getByRole('heading', {name: 'How Our AI Detector Works', exact: true}).waitFor({state:'attached', timeout:15000});
        }
        if (dedicatedDescriptions[pathname]) {
          await page.waitForFunction(expected => [...document.querySelectorAll('meta[name="description"]')].some(el => el.getAttribute('content') === expected), dedicatedDescriptions[pathname], {timeout:15000});
        }
        lastError = null;
        break;
      } catch (error) {
        const bodyPreview = await page?.locator('body').innerText({timeout:1500}).catch(() => '') || '';
        const title = await page?.title().catch(() => '') || '';
        console.error('[prerender-debug]', JSON.stringify({
          path: pathname, attempt, maxRenderAttempts, error: String(error),
          url: page?.url(), title, navigationStatus, bodyPreview: bodyPreview.slice(0, 450),
          browserConnected: browser?.isConnected() ?? false,
          pendingOrFailedAssets: [...assetRequests].filter(([, status]) => status === 'pending' || status.startsWith('failed') || /^HTTP [45]/.test(status)).slice(0, 20),
          assetCount: assetRequests.size,
          browserErrors: browserErrors.slice(0, 8),
        }));
        lastError = error;
        await context?.close().catch(() => {});
        context = null;
        page = null;
        if (attempt < maxRenderAttempts) {
          console.warn('[prerender-recovery] Restarting Chromium before retrying ' + pathname);
          // Do not carry a potentially stalled renderer process into the next attempt.
          const previous = browser;
          browser = undefined;
          await previous?.close().catch(error => console.warn('[prerender-browser-close]', String(error).slice(0, 300)));
        }
      }
    }
    if (lastError || !page || !context) throw lastError || new Error('Unable to create prerender page');
    // Strict content checks below remain authoritative.
    if (new URL(page.url()).pathname !== pathname) throw new Error(`Redirected public page: ${pathname}`);
    const html = await page.evaluate(({pathname, expectedDescription}) => {
      if (pathname === '/' && document.querySelector('[data-home-section-failed]')) {
        throw new Error('Cannot publish a homepage with a failed section');
      }
      const h1 = document.querySelector('h1')?.textContent?.trim();
      const rootText = document.querySelector('#root')?.textContent?.trim() || '';
      const loginFormIsPresent = pathname === '/login'
        && !!document.querySelector('form')
        && !!document.querySelector('input[type="email"]')
        && !!document.querySelector('input[autocomplete="current-password"]');
      const hasExpectedPageContent = pathname === '/login'
        ? loginFormIsPresent && rootText.length >= 150
        : rootText.length >= 300;
      if (!h1 || /not found|unavailable|something went wrong/i.test(h1) || !hasExpectedPageContent) {
        throw new Error('Missing publisher content');
      }
      if (/noindex/.test(document.querySelector('meta[name="robots"]')?.getAttribute('content') || '')) throw new Error('Public page is noindex');
      const setMeta = (name, content, attribute = 'name') => {
        document.head.querySelectorAll(`meta[${attribute}="${name}"]`).forEach(el => el.remove());
        const el = document.createElement('meta');
        el.setAttribute(attribute, name);
        el.content = content;
        // Helmet replaces these route-specific tags during client navigation.
        el.setAttribute('data-rh', 'true');
        document.head.append(el);
      };
      const titles = [...document.querySelectorAll('title')];
      let title = titles.at(-1)?.textContent;
      if (!title || (pathname !== '/' && title.includes('AI Detector – Detect ChatGPT'))) title = `${h1} | AIDetector.cx`;
      titles.forEach(el => el.remove()); const titleEl = document.createElement('title'); titleEl.textContent = title; document.head.append(titleEl);
      const descriptions = [...document.querySelectorAll('meta[name="description"]')]
        .map(el => el.getAttribute('content')?.trim()).filter(Boolean);
      // RouteMeta supplies a generic fallback, but page-specific metadata is authoritative.
      if (expectedDescription && !descriptions.includes(expectedDescription)) throw new Error(`Missing dedicated route description: ${pathname}`);
      const description = expectedDescription || descriptions.filter(value => !value.includes('Explore AIDetector.cx tools, guidance and resources for content integrity.')).at(-1)
        || descriptions.at(-1)
        || `${h1}. Explore AIDetector.cx tools, guidance and resources for content integrity.`;
      if (['/ai-image-detector', '/ai-video-detector', '/plagiarism-checker', '/ai-checker-for-bloggers'].includes(pathname) && description.includes('Explore AIDetector.cx tools, guidance and resources for content integrity.')) {
        throw new Error(`Generic fallback metadata on public page: ${pathname}`);
      }
      setMeta('description', description);
      // Social crawlers read the saved HTML, not React's later client-side head updates.
      // Explicitly serialize route-specific Open Graph and Twitter metadata into each prerender.
      const canonicalUrl = 'https://aidetector.cx' + pathname;
      const africa = ['/african-language-ai-detector', '/igbo-ai-detector', '/yoruba-ai-detector', '/hausa-ai-detector', '/pidgin-ai-detector', '/swahili-ai-detector','/amharic-ai-detector','/zulu-ai-detector','/afrikaans-ai-detector','/xhosa-ai-detector','/somali-ai-detector','/luganda-ai-detector','/kinyarwanda-ai-detector'].includes(pathname);
      if (africa) {
        const link = document.querySelector('#check a[href="/#detector-input"]');
        if (!link || document.querySelector('#check textarea')) {
          throw new Error('Expected a homepage detector link instead of an embedded editor');
        }
        // Vite injects a loopback URL when loading the lazy route stylesheet.
        for (const link of document.querySelectorAll('link[rel="stylesheet"][href]')) {
          const href = new URL(link.href);
          if (href.origin === location.origin && href.pathname.startsWith('/assets/')) {
            link.setAttribute('href', href.pathname + href.search);
          }
        }
        // Keep this page's graph in place of the static homepage application markup.
        document.querySelectorAll('script[type="application/ld+json"]').forEach(tag => {
          const schema = JSON.parse(tag.textContent);
          if (schema['@type'] === 'WebApplication' && schema.url === 'https://aidetector.cx/') tag.remove();
        });
      }
      if (pathname === '/igbo-ai-detector') {
        const fallback = document.createElement('noscript');
        fallback.innerHTML = '<style>.ig-example[hidden]{display:block!important}.ig-tabs,.ig-copy{display:none}</style>';
        document.head.append(fallback);
      }
      if (['/pidgin-ai-detector','/swahili-ai-detector','/amharic-ai-detector','/zulu-ai-detector','/afrikaans-ai-detector','/xhosa-ai-detector','/somali-ai-detector','/luganda-ai-detector','/kinyarwanda-ai-detector'].includes(pathname)) {
        const fallback = document.createElement('noscript');
        fallback.innerHTML = '<style>.pcm-panel[hidden]{display:block!important}.pcm-controls,.pcm-copy{display:none}</style>';
        document.head.append(fallback);
      }
      if (pathname === '/hausa-ai-detector') {
        const fallback = document.createElement('noscript');
        fallback.innerHTML = '<style>.ha-example[hidden]{display:block!important}.ha-controls,.ha-copy{display:none}</style>';
        document.head.append(fallback);
      }
      if (pathname === '/yoruba-ai-detector') {
        const fallback = document.createElement('noscript');
        fallback.innerHTML = '<style>.yo-example[hidden]{display:block!important}.yo-controls,.yo-copy{display:none}</style>';
        document.head.append(fallback);
      }
      const existingOgImage = document.querySelector('meta[property="og:image"]')?.getAttribute('content')?.trim();
      const ogImage = pathname === '/detector' ? 'https://aidetector.cx/brand/ai-paper-checker.png'
        : africa ? 'https://aidetector.cx/images' + pathname + '.webp'
        : pathname === '/ai-checker-for-bloggers'
        ? 'https://aidetector.cx/AI%20Checker%20For%20Bloggers.jpg'
        : pathname === '/'
          ? (existingOgImage || 'https://aidetector.cx/brand/aidetector-home-og.webp')
          : (existingOgImage && !existingOgImage.includes('aidetector-home-og.webp')
            ? existingOgImage
            : 'https://aidetector.cx/brand/aidetector-icon.png');
      setMeta('og:title', title, 'property');
      setMeta('og:description', description, 'property');
      setMeta('og:type', 'website', 'property');
      setMeta('og:url', canonicalUrl, 'property');
      setMeta('og:image', ogImage, 'property');
      setMeta('og:site_name', 'AIDetector.cx', 'property');
      setMeta('twitter:card', 'summary_large_image');
      setMeta('twitter:title', title);
      setMeta('twitter:description', description);
      setMeta('twitter:image', ogImage);
      setMeta('robots', africa
        ? 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
        : 'index, follow, max-image-preview:large');
      document.querySelectorAll('link[rel="canonical"]').forEach(el => el.remove());
      const canonical = document.createElement('link');
      canonical.rel = 'canonical';
      canonical.href = canonicalUrl;
      canonical.setAttribute('data-rh', 'true');
      document.head.append(canonical);
      // Drop absolute preload hints injected by lazy imports on the build's local preview server.
      for (const link of document.head.querySelectorAll('link[rel="modulepreload"][href]')) {
        if (link.getAttribute('href').startsWith(location.origin + '/')) link.remove();
      }
      // Transient overlays do not belong in a saved anonymous page.
      document.querySelectorAll('[role="dialog"], [data-sonner-toaster]').forEach(el => el.remove());
      return '<!DOCTYPE html>\n' + document.documentElement.outerHTML;
    }, {pathname, expectedDescription: dedicatedDescriptions[pathname]});
    const directory = path.join(dist, 'prerender', pathname === '/' ? 'home' : pathname.slice(1));
    await mkdir(directory, {recursive:true});
    await writeFile(path.join(directory, 'index.html'), html);
    if (pathname === '/luganda-ai-detector' && process.env.VERCEL_ENV === 'preview') {
      const { reviewLuganda } = await import('./review-luganda-preview.mjs');
      await reviewLuganda(page, dist, browserErrors);
    }
    if (pathname === '/kinyarwanda-ai-detector' && process.env.VERCEL_ENV === 'preview') {
      const { reviewKinyarwanda } = await import('./review-kinyarwanda-preview.mjs');
      await reviewKinyarwanda(page, dist, browserErrors);
    }
    if (pathname === '/somali-ai-detector' && process.env.VERCEL_ENV === 'preview') {
      const { reviewSomali } = await import('./review-somali-preview.mjs');
      await reviewSomali(page, dist, browserErrors);
    }
    if (pathname === '/xhosa-ai-detector' && process.env.VERCEL_ENV === 'preview') {
      const { reviewXhosa } = await import('./review-xhosa-preview.mjs');
      await reviewXhosa(page, dist, browserErrors);
    }
    if (pathname === '/afrikaans-ai-detector' && process.env.VERCEL_ENV === 'preview') {
      const { reviewAfrikaans } = await import('./review-afrikaans-preview.mjs');
      await reviewAfrikaans(page, dist, browserErrors);
    }
    if (pathname === '/zulu-ai-detector' && process.env.VERCEL_ENV === 'preview') {
      const { reviewZulu } = await import('./review-zulu-preview.mjs');
      await reviewZulu(page, dist, browserErrors);
    }
    if (pathname === '/amharic-ai-detector' && process.env.VERCEL_ENV === 'preview') {
      const { reviewAmharic } = await import('./review-amharic-preview.mjs');
      await reviewAmharic(page, dist, browserErrors);
    }
    if (pathname === '/swahili-ai-detector' && process.env.VERCEL_ENV === 'preview') {
      const { reviewSwahili } = await import('./review-swahili-preview.mjs');
      await reviewSwahili(page, dist, browserErrors);
    }
    if (pathname === '/pidgin-ai-detector' && process.env.VERCEL_ENV === 'preview') {
      const { reviewPidgin } = await import('./review-pidgin-preview.mjs');
      await reviewPidgin(page, dist, browserErrors);
    }
    if (pathname === '/hausa-ai-detector' && process.env.VERCEL_ENV === 'preview') {
      const { reviewHausa } = await import('./review-hausa-preview.mjs');
      await reviewHausa(page, dist, browserErrors);
    }
    if (pathname === '/yoruba-ai-detector' && process.env.VERCEL_ENV === 'preview') {
      const { reviewYoruba } = await import('./review-yoruba-preview.mjs');
      await reviewYoruba(page, dist, browserErrors);
    }
    if (pathname === '/igbo-ai-detector' && process.env.VERCEL_ENV === 'preview') {
      const { reviewIgbo } = await import('./review-igbo-preview.mjs');
      await reviewIgbo(page, dist, browserErrors);
    }
    if (pathname === '/african-language-ai-detector' && process.env.VERCEL_ENV === 'preview') {
      const { reviewAfricaPreview } = await import('./review-africa-preview.mjs');
      await reviewAfricaPreview(page, dist, browserErrors);
    }
    await context.close();
    console.log(`Prerendered ${pathname}`);
  }
  let next = 0;
  // Run one Chromium page at a time on Vercel's 2-core builder. Reliability is more important than parallelism here.
  await Promise.all(Array.from({length:1}, async () => {
    while (next < paths.length) {
      const pathname = paths[next++];
      // Each language review opens a second page and captures multiple viewports.
      // Isolate Chromium state between preview reviews. Never skip assertions.
      const review = process.env.VERCEL_ENV === 'preview' && pathname.endsWith('-ai-detector');
      if (review) await resetPrerenderBrowser();
      try {
        await renderPage(pathname);
      } catch (error) {
        if (!review || error.name !== 'TimeoutError' || !error.message.includes('page.goto:')) {
          throw new Error(`Prerender failed for ${pathname}: ${error.message}`, {cause:error});
        }
        console.warn('[preview-review] Retrying navigation with fresh Chromium:', pathname);
        await resetPrerenderBrowser();
        await renderPage(pathname);
      }
    }
  }));
  // Produce an independent, metadata-neutral client entry. Parse without executing scripts.
  const shellPage = await browser.newPage();
  try {
    const appShell = await shellPage.evaluate(source => {
      const doc = new DOMParser().parseFromString(source, 'text/html');
      const root = doc.getElementById('root');
      if (!root || root.innerHTML.trim() || !doc.querySelector('script[type="module"][src]')) {
        throw new Error('Expected an empty compiled application entry with a module script');
      }
      doc.querySelectorAll('title, link[rel="canonical"], meta[name="description"], meta[name="robots"], meta[property^="og:"], meta[name^="twitter:"], script[type="application/ld+json"]').forEach(el => el.remove());
      const title = doc.createElement('title');
      title.textContent = 'AIDetector.cx';
      doc.head.append(title);
      return '<!DOCTYPE html>\n' + doc.documentElement.outerHTML;
    }, builtEntry);
    await writeFile(path.join(dist, 'app-shell.html'), appShell);
    // Preserve the empty SPA mount and compiled assets; only the exact route's initial metadata differs.
    for (const [route, metadata] of routeShellMetadata) {
      const html = await shellPage.evaluate(({source, metadata}) => {
        const doc = new DOMParser().parseFromString(source, 'text/html');
        doc.title = metadata.title;
        if (metadata.noindex) {
          const robots = doc.createElement('meta');
          robots.name = 'robots'; robots.content = 'noindex, follow';
          // Helmet owns this tag after the application mounts and during client navigation.
          robots.setAttribute('data-rh', 'true');
          doc.head.append(robots);
        }
        return '<!DOCTYPE html>\n' + doc.documentElement.outerHTML;
      }, {source: appShell, metadata});
      const destination = path.join(dist, routeShellDestination(route));
      await mkdir(path.dirname(destination), {recursive: true});
      await writeFile(destination, html);
    }
  } finally {
    await shellPage.close();
  }
  // Vercel serves the physical root index before rewrites.
  await writeFile(path.join(dist, 'index.html'), await readFile(path.join(dist, 'prerender/home/index.html')));
  // Exercise the actual saved HTML in a fresh browser context. Block one
  // optional import, never submit content or contact external services.
  const testContext = await browser.newContext({ serviceWorkers: 'block' });
  try {
    const testPage = await testContext.newPage();
    let blocked = false;
    await testPage.route('**/*', route => {
      const url = new URL(route.request().url());
      if (url.origin !== origin || route.request().method() !== 'GET') return route.abort();
      if (/\/HowItWorksSection-[^/]+\.js$/.test(url.pathname)) {
        blocked = true;
        return route.abort('failed');
      }
      return route.continue();
    });
    const checkAnchor = process.env.VERCEL_ENV === 'preview';
    await testPage.goto(origin + (checkAnchor ? '/#detector-input' : '/'), { waitUntil: 'domcontentloaded', timeout: 45000 });
    await testPage.waitForSelector('#root [data-home-section-failed]', { state: 'attached', timeout: 15000 });
    if (checkAnchor) {
      await testPage.waitForFunction(() => {
        const input = document.querySelector('textarea#detector-input');
        const box = input?.getBoundingClientRect();
        return input && input === document.activeElement && box.top < innerHeight && box.bottom > 0 &&
          document.querySelector('#home-text-tab[aria-pressed="true"]');
      }, undefined, { timeout: 15000 });
      console.log('Verified multilingual link opens the focused homepage text editor.');
    }
    if (!blocked) throw new Error('Did not intercept HowItWorksSection');
    await testPage.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve(true)))));
    await testPage.evaluate(() => {
      const root = document.querySelector('#root');
      const descriptions = document.querySelectorAll('meta[name="description"]');
      const canonicals = document.querySelectorAll('link[rel="canonical"]');
      if (document.querySelectorAll('#root').length !== 1 ||
          !root?.querySelector('h1')?.textContent?.trim() ||
          !root.textContent.includes('What is an AI detector?') ||
          root.querySelectorAll('[data-home-section-failed]').length !== 1 ||
          descriptions.length !== 1 || !descriptions[0].content.trim() ||
          canonicals.length !== 1 || canonicals[0].href !== 'https://aidetector.cx/') {
        throw new Error('Homepage content or metadata lost after a failed section import');
      }
    });
    console.log('Verified homepage H1, FAQ, description and canonical with HowItWorksSection blocked.');
  } finally {
    await testContext.close();
  }
} finally {
  await browser?.close();
  await previewServer?.close();
}
