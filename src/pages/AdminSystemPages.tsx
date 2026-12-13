import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  Database,
  Download,
  ExternalLink,
  Globe,
  Key,
  LayoutGrid,
  Monitor,
  RefreshCw,
  Search,
  Shield,
  Smartphone,
  Tablet,
  XCircle,
} from 'lucide-react';
import { AdminLayout } from '../components/AdminLayout';
import { useApp } from '../context/AppContext';
import {
  getClientAnalyticsStatus,
  isValidGaMeasurementId,
  isValidGtmContainerId,
} from '../utils/visitorAnalytics';
import {
  ADSENSE_PLACEMENTS,
  type AdPlacementKey,
  buildAdsTxtPreview,
  getAdSenseClientStatus,
  isValidAdSenseClientId,
  isValidAdSlotId,
} from '../utils/adsense';

export function AdminActivityLogsPage() {
  const { activityLogs } = useApp();

  return (
    <AdminLayout title="سجل النشاطات">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-x-auto">
        <table className="w-full text-right text-xs">
          <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500">
            <tr>
              <th className="py-3 px-4 font-semibold">التوقيت</th>
              <th className="py-3 px-4 font-semibold">المنفذ</th>
              <th className="py-3 px-4 font-semibold">الإجراء</th>
              <th className="py-3 px-4 font-semibold">العنصر المتأثر</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {activityLogs.map((l) => (
              <tr key={l.id}>
                <td className="py-3 px-4 font-mono tabular-nums text-slate-500">{l.time}</td>
                <td className="py-3 px-4 font-semibold">{l.actor}</td>
                <td className="py-3 px-4">{l.action}</td>
                <td className="py-3 px-4 font-mono text-slate-500">{l.target}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminLayout>
  );
}

export function AdminAuditLogsPage() {
  const { auditLogs } = useApp();
  const [severity, setSeverity] = useState('الكل');
  const audits = auditLogs.filter((a) => severity === 'الكل' || a.level === severity);

  return (
    <AdminLayout
      title="سجل التدقيق الأمني"
      actions={
        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg max-w-full overflow-x-auto">
          {['الكل', 'حساس', 'تحذير', 'عادي'].map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setSeverity(lvl)}
              className={`min-h-[34px] px-3 py-1 text-xs font-medium rounded-md whitespace-nowrap shrink-0 ${
                severity === lvl ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs' : 'text-slate-500'
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>
      }
    >
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-x-auto">
        <table className="w-full text-right text-xs">
          <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500">
            <tr>
              <th className="py-3 px-4 font-semibold">المرجع</th>
              <th className="py-3 px-4 font-semibold">الحدث الأمني</th>
              <th className="py-3 px-4 font-semibold">المنفذ</th>
              <th className="py-3 px-4 font-semibold">المستوى</th>
              <th className="py-3 px-4 font-semibold">عنوان IP</th>
              <th className="py-3 px-4 font-semibold">التوقيت</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {audits.map((a) => (
              <tr key={a.id}>
                <td className="py-3 px-4 font-mono">{a.id}</td>
                <td className="py-3 px-4 font-medium">{a.event}</td>
                <td className="py-3 px-4 text-slate-600 dark:text-slate-300">{a.actor}</td>
                <td className="py-3 px-4">
                  <span className={a.level === 'تحذير' ? 'text-red-600 font-semibold' : a.level === 'حساس' ? 'text-amber-600 font-semibold' : 'text-slate-600 dark:text-slate-400'}>
                    {a.level}
                  </span>
                </td>
                <td className="py-3 px-4 font-mono tabular-nums" dir="ltr">{a.ip}</td>
                <td className="py-3 px-4 font-mono tabular-nums text-slate-500">{a.time}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminLayout>
  );
}

export function AdminReportsPage() {
  const { invoices, users, visitorAnalytics, refreshVisitorAnalytics, systemSettings } = useApp();
  const [refreshingVisitors, setRefreshingVisitors] = useState(false);

  useEffect(() => {
    refreshVisitorAnalytics();
  }, [refreshVisitorAnalytics]);

  const handleRefreshVisitors = async () => {
    setRefreshingVisitors(true);
    await refreshVisitorAnalytics();
    setRefreshingVisitors(false);
  };

  const handleExportCsv = () => {
    const rows = [
      ['InvoiceNumber', 'Client', 'Amount', 'Status'],
      ...invoices.map((i) => [i.number, i.client, String(i.amount), i.status]),
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'mihwar-financial-report.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const deviceLabel = (d: string) => (d === 'mobile' ? 'هاتف جوال' : d === 'tablet' ? 'تابلت' : 'حاسوب');

  return (
    <AdminLayout
      title="التقارير والإحصائيات وتحليل الزوار"
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/admin/site-settings"
            className="min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg whitespace-nowrap"
          >
            <Globe className="w-3.5 h-3.5" />
            <span>إعدادات جوجل وSEO</span>
          </Link>
          <button
            type="button"
            onClick={handleExportCsv}
            className="min-h-[38px] inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>تصدير CSV</span>
          </button>
        </div>
      }
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
            <div className="text-xs text-slate-500">نمو الحسابات المفعلة</div>
            <div className="font-mono text-2xl font-bold mt-2 tabular-nums">+24.6%</div>
            <div className="text-xs text-slate-500 mt-1">مقارنة بالربع السابق · {users.length} حسابات مسجلة</div>
          </div>
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
            <div className="text-xs text-slate-500">معدل تسليم البريد الكلي</div>
            <div className="font-mono text-2xl font-bold mt-2 tabular-nums">99.42%</div>
            <div className="text-xs text-slate-500 mt-1">أقل من 0.2% ارتداد صلب</div>
          </div>
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
            <div className="text-xs text-slate-500">نسبة تحصيل الفواتير في موعدها</div>
            <div className="font-mono text-2xl font-bold mt-2 tabular-nums">91.8%</div>
            <div className="text-xs text-slate-500 mt-1">ضمن دورة الفوترة الحالية</div>
          </div>
        </div>

        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                <BarChart3 className="w-4 h-4 text-blue-700 dark:text-blue-400" />
                <span>تحليل الزوار والربط مع Google Analytics</span>
              </div>
              <p className="text-xs text-slate-500">
                حالة Google Analytics:{' '}
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  {systemSettings.gaEnabled && systemSettings.gaMeasurementId
                    ? `مربوط (${systemSettings.gaMeasurementId})`
                    : 'تتبع محلي فقط (غير مربوط بـ GA4 بعد)'}
                </span>
              </p>
            </div>
            <button
              type="button"
              onClick={handleRefreshVisitors}
              disabled={refreshingVisitors}
              className="min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg self-start sm:self-auto whitespace-nowrap"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshingVisitors ? 'animate-spin' : ''}`} />
              <span>تحديث الإحصائيات</span>
            </button>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
              <div className="text-slate-500">إجمالي مشاهدات الصفحات</div>
              <div className="font-mono text-xl font-bold mt-1 tabular-nums">{visitorAnalytics?.totalVisits ?? 0}</div>
            </div>
            <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
              <div className="text-slate-500">الزوار الفريدون بالبصمة</div>
              <div className="font-mono text-xl font-bold mt-1 tabular-nums">{visitorAnalytics?.uniqueVisitors ?? 0}</div>
            </div>
            <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
              <div className="text-slate-500">زيارات بموافقة التحليل</div>
              <div className="font-mono text-xl font-bold mt-1 tabular-nums">{visitorAnalytics?.consentedVisits ?? 0}</div>
            </div>
            <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
              <div className="text-slate-500">مرسلة عبر معرف GA4</div>
              <div className="font-mono text-xl font-bold mt-1 tabular-nums">{visitorAnalytics?.gaTrackedVisits ?? 0}</div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-7 overflow-x-auto border border-slate-100 dark:border-slate-800 rounded-lg">
              <table className="w-full text-right text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 border-b border-slate-100 dark:border-slate-800">
                  <tr>
                    <th className="py-2.5 px-3 font-semibold">المسار الأكثر زيارة</th>
                    <th className="py-2.5 px-3 font-semibold">عنوان الصفحة</th>
                    <th className="py-2.5 px-3 font-semibold">المشاهدات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {!visitorAnalytics || visitorAnalytics.topPages.length === 0 ? (
                    <tr>
                      <td colSpan={3} className="py-6 px-4 text-center text-slate-500">
                        تُجمع الزيارات تلقائياً عند تصفح الصفحات العامة.
                      </td>
                    </tr>
                  ) : (
                    visitorAnalytics.topPages.map((pg) => (
                      <tr key={pg.path}>
                        <td className="py-2.5 px-3 font-mono text-slate-700 dark:text-slate-300" dir="ltr">
                          {pg.path}
                        </td>
                        <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400 truncate max-w-[220px]">
                          {pg.title}
                        </td>
                        <td className="py-2.5 px-3 font-mono font-semibold tabular-nums">{pg.views}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="lg:col-span-5 space-y-4">
              <div className="border border-slate-100 dark:border-slate-800 rounded-lg p-4 space-y-2.5">
                <h3 className="text-xs font-bold text-slate-900 dark:text-white">توزيع الأجهزة</h3>
                {!visitorAnalytics || visitorAnalytics.devices.length === 0 ? (
                  <p className="text-xs text-slate-500">لا توجد قراءات أجهزة مسجلة بعد.</p>
                ) : (
                  <div className="space-y-2 text-xs">
                    {visitorAnalytics.devices.map((d) => {
                      const pct =
                        visitorAnalytics.totalVisits > 0
                          ? Math.round((d.count / visitorAnalytics.totalVisits) * 100)
                          : 0;
                      return (
                        <div key={d.device} className="space-y-1">
                          <div className="flex items-center justify-between">
                            <span>{deviceLabel(d.device)}</span>
                            <span className="font-mono tabular-nums text-slate-500">
                              {d.count} ({pct}%)
                            </span>
                          </div>
                          <div className="h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                            <div className="h-full bg-blue-700 dark:bg-blue-500" style={{ width: `${pct}%` }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="border border-slate-100 dark:border-slate-800 rounded-lg p-4 space-y-2">
                <h3 className="text-xs font-bold text-slate-900 dark:text-white">أحدث الزيارات المسجلة</h3>
                <div className="divide-y divide-slate-100 dark:divide-slate-800 text-[11px]">
                  {(visitorAnalytics?.recentVisits || []).slice(0, 5).map((v) => (
                    <div key={v.id} className="py-1.5 flex items-center justify-between gap-2">
                      <span className="font-mono truncate" dir="ltr">{v.path}</span>
                      <span className="text-slate-500 shrink-0">
                        {deviceLabel(v.deviceType)} · {v.browser}
                      </span>
                    </div>
                  ))}
                  {(!visitorAnalytics || visitorAnalytics.recentVisits.length === 0) && (
                    <div className="py-2 text-slate-500">بانتظار تسجيل أول زيارة.</div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </AdminLayout>
  );
}

function DatabaseSwitchoverCard() {
  const { dbSummary, downloadPostgresMigration } = useApp();
  if (!dbSummary) return null;

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
            <Database className="w-4 h-4 text-blue-700 dark:text-blue-400" />
            <span>حالة قاعدة البيانات والترحيل إلى PostgreSQL</span>
          </div>
          <p className="text-xs text-slate-500">
            المحرك النشط: <span className="font-mono font-semibold">{dbSummary.driver}</span> · المسار المحلي:{' '}
            <span className="font-mono" dir="ltr">{dbSummary.sqliteFile}</span> · الحجم:{' '}
            <span className="font-mono tabular-nums">{Math.round(dbSummary.sizeBytes / 1024)} KB</span>
          </p>
        </div>
        <button
          type="button"
          onClick={downloadPostgresMigration}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg whitespace-nowrap shrink-0"
        >
          <Download className="w-3.5 h-3.5" />
          <span>تحميل مخطط PostgreSQL</span>
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
        {dbSummary.counts.map((c) => (
          <div key={c.table} className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
            <div className="text-slate-500 truncate">{c.label}</div>
            <div className="font-mono text-base font-bold text-slate-900 dark:text-white mt-1 tabular-nums">{c.rows}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminSettingsPage() {
  const { systemSettings, updateSystemSettings } = useApp();
  const [saved, setSaved] = useState(false);

  return (
    <AdminLayout title="إعدادات النظام">
      <div className="space-y-6">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setSaved(true);
          }}
          className="max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5"
        >
          <div className="space-y-1.5">
            <label className="text-xs font-medium">اسم النظام العام</label>
            <input
              type="text"
              value={systemSettings.siteName}
              onChange={(e) => {
                updateSystemSettings({ siteName: e.target.value });
                setSaved(false);
              }}
              className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium">مهلة انتهاء الجلسة (بالدقائق)</label>
            <input
              type="number"
              min={5}
              max={480}
              value={systemSettings.sessionTimeoutMinutes}
              onChange={(e) => {
                updateSystemSettings({ sessionTimeoutMinutes: Number(e.target.value) });
                setSaved(false);
              }}
              className="w-full px-3.5 py-2 text-sm font-mono bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
            />
          </div>
          <label className="flex items-center gap-2 text-xs cursor-pointer">
            <input
              type="checkbox"
              checked={systemSettings.maintenanceMode}
              onChange={(e) => {
                updateSystemSettings({ maintenanceMode: e.target.checked });
                setSaved(false);
              }}
              className="w-4 h-4 accent-blue-700"
            />
            <span>تفعيل وضع الصيانة الشامل للواجهة العامة</span>
          </label>
          <div className="flex items-center gap-3">
            <button type="submit" className="px-5 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg">
              حفظ الإعدادات
            </button>
            {saved && <span className="text-xs text-emerald-600">تم حفظ التغييرات.</span>}
          </div>
        </form>

        <DatabaseSwitchoverCard />
      </div>
    </AdminLayout>
  );
}

export function AdminSiteSettingsPage() {
  const { systemSettings, updateSystemSettings, googleVerifyResult, verifyGoogleIntegration } = useApp();
  const [siteName, setSiteName] = useState(systemSettings.siteName);
  const [supportEmail, setSupportEmail] = useState(systemSettings.supportEmail);
  const [canonicalBaseUrl, setCanonicalBaseUrl] = useState(systemSettings.canonicalBaseUrl);
  const [gaEnabled, setGaEnabled] = useState(systemSettings.gaEnabled);
  const [gaMeasurementId, setGaMeasurementId] = useState(systemSettings.gaMeasurementId);
  const [gtmContainerId, setGtmContainerId] = useState(systemSettings.gtmContainerId);
  const [respectCookieConsent, setRespectCookieConsent] = useState(systemSettings.respectCookieConsent);
  const [anonymizeIp, setAnonymizeIp] = useState(systemSettings.anonymizeIp);
  const [siteVerificationToken, setSiteVerificationToken] = useState(systemSettings.siteVerificationToken);
  const [verificationFileName, setVerificationFileName] = useState(systemSettings.verificationFileName);
  const [seoDefaultTitle, setSeoDefaultTitle] = useState(systemSettings.seoDefaultTitle);
  const [seoDefaultDescription, setSeoDefaultDescription] = useState(systemSettings.seoDefaultDescription);
  const [seoRobotsIndex, setSeoRobotsIndex] = useState(systemSettings.seoRobotsIndex);
  const [adsenseEnabled, setAdsenseEnabled] = useState(systemSettings.adsenseEnabled);
  const [adsenseClientId, setAdsenseClientId] = useState(systemSettings.adsenseClientId);
  const [adsenseAutoAds, setAdsenseAutoAds] = useState(systemSettings.adsenseAutoAds);
  const [adsenseTestMode, setAdsenseTestMode] = useState(systemSettings.adsenseTestMode);
  const [adsensePreviewForAdmin, setAdsensePreviewForAdmin] = useState(systemSettings.adsensePreviewForAdmin);
  const [adsenseHideOnMobile, setAdsenseHideOnMobile] = useState(systemSettings.adsenseHideOnMobile);
  const [adsenseSlots, setAdsenseSlots] = useState(systemSettings.adsenseSlots);
  const [adsTxtCustomLines, setAdsTxtCustomLines] = useState(systemSettings.adsTxtCustomLines);
  const [previewViewport, setPreviewViewport] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [saved, setSaved] = useState(false);
  const [verifying, setVerifying] = useState(false);

  useEffect(() => {
    setSiteName(systemSettings.siteName);
    setSupportEmail(systemSettings.supportEmail);
    setCanonicalBaseUrl(systemSettings.canonicalBaseUrl);
    setGaEnabled(systemSettings.gaEnabled);
    setGaMeasurementId(systemSettings.gaMeasurementId);
    setGtmContainerId(systemSettings.gtmContainerId);
    setRespectCookieConsent(systemSettings.respectCookieConsent);
    setAnonymizeIp(systemSettings.anonymizeIp);
    setSiteVerificationToken(systemSettings.siteVerificationToken);
    setVerificationFileName(systemSettings.verificationFileName);
    setSeoDefaultTitle(systemSettings.seoDefaultTitle);
    setSeoDefaultDescription(systemSettings.seoDefaultDescription);
    setSeoRobotsIndex(systemSettings.seoRobotsIndex);
    setAdsenseEnabled(systemSettings.adsenseEnabled);
    setAdsenseClientId(systemSettings.adsenseClientId);
    setAdsenseAutoAds(systemSettings.adsenseAutoAds);
    setAdsenseTestMode(systemSettings.adsenseTestMode);
    setAdsensePreviewForAdmin(systemSettings.adsensePreviewForAdmin);
    setAdsenseHideOnMobile(systemSettings.adsenseHideOnMobile);
    setAdsenseSlots(systemSettings.adsenseSlots);
    setAdsTxtCustomLines(systemSettings.adsTxtCustomLines || '');
  }, [systemSettings]);

  const clientStatus = getClientAnalyticsStatus();
  const adsenseClientStatus = getAdSenseClientStatus();
  const gaFormatOk = !gaMeasurementId.trim() || isValidGaMeasurementId(gaMeasurementId);
  const gtmFormatOk = !gtmContainerId.trim() || isValidGtmContainerId(gtmContainerId);
  const adsenseFormatOk = !adsenseClientId.trim() || isValidAdSenseClientId(adsenseClientId);
  const adsTxtPreview = buildAdsTxtPreview(adsenseClientId, adsTxtCustomLines);

  const buildPatch = () => ({
    siteName: siteName.trim() || systemSettings.siteName,
    supportEmail: supportEmail.trim() || systemSettings.supportEmail,
    canonicalBaseUrl: canonicalBaseUrl.trim(),
    gaEnabled,
    gaMeasurementId: gaMeasurementId.trim().toUpperCase(),
    gtmContainerId: gtmContainerId.trim().toUpperCase(),
    respectCookieConsent,
    anonymizeIp,
    siteVerificationToken: siteVerificationToken.trim(),
    verificationFileName: verificationFileName.trim(),
    seoDefaultTitle: seoDefaultTitle.trim(),
    seoDefaultDescription: seoDefaultDescription.trim(),
    seoRobotsIndex,
    adsenseEnabled,
    adsenseClientId: adsenseClientId.trim(),
    adsenseAutoAds,
    adsenseTestMode,
    adsensePreviewForAdmin,
    adsenseHideOnMobile,
    adsenseSlots,
    adsTxtCustomLines,
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSystemSettings(buildPatch());
    setSaved(true);
  };

  const handleRunVerify = async () => {
    setVerifying(true);
    updateSystemSettings(buildPatch());
    await new Promise((r) => setTimeout(r, 150));
    await verifyGoogleIntegration();
    setVerifying(false);
    setSaved(true);
  };

  return (
    <AdminLayout
      title="إعدادات الموقع وجوجل وSEO وAdSense"
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <a
            href="/robots.txt"
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg whitespace-nowrap"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>robots.txt</span>
          </a>
          <a
            href="/sitemap.xml"
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg whitespace-nowrap"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>sitemap.xml</span>
          </a>
          <a
            href="/ads.txt"
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg whitespace-nowrap"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>ads.txt</span>
          </a>
          <button
            type="button"
            onClick={handleRunVerify}
            disabled={verifying}
            className="min-h-[38px] inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg whitespace-nowrap"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${verifying ? 'animate-spin' : ''}`} />
            <span>{verifying ? 'جاري الفحص...' : 'التحقق من الربط الآن'}</span>
          </button>
        </div>
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form onSubmit={handleSave} className="lg:col-span-7 space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-4">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              بيانات البوابة والنطاق الأساسي
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium">عنوان البوابة العامة</label>
                <input
                  type="text"
                  value={siteName}
                  onChange={(e) => {
                    setSiteName(e.target.value);
                    setSaved(false);
                  }}
                  className="w-full min-h-[40px] px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium">بريد الدعم والتواصل العام</label>
                <input
                  type="email"
                  dir="ltr"
                  value={supportEmail}
                  onChange={(e) => {
                    setSupportEmail(e.target.value);
                    setSaved(false);
                  }}
                  className="w-full min-h-[40px] px-3.5 py-2 text-sm text-left font-mono bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium">الرابط الأساسي المعتمد (Canonical URL)</label>
              <input
                type="url"
                dir="ltr"
                placeholder="https://example.sa"
                value={canonicalBaseUrl}
                onChange={(e) => {
                  setCanonicalBaseUrl(e.target.value);
                  setSaved(false);
                }}
                className="w-full min-h-[40px] px-3.5 py-2 text-sm text-left font-mono bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
              />
              <p className="text-[11px] text-slate-500">
                يُترك فارغاً لاستخدام عنوان الخادم التلقائي في ملفات sitemap.xml وrobots.txt والوسوم القانونية.
              </p>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-blue-700 dark:text-blue-400" />
                <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  ربط Google Analytics (GA4) و Tag Manager
                </h2>
              </div>
            </div>

            <label className="flex items-center justify-between gap-3 p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 text-xs cursor-pointer">
              <div>
                <div className="font-semibold text-slate-900 dark:text-white">تفعيل Google Analytics في الصفحات</div>
                <div className="text-slate-500 mt-0.5">يحقن سكربت gtag.js ويرسل مشاهدات الصفحات تلقائياً</div>
              </div>
              <input
                type="checkbox"
                checked={gaEnabled}
                onChange={(e) => {
                  setGaEnabled(e.target.checked);
                  setSaved(false);
                }}
                className="w-4 h-4 accent-blue-700 shrink-0"
              />
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium">معرف قياس GA4 (Measurement ID)</label>
                <input
                  type="text"
                  dir="ltr"
                  placeholder="G-XXXXXXXXXX"
                  value={gaMeasurementId}
                  onChange={(e) => {
                    setGaMeasurementId(e.target.value);
                    setSaved(false);
                  }}
                  className={`w-full min-h-[40px] px-3.5 py-2 text-sm text-left font-mono bg-slate-50 dark:bg-slate-800 border rounded-lg ${
                    gaFormatOk ? 'border-slate-200 dark:border-slate-700' : 'border-red-500'
                  }`}
                />
                {!gaFormatOk && (
                  <p className="text-[11px] text-red-600">الصيغة الصحيحة تبدأ بـ G- مثل G-A1B2C3D4E5</p>
                )}
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium">حاوية Google Tag Manager (اختياري)</label>
                <input
                  type="text"
                  dir="ltr"
                  placeholder="GTM-XXXXXXX"
                  value={gtmContainerId}
                  onChange={(e) => {
                    setGtmContainerId(e.target.value);
                    setSaved(false);
                  }}
                  className={`w-full min-h-[40px] px-3.5 py-2 text-sm text-left font-mono bg-slate-50 dark:bg-slate-800 border rounded-lg ${
                    gtmFormatOk ? 'border-slate-200 dark:border-slate-700' : 'border-red-500'
                  }`}
                />
                {!gtmFormatOk && (
                  <p className="text-[11px] text-red-600">الصيغة الصحيحة تبدأ بـ GTM- مثل GTM-K9P2L4M</p>
                )}
              </div>
            </div>

            <div className="space-y-2.5 pt-1 text-xs">
              <label className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={respectCookieConsent}
                  onChange={(e) => {
                    setRespectCookieConsent(e.target.checked);
                    setSaved(false);
                  }}
                  className="w-4 h-4 accent-blue-700"
                />
                <span>ربط التتبع مع موافقة الزائر على الكوكيز (Google Consent Mode v2)</span>
              </label>
              <label className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={anonymizeIp}
                  onChange={(e) => {
                    setAnonymizeIp(e.target.checked);
                    setSaved(false);
                  }}
                  className="w-4 h-4 accent-blue-700"
                />
                <span>تعمية عنوان IP تلقائياً في قياسات جوجل (anonymize_ip)</span>
              </label>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Search className="w-4 h-4 text-blue-700 dark:text-blue-400" />
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                تحسين محركات البحث (SEO) والتحقق من Google Search Console
              </h2>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <label className="font-medium">العنوان الافتراضي لمحركات البحث (Meta Title)</label>
                <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                  {seoDefaultTitle.length} / 60
                </span>
              </div>
              <input
                type="text"
                value={seoDefaultTitle}
                onChange={(e) => {
                  setSeoDefaultTitle(e.target.value);
                  setSaved(false);
                }}
                className="w-full min-h-[40px] px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <label className="font-medium">الوصف التعريفي الافتراضي (Meta Description)</label>
                <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                  {seoDefaultDescription.length} / 160
                </span>
              </div>
              <textarea
                rows={3}
                value={seoDefaultDescription}
                onChange={(e) => {
                  setSeoDefaultDescription(e.target.value);
                  setSaved(false);
                }}
                className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium">رمز التحقق HTML Meta (Google Search Console)</label>
                <input
                  type="text"
                  dir="ltr"
                  placeholder="google-site-verification token"
                  value={siteVerificationToken}
                  onChange={(e) => {
                    setSiteVerificationToken(e.target.value);
                    setSaved(false);
                  }}
                  className="w-full min-h-[40px] px-3.5 py-2 text-xs text-left font-mono bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium">أو اسم ملف التحقق HTML</label>
                <input
                  type="text"
                  dir="ltr"
                  placeholder="google1234567890abcdef.html"
                  value={verificationFileName}
                  onChange={(e) => {
                    setVerificationFileName(e.target.value);
                    setSaved(false);
                  }}
                  className="w-full min-h-[40px] px-3.5 py-2 text-xs text-left font-mono bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
                />
              </div>
            </div>

            <label className="flex items-center gap-2.5 text-xs cursor-pointer">
              <input
                type="checkbox"
                checked={seoRobotsIndex}
                onChange={(e) => {
                  setSeoRobotsIndex(e.target.checked);
                  setSaved(false);
                }}
                className="w-4 h-4 accent-blue-700"
              />
              <span>السماح لمحركات البحث بأرشفة الصفحات العامة (index, follow)</span>
            </label>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <LayoutGrid className="w-4 h-4 text-blue-700 dark:text-blue-400" />
                <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  ربط Google AdSense وملف ads.txt
                </h2>
              </div>
              <a
                href="/ads.txt"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline inline-flex items-center gap-1"
              >
                <span>معاينة ads.txt</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>

            <label className="flex items-center justify-between gap-3 p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 text-xs cursor-pointer">
              <div>
                <div className="font-semibold text-slate-900 dark:text-white">تفعيل إعلانات Google AdSense في الصفحات العامة</div>
                <div className="text-slate-500 mt-0.5">
                  يحقن وسم google-adsense-account وسكربت adsbygoogle.js مع استثناء لوحات الإدارة والمصادقة والأخطاء تلقائياً
                </div>
              </div>
              <input
                type="checkbox"
                checked={adsenseEnabled}
                onChange={(e) => {
                  setAdsenseEnabled(e.target.checked);
                  setSaved(false);
                }}
                className="w-4 h-4 accent-blue-700 shrink-0"
              />
            </label>

            <div className="space-y-1.5">
              <label className="text-xs font-medium">معرف ناشر AdSense (Client / Publisher ID)</label>
              <input
                type="text"
                dir="ltr"
                placeholder="ca-pub-1234567890123456"
                value={adsenseClientId}
                onChange={(e) => {
                  setAdsenseClientId(e.target.value);
                  setSaved(false);
                }}
                className={`w-full min-h-[40px] px-3.5 py-2 text-sm text-left font-mono bg-slate-50 dark:bg-slate-800 border rounded-lg ${
                  adsenseFormatOk ? 'border-slate-200 dark:border-slate-700' : 'border-red-500'
                }`}
              />
              {!adsenseFormatOk ? (
                <p className="text-[11px] text-red-600">الصيغة المعتمدة: ca-pub- متبوعة بـ 16 رقماً بالضبط.</p>
              ) : (
                <p className="text-[11px] text-slate-500">
                  يُحدّث تلقائياً وسم الملكية في الترويسة وسطراً معتمداً في ملف الخدمة /ads.txt وزاحف Mediapartners-Google في robots.txt.
                </p>
              )}
            </div>

            <div className="space-y-3">
              <div className="text-xs font-semibold text-slate-900 dark:text-white">
                أرقام الوحدات الإعلانية حسب المواضع (Ad Slot IDs)
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {(Object.keys(ADSENSE_PLACEMENTS) as AdPlacementKey[]).map((key) => {
                  const spec = ADSENSE_PLACEMENTS[key];
                  const val = adsenseSlots?.[key] || '';
                  const slotOk = !val.trim() || isValidAdSlotId(val);
                  return (
                    <div key={key} className="space-y-1">
                      <label className="text-[11px] font-medium text-slate-700 dark:text-slate-300 flex items-center justify-between gap-2">
                        <span className="truncate">{spec.title}</span>
                        <span className="text-slate-400 font-normal shrink-0">{spec.pageLabel}</span>
                      </label>
                      <input
                        type="text"
                        dir="ltr"
                        placeholder="1234567890"
                        value={val}
                        onChange={(e) => {
                          const cleaned = e.target.value.replace(/\D/g, '').slice(0, 14);
                          setAdsenseSlots((prev) => ({ ...prev, [key]: cleaned }));
                          setSaved(false);
                        }}
                        className={`w-full min-h-[38px] px-3 py-1.5 text-xs text-left font-mono bg-slate-50 dark:bg-slate-800 border rounded-lg ${
                          slotOk ? 'border-slate-200 dark:border-slate-700' : 'border-red-500'
                        }`}
                      />
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs pt-1">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={adsenseAutoAds}
                  onChange={(e) => {
                    setAdsenseAutoAds(e.target.checked);
                    setSaved(false);
                  }}
                  className="w-4 h-4 accent-blue-700"
                />
                <span>تفعيل الإعلانات التلقائية (Auto Ads)</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={adsenseTestMode}
                  onChange={(e) => {
                    setAdsenseTestMode(e.target.checked);
                    setSaved(false);
                  }}
                  className="w-4 h-4 accent-blue-700"
                />
                <span>وضع الاختبار الآمن (data-adtest="on")</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={adsensePreviewForAdmin}
                  onChange={(e) => {
                    setAdsensePreviewForAdmin(e.target.checked);
                    setSaved(false);
                  }}
                  className="w-4 h-4 accent-blue-700"
                />
                <span>معاينة مواضع الإعلانات للمشرفين فقط</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={adsenseHideOnMobile}
                  onChange={(e) => {
                    setAdsenseHideOnMobile(e.target.checked);
                    setSaved(false);
                  }}
                  className="w-4 h-4 accent-blue-700"
                />
                <span>إخفاء الإعلانات على الهواتف الصغيرة (&lt;640px)</span>
              </label>
            </div>

            <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-800 dark:text-slate-200">محتوى ملف الخدمة /ads.txt المباشر</span>
                <span className="text-[11px] text-slate-400">معيار IAB Tech Lab</span>
              </div>
              <pre
                dir="ltr"
                className="p-3 rounded-lg bg-slate-950 text-emerald-300 font-mono text-[11px] overflow-x-auto leading-relaxed"
              >
                {adsTxtPreview}
              </pre>
              <div className="space-y-1">
                <label className="text-[11px] text-slate-500">أسطر إضافية اختيارية لملف ads.txt (شركاء إضافيون)</label>
                <textarea
                  rows={2}
                  dir="ltr"
                  placeholder="domain.com, pub-0000000000000000, RESELLER, f08c47fec0942fa0"
                  value={adsTxtCustomLines}
                  onChange={(e) => {
                    setAdsTxtCustomLines(e.target.value);
                    setSaved(false);
                  }}
                  className="w-full px-3 py-2 text-xs text-left font-mono bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="submit"
                className="min-h-[42px] px-5 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg"
              >
                حفظ إعدادات الموقع وجوجل وAdSense
              </button>
              {saved && <span className="text-xs text-emerald-600 dark:text-emerald-400">تم حفظ الإعدادات بنجاح.</span>}
            </div>
          </div>
        </form>

        <aside className="lg:col-span-5 space-y-5">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                حالة الربط والتحقق الفوري
              </h3>
              {systemSettings.gaLastVerifiedAt && (
                <span className="text-[11px] font-mono text-slate-400 tabular-nums" dir="ltr">
                  {systemSettings.gaLastVerifiedAt.slice(0, 19).replace('T', ' ')}
                </span>
              )}
            </div>

            <dl className="grid grid-cols-3 gap-2.5 text-xs">
              <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60">
                <dt className="text-slate-500 truncate">حالة gtag</dt>
                <dd className="font-semibold mt-1 text-slate-900 dark:text-white truncate">
                  {clientStatus.gtagReady ? 'نشط' : 'معطّل'}
                </dd>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60">
                <dt className="text-slate-500 truncate">حالة AdSense</dt>
                <dd className="font-semibold mt-1 text-slate-900 dark:text-white truncate">
                  {adsenseClientStatus.activeClientId ? 'مهيّأ' : 'بانتظار الربط'}
                </dd>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60">
                <dt className="text-slate-500 truncate">dataLayer</dt>
                <dd className="font-mono font-semibold mt-1 tabular-nums">{clientStatus.dataLayerEvents}</dd>
              </div>
            </dl>

            {googleVerifyResult ? (
              <div className="space-y-2.5">
                {googleVerifyResult.checks.map((chk) => (
                  <div
                    key={chk.key}
                    className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 space-y-1 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-slate-900 dark:text-white">{chk.label}</span>
                      <span
                        className={`inline-flex items-center gap-1 font-semibold shrink-0 ${
                          chk.status === 'pass'
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : chk.status === 'warn'
                            ? 'text-amber-700 dark:text-amber-400'
                            : 'text-red-700 dark:text-red-400'
                        }`}
                      >
                        {chk.status === 'pass' ? (
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        ) : chk.status === 'warn' ? (
                          <AlertTriangle className="w-3.5 h-3.5" />
                        ) : (
                          <XCircle className="w-3.5 h-3.5" />
                        )}
                        <span>{chk.status === 'pass' ? 'مكتمل' : chk.status === 'warn' ? 'تنبيه' : 'يحتاج تصحيح'}</span>
                      </span>
                    </div>
                    <p className="text-slate-600 dark:text-slate-400 leading-relaxed">{chk.detail}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800/40 text-xs text-slate-600 dark:text-slate-400 leading-relaxed space-y-3">
                <p>
                  اضغط على «التحقق من الربط الآن» لاختبار صيغة معرف GA4، وسوم Google Search Console، وتوفر ملفات{' '}
                  <span className="font-mono" dir="ltr">robots.txt</span> و{' '}
                  <span className="font-mono" dir="ltr">sitemap.xml</span>.
                </p>
                <button
                  type="button"
                  onClick={handleRunVerify}
                  disabled={verifying}
                  className="min-h-[38px] px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg"
                >
                  {verifying ? 'جاري التحقق...' : 'بدء التحقق الآن'}
                </button>
              </div>
            )}
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                توزيع أماكن الإعلانات حسب حجم الشاشة
              </h3>
              <div className="inline-flex items-center p-1 bg-slate-100 dark:bg-slate-800 rounded-lg self-start">
                {[
                  { id: 'desktop', label: 'حاسوب', Icon: Monitor },
                  { id: 'tablet', label: 'تابلت', Icon: Tablet },
                  { id: 'mobile', label: 'هاتف', Icon: Smartphone },
                ].map(({ id, label, Icon }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setPreviewViewport(id as 'desktop' | 'tablet' | 'mobile')}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors whitespace-nowrap ${
                      previewViewport === id
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2.5">
              {(Object.keys(ADSENSE_PLACEMENTS) as AdPlacementKey[]).map((key) => {
                const spec = ADSENSE_PLACEMENTS[key];
                const activeSlot = adsenseSlots?.[key] || '';
                const sizeLabel =
                  previewViewport === 'desktop'
                    ? spec.desktopSize
                    : previewViewport === 'tablet'
                    ? spec.tabletSize
                    : adsenseHideOnMobile
                    ? 'مخفي على الهاتف'
                    : spec.mobileSize;

                return (
                  <div
                    key={key}
                    className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/30 space-y-1.5 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-slate-900 dark:text-white">{spec.title}</span>
                      <span className="font-mono text-[11px] text-blue-700 dark:text-blue-400 tabular-nums" dir="ltr">
                        {sizeLabel}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500">
                      <span>{spec.pageLabel}</span>
                      <span className="font-mono tabular-nums" dir="ltr">
                        {activeSlot ? `Slot: ${activeSlot}` : 'بدون رقم Slot'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            <p className="text-[11px] text-slate-500 leading-relaxed border-t border-slate-100 dark:border-slate-800 pt-3">
              وفق معايير Google AdSense: تُحجب الإعلانات تلقائياً عن لوحة الإدارة، صفحات تسجيل الدخول والحساب، وصفحات الخطأ والصيانة، مع حجز الارتفاع مسبقاً لمنع اهتزاز التخطيط (CLS).
            </p>
          </div>
        </aside>
      </div>
    </AdminLayout>
  );
}

export function AdminEmailSettingsPage() {
  const { systemSettings, updateSystemSettings } = useApp();
  const [saved, setSaved] = useState(false);

  return (
    <AdminLayout title="إعدادات البريد الإلكتروني العامة">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setSaved(true);
        }}
        className="max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium">اسم المرسل الافتراضي</label>
            <input
              type="text"
              value={systemSettings.fromName}
              onChange={(e) => {
                updateSystemSettings({ fromName: e.target.value });
                setSaved(false);
              }}
              className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium">عنوان المرسل</label>
            <input
              type="email"
              dir="ltr"
              value={systemSettings.fromAddress}
              onChange={(e) => {
                updateSystemSettings({ fromAddress: e.target.value });
                setSaved(false);
              }}
              className="w-full px-3.5 py-2 text-sm text-left font-mono bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
            />
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button type="submit" className="px-5 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg">
            حفظ الإعدادات
          </button>
          {saved && <span className="text-xs text-emerald-600">تم الحفظ.</span>}
        </div>
      </form>
    </AdminLayout>
  );
}

export function AdminSecurityPage() {
  const { systemSettings, updateSystemSettings } = useApp();

  return (
    <AdminLayout title="إعدادات الأمان">
      <div className="max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm font-semibold">إلزام المصادقة الثنائية (2FA) لجميع المشرفين</div>
            <div className="text-xs text-slate-500 mt-0.5">يمنع الدخول إلى لوحة التحكم بدون رمز تحقق ثاني.</div>
          </div>
          <input
            type="checkbox"
            checked={systemSettings.enforce2FA}
            onChange={(e) => updateSystemSettings({ enforce2FA: e.target.checked })}
            className="w-4 h-4 accent-blue-700 cursor-pointer"
          />
        </div>
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
          <Shield className="w-4 h-4 text-blue-700" />
          <span>تشفير قواعد البيانات والنسخ الاحتياطية مفعل بمعيار AES-256-GCM.</span>
        </div>
      </div>
    </AdminLayout>
  );
}

export function AdminSessionsPage() {
  const { sessions, revokeSession } = useApp();

  return (
    <AdminLayout title="إدارة الجلسات">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-100 dark:divide-slate-800">
        {sessions.map((s) => (
          <div key={s.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
            <div className="space-y-1">
              <div className="font-semibold text-sm text-slate-900 dark:text-white">
                {s.user}
                {s.userId && <span className="font-mono text-[11px] font-normal text-slate-400 mr-2" dir="ltr">{s.userId}</span>}
                {s.current && <span className="text-blue-700 dark:text-blue-400 font-normal mr-1">· الجلسة الحالية</span>}
              </div>
              <div className="text-slate-500">
                {s.device} · {s.location} · <span className="font-mono" dir="ltr">{s.ip}</span>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-400 font-mono" dir="ltr">
                {s.fingerprintHash && <span>FP: {s.fingerprintHash}</span>}
                {s.roleCode && <span>Role: {s.roleCode}</span>}
                {s.createdAt && <span>Started: {s.createdAt}</span>}
              </div>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-slate-500">{s.lastActive}</span>
              {!s.current && (
                <button
                  type="button"
                  onClick={() => revokeSession(s.id)}
                  className="text-red-600 hover:underline font-medium"
                >
                  إنهاء الجلسة
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </AdminLayout>
  );
}

export function AdminBackupsPage() {
  const { backups, createBackup } = useApp();
  const [label, setLabel] = useState('نسخة يدوية فورية');

  return (
    <AdminLayout
      title="النسخ الاحتياطي"
      actions={
        <button
          type="button"
          onClick={() => createBackup(label)}
          className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg"
        >
          إنشاء نسخة احتياطية الآن
        </button>
      }
    >
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-x-auto">
        <table className="w-full text-right text-xs">
          <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500">
            <tr>
              <th className="py-3 px-4 font-semibold">الوصف</th>
              <th className="py-3 px-4 font-semibold">النوع</th>
              <th className="py-3 px-4 font-semibold">الحجم</th>
              <th className="py-3 px-4 font-semibold">التشفير</th>
              <th className="py-3 px-4 font-semibold">تاريخ الإنشاء</th>
              <th className="py-3 px-4 font-semibold">الحالة</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {backups.map((b) => (
              <tr key={b.id}>
                <td className="py-3 px-4 font-semibold">{b.label}</td>
                <td className="py-3 px-4">{b.type}</td>
                <td className="py-3 px-4 font-mono tabular-nums" dir="ltr">{b.size}</td>
                <td className="py-3 px-4 font-mono">{b.encryption}</td>
                <td className="py-3 px-4 font-mono tabular-nums">{b.createdAt}</td>
                <td className="py-3 px-4 text-emerald-700 dark:text-emerald-400 font-medium">{b.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminLayout>
  );
}

export function AdminSystemMonitorPage() {
  const { refreshDbSummary, dbSummary } = useApp();
  const [refreshCount, setRefreshCount] = useState(0);
  const nodes = [
    { name: 'بوابة API المركزية (الرياض)', cpu: '31%', ram: '58%', latency: '24 ms', status: 'يعمل بشكل طبيعي' },
    { name: 'محرك طابور البريد (SMTP Worker)', cpu: '44%', ram: '62%', latency: '18 ms', status: 'يعمل بشكل طبيعي' },
    {
      name: `قاعدة البيانات المحلية (${dbSummary?.driver || 'sqlite'})`,
      cpu: '19%',
      ram: `${Math.round((dbSummary?.sizeBytes || 98304) / 1024)} KB`,
      latency: '4 ms',
      status: 'يعمل بشكل طبيعي',
    },
    { name: 'خدمة التخزين والنسخ الاحتياطي', cpu: '12%', ram: '34%', latency: '31 ms', status: 'يعمل بشكل طبيعي' },
  ];

  return (
    <AdminLayout
      title="مراقبة النظام"
      actions={
        <button
          type="button"
          onClick={() => {
            setRefreshCount((c) => c + 1);
            refreshDbSummary();
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium border border-slate-200 dark:border-slate-700 rounded-lg"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>تحديث القراءات ({refreshCount})</span>
        </button>
      }
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {nodes.map((n) => (
            <div key={n.name} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold text-sm text-slate-900 dark:text-white">{n.name}</h2>
                <span className="text-xs text-emerald-700 dark:text-emerald-400 font-medium">{n.status}</span>
              </div>
              <div className="grid grid-cols-3 gap-3 text-xs pt-2 border-t border-slate-100 dark:border-slate-800">
                <div><span className="text-slate-500 block">المعالج</span><span className="font-mono font-semibold tabular-nums">{n.cpu}</span></div>
                <div><span className="text-slate-500 block">الذاكرة / الحجم</span><span className="font-mono font-semibold tabular-nums">{n.ram}</span></div>
                <div><span className="text-slate-500 block">الاستجابة</span><span className="font-mono font-semibold tabular-nums" dir="ltr">{n.latency}</span></div>
              </div>
            </div>
          ))}
        </div>

        <DatabaseSwitchoverCard />
      </div>
    </AdminLayout>
  );
}

export function AdminLanguagesPage() {
  const { languages, toggleLanguage } = useApp();

  return (
    <AdminLayout title="إدارة اللغات">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-100 dark:divide-slate-800">
        {languages.map((l) => (
          <div key={l.code} className="p-5 flex items-center justify-between text-xs">
            <div>
              <div className="font-semibold text-sm text-slate-900 dark:text-white">{l.name}</div>
              <div className="font-mono text-slate-500">{l.code} · تغطية الترجمة {l.coverage}</div>
            </div>
            <button
              type="button"
              onClick={() => toggleLanguage(l.code)}
              className="px-3 py-1.5 border border-slate-200 dark:border-slate-700 rounded-lg"
            >
              {l.active ? 'مفعلة (إيقاف)' : 'معطلة (تفعيل)'}
            </button>
          </div>
        ))}
      </div>
    </AdminLayout>
  );
}

export function AdminThemesPage() {
  const { theme, toggleTheme } = useApp();

  return (
    <AdminLayout title="إدارة السمات والمظهر">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl">
        <button
          type="button"
          onClick={() => theme !== 'light' && toggleTheme()}
          className={`text-right p-6 rounded-xl border transition-colors ${
            theme === 'light'
              ? 'border-blue-700 bg-white text-slate-900'
              : 'border-slate-800 bg-slate-900 text-slate-300'
          }`}
        >
          <div className="font-display text-base font-bold">الوضع الفاتح المؤسسي (Alabaster)</div>
          <p className="text-xs text-slate-500 mt-1">خلفية فاتحة مريحة لقراءة الجداول والتقارير الطويلة.</p>
          <div className="mt-4 text-xs font-semibold text-blue-700">{theme === 'light' ? 'مفعل حالياً' : 'تفعيل الوضع الفاتح'}</div>
        </button>

        <button
          type="button"
          onClick={() => theme !== 'dark' && toggleTheme()}
          className={`text-right p-6 rounded-xl border transition-colors ${
            theme === 'dark'
              ? 'border-blue-500 bg-slate-900 text-white'
              : 'border-slate-200 bg-white text-slate-700'
          }`}
        >
          <div className="font-display text-base font-bold">الوضع الداكن الليلي (Deep Slate)</div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">تباين عالٍ مخصص لفرق المراقبة والعمليات المسائية.</p>
          <div className="mt-4 text-xs font-semibold text-blue-600 dark:text-blue-400">{theme === 'dark' ? 'مفعل حالياً' : 'تفعيل الوضع الداكن'}</div>
        </button>
      </div>
    </AdminLayout>
  );
}

export function AdminIntegrationsPage() {
  const { integrations, toggleIntegration, rotateApiKey, systemSettings } = useApp();

  return (
    <AdminLayout title="إدارة التكاملات وواجهات API">
      <div className="space-y-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-semibold flex items-center gap-1.5">
              <Key className="w-3.5 h-3.5 text-blue-700" />
              <span>مفتاح الواجهة البرمجية الرئيسي</span>
            </div>
            <div className="font-mono text-xs text-slate-500" dir="ltr">
              {systemSettings.apiKeyPrefix || 'mh_live_99481029384710a8b7c6d5'}
            </div>
          </div>
          <button
            type="button"
            onClick={rotateApiKey}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 self-start"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>تدوير المفتاح</span>
          </button>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-100 dark:divide-slate-800">
          {integrations.map((item) => (
            <div key={item.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div>
                <div className="font-semibold text-sm text-slate-900 dark:text-white">{item.name}</div>
                <div className="font-mono text-slate-500 mt-0.5" dir="ltr">{item.endpoint}</div>
              </div>
              <button
                type="button"
                onClick={() => toggleIntegration(item.id)}
                className="px-3.5 py-1.5 border border-slate-200 dark:border-slate-700 rounded-lg font-medium self-start"
              >
                {item.active ? 'مفعل (تعطيل)' : 'غير مفعل (تفعيل)'}
              </button>
            </div>
          ))}
        </div>
      </div>
    </AdminLayout>
  );
}

export function AdminSupportPage() {
  const { supportTickets, addSupportTicket, updateTicketStatus } = useApp();
  const [subject, setSubject] = useState('');
  const [priority, setPriority] = useState<'عاجل' | 'متوسط' | 'عادي'>('متوسط');

  return (
    <AdminLayout title="مركز الدعم الفني">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-100 dark:divide-slate-800">
          {supportTickets.map((t) => (
            <div key={t.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-slate-500">{t.id}</span>
                  <span>·</span>
                  <span className="font-semibold text-sm text-slate-900 dark:text-white">{t.subject}</span>
                </div>
                <div className="text-slate-500">
                  الجهة: {t.requester} · الأولوية: {t.priority} · التحديث: {t.updatedAt}
                </div>
              </div>
              <select
                value={t.status}
                onChange={(e) => updateTicketStatus(t.id, e.target.value as 'مفتوحة' | 'قيد المعالجة' | 'مغلقة')}
                className="px-3 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
              >
                <option value="مفتوحة">مفتوحة</option>
                <option value="قيد المعالجة">قيد المعالجة</option>
                <option value="مغلقة">مغلقة</option>
              </select>
            </div>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!subject.trim()) return;
            addSupportTicket({ subject, requester: 'العمليات الداخلية', priority, status: 'مفتوحة' });
            setSubject('');
          }}
          className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4 self-start"
        >
          <h2 className="font-display text-base font-bold">فتح تذكرة جديدة</h2>
          <input
            type="text"
            required
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="عنوان المشكلة أو الطلب"
            className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
          />
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value as 'عاجل' | 'متوسط' | 'عادي')}
            className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
          >
            <option value="عاجل">عاجل</option>
            <option value="متوسط">متوسط</option>
            <option value="عادي">عادي</option>
          </select>
          <button type="submit" className="w-full py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg">
            إنشاء التذكرة
          </button>
        </form>
      </div>
    </AdminLayout>
  );
}

export function AdminProfilePage() {
  const { authUser, currentSession, updateProfile, notifications, supportTickets, invoices } = useApp();
  const [name, setName] = useState(authUser.name);
  const [email, setEmail] = useState(authUser.email);
  const [twoFA, setTwoFA] = useState(authUser.twoFactorEnabled);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setName(authUser.name);
    setEmail(authUser.email);
    setTwoFA(authUser.twoFactorEnabled);
  }, [authUser.name, authUser.email, authUser.twoFactorEnabled]);

  return (
    <AdminLayout title="الملف الشخصي">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateProfile({ name, email, twoFactorEnabled: twoFA });
            setSaved(true);
          }}
          className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5"
        >
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pb-4 border-b border-slate-100 dark:border-slate-800 text-xs">
            <div>
              <span className="text-slate-500 block">رقم المستخدم</span>
              <span className="font-mono font-semibold" dir="ltr">{authUser.id}</span>
            </div>
            <div>
              <span className="text-slate-500 block">الدور الوظيفي</span>
              <span className="font-semibold">{authUser.role}</span>
            </div>
            <div>
              <span className="text-slate-500 block">رمز الصلاحية</span>
              <span className="font-mono" dir="ltr">{authUser.roleCode}</span>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium">الاسم الكامل</label>
            <input
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setSaved(false);
              }}
              className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium">البريد الإلكتروني</label>
            <input
              type="email"
              dir="ltr"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setSaved(false);
              }}
              className="w-full px-3.5 py-2 text-sm text-left font-mono bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
            />
          </div>
          <label className="flex items-center gap-2 text-xs cursor-pointer">
            <input
              type="checkbox"
              checked={twoFA}
              onChange={(e) => {
                setTwoFA(e.target.checked);
                setSaved(false);
              }}
              className="w-4 h-4 accent-blue-700"
            />
            <span>تفعيل المصادقة الثنائية لهذا الحساب</span>
          </label>
          <div className="flex items-center gap-3">
            <button type="submit" className="px-5 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg">
              حفظ التعديلات
            </button>
            {saved && <span className="text-xs text-emerald-600">تم تحديث ملفك الشخصي.</span>}
          </div>
        </form>

        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3 text-xs">
            <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">بيانات الجلسة والبصمة النشطة</h2>
            <div className="flex justify-between"><span className="text-slate-500">الجهاز</span><span>{currentSession?.device || '—'}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">بصمة المتصفح</span><span className="font-mono" dir="ltr">{currentSession?.fingerprintHash || '—'}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">البيانات المجلوبة لحسابك</span><span className="tabular-nums">{invoices.length} فواتير · {supportTickets.length} تذاكر · {notifications.length} إشعارات</span></div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-2.5 text-xs">
            <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">الصلاحيات الممنوحة لدورك</h2>
            <div className="flex flex-wrap gap-2 font-mono text-[11px] text-slate-600 dark:text-slate-300" dir="ltr">
              {authUser.permissions.map((perm) => (
                <span key={perm} className="px-2 py-1 bg-slate-100 dark:bg-slate-800 rounded-md">
                  {perm}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
