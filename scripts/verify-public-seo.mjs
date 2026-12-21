import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { routeShellMetadata, routeShellDestination } from './route-shell-metadata.mjs';
const dedicatedDescriptions = JSON.parse(await readFile('src/data/public-page-descriptions.json', 'utf8'));
const xml = await readFile('dist/sitemap.xml', 'utf8');
const urls = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(([,url]) => url);
assert.equal(new Set(urls).size, urls.length, 'Duplicate sitemap URLs');
const robots = await readFile('dist/robots.txt', 'utf8');
assert(robots.includes('Sitemap: https://aidetector.cx/sitemap-index.xml'), 'robots.txt must advertise the full sitemap index');
const llms = await readFile('dist/llms.txt', 'utf8');
assert(llms.startsWith('# AIDetector.cx'), 'llms.txt must identify AIDetector.cx');
for (const route of ['/detector', '/humanizer', '/plagiarism-checker', '/seo-assistant', '/ai-image-detector', '/ai-video-detector', '/api/docs', '/guides', '/research']) {
  assert(llms.includes(`https://aidetector.cx${route}`), `llms.txt missing key public resource: ${route}`);
}
const sitemapIndex = await readFile('dist/sitemap-index.xml', 'utf8');
for (const [, url] of sitemapIndex.matchAll(/<loc>(.*?)<\/loc>/g)) {
  assert.equal(new URL(url).origin, 'https://aidetector.cx', `Non-canonical sitemap-index URL: ${url}`);
}
for (const file of ['sitemap.xml', 'sitemap-guides.xml', 'sitemap-research.xml', 'sitemap-comparisons.xml', 'sitemap-blog.xml']) {
  assert(sitemapIndex.includes(`<loc>https://aidetector.cx/${file}</loc>`), `Missing sitemap index entry: ${file}`);
  await readFile(path.join('dist', file), 'utf8');
}
const config = JSON.parse(await readFile('vercel.json', 'utf8'));
const redirectSources = new Set((config.redirects || []).map(({source}) => source));
assert(config.headers.some(h => h.source === '/promo/promo-captions.vtt' && h.headers?.some(v => v.key === 'X-Robots-Tag' && v.value === 'noindex')), 'Promo captions must remain accessible but excluded from search indexing');
assert(!redirectSources.has('/promo/promo-captions.vtt'), 'Promo captions must not redirect');
assert((await readFile('dist/promo/promo-captions.vtt', 'utf8')).startsWith('WEBVTT'), 'Promo captions must remain a valid WebVTT asset');
assert.equal(config.trailingSlash, false, 'Canonical URLs must remove trailing slashes');
for (const source of ['/index.html', '/prerender/home', '/prerender/home/index.html']) {
  assert(config.redirects.some(r => r.source === source && r.destination === '/' && r.permanent === true), `Homepage alias must permanently redirect to /: ${source}`);
}
for (const source of ['/tools/12', '/tools/4', '/tools/2']) {
  assert(config.redirects.some(r => r.source === source && r.destination === '/tools' && r.permanent === true), `Broken legacy tool redirect: ${source}`);
}
const templateRewriteIndex = config.rewrites.findIndex(r => r.source === '/essay-studio/templates');
const dynamicEssayRewriteIndex = config.rewrites.findIndex(r => r.source === '/essay-studio/:essayId');
assert(templateRewriteIndex >= 0 && (dynamicEssayRewriteIndex < 0 || templateRewriteIndex < dynamicEssayRewriteIndex), 'Essay Templates rewrite must precede the dynamic essay route');
const sitemapFiles = ['sitemap.xml', 'sitemap-guides.xml', 'sitemap-research.xml', 'sitemap-comparisons.xml', 'sitemap-blog.xml'];
const allSitemapUrls = [];
for (const file of sitemapFiles) {
  const sitemapXml = await readFile(path.join('dist', file), 'utf8');
  for (const [, url] of sitemapXml.matchAll(/<loc>(.*?)<\/loc>/g)) {
    const parsed = new URL(url);
    assert.equal(parsed.origin, 'https://aidetector.cx', `Non-canonical sitemap host/protocol in ${file}: ${url}`);
    assert(parsed.pathname === '/' || !parsed.pathname.endsWith('/'), `Non-canonical trailing slash in ${file}: ${url}`);
    assert(!redirectSources.has(parsed.pathname), `Redirecting URL included in ${file}: ${url}`);
    allSitemapUrls.push(url);
  }
}
assert(allSitemapUrls.includes('https://aidetector.cx/guides/does-google-penalize-ai-generated-content'), 'Google AI-content guide missing from the guide sitemap');
assert(urls.includes('https://aidetector.cx/detector'), 'Detector page missing from the primary sitemap');
assert(urls.includes('https://aidetector.cx/plagiarism-checker'), 'Plagiarism checker missing from the primary sitemap');
assert(urls.includes('https://aidetector.cx/'), 'Homepage missing from the primary sitemap');

// Search Console legacy 404s: exact redirects to existing routes, not duplicate pages.
for (const [source, destination] of [
  ['/blog/how-our-ai-detector-works', '/guides/how-ai-detection-works'],
  ['/verified-authorship', '/authorship'],
  ['/compare', '/tools/compare'],
  ['/ai-detector', '/'],
]) {
  assert.equal(config.redirects.filter(r => r.source === source).length, 1, `Expected one legacy redirect: ${source}`);
  assert(config.redirects.some(r => r.source === source && r.destination === destination && r.permanent === true), `Missing permanent legacy redirect: ${source}`);
  assert(!config.rewrites.some(r => r.source === source), `Legacy URL must not have a rewrite: ${source}`);
  assert(!redirectSources.has(destination), `Legacy redirect chain: ${destination}`);
  const target = config.rewrites.find(r => r.source === destination);
  assert(target, `Missing destination rewrite: ${destination}`);
  await readFile(path.join('dist', target.destination), 'utf8');
  assert(!allSitemapUrls.includes('https://aidetector.cx' + source), `Legacy URL in sitemap: ${source}`);
}

async function listTextFiles(directory) {
  const entries = await readdir(directory, {withFileTypes: true});
  const files = [];
  for (const entry of entries) {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await listTextFiles(fullPath));
    else if (/\.(?:tsx?|jsx?|html|json|xml|md|txt|css)$/i.test(entry.name)) files.push(fullPath);
  }
  return files;
}
const sourceFiles = ['index.html', ...await listTextFiles('src'), ...await listTextFiles('public')];
const redirectPaths = [...redirectSources].filter(source => !source.includes(':') && !source.includes('*'));
const redirectLinkPattern = redirectPaths.length
  ? new RegExp(String.raw`(?:to|href)\s*[:=]\s*["'](?:https?:\/\/(?:www\.)?aidetector\.cx)?(?:${redirectPaths.join('|')})(?:[?#"'])`)
  : null;
const redirectingLinkFiles = [];
for (const file of sourceFiles) {
  const source = await readFile(file, 'utf8');
  assert(!/https?:\/\/www\.aidetector\.cx/i.test(source), `Non-canonical www host reference in ${file}`);
  assert(!/http:\/\/aidetector\.cx/i.test(source), `Insecure absolute internal URL in ${file}`);
  if (redirectLinkPattern?.test(source)) redirectingLinkFiles.push(file);
}
assert.equal(redirectingLinkFiles.length, 0, `Internal links point to redirecting paths in:\n${redirectingLinkFiles.join('\n')}`);
const embedHtml = await readFile('dist/prerender/embed/index.html', 'utf8');
assert(embedHtml.includes('Free AI detector widget for your website'), 'Embed distribution page must prerender its main heading');
assert(embedHtml.includes('https://aidetector.cx/embed/widget'), 'Embed page must preview the isolated widget endpoint');
assert(config.rewrites.some(r => r.source === '/embed' && r.destination === '/prerender/embed/index.html'), 'Embed distribution page missing dedicated prerender');
assert(config.rewrites.some(r => r.source === '/embed/widget' && r.destination === '/app-shell.html'), 'Standalone widget endpoint missing SPA route');
assert(config.headers.some(h => h.source === '/embed/widget' && h.headers?.some(v => v.key === 'X-Robots-Tag' && v.value === 'noindex, nofollow')), 'Widget endpoint must remain excluded from indexing');


assert(urls.includes('https://aidetector.cx/embed'), 'Embed page missing from public sitemap');
assert(urls.includes('https://aidetector.cx/sitemap'), 'HTML sitemap page missing from public sitemap');
assert(config.rewrites.some(r => r.source === '/sitemap' && r.destination === '/prerender/sitemap/index.html'), 'HTML sitemap must have a dedicated prerender rewrite');
assert(config.redirects?.some(r => r.source === '/all-pages' && r.destination === '/sitemap' && r.permanent === true), 'Legacy all-pages URL must redirect to the canonical HTML sitemap');
assert(config.redirects?.some(r => r.source === '/directory' && r.destination === '/sitemap' && r.permanent === true), 'Legacy directory URL must redirect to the canonical HTML sitemap');
const sitemapHtml = await readFile('dist/prerender/sitemap/index.html', 'utf8');
assert(sitemapHtml.includes('AIDetector.cx HTML Sitemap'), 'HTML sitemap must prerender its main heading');
assert(sitemapHtml.includes('/sitemap-index.xml'), 'HTML sitemap must link to the XML sitemap index');

assert(urls.includes('https://aidetector.cx/login'), 'Login page missing from public sitemap');
assert(config.rewrites.some(r => r.source === '/login' && r.destination === '/prerender/login/index.html'), 'Login page missing dedicated prerender');
assert(!config.headers.some(h => ['/login', '/login/:path*'].includes(h.source) && h.headers?.some(v => v.key === 'X-Robots-Tag' && v.value.includes('noindex'))), 'Login page must not receive an HTTP noindex header');
assert(!allSitemapUrls.includes('https://aidetector.cx/services/ai-consulting'), 'Retired AI Consulting URL must not appear in any sitemap');
assert(config.redirects?.some(r => r.source === '/services/ai-consulting' && r.destination === '/services' && r.permanent === true), 'Retired AI Consulting URL must permanently redirect to Services');
assert(!config.redirects?.some(r => r.source === '/services'), 'Canonical Services page must not redirect');
assert(urls.includes('https://aidetector.cx/services'), 'Canonical Services page missing from sitemap');
assert(config.rewrites.some(r => r.source === '/services' && r.destination === '/prerender/services/index.html'), 'Services must have a dedicated prerender rewrite');
assert(!config.rewrites.some(r => r.source === '/services/ai-consulting'), 'Retired AI Consulting must not have a rewrite');
assert(!allSitemapUrls.includes('https://aidetector.cx/services/conversion-optimization'), 'Retired Conversion Optimization URL must not appear in any sitemap');
assert(config.redirects?.some(r => r.source === '/services/conversion-optimization' && r.destination === '/services' && r.permanent === true), 'Retired Conversion Optimization URL must permanently redirect to Services');
assert(!config.rewrites.some(r => r.source === '/services/conversion-optimization'), 'Retired Conversion Optimization must not have a rewrite');
assert(urls.includes('https://aidetector.cx/reports/shared'), 'Shared reports feature page missing from sitemap');
assert(config.rewrites.some(r => r.source === '/reports/shared' && r.destination === '/prerender/reports/shared/index.html'), 'Shared reports page missing dedicated prerender');
assert(config.headers.some(h => h.source === '/reports/:reportId/collaborate' && h.headers?.some(v => v.key === 'X-Robots-Tag' && v.value.includes('noindex'))), 'Individual collaboration reports must remain noindex');
for (const [oldPath, newPath] of [['/image-detector', '/ai-image-detector']]) {
  assert(config.redirects?.some(r => r.source === oldPath && r.destination === newPath && r.permanent === true), `Missing permanent redirect ${oldPath}`);
}
// Old video-study links must permanently redirect to the registered canonical destinations.
for (const [oldPath, newPath] of [
  ['/content-hub', '/research'],
  ['/guides/authentic-video-false-positives', '/studies/authentic-video-false-positives'],
]) {
  assert(config.redirects?.some(r => r.source === oldPath && r.destination === newPath && r.permanent === true), `Missing canonical redirect: ${oldPath}`);
  assert(!urls.includes('https://aidetector.cx' + oldPath), `Legacy URL must not be in sitemap: ${oldPath}`);
  assert(urls.includes('https://aidetector.cx' + newPath), `Canonical destination missing from sitemap: ${newPath}`);
  assert(!config.rewrites.some(r => r.source === oldPath), `Legacy redirect must not serve a 200 rewrite: ${oldPath}`);
}
// SEMrush legacy article URLs: exact permanent redirects, never duplicate indexable pages.
for (const [source, destination] of [
  ['/best-ai-detector', '/guides/best-ai-detector'],
  ['/blog/ai-detection-accuracy-tests', '/research/ai-detection-accuracy-tests'],
  ['/blog/best-ai-detector', '/guides/best-ai-detector'],
  ['/blog/chatgpt-detector-comparison', '/comparisons/chatgpt-detector-comparison'],
  ['/blog/gpt-5-vs-gemini-detection', '/research/gpt-5-vs-gemini-detection'],
  ['/research/false-positive-analysis', '/research/avoid-false-positives-institutional-ai-detectors'],
  ['/ai-detection-accuracy-tests', '/research/ai-detection-accuracy-tests'],
  ['/blog/how-ai-detection-works', '/guides/how-ai-detection-works'],
  ['/guides/multilingual-detection-guide', '/research/language-benchmark-overview'],
]) {
  assert.equal(config.redirects.filter(r => r.source === source).length, 1, `Expected exactly one redirect for ${source}`);
  assert(config.redirects.some(r => r.source === source && r.destination === destination && r.permanent === true), `Missing permanent article redirect: ${source}`);
  assert(!config.rewrites.some(r => r.source === source), `Legacy article must not have a rewrite: ${source}`);
  assert(!redirectSources.has(destination), `Article redirect chain: ${destination}`);
  assert(allSitemapUrls.includes('https://aidetector.cx' + destination), `Canonical article missing from sitemap: ${destination}`);
  assert(config.rewrites.some(r => r.source === destination && r.destination === `/prerender${destination}/index.html`), `Canonical article must have a prerender: ${destination}`);
  await readFile(`dist/prerender${destination}/index.html`, 'utf8');
}
// Search Console reported legacy and alternate URLs for these exact landing pages.
// Expose one canonical page, never a second public URL for its generated HTML.
const gscReportedDestinations = [
  '/research/gpt-5-vs-gemini-detection',
  '/research/avoid-false-positives-institutional-ai-detectors',
  '/research/ai-detection-accuracy-tests',
  '/research/why-we-rejected-llm-only-ai-detection',
  '/guides/words-that-trigger-ai-detection',
  '/guides/understanding-ai-detection-scores',
  '/ai-checker-for-bloggers',
];
const gscRetiredPaths = new Set([
  '/blog/gpt-5-vs-gemini-detection',
  '/research/false-positive-analysis',
  '/ai-detection-accuracy-tests',
  '/blog/ai-detection-accuracy-tests',
]);
for (const pathname of gscReportedDestinations) {
  const canonical = 'https://aidetector.cx' + pathname;
  assert(urls.includes(canonical), `Reported canonical page missing from sitemap: ${pathname}`);
  assert(!redirectSources.has(pathname), `Reported canonical page redirects: ${pathname}`);
  const rewrites = config.rewrites.filter(r => r.source === pathname);
  assert.equal(rewrites.length, 1, `Expected one rewrite for ${pathname}`);
  assert.equal(rewrites[0].destination, `/prerender${pathname}/index.html`);
  for (const source of [`/prerender${pathname}`, `/prerender${pathname}/index.html`]) {
    gscRetiredPaths.add(source);
    const rules = config.redirects.filter(r => r.source === source);
    assert.equal(rules.length, 1, `Expected one generated-HTML alias redirect: ${source}`);
    assert.equal(rules[0].destination, pathname, `Generated-HTML alias must point directly to its canonical page: ${source}`);
    assert.equal(rules[0].permanent, true, `Generated-HTML alias must redirect permanently: ${source}`);
    assert(!config.rewrites.some(r => r.source === source), `Generated-HTML alias must not serve a public rewrite: ${source}`);
  }
  const pageHtml = await readFile(path.join('dist', rewrites[0].destination), 'utf8');
  assert.equal((pageHtml.match(/<h1\b/gi) || []).length, 1, `Missing or duplicate heading on ${pathname}`);
  assert(!/name="robots"[^>]*noindex/i.test(pageHtml), `Reported canonical page is noindex: ${pathname}`);
}
for (const url of allSitemapUrls) {
  const parsed = new URL(url);
  assert(!gscRetiredPaths.has(parsed.pathname), `Reported legacy or generated-HTML URL in sitemap: ${url}`);
  if (gscReportedDestinations.includes(parsed.pathname) || parsed.pathname === '/') {
    assert(!parsed.search && !parsed.hash, `Reported page has a noncanonical sitemap variant: ${url}`);
  }
}
// Check actual exported hyperlinks as well as source files. Dynamic article cards
// and rich-text content must not send crawlers back through these legacy redirects.
// Functional sample and affiliate query strings on clean canonical paths stay valid.
for (const url of urls) {
  const rewrite = config.rewrites.find(r => r.source === new URL(url).pathname);
  const html = await readFile(path.join('dist', rewrite.destination), 'utf8');
  for (const [, href] of html.matchAll(/<a\b[^>]*\bhref="([^"]*)"/gi)) {
    let target;
    try { target = new URL(href, url); } catch { continue; }
    if (!['aidetector.cx', 'www.aidetector.cx'].includes(target.hostname)) continue;
    const pathname = target.pathname.replace(/\/+$/, '') || '/';
    assert(!gscRetiredPaths.has(pathname), `Rendered internal link to reported legacy URL in ${url}: ${href}`);
    if (gscReportedDestinations.includes(pathname)) {
      assert.equal(target.origin, 'https://aidetector.cx', `Noncanonical origin in rendered link from ${url}: ${href}`);
      assert.equal(target.pathname, pathname, `Noncanonical trailing slash in rendered link from ${url}: ${href}`);
    }
  }
}
// Guard against soft-404 regressions without disabling legitimate feature-controlled pages.
assert(!config.rewrites.some(r => r.source.includes('((?!assets/')), 'Blanket SPA rewrite can cause soft 404s');
// Unknown URLs must receive Vercel's static HTTP 404 page instead of the homepage shell.
const notFoundHtml = await readFile('dist/404.html', 'utf8');
assert(/<title>Page Not Found \| AIDetector\.cx<\/title>/.test(notFoundHtml), 'Missing branded static 404 page');
assert(/<h1[^>]*>Page not found<\/h1>/i.test(notFoundHtml), 'Static 404 page must have a clear heading');
assert(/name="robots" content="noindex, nofollow"/.test(notFoundHtml), 'Static 404 page must be noindex');
assert(!config.rewrites.some(r => r.source === '/essay-template/:slug'), 'Unpublished Essay Template detail route must not rewrite to the SPA');
assert(!config.rewrites.some(r => r.source === '/marketplace/:id'), 'Feature-gated Marketplace detail route must not rewrite to the SPA');
for (const route of ['/marketplace']) {
  assert(!config.rewrites.some(r => r.source === route), `Unpublished feature-gated route must return Vercel HTTP 404: ${route}`);
}
assert(!config.rewrites.some(r => r.source === '/:hub/:slug'), 'Generic article hub rewrite is too broad');
for (const source of ['/essay-template/:path*', '/marketplace', '/marketplace/:path*']) {
  assert(config.headers.some(h => h.source === source && h.headers?.some(v => v.key === 'X-Robots-Tag' && v.value === 'noindex, follow')), `Missing unpublished-route noindex protection: ${source}`);
}

for (const route of ['/seo-assistant', '/essay-studio/:essayId', '/essay-studio/:essayId/:phase']) {
  assert(config.rewrites.some(r => r.source === route), `Missing registered application route: ${route}`);
}
for (const route of ['/seo-dashboard', '/technical-seo', '/keyword-research', '/link-building']) {
  assert(config.redirects.some(r => r.source === route && r.destination === '/seo-assistant' && r.permanent === true), `Missing permanent SEO retirement redirect: ${route}`);
  assert(!config.rewrites.some(r => r.source === route), `Retired SEO route must not rewrite to the SPA: ${route}`);
}
assert(config.rewrites.some(r => r.source === '/tools/ollama'), 'Missing valid tool directory route');
assert(config.rewrites.some(r => r.source === '/ai-tools/ollama'), 'Missing valid tool alias route');
assert(!config.rewrites.some(r => ['/tools/:id', '/ai-tools/:id'].includes(r.source)), 'Generic tool routes can cause soft 404s');
assert(!config.rewrites.some(r => r.source === '/tools/nonexistent-tool-seo-test'), 'Unknown tool unexpectedly routed');
assert(!config.rewrites.some(r => ['/blog/:slug', '/guides/:slug', '/research/:slug', '/comparisons/:slug'].includes(r.source)), 'Unpublished or nonexistent articles must not return the generic SPA shell');
assert(!config.rewrites.some(r => r.source === '/:hub/:slug'), 'Generic article hub rewrite is too broad');

assert(urls.includes('https://aidetector.cx/aeo-optimizer'), 'AEO Optimizer missing from sitemap');
for (const route of ['/research/ai-detection-accuracy-tests', '/research/gpt-5-vs-gemini-detection', '/comparisons/turnitin-vs-aidetector-cx', '/comparisons/chatgpt-detector-comparison', '/guides/best-ai-detector']) {
  assert(urls.includes(`https://aidetector.cx${route}`), `Known indexed-content candidate missing: ${route}`);
  assert(config.rewrites.some(r => r.source === route && r.destination === `/prerender${route}/index.html`), `Known content must have its own prerender: ${route}`);
}
for (const pathname of ['/essay-studio', '/essay-studio/templates', '/reports/shared', '/login']) {
  const url = 'https://aidetector.cx' + pathname;
  assert(urls.includes(url), `Public Essay Studio page missing from sitemap: ${pathname}`);
  const rewrite = config.rewrites.find(entry => entry.source === pathname && entry.destination === `/prerender${pathname}/index.html`);
  assert(rewrite, `Missing dedicated Essay Studio prerender rewrite: ${pathname}`);
  const html = await readFile(path.join('dist', rewrite.destination), 'utf8');
  assert(/<h1\b/.test(html), `Missing rendered Essay Studio heading: ${pathname}`);
  assert(!/name="robots"[^>]*noindex/.test(html), `Public Essay Studio page is noindex: ${pathname}`);
  if (pathname.startsWith('/essay-studio')) assert(html.includes('Essay Studio') || html.includes('Essay Templates'), `Wrong prerender content for ${pathname}`);
  if (pathname === '/essay-studio/templates') assert(/<h1\b[^>]*>[\s\S]*?Template Library[\s\S]*?<\/h1>/i.test(html), 'Essay Templates must render its own Template Library heading');
  if (pathname === '/reports/shared') assert(html.includes('Shared AI Detection Reports') && html.includes('Sign in to access your shared reports'), 'Shared reports prerender must expose public feature copy without private report data');
  if (pathname === '/login') assert(html.includes('Sign in to AIDetector.cx') && html.includes('Log In to AIDetector.cx'), 'Login prerender must expose its public heading and specific metadata');
}

for (const url of urls) {
  const parsed = new URL(url);
  assert.equal(parsed.origin, 'https://aidetector.cx');
  assert(!/^\/(admin|account|dashboard|essay-studio\/|signup|register)(\/|$)/.test(parsed.pathname));
  const rewrite = config.rewrites.find(r => r.source === parsed.pathname);
  assert(rewrite, `Missing rewrite: ${url}`);
  const html = await readFile(path.join('dist', rewrite.destination), 'utf8');
  assert.equal((html.match(/<title>/g) || []).length, 1, `Duplicate title: ${url}`);
  assert.equal((html.match(/rel="canonical"/g) || []).length, 1, `Duplicate canonical: ${url}`);
  const canonicalTag = html.match(/<link\b[^>]*rel="canonical"[^>]*>/i)?.[0];
  assert(canonicalTag?.includes(`href="${url}"`), `Wrong canonical: ${url}`);
  assert(canonicalTag.includes('data-rh="true"'), `Client navigation cannot replace canonical: ${url}`);
  assert(/<h1\b/.test(html), `Missing heading: ${url}`);
  const descriptionTag = html.match(/<meta\b[^>]*name="description"[^>]*>/i)?.[0];
  assert(descriptionTag?.includes('data-rh="true"'), `Missing or unmanaged description: ${url}`);
  const preloads = html.match(/<link\b[^>]*rel="modulepreload"[^>]*>/gi) || [];
  assert(!preloads.some(tag => /\bhref="https?:\/\/(?:localhost|127\.0\.0\.1|\[::1\])(?=[:/"])/i.test(tag)), `Local preview preload leaked into HTML: ${url}`);
  const title = html.match(/<title>([\s\S]*?)<\/title>/)?.[1]?.trim();
  const ogTitle = html.match(/<meta[^>]*property="og:title"[^>]*content="([^"]*)"/)?.[1]
    || html.match(/<meta[^>]*content="([^"]*)"[^>]*property="og:title"/)?.[1];
  const twitterTitle = html.match(/<meta[^>]*name="twitter:title"[^>]*content="([^"]*)"/)?.[1]
    || html.match(/<meta[^>]*content="([^"]*)"[^>]*name="twitter:title"/)?.[1];
  const description = html.match(/<meta[^>]*name="description"[^>]*content="([^"]*)"/)?.[1]
    || html.match(/<meta[^>]*content="([^"]*)"[^>]*name="description"/)?.[1];
  const ogDescription = html.match(/<meta[^>]*property="og:description"[^>]*content="([^"]*)"/)?.[1]
    || html.match(/<meta[^>]*content="([^"]*)"[^>]*property="og:description"/)?.[1];
  const twitterDescription = html.match(/<meta[^>]*name="twitter:description"[^>]*content="([^"]*)"/)?.[1]
    || html.match(/<meta[^>]*content="([^"]*)"[^>]*name="twitter:description"/)?.[1];
  assert(title && ogTitle === title && twitterTitle === title, `Social title does not match page title: ${url}`);
  if (parsed.pathname === '/') {
    assert.equal(title.replaceAll('&amp;', '&'), 'AI Detector: Free AI Checker For ChatGPT, Gemini & GPT-6.3', 'Homepage title must match the approved SEO title');
  }
  if (parsed.pathname === '/services') {
    assert.equal(title.replaceAll('&amp;', '&'), 'Products & Services | AI Detection, Writing & SEO Tools | AIDetector.cx', 'Services must expose its own SEO title');
    assert(html.includes('Tools for writing, originality, and content intelligence'), 'Services must render the product catalogue');
  }
  assert(description && ogDescription === description && twitterDescription === description, `Social description does not match page description: ${url}`);
  if (url === 'https://aidetector.cx/') {
    assert.equal(description.replaceAll('&amp;', '&'), 'AI detector & Free AI checker for ChatGPT (GPT-6.3), Gemini and Claude. Get dual detection modes, 19+ languages and explainable sentence-level results.', 'Homepage description must match the approved SEO description');
  }
  assert(/property="og:image"/.test(html) && /name="twitter:image"/.test(html), `Missing social image metadata: ${url}`);
  if (parsed.pathname === '/ai-checker-for-bloggers') {
    assert(html.includes('https://aidetector.cx/AI%20Checker%20For%20Bloggers.jpg'), 'Bloggers page must retain its page-specific social image');
  }
  if (['/', '/ai-image-detector', '/ai-video-detector', '/plagiarism-checker', '/ai-checker-for-bloggers'].includes(parsed.pathname)) {
    assert(!html.includes('Explore AIDetector.cx tools, guidance and resources for content integrity.'), `Generic SEO description: ${url}`);
  }
  if (parsed.pathname === '/seo-assistant') {
    assert(html.includes('SEO Writing Assistant'), 'SEO Assistant must expose a specific SEO title');
    assert(html.includes('Review keyword usage, readability, headings and content integrity'), 'Missing SEO Assistant description');
    assert(!html.includes('SEO Assistant. Explore AIDetector.cx tools, guidance and resources for content integrity.'), 'Generic SEO Assistant metadata');
  }
  if (parsed.pathname === '/ai-checker-for-bloggers') {
    assert(html.includes('<title>AI Checker for Bloggers: Scan &amp; Optimize Content for SEO</title>') || html.includes('<title>AI Checker for Bloggers: Scan & Optimize Content for SEO</title>'), 'Incorrect Bloggers SEO title');
    assert(html.includes('Scan, detect, and fully optimize your blog posts for SEO in one click.'), 'Missing Bloggers SEO description');
  }
  assert(!/name="robots"[^>]*noindex/.test(html), `Noindex: ${url}`);
  // Allow only the approved publisher's exact AdSense loader; reject any other global ad script.
  const approvedAdSenseLoader = /<script\s+async(?:=""|="async")?\s+src="https:\/\/pagead2\.googlesyndication\.com\/pagead\/js\/adsbygoogle\.js\?client=ca-pub-6001480370836006"\s+crossorigin="anonymous"\s*><\/script>/g;
  const approvedAdSenseMatches = html.match(approvedAdSenseLoader) || [];
  assert(approvedAdSenseMatches.length <= 1 && !/pagead2\.googlesyndication\.com/.test(html.replace(approvedAdSenseLoader, '')), `Global ad script: ${url}`);
}
// Explicitly check distinct metadata for public pages previously classified as duplicates.
const flaggedPaths = [
  '/research/ai-detection-accuracy-tests',
  '/research/gpt-5-vs-gemini-detection',
  '/comparisons/turnitin-vs-aidetector-cx',
  '/comparisons/chatgpt-detector-comparison',
  '/guides/does-google-penalize-ai-generated-content',
];
const flaggedTitles = new Set();
const flaggedDescriptions = new Set();
for (const pathname of flaggedPaths) {
  const target = 'https://aidetector.cx' + pathname;
  assert(urls.includes(target), 'Known public article missing from sitemap: ' + pathname);
  const rewrite = config.rewrites.find(entry => entry.source === pathname);
  assert(rewrite && rewrite.destination.startsWith('/prerender/'), 'Missing article prerender: ' + pathname);
  const articleHtml = await readFile(path.join('dist', rewrite.destination), 'utf8');
  const title = articleHtml.split('<title>')[1]?.split('</title>')[0]?.trim();
  const description = articleHtml.match(/<meta[^>]*name="description"[^>]*content="([^"]+)"/)?.[1]?.trim()
    || articleHtml.match(/<meta[^>]*content="([^"]+)"[^>]*name="description"/)?.[1]?.trim();
  assert(title && title.length >= 25, 'Missing meaningful title: ' + pathname);
  if (pathname === '/guides/does-google-penalize-ai-generated-content') {
    assert(title.includes('Does Google Penalize AI Content?'), 'Google AI-content guide must expose its own SEO title');
    assert(/<h1\b[^>]*>[\s\S]*?Does Google Penalize AI-Generated Content\?[\s\S]*?<\/h1>/i.test(articleHtml), 'Google AI-content guide must render its own article heading');
  }
  assert(description && description.length >= 60, 'Missing meaningful description: ' + pathname);
  assert(!description.includes('Explore AIDetector.cx tools, guidance and resources for content integrity.'), 'Generic description: ' + pathname);
  assert(!flaggedTitles.has(title), 'Duplicate article title: ' + pathname);
  assert(!flaggedDescriptions.has(description), 'Duplicate article description: ' + pathname);
  flaggedTitles.add(title);
  flaggedDescriptions.add(description);
}

// Validate article identity, not just a canonical manufactured by prerendering.
// A homepage shell at an article URL must fail the SEO build even if its canonical is unique.
const knownArticleIdentity = {
  '/research/ai-detection-accuracy-tests': /AI Detection Accuracy Tests/i,
  '/research/gpt-5-vs-gemini-detection': /GPT-5(?:\.5)? vs (?:Google )?Gemini/i,
  '/comparisons/turnitin-vs-aidetector-cx': /Turnitin vs AIDetector/i,
  '/comparisons/chatgpt-detector-comparison': /ChatGPT Detector Comparison/i,
};
for (const [route, expectedHeading] of Object.entries(knownArticleIdentity)) {
  const html = await readFile(path.join('dist', 'prerender', route, 'index.html'), 'utf8');
  const h1 = html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1]?.replace(/<[^>]+>/g, ' ').replace(/&[^;]+;/g, ' ').trim() || '';
  assert(expectedHeading.test(h1), `Wrong article or homepage shell prerendered at ${route}: ${h1.slice(0,120)}`);
  const title = html.match(/<title>([^<]*)<\/title>/i)?.[1] || '';
  assert(!/^(AI Detector|AIDetector\.cx|Home)\b/i.test(title), `Homepage SEO title on article ${route}`);
  assert(!html.includes('Explore AIDetector.cx tools, guidance and resources for content integrity.'), `Generic article description at ${route}`);
}
assert.equal(await readFile('dist/index.html', 'utf8'), await readFile('dist/prerender/home/index.html', 'utf8'), 'Root entry must contain rendered homepage');

const appShell = await readFile('dist/app-shell.html', 'utf8');
assert(/<div\b[^>]*id="root"[^>]*>\s*<\/div>/.test(appShell), 'SPA entry must contain an empty React mount');
assert(/<script\b[^>]*type="module"[^>]*src="\/assets\//.test(appShell), 'SPA entry must retain the compiled client module');
assert(!/<h1\b|rel="canonical"|name="description"|name="robots"|property="og:|name="twitter:|type="application\/ld\+json"/i.test(appShell), 'SPA entry must not contain route-specific metadata or content');
assert(!appShell.includes('AI Detector: Free AI Checker For ChatGPT'), 'Homepage title leaked into SPA entry');
assert(!config.rewrites.some(r => r.destination === '/index.html'), 'Application rewrites must never target the rendered homepage');
assert(config.rewrites.some(r => r.source === '/embed/widget' && r.destination === '/app-shell.html'), 'Missing neutral SPA entry for embed widget');
// Content Studio is public only at its exact landing URL.
assert(urls.includes('https://aidetector.cx/content-studio'), 'Content Studio landing missing from sitemap');
assert(!allSitemapUrls.some(url => new URL(url).pathname.startsWith('/content-studio/')), 'Private Content Studio URL in sitemap');
assert(config.rewrites.some(r => r.source === '/content-studio' && r.destination === '/prerender/content-studio/index.html'), 'Content Studio landing must prerender');
const studioWorkspaceIndex = config.rewrites.findIndex(r => r.source === '/content-studio/workspace');
const studioEditorIndex = config.rewrites.findIndex(r => r.source === '/content-studio/:id');
assert(studioWorkspaceIndex >= 0 && studioEditorIndex > studioWorkspaceIndex, 'Content Studio workspace must precede the dynamic article editor');
assert(!config.headers.some(h => ['/content-studio','/content-studio/:path*'].includes(h.source) && h.headers?.some(v => v.key === 'X-Robots-Tag' && v.value.includes('noindex'))), 'Content Studio landing must not inherit noindex');
for (const source of ['/content-studio/workspace','/content-studio/:id']) {
  assert(config.headers.some(h => h.source === source && h.headers?.some(v => v.key === 'X-Robots-Tag' && v.value.includes('noindex'))), 'Missing private Content Studio noindex: ' + source);
}
const studioHtml = await readFile('dist/prerender/content-studio/index.html', 'utf8');
assert(studioHtml.includes('AI Content Studio for SEO article writing') && studioHtml.includes('A guided 12-step SEO article creation workflow'), 'Wrong Content Studio landing content');
assert(!/name="robots"[^>]*noindex/.test(studioHtml), 'Public Content Studio landing is noindex');
assert(studioHtml.includes('href="/content-studio/workspace"'), 'Content Studio workspace CTA missing');
const shellTitles = new Set();
assert.equal(routeShellMetadata.size, 20, 'Missing duplicate-title audit routes');
for (const [route, metadata] of routeShellMetadata) {
  const destination = routeShellDestination(route);
  assert.equal(config.rewrites.find(r => r.source === route)?.destination, destination, 'Missing exact metadata shell: ' + route);
  assert(!allSitemapUrls.includes('https://aidetector.cx' + route), 'Unexpected metadata shell in editorial sitemap: ' + route);
  const html = await readFile(path.join('dist', destination), 'utf8');
  const title = html.match(/<title>([\s\S]*?)<\/title>/)?.[1]?.trim();
  assert.equal(title?.replaceAll('&amp;', '&'), metadata.title, 'Incorrect static title: ' + route);
  assert(title !== 'AIDetector.cx' && !shellTitles.has(title), 'Duplicate static route title: ' + route);
  shellTitles.add(title);
  assert.equal(html.replace(/<title>[\s\S]*?<\/title>/, '<title>AIDetector.cx</title>').replace(/<meta name="robots" content="noindex, follow" data-rh="true">/, ''), appShell, 'Metadata shell must retain the same application entry: ' + route);
  if (metadata.noindex) {
    assert(/name="robots"[^>]*noindex/.test(html), 'Private metadata shell missing noindex: ' + route);
    assert(config.headers.some(h => h.source === route && h.headers?.some(v => v.key === 'X-Robots-Tag' && v.value.includes('noindex'))), 'Private metadata shell missing HTTP noindex: ' + route);
  } else assert(!/name="robots"[^>]*noindex/.test(html), 'Public metadata shell unexpectedly noindex: ' + route);
}
const indexedHome = await readFile('dist/prerender/home/index.html', 'utf8');
// Each reported page must serve its own description in raw HTML, not the homepage fallback.
assert.equal(Object.keys(dedicatedDescriptions).length, 5, 'Missing audited descriptions');
assert.equal(new Set(Object.values(dedicatedDescriptions)).size, 5, 'Duplicate dedicated descriptions');
const decodeDescription = value => value?.replaceAll('&amp;', '&').replaceAll('&quot;', '"');
for (const [route, expected] of Object.entries(dedicatedDescriptions)) {
  assert(urls.includes('https://aidetector.cx' + route), 'Audited page missing from sitemap: ' + route);
  const html = await readFile(`dist/prerender${route}/index.html`, 'utf8');
  const tags = [...html.matchAll(/<meta\b[^>]*\bname="description"[^>]*>/gi)];
  assert.equal(tags.length, 1, 'Expected one meta description: ' + route);
  const actual = decodeDescription(tags[0][0].match(/\bcontent="([^"]*)"/)?.[1]);
  assert.equal(actual, expected, 'Incorrect page description: ' + route);
  assert(!indexedHome.includes(expected), 'Description duplicates homepage: ' + route);
}
const indexedHomeTitle = indexedHome.match(/<title>([\s\S]*?)<\/title>/)?.[1]?.trim();
assert(indexedHomeTitle, 'Missing homepage title');
for (const url of urls) {
  const pathname = new URL(url).pathname;
  const rewrite = config.rewrites.find(r => r.source === pathname);
  const expected = '/prerender' + (pathname === '/' ? '/home' : pathname) + '/index.html';
  assert.equal(rewrite?.destination, expected, 'Indexed route must have its own prerender: ' + pathname);
  if (pathname === '/') continue;
  const html = await readFile(path.join('dist', expected), 'utf8');
  const title = html.match(/<title>([\s\S]*?)<\/title>/)?.[1]?.trim();
  assert(title && title !== indexedHomeTitle, 'Homepage title duplicated on indexed route: ' + pathname);
  assert.notEqual(html, indexedHome, 'Homepage HTML duplicated on indexed route: ' + pathname);
}
console.log('Verified neutral SPA entry and separate HTML for all indexed routes.');

// Guard internal links in the AI video study cluster against reintroducing nonexistent destinations.
const videoStudyLinks = [
  ['src/pages/ai-video-detector/AIVideoDetectorPage.tsx', 'to="/studies/authentic-video-false-positives"', 'to="/guides/authentic-video-false-positives"'],
  ['src/pages/blog/AuthenticVideoFalsePositiveGuidePage.tsx', 'to="/research"', 'to="/content-hub"'],
  ['src/pages/blog/WhatsAppCompressionAIDetectionPage.tsx', 'to="/research"', 'to="/content-hub"'],
  ['src/pages/blog/WhyTikTokFlaggedMyRealVideoPage.tsx', 'to="/research"', 'to="/content-hub"'],
];
for (const [file, expected, broken] of videoStudyLinks) {
  const source = await readFile(file, 'utf8');
  assert(source.includes(expected), `Missing valid study-cluster link in ${file}: ${expected}`);
  assert(!source.includes(broken), `Broken study-cluster link returned in ${file}: ${broken}`);
}
for (const pathname of ['/research', '/studies/authentic-video-false-positives']) {
  assert(urls.includes('https://aidetector.cx' + pathname), `Study-cluster destination missing from sitemap: ${pathname}`);
  const rewrite = config.rewrites.find(r => r.source === pathname && r.destination === `/prerender${pathname}/index.html`);
  assert(rewrite, `Study-cluster destination missing dedicated prerender: ${pathname}`);
  await readFile(path.join('dist', rewrite.destination), 'utf8');
}

assert(urls.includes('https://aidetector.cx/video-detector'), 'Video detector direct URL missing from sitemap');
assert(config.rewrites.some(r => r.source === '/video-detector' && r.destination === '/prerender/video-detector/index.html'), 'Video detector must have a direct prerender rewrite');
assert(!config.redirects?.some(r => r.source === '/video-detector'), 'Video detector must not redirect');
assert(urls.includes('https://aidetector.cx/sell'), 'Public seller entry missing from sitemap');
assert(config.rewrites.some(r => r.source === '/sell' && r.destination === '/prerender/sell/index.html'), 'Seller entry must have a direct prerender rewrite');
console.log(`Verified initial HTML, canonicals and rewrites for ${urls.length} public pages.`);

// The detector page does not implement a site-search query endpoint. Do not publish
// a SearchAction target containing the literal search_term_string placeholder.
const homeHtml = await readFile('dist/prerender/home/index.html', 'utf8');
assert(!homeHtml.includes('SearchAction'), 'Homepage must not advertise an unsupported SearchAction endpoint');
assert(!homeHtml.includes('{search_term_string}'), 'Homepage must not expose an unresolved search URL placeholder');

const citationHtml = await readFile('dist/prerender/citation-verifier/index.html', 'utf8');
assert(urls.includes('https://aidetector.cx/citation-verifier'), 'Citation Verifier must be in sitemap');
assert(citationHtml.includes('Citation Verifier: Check Academic References') && citationHtml.includes('Verification results'), 'Citation Verifier must render its own title and workspace');
assert(config.rewrites.some(r => r.source === '/citation-verifier' && r.destination === '/prerender/citation-verifier/index.html'), 'Citation Verifier requires dedicated prerender');

const educationStudy = '/research/education-ai-detection-study';
assert(urls.includes('https://aidetector.cx' + educationStudy), 'Education research protocol missing from public sitemap');
assert(config.rewrites.some(r => r.source === educationStudy && r.destination === '/prerender' + educationStudy + '/index.html'), 'Education research protocol requires dedicated HTML');
const educationHtml = await readFile('dist/prerender' + educationStudy + '/index.html', 'utf8');
assert(educationHtml.includes('Evaluating AI Detection in Student Writing') && educationHtml.includes('Results not yet available'), 'Education protocol must retain its honest pending-results status');
assert(config.redirects.some(r => r.source === '/services/growth-marketing' && r.destination === '/services' && r.permanent === true), 'Retired Growth Marketing URL must permanently redirect to Services');
assert(!config.rewrites.some(r => r.source === '/services/growth-marketing'), 'Retired Growth Marketing must not have a rewrite');
assert(!allSitemapUrls.includes('https://aidetector.cx/services/growth-marketing'), 'Retired Growth Marketing must not appear in sitemaps');

// Retired customer-facing routes must redirect to the approved canonical destination.
const retiredCustomerRoutes = [
  ['/prospecting', '/services'],
  ['/prospecting/crm', '/services'],
  ['/services/website-development', '/services'],
  ['/services/seo-website-design', '/services'],
  ['/services/ecommerce-website-development', '/services'],
  ['/services/landing-page-design', '/services'],
  ['/services/website-development/book-meeting', '/services'],
  ['/services/business-website-design', '/services'],
  ['/services/custom-website-development', '/services'],
  ['/services/website-development/request', '/services'],
  ['/content-strategy', '/seo-assistant'],
  [
    "/hire-expert",
    "/services"
  ],
  [
    "/domain-overview",
    "/seo-assistant"
  ],
  [
    "/prospecting/projects/new",
    "/services"
  ],
  [
    "/prospecting/projects/:projectId/companies",
    "/services"
  ],
  [
    "/prospecting/companies/:companyId/decision-makers",
    "/services"
  ],
  [
    "/prospecting/enrichment",
    "/services"
  ],
  [
    "/prospecting/outreach/new",
    "/services"
  ],
  [
    "/prospecting/competitor-intelligence",
    "/services"
  ],
  [
    "/prospecting/premium-finders",
    "/services"
  ]
];
for (const [source, destination] of retiredCustomerRoutes) {
  assert(config.redirects.some(r => r.source === source && r.destination === destination && r.permanent === true), 'Missing permanent retirement redirect: ' + source);
  assert(!config.rewrites.some(r => r.source === source), 'Retired route must not rewrite to the SPA: ' + source);
  assert(!allSitemapUrls.includes('https://aidetector.cx' + source), 'Retired customer route must not appear in sitemap: ' + source);
  if (source === '/prospecting' || source.startsWith('/prospecting/')) {
    assert(!redirectSources.has(destination), 'Prospecting destination must not redirect: ' + destination);
    assert(allSitemapUrls.includes('https://aidetector.cx' + destination), 'Prospecting destination must be in sitemap: ' + destination);
  }
}

 
// Public organization guide and private management must remain separate.
assert(config.redirects.some(r => r.source === '/organization' && r.destination === '/organizations' && r.permanent === true), 'Singular organization URL must permanently redirect to Organizations');
assert(!config.rewrites.some(r => r.source === '/organization'), 'Legacy organization URL must not have a rewrite');
assert(!redirectSources.has('/organizations'), 'Canonical Organizations URL must not redirect');
assert(!allSitemapUrls.includes('https://aidetector.cx/organization'), 'Legacy organization URL must not appear in any sitemap');
assert(urls.includes('https://aidetector.cx/organizations'), 'Organizations public landing missing from sitemap');
assert(!allSitemapUrls.some(url => new URL(url).pathname.startsWith('/organizations/')), 'Private organization route in sitemap');
assert(config.rewrites.some(r => r.source === '/organizations' && r.destination === '/prerender/organizations/index.html'), 'Organizations landing missing dedicated prerender');
assert(config.rewrites.some(r => r.source === '/organizations/manage' && r.destination === routeShellDestination('/organizations/manage')), 'Organization management missing SPA route');
assert(!config.headers.some(h => ['/organizations', '/organizations/:path*'].includes(h.source) && h.headers?.some(v => v.key === 'X-Robots-Tag' && v.value.includes('noindex'))), 'Public organizations page must not inherit noindex');
for (const source of ['/organizations/manage', '/organizations/:orgId', '/organizations/:orgId/:path*']) {
  assert(config.headers.some(h => h.source === source && h.headers?.some(v => v.key === 'X-Robots-Tag' && v.value.includes('noindex'))), 'Private organization route missing noindex: ' + source);
}
const organizationsHtml = await readFile('dist/prerender/organizations/index.html', 'utf8');
assert(organizationsHtml.includes('AI Detector for Organizations, Teams') && organizationsHtml.includes('A five-step content integrity workflow') && organizationsHtml.includes('Frequently asked questions'), 'Organizations guide missing public content');
assert(!organizationsHtml.includes('No organizations yet'), 'Private organization interface leaked into public prerender');

// Contact must be a public, useful support page, not a fake submission screen.
assert(urls.includes('https://aidetector.cx/contact'), 'Contact missing from sitemap');
const contactHtml = await readFile('dist/prerender/contact/index.html', 'utf8');
assert(contactHtml.includes('Contact AIDetector.cx') && contactHtml.includes('info@aidetector.cx') && contactHtml.includes('Send us a message'), 'Contact prerender missing real support content');
const contactSource = await readFile('src/pages/company/ContactPage.tsx', 'utf8');
assert(contactSource.includes("functions.invoke('contact-message'") && contactSource.includes('data?.accepted !== true') && !contactSource.includes('setTimeout'), 'Contact form must require real backend acceptance');

// Guard against metadata-only comparison articles and missing writing-tool discovery.
for (const route of ['/grammar-checker', '/ai-summarizer', '/comparisons/chatgpt-detector-comparison']) {
  assert(urls.includes('https://aidetector.cx' + route), 'Writing tool or comparison missing sitemap: ' + route);
  assert(config.rewrites.some(r => r.source === route && r.destination === '/prerender' + route + '/index.html'), 'Missing dedicated prerender: ' + route);
}
const comparisonHtml = await readFile('dist/prerender/comparisons/chatgpt-detector-comparison/index.html', 'utf8');
for (const section of ['benchmark-method', 'accuracy-research', 'compare-detectors']) {
  assert(comparisonHtml.includes('id="' + section + '"'), 'Comparison missing substantive article section: ' + section);
}
assert(comparisonHtml.includes('Illustration only') && comparisonHtml.includes('10.1007/s40979-023-00146-z'), 'Comparison missing evidence and benchmark disclosure');
const grammarNav = await readFile('src/components/layouts/navData.ts', 'utf8');
assert(grammarNav.includes("href: '/grammar-checker'"), 'Grammar checker missing navigation');
