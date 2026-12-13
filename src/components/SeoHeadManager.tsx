import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { resolveRouteSeo } from '../data/seoMetadata';
import {
  ensureGoogleAnalyticsLoaded,
  syncGoogleConsentMode,
  trackVisitorPageView,
} from '../utils/visitorAnalytics';
import {
  ensureAdSenseLoaded,
  isRouteAllowedForAdSense,
  isValidAdSenseClientId,
  normalizeAdSenseClientId,
} from '../utils/adsense';

function upsertMeta(attr: 'name' | 'property', key: string, content: string): void {
  if (!content) return;
  let el = document.head.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function removeMeta(attr: 'name' | 'property', key: string): void {
  const el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (el) el.remove();
}

function upsertLink(rel: string, href: string): void {
  let el = document.head.querySelector(`link[rel="${rel}"]`) as HTMLLinkElement | null;
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

export function SeoHeadManager() {
  const { pathname, search } = useLocation();
  const { systemSettings, cookieConsent } = useApp();

  const origin =
    systemSettings.canonicalBaseUrl && /^https?:\/\//i.test(systemSettings.canonicalBaseUrl)
      ? systemSettings.canonicalBaseUrl.replace(/\/+$/, '')
      : typeof window !== 'undefined'
      ? window.location.origin
      : '';

  const seo = resolveRouteSeo(pathname, origin, {
    siteName: systemSettings.siteName,
    defaultTitle: systemSettings.seoDefaultTitle,
    defaultDescription: systemSettings.seoDefaultDescription,
    allowIndex: systemSettings.seoRobotsIndex && !systemSettings.maintenanceMode,
  });

  useEffect(() => {
    document.title = seo.title;
    upsertMeta('name', 'description', seo.description);
    upsertMeta('name', 'robots', seo.robots);
    upsertMeta('property', 'og:site_name', systemSettings.siteName);
    upsertMeta('property', 'og:title', seo.title);
    upsertMeta('property', 'og:description', seo.description);
    upsertMeta('property', 'og:type', seo.ogType);
    upsertMeta('property', 'og:url', `${origin}${pathname}`);
    upsertMeta('name', 'twitter:title', seo.title);
    upsertMeta('name', 'twitter:description', seo.description);
    upsertLink('canonical', `${origin}${pathname}`);

    if (systemSettings.siteVerificationToken.trim()) {
      upsertMeta('name', 'google-site-verification', systemSettings.siteVerificationToken.trim());
    } else {
      removeMeta('name', 'google-site-verification');
    }

    const adsenseClient = normalizeAdSenseClientId(systemSettings.adsenseClientId || '');
    if (isValidAdSenseClientId(adsenseClient)) {
      upsertMeta('name', 'google-adsense-account', adsenseClient);
    } else {
      removeMeta('name', 'google-adsense-account');
    }

    let ldEl = document.getElementById('mihwar-jsonld') as HTMLScriptElement | null;
    if (!ldEl) {
      ldEl = document.createElement('script');
      ldEl.id = 'mihwar-jsonld';
      ldEl.type = 'application/ld+json';
      document.head.appendChild(ldEl);
    }
    ldEl.textContent = JSON.stringify(seo.jsonLd);
  }, [
    origin,
    pathname,
    seo.description,
    seo.jsonLd,
    seo.ogType,
    seo.robots,
    seo.title,
    systemSettings.adsenseClientId,
    systemSettings.siteName,
    systemSettings.siteVerificationToken,
  ]);

  useEffect(() => {
    const config = {
      gaEnabled: systemSettings.gaEnabled,
      gaMeasurementId: systemSettings.gaMeasurementId,
      gtmContainerId: systemSettings.gtmContainerId,
      respectCookieConsent: systemSettings.respectCookieConsent,
      anonymizeIp: systemSettings.anonymizeIp,
      analyticsConsented: cookieConsent.analytics,
      marketingConsented: cookieConsent.marketing,
    };

    ensureGoogleAnalyticsLoaded(config);
    syncGoogleConsentMode(config.respectCookieConsent, config.analyticsConsented, config.marketingConsented);
  }, [
    cookieConsent.analytics,
    cookieConsent.marketing,
    systemSettings.anonymizeIp,
    systemSettings.gaEnabled,
    systemSettings.gaMeasurementId,
    systemSettings.gtmContainerId,
    systemSettings.respectCookieConsent,
  ]);

  useEffect(() => {
    const allowed = isRouteAllowedForAdSense(pathname) && !systemSettings.maintenanceMode;
    ensureAdSenseLoaded({
      enabled: Boolean(systemSettings.adsenseEnabled) && (allowed || Boolean(systemSettings.adsenseAutoAds)),
      clientId: systemSettings.adsenseClientId || '',
      respectCookieConsent: systemSettings.respectCookieConsent,
      marketingConsented: cookieConsent.marketing,
    });
  }, [
    cookieConsent.marketing,
    pathname,
    systemSettings.adsenseAutoAds,
    systemSettings.adsenseClientId,
    systemSettings.adsenseEnabled,
    systemSettings.maintenanceMode,
    systemSettings.respectCookieConsent,
  ]);

  useEffect(() => {
    trackVisitorPageView({
      path: `${pathname}${search}`,
      pageTitle: seo.title,
      config: {
        gaEnabled: systemSettings.gaEnabled,
        gaMeasurementId: systemSettings.gaMeasurementId,
        gtmContainerId: systemSettings.gtmContainerId,
        respectCookieConsent: systemSettings.respectCookieConsent,
        anonymizeIp: systemSettings.anonymizeIp,
        analyticsConsented: cookieConsent.analytics,
        marketingConsented: cookieConsent.marketing,
      },
    });
  }, [
    pathname,
    search,
    seo.title,
    cookieConsent.analytics,
    cookieConsent.marketing,
    systemSettings.anonymizeIp,
    systemSettings.gaEnabled,
    systemSettings.gaMeasurementId,
    systemSettings.gtmContainerId,
    systemSettings.respectCookieConsent,
  ]);

  return null;
}
