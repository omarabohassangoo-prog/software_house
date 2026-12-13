export type AdPlacementKey = 'homeBanner' | 'blogList' | 'blogArticle' | 'catalogRect' | 'footerMux';

export interface AdPlacementSpec {
  key: AdPlacementKey;
  title: string;
  pageLabel: string;
  adFormat: 'horizontal' | 'fluid' | 'rectangle' | 'autorelaxed';
  desktopSize: string;
  tabletSize: string;
  mobileSize: string;
  containerClass: string;
  policyNote: string;
}

export const ADSENSE_PLACEMENTS: Record<AdPlacementKey, AdPlacementSpec> = {
  homeBanner: {
    key: 'homeBanner',
    title: 'بانر الصفحة الرئيسية الفاصل',
    pageLabel: 'الصفحة الرئيسية (/)',
    adFormat: 'horizontal',
    desktopSize: '970×90 / 728×90',
    tabletSize: '728×90 / 468×60',
    mobileSize: '320×100',
    containerClass: 'max-w-[970px] min-h-[100px] sm:min-h-[90px]',
    policyNote: 'يظهر أسفل إثبات الأثر وبمسافة عزل عن نماذج التسجيل.',
  },
  blogList: {
    key: 'blogList',
    title: 'وحدة قائمة المدونة والأخبار',
    pageLabel: 'المدونة (/blog)',
    adFormat: 'horizontal',
    desktopSize: '728×90',
    tabletSize: '468×60',
    mobileSize: '320×100',
    containerClass: 'max-w-[728px] min-h-[100px] sm:min-h-[90px]',
    policyNote: 'يفصل بين تصفية التصنيفات وشبكة المقالات.',
  },
  blogArticle: {
    key: 'blogArticle',
    title: 'وحدة داخل المقال (In-Article)',
    pageLabel: 'تفاصيل المقال (/blog/:slug)',
    adFormat: 'fluid',
    desktopSize: '728×250 متجاوب',
    tabletSize: '560×180 متجاوب',
    mobileSize: '300×250',
    containerClass: 'max-w-[728px] min-h-[250px] sm:min-h-[180px] lg:min-h-[250px]',
    policyNote: 'موضع قراءة أصيل داخل المحتوى التحريري بارتفاع محجوز لمنع CLS.',
  },
  catalogRect: {
    key: 'catalogRect',
    title: 'مستطيل صفحات الخدمات والحلول',
    pageLabel: 'الخدمات، المنتجات، والأسئلة الشائعة',
    adFormat: 'rectangle',
    desktopSize: '336×280 / 728×90',
    tabletSize: '468×180',
    mobileSize: '300×250',
    containerClass: 'max-w-[728px] min-h-[250px] sm:min-h-[180px] lg:min-h-[250px]',
    policyNote: 'معروض في الصفحات المعلوماتية الغنية فقط.',
  },
  footerMux: {
    key: 'footerMux',
    title: 'وحدة أسفل المحتوى (Multiplex)',
    pageLabel: 'تفاصيل المقال والأسعار',
    adFormat: 'autorelaxed',
    desktopSize: '970×180 شبكي',
    tabletSize: '728×160 شبكي',
    mobileSize: '320×140 عمودي',
    containerClass: 'max-w-[970px] min-h-[140px] sm:min-h-[160px] lg:min-h-[180px]',
    policyNote: 'توصيات إعلانية متجاوبة في نهاية القراءة قبل التذييل.',
  },
};

export const ADSENSE_PROHIBITED_PREFIXES = [
  '/admin',
  '/login',
  '/register',
  '/forgot-password',
  '/reset-password',
  '/activate-account',
  '/verify-email',
  '/verify-otp',
  '/two-factor-auth',
  '/resend-verification',
  '/logout',
  '/404',
  '/500',
  '/403',
  '/401',
  '/503',
  '/offline',
  '/maintenance',
  '/scheduled-maintenance',
  '/coming-soon',
  '/under-development',
];

declare global {
  interface Window {
    adsbygoogle?: Array<Record<string, unknown>> & { requestNonPersonalizedAds?: number };
    __mihwarAdsenseState?: {
      clientId: string;
      loaded: boolean;
    };
  }
}

export function normalizeAdSenseClientId(raw: string): string {
  const trimmed = raw.trim().toLowerCase();
  if (!trimmed) return '';
  if (/^ca-pub-\d{16}$/.test(trimmed)) return trimmed;
  if (/^pub-\d{16}$/.test(trimmed)) return `ca-${trimmed}`;
  if (/^\d{16}$/.test(trimmed)) return `ca-pub-${trimmed}`;
  return trimmed;
}

export function isValidAdSenseClientId(raw: string): boolean {
  return /^ca-pub-\d{16}$/.test(normalizeAdSenseClientId(raw));
}

export function extractPublisherId(raw: string): string {
  const match = raw.trim().toLowerCase().match(/pub-(\d{16})/);
  return match ? `pub-${match[1]}` : '';
}

export function isValidAdSlotId(slot: string): boolean {
  return /^\d{8,14}$/.test(slot.trim());
}

export function isRouteAllowedForAdSense(pathname: string): boolean {
  return !ADSENSE_PROHIBITED_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}

export function buildAdsTxtPreview(clientId: string, customLines = ''): string {
  const pubId = extractPublisherId(clientId);
  const lines: string[] = [];
  if (pubId) {
    lines.push(`google.com, ${pubId}, DIRECT, f08c47fec0942fa0`);
  } else {
    lines.push('# أدخل معرف ناشر AdSense لتوليد السطر المعتمد:');
    lines.push('# google.com, pub-XXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0');
  }
  const extra = customLines
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('#'));
  for (const line of extra) {
    if (!lines.includes(line)) lines.push(line);
  }
  return lines.join('\n');
}

export function syncAdSenseConsent(respectCookieConsent: boolean, marketingConsented: boolean): void {
  if (typeof window === 'undefined') return;
  const arr = (window.adsbygoogle = window.adsbygoogle || []);
  arr.requestNonPersonalizedAds = !respectCookieConsent || marketingConsented ? 0 : 1;
}

export function ensureAdSenseLoaded(params: {
  enabled: boolean;
  clientId: string;
  respectCookieConsent: boolean;
  marketingConsented: boolean;
}): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  syncAdSenseConsent(params.respectCookieConsent, params.marketingConsented);

  const normalized = normalizeAdSenseClientId(params.clientId);
  const state = (window.__mihwarAdsenseState = window.__mihwarAdsenseState || {
    clientId: '',
    loaded: false,
  });

  if (!params.enabled || !isValidAdSenseClientId(normalized)) return;
  if (state.clientId === normalized) return;

  const scriptId = 'mihwar-adsense-script';
  const existing = document.getElementById(scriptId);
  if (existing) existing.remove();

  const s = document.createElement('script');
  s.id = scriptId;
  s.async = true;
  s.crossOrigin = 'anonymous';
  s.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(normalized)}`;
  s.onload = () => {
    if (window.__mihwarAdsenseState) window.__mihwarAdsenseState.loaded = true;
  };
  document.head.appendChild(s);
  state.clientId = normalized;
}

export function getAdSenseClientStatus() {
  if (typeof window === 'undefined') {
    return { scriptLoaded: false, activeClientId: '', queueLength: 0 };
  }
  const state = window.__mihwarAdsenseState;
  return {
    scriptLoaded: Boolean(state?.loaded),
    activeClientId: state?.clientId || '',
    queueLength: Array.isArray(window.adsbygoogle) ? window.adsbygoogle.length : 0,
  };
}
