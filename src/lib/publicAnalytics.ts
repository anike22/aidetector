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
  "/video-detector",
  "/word-counter",
  "/wordpress-plugin"
]);

export function eligibleAnalyticsPage(origin: string, pathname: string, search: string, hash: string, topLevel: boolean): string | null {
  // Do not send arbitrary route identifiers, private pages, query parameters or fragments.
  if (origin !== ANALYTICS_ORIGIN || !topLevel || search || hash || !publicPaths.has(pathname)) return null;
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
