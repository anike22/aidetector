import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { ANALYTICS_ORIGIN, CONSENT_KEY, GA_ID, SETTINGS_EVENT, eligibleAnalyticsPage, safeReferrer } from '@/lib/publicAnalytics';

type Consent = 'granted' | 'denied' | null;
type AnalyticsWindow = Window & {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
  'ga-disable-G-0R6NFN36ZG'?: boolean;
};
const disableKey = 'ga-disable-G-0R6NFN36ZG' as const;
const consentDefaults = { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied' };

function readConsent(): Consent {
  try {
    const stored = window.localStorage.getItem(CONSENT_KEY);
    return stored === 'granted' || stored === 'denied' ? stored : null;
  } catch { return null; }
}
function clearAnalyticsCookies() {
  for (const item of document.cookie.split(';')) {
    const name = item.trim().split('=')[0];
    if (!/^_ga(?:_|$)/.test(name)) continue;
    for (const domain of ['', '; domain=aidetector.cx', '; domain=.aidetector.cx']) {
      document.cookie = name + '=; Max-Age=0; path=/' + domain + '; Secure; SameSite=Lax';
    }
  }
}

function PublicAnalytics() {
  const { pathname, search, hash } = useLocation();
  const [consent, setConsent] = useState<Consent>(readConsent);
  const [open, setOpen] = useState(false);
  const previous = useRef('');
  const configured = useRef(false);
  const eligible = eligibleAnalyticsPage(window.location.origin, pathname, search, hash, window.top === window.self);

  useEffect(() => {
    const onSettings = () => setOpen(true);
    const onStorage = (e: StorageEvent) => {
      if (e.key === CONSENT_KEY || e.key === null) setConsent(readConsent());
    };
    window.addEventListener(SETTINGS_EVENT, onSettings);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener(SETTINGS_EVENT, onSettings);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  useLayoutEffect(() => {
    const w = window as AnalyticsWindow;
    if (consent !== 'granted' || !eligible) {
      w[disableKey] = true;
      previous.current = '';
      if (consent === 'denied') clearAnalyticsCookies();
      return;
    }
    w[disableKey] = false;
    const referrer = previous.current || safeReferrer(document.referrer);
    const params = { page_location: eligible, page_referrer: referrer, page_title: pathname };
    if (!configured.current) {
      w.dataLayer = w.dataLayer || [];
      w.gtag = w.gtag || function (..._args: unknown[]) { w.dataLayer?.push(arguments); };
      w.gtag('consent', 'default', consentDefaults);
      w.gtag('consent', 'update', { ...consentDefaults, analytics_storage: 'granted' });
      w.gtag('js', new Date());
      w.gtag('config', GA_ID, {
        send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false,
        cookie_expires: 31536000, cookie_update: false, cookie_flags: 'SameSite=Lax;Secure', ...params,
      });
      const script = document.createElement('script');
      script.id = 'aidetector-ga4';
      script.async = true;
      script.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
      document.head.appendChild(script);
      configured.current = true;
    }
    if (previous.current !== eligible) {
      w.gtag?.('event', 'page_view', { ...params, send_to: GA_ID });
      previous.current = eligible;
    }
  }, [consent, eligible, pathname]);

  function choose(value: Exclude<Consent, null>) {
    if (value === 'denied') {
      (window as AnalyticsWindow)[disableKey] = true;
      clearAnalyticsCookies();
    }
    try { window.localStorage.setItem(CONSENT_KEY, value); } catch { /* Session-only choice if storage is unavailable. */ }
    setConsent(value);
    setOpen(false);
  }

  if (!open && (consent !== null || !eligible)) return null;
  return (
    <aside aria-label="Optional analytics preferences" className="fixed bottom-4 left-4 right-4 z-[60] max-w-sm rounded-xl border border-border bg-card p-4 text-card-foreground shadow-lg sm:right-auto">
      <p className="text-sm font-semibold">Optional analytics cookies</p>
      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">Help us understand visits to public pages using Google Analytics. Optional analytics are off unless you allow them. Your choice does not affect access to the tools. <a href="/cookies" className="underline">Cookie policy</a>.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={() => choose('denied')} className="flex-1 rounded-md border border-border px-3 py-2 text-xs font-medium hover:bg-muted">Reject analytics</button>
        <button type="button" onClick={() => choose('granted')} className="flex-1 rounded-md border border-border px-3 py-2 text-xs font-medium hover:bg-muted">Allow analytics</button>
      </div>
    </aside>
  );
}

export default function GoogleAnalytics() {
  // Exclude preview, localhost, prerender and embedded widgets completely.
  if (typeof window === 'undefined' || window.location.origin !== ANALYTICS_ORIGIN || window.top !== window.self) return null;
  return <PublicAnalytics />;
}
