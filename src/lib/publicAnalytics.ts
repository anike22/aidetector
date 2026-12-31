// Exact public routes only. New routes require an explicit privacy review.
export const GA_ID = 'G-0R6NFN36ZG';
export const ANALYTICS_ORIGIN = 'https://aidetector.cx';
export const CONSENT_KEY = 'aidetector-ga4-consent-v1';
export const SETTINGS_EVENT = 'aidetector:analytics-settings';
const publicPaths = new Set<string>([
  "/",
  "/about",
  "/aeo-optimizer",
  "/ai-checker-for-bloggers",
  "/ai-image-detector",
  "/ai-summarizer",
  "/ai-video-detector",
  "/api",
  "/api/docs",
  "/blog",
  "/blog/chatgpt-5-claude-3-5-gemini-ai-detection",
  "/blog/how-our-ai-detector-works",
  "/blog/perplexity-ai-detection-predictable-next-word-choices",
  "/blog/simply-humanizer-undetectable-ai-trick-scanners",
  "/blog/what-percentage-of-ai-detection-is-allowed-in-college",
  "/chrome-extension",
  "/citation-verifier",
  "/comparisons",
  "/comparisons/balanced-vs-aggressive-detection",
  "/comparisons/chatgpt-detector-comparison",
  "/comparisons/turnitin-vs-aidetector-cx",
  "/contact",
  "/content-studio",
  "/cookies",
  "/detector",
  "/embed",
  "/grammar-checker",
  "/guides",
  "/guides/ai-detector-bias-non-native-english-writers",
  "/guides/best-ai-detector",
  "/guides/best-practices-for-educators",
  "/guides/can-turnitin-detect-chatgpt",
  "/guides/can-universities-detect-chatgpt",
  "/guides/does-google-penalize-ai-generated-content",
  "/guides/how-ai-detection-works",
  "/guides/how-much-text-is-needed-for-accurate-ai-detection",
  "/guides/how-to-prove-you-wrote-an-essay-without-ai",
  "/guides/understanding-ai-detection-scores",
  "/guides/why-was-my-essay-flagged-as-ai",
  "/guides/words-that-trigger-ai-detection",
  "/humanizer",
  "/organizations",
  "/plagiarism-checker",
  "/pricing",
  "/privacy",
  "/research",
  "/research/ai-detection-accuracy-tests",
  "/research/avoid-false-positives-institutional-ai-detectors",
  "/research/dual-engine-detection-methodology",
  "/research/education-ai-detection-study",
  "/research/gpt-5-vs-gemini-detection",
  "/research/language-benchmark-overview",
  "/research/why-we-rejected-llm-only-ai-detection",
  "/seo-assistant",
  "/services",
  "/sitemap",
  "/studies/authentic-video-false-positives",
  "/studies/whatsapp-compression-ai-video",
  "/studies/why-tiktok-flagged-my-real-video",
  "/terms",
  "/tools",

  "/word-counter",
  "/affiliate-agreement",
  "/affiliate-hub",
  "/african-language-ai-detector",
  "/afrikaans-ai-detector",
  "/amharic-ai-detector",
  "/authorship",
  "/essay-studio",
  "/essay-studio/templates",
  "/hausa-ai-detector",
  "/igbo-ai-detector",
  "/kinyarwanda-ai-detector",
  "/login",
  "/luganda-ai-detector",
  "/pidgin-ai-detector",
  "/reports/shared",
  "/sell",
  "/somali-ai-detector",
  "/swahili-ai-detector",
  "/xhosa-ai-detector",
  "/yoruba-ai-detector",
  "/zulu-ai-detector",
  "/community",
  "/signup",
  "/wordpress-plugin"
]);

export function eligibleAnalyticsPage(origin: string, pathname: string, search: string, hash: string, topLevel: boolean): string | null {
  // Do not send arbitrary route identifiers, private pages, query parameters or fragments.
  if (origin !== ANALYTICS_ORIGIN || !topLevel || !publicPaths.has(pathname)) return null;
  // Ignore campaign parameters and anchors. Never start GA on credential exchanges.
  if (/(?:^|[?#&])(?:code|token|token_hash|access_token|refresh_token|id_token|password|email|session|key|secret|api_key)=/i.test(search + hash)) return null;
  if (pathname === '/reports/shared' && (search || hash)) return null;
  return ANALYTICS_ORIGIN + pathname;
}

export function safeReferrer(referrer: string): string {
  try {
    const url = new URL(referrer);
    return (url.protocol === 'https:' || url.protocol === 'http:') ? url.origin + '/' : '';
  } catch {
    return '';
  }
}

const detectorTabs = new Set(["text","image","video","deepfake-image","deepfake-video","voice","plagiarism","hallucination","citation","monitor","history"]);
export function detectorTab(path: string, search: string) {
  if (path !== '/detector' && path !== '/') return '';
  const tab = new URLSearchParams(search).get('tab');
  return tab && detectorTabs.has(tab) ? tab : '';
}

type Send = (name: string, fields?: Record<string, string | number>) => void;
let report: Send | undefined;
const publicEvents = new Set([
  'tool_used', 'cta_click', 'popup_impression', 'popup_close', 'popup_conversion',
  'report_downloaded', 'extension_installed', 'plugin_downloaded', 'recommendation_displayed',
  'recommendation_clicked', 'destination_opened', 'recommendation_dismissed',
  'recommendation_accepted', 'advanced_controls_opened', 'controls_applied',
  'controls_reset', 'controls_abandoned', 'registration_started', 'registration_completed',
  'registration_failed', 'login', 'signup', 'logout', 'result_viewed',
]);

// Only fixed event names cross the boundary. Never forward CDP metadata or input.
export function publicAction(type: string, custom?: unknown) {
  const name = type === 'custom' && custom === 'result_viewed' ? 'result_viewed' : type;
  if (publicEvents.has(name)) report?.(name === 'signup' ? 'sign_up' : name);
}

export function observePublicPage(send: Send) {
  report = send;
  const listeners = new AbortController();
  const options = { capture: true, passive: true, signal: listeners.signal };
  const started = new WeakSet<HTMLFormElement>();
  const depths = new Set<number>();
  const target = (e: Event) => e.target instanceof Element && !e.target.closest('[data-ga-ignore]') ? e.target : null;
  document.addEventListener('click', e => {
    const el = target(e)?.closest('a[href],button,[role="button"],[role="tab"],input[type="submit"]');
    if (!el) return;
    if (el instanceof HTMLAnchorElement) {
      if (el.hasAttribute('download') || /\.(pdf|zip|docx?|csv|xlsx?|pptx?)$/i.test(el.pathname)) {
        send('file_download');
      } else if (el.origin !== location.origin) {
        send('outbound_click');
      } else {
        const path = publicPaths.has(el.pathname) ? el.pathname : 'other';
        send('internal_link_click', { destination_path: path });
      }
    } else {
      send(el.getAttribute('role') === 'tab' ? 'tab_click' : 'button_click');
    }
  }, options);
  document.addEventListener('input', e => {
    const form = target(e)?.closest('form');
    if (form && !started.has(form)) {
      started.add(form);
      send('form_start');
    }
  }, options);
  document.addEventListener('submit', e => {
    if (target(e)) send('form_submit');
  }, options);
  document.addEventListener('change', e => {
    const el = target(e);
    if (el instanceof HTMLInputElement && el.type === 'file' && el.files?.length) send('file_selected');
    if (el instanceof HTMLSelectElement) send('selection_change');
  }, options);
  for (const type of ['play', 'ended']) {
    document.addEventListener(type, e => {
      if (target(e) instanceof HTMLMediaElement) send(type === 'play' ? 'media_play' : 'media_complete');
    }, options);
  }
  window.addEventListener('scroll', () => {
    const height = document.documentElement.scrollHeight;
    if (height <= innerHeight || scrollY <= 0) return;
    const percent = (scrollY + innerHeight) * 100 / height;
    for (const depth of [25, 50, 75, 90]) {
      if (percent >= depth && !depths.has(depth)) {
        depths.add(depth);
        send('scroll_depth', { percent_scrolled: depth });
      }
    }
  }, options);
  window.addEventListener('pageshow', e => {
    if (e.persisted) send('page_view');
  }, options);
  return () => {
    listeners.abort();
    report = undefined;
  };
}
