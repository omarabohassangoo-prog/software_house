import { getDeviceFingerprintMeta } from './fingerprint';

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    __mihwarGaState?: {
      gaId: string;
      gtmId: string;
      gtagLoaded: boolean;
      gtmLoaded: boolean;
    };
  }
}

export interface GoogleTrackerConfig {
  gaEnabled: boolean;
  gaMeasurementId: string;
  gtmContainerId: string;
  respectCookieConsent: boolean;
  anonymizeIp: boolean;
  analyticsConsented: boolean;
  marketingConsented: boolean;
}

const GA_REGEX = /^G-[A-Z0-9]{6,14}$/i;
const GTM_REGEX = /^GTM-[A-Z0-9]{5,12}$/i;

export function isValidGaMeasurementId(id: string): boolean {
  return GA_REGEX.test(id.trim());
}

export function isValidGtmContainerId(id: string): boolean {
  return GTM_REGEX.test(id.trim());
}

function getSessionVisitKey(): string {
  const storageKey = 'mihwar_visit_sid';
  try {
    const existing = sessionStorage.getItem(storageKey);
    if (existing) return existing;
    const generated = `vs-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
    sessionStorage.setItem(storageKey, generated);
    return generated;
  } catch {
    return `vs-${Date.now().toString(36)}`;
  }
}

function detectDeviceType(): 'mobile' | 'tablet' | 'desktop' {
  if (typeof window === 'undefined') return 'desktop';
  const w = window.innerWidth;
  if (w < 640) return 'mobile';
  if (w < 1024) return 'tablet';
  return 'desktop';
}

function ensureGtagBootstrap(respectCookieConsent: boolean, analyticsConsented: boolean, marketingConsented: boolean): void {
  if (typeof window === 'undefined') return;
  window.dataLayer = window.dataLayer || [];
  if (typeof window.gtag !== 'function') {
    window.gtag = function gtag(...args: unknown[]) {
      window.dataLayer?.push(args);
    };
    window.gtag('consent', 'default', {
      analytics_storage: !respectCookieConsent || analyticsConsented ? 'granted' : 'denied',
      ad_storage: !respectCookieConsent || marketingConsented ? 'granted' : 'denied',
      functionality_storage: 'granted',
      security_storage: 'granted',
    });
    window.gtag('js', new Date());
  }
}

export function syncGoogleConsentMode(
  respectCookieConsent: boolean,
  analyticsConsented: boolean,
  marketingConsented: boolean
): void {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;
  window.gtag('consent', 'update', {
    analytics_storage: !respectCookieConsent || analyticsConsented ? 'granted' : 'denied',
    ad_storage: !respectCookieConsent || marketingConsented ? 'granted' : 'denied',
  });
}

export function ensureGoogleAnalyticsLoaded(config: GoogleTrackerConfig): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const gaId = config.gaMeasurementId.trim().toUpperCase();
  const gtmId = config.gtmContainerId.trim().toUpperCase();
  const state = (window.__mihwarGaState = window.__mihwarGaState || {
    gaId: '',
    gtmId: '',
    gtagLoaded: false,
    gtmLoaded: false,
  });

  if (!config.gaEnabled) return;

  ensureGtagBootstrap(config.respectCookieConsent, config.analyticsConsented, config.marketingConsented);
  syncGoogleConsentMode(config.respectCookieConsent, config.analyticsConsented, config.marketingConsented);

  if (isValidGaMeasurementId(gaId) && state.gaId !== gaId) {
    const scriptId = 'mihwar-ga4-script';
    const existing = document.getElementById(scriptId);
    if (existing) existing.remove();
    const s = document.createElement('script');
    s.id = scriptId;
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`;
    s.onload = () => {
      if (window.__mihwarGaState) window.__mihwarGaState.gtagLoaded = true;
    };
    document.head.appendChild(s);

    window.gtag?.('config', gaId, {
      anonymize_ip: config.anonymizeIp,
      send_page_view: false,
    });
    state.gaId = gaId;
  }

  if (isValidGtmContainerId(gtmId) && state.gtmId !== gtmId) {
    const gtmScriptId = 'mihwar-gtm-script';
    const existingGtm = document.getElementById(gtmScriptId);
    if (existingGtm) existingGtm.remove();
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });
    const g = document.createElement('script');
    g.id = gtmScriptId;
    g.async = true;
    g.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(gtmId)}`;
    g.onload = () => {
      if (window.__mihwarGaState) window.__mihwarGaState.gtmLoaded = true;
    };
    document.head.appendChild(g);
    state.gtmId = gtmId;
  }
}

let lastTrackedSignature = '';
let lastTrackedTimestamp = 0;

export function trackVisitorPageView(params: {
  path: string;
  pageTitle: string;
  config: GoogleTrackerConfig;
}): void {
  if (typeof window === 'undefined') return;
  const now = Date.now();
  const signature = `${params.path}::${params.pageTitle}`;
  if (signature === lastTrackedSignature && now - lastTrackedTimestamp < 1200) {
    return;
  }
  lastTrackedSignature = signature;
  lastTrackedTimestamp = now;

  const { config } = params;
  const gaId = config.gaMeasurementId.trim().toUpperCase();
  const gaAllowed = !config.respectCookieConsent || config.analyticsConsented;

  if (config.gaEnabled && isValidGaMeasurementId(gaId) && gaAllowed && typeof window.gtag === 'function') {
    window.gtag('event', 'page_view', {
      page_title: params.pageTitle,
      page_location: window.location.href,
      page_path: params.path,
      send_to: gaId,
    });
  }

  if (params.path.startsWith('/admin')) return;

  const fpMeta = getDeviceFingerprintMeta();
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
  const browser = /Edg\//i.test(ua)
    ? 'Edge'
    : /Chrome\//i.test(ua)
      ? 'Chrome'
      : /Firefox\//i.test(ua)
        ? 'Firefox'
        : /Safari\//i.test(ua)
          ? 'Safari'
          : 'Browser';
  const searchParams = new URLSearchParams(window.location.search);
  const utmSource = searchParams.get('utm_source') || '';
  const payload = JSON.stringify({
    path: params.path,
    pageTitle: params.pageTitle,
    referrer: document.referrer || '',
    deviceType: detectDeviceType(),
    browser,
    utmSource,
    sessionKey: getSessionVisitKey(),
    consentAnalytics: config.analyticsConsented,
  });

  fetch('/api/analytics/visit', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Client-Fingerprint': fpMeta.fingerprint,
      'X-Client-Timezone': fpMeta.timezone,
      'X-Client-Screen': fpMeta.screen,
    },
    body: payload,
    keepalive: true,
  }).catch(() => {
    // ignore background telemetry failures
  });
}

export function getClientAnalyticsStatus() {
  if (typeof window === 'undefined') {
    return { gtagReady: false, gtmReady: false, dataLayerEvents: 0, activeGaId: '', activeGtmId: '' };
  }
  const state = window.__mihwarGaState;
  return {
    gtagReady: typeof window.gtag === 'function',
    gtmReady: Boolean(state?.gtmLoaded),
    dataLayerEvents: Array.isArray(window.dataLayer) ? window.dataLayer.length : 0,
    activeGaId: state?.gaId || '',
    activeGtmId: state?.gtmId || '',
  };
}
