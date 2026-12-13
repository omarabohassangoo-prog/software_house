import React, { useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import {
  ADSENSE_PLACEMENTS,
  type AdPlacementKey,
  isRouteAllowedForAdSense,
  isValidAdSenseClientId,
  isValidAdSlotId,
  normalizeAdSenseClientId,
} from '../utils/adsense';

interface AdSenseUnitProps {
  slotKey: AdPlacementKey;
  className?: string;
}

export function AdSenseUnit({ slotKey, className = '' }: AdSenseUnitProps) {
  const { pathname } = useLocation();
  const { systemSettings, authUser } = useApp();
  const pushedRef = useRef<string>('');
  const spec = ADSENSE_PLACEMENTS[slotKey];

  const allowedRoute = isRouteAllowedForAdSense(pathname) && !systemSettings.maintenanceMode;
  const clientId = normalizeAdSenseClientId(systemSettings.adsenseClientId || '');
  const slotId = (systemSettings.adsenseSlots?.[slotKey] || '').trim();
  const canServeLiveAd =
    allowedRoute &&
    systemSettings.adsenseEnabled &&
    isValidAdSenseClientId(clientId) &&
    isValidAdSlotId(slotId);

  const isAdmin =
    authUser.isAuthenticated &&
    ['SUPER_ADMIN', 'CONTENT_EDITOR'].includes(authUser.roleCode);
  const showAdminPreview = !canServeLiveAd && allowedRoute && systemSettings.adsensePreviewForAdmin && isAdmin;

  useEffect(() => {
    if (!canServeLiveAd) return;
    const signature = `${pathname}::${clientId}::${slotId}::${slotKey}`;
    if (pushedRef.current === signature) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
      pushedRef.current = signature;
    } catch {
      // ignore ad script queue errors during navigation
    }
  }, [canServeLiveAd, clientId, pathname, slotId, slotKey]);

  if (!allowedRoute) return null;
  if (!canServeLiveAd && !showAdminPreview) return null;

  const mobileVisibilityClass = systemSettings.adsenseHideOnMobile ? 'hidden sm:block' : 'block';

  return (
    <aside
      aria-label={`مساحة إعلانية: ${spec.title}`}
      className={`w-full my-6 ${mobileVisibilityClass} ${className}`}
    >
      <div className={`mx-auto w-full ${spec.containerClass}`}>
        <div className="flex items-center justify-between text-[11px] text-slate-400 dark:text-slate-500 mb-1.5 px-1">
          <span>إعلان ممول</span>
          {showAdminPreview && (
            <Link
              to="/admin/site-settings"
              className="text-blue-700 dark:text-blue-400 hover:underline font-medium"
            >
              تهيئة AdSense
            </Link>
          )}
        </div>

        {canServeLiveAd ? (
          <div className="w-full overflow-hidden rounded-lg bg-slate-50/70 dark:bg-slate-900/50 border border-slate-200/70 dark:border-slate-800 flex items-center justify-center">
            <ins
              className="adsbygoogle w-full"
              style={{
                display: 'block',
                textAlign: slotKey === 'blogArticle' ? 'center' : undefined,
              }}
              data-ad-client={clientId}
              data-ad-slot={slotId}
              data-ad-format={spec.adFormat}
              data-ad-layout={slotKey === 'blogArticle' ? 'in-article' : undefined}
              data-full-width-responsive="true"
              {...(systemSettings.adsenseTestMode ? { 'data-adtest': 'on' } : {})}
            />
          </div>
        ) : (
          <div className="w-full h-full min-h-[inherit] rounded-lg border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-900/60 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="space-y-1">
              <div className="font-semibold text-slate-800 dark:text-slate-200">
                معاينة موضع AdSense للمشرف: {spec.title}
              </div>
              <div className="text-slate-500 dark:text-slate-400">
                {spec.policyNote}
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] text-slate-600 dark:text-slate-300 shrink-0 tabular-nums">
              <span className="hidden lg:inline">سطح المكتب: {spec.desktopSize}</span>
              <span className="hidden sm:inline lg:hidden">تابلت: {spec.tabletSize}</span>
              <span className="inline sm:hidden">هاتف: {spec.mobileSize}</span>
              <span aria-hidden="true">·</span>
              <span dir="ltr">{slotId ? `slot:${slotId}` : `slot:${slotKey}`}</span>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
