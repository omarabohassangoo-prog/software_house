import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, Download, Play, Plus, Trash2 } from 'lucide-react';
import { AdminLayout } from '../components/AdminLayout';
import { useApp } from '../context/AppContext';

export function EmailDashboardPage() {
  const { emailProviders, emailTemplates, emailCampaigns, suppressions } = useApp();
  const totalQuotaUsed = emailProviders.reduce((acc, p) => acc + p.usedToday, 0);

  return (
    <AdminLayout
      title="لوحة معلومات البريد الإلكتروني"
      actions={
        <>
          <Link to="/admin/email/campaigns/create" className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg">
            إنشاء حملة
          </Link>
          <Link to="/admin/email/test-connection" className="px-4 py-2 text-xs font-medium border border-slate-200 dark:border-slate-700 rounded-lg">
            اختبار الاتصال
          </Link>
        </>
      }
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <div className="text-xs text-slate-500">المرسل اليوم</div>
          <div className="font-mono text-2xl font-bold mt-2 tabular-nums">{totalQuotaUsed.toLocaleString('en-US')}</div>
          <div className="text-xs text-emerald-700 dark:text-emerald-400 mt-1">معدل التسليم 99.4%</div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <div className="text-xs text-slate-500">القوالب المعتمدة</div>
          <div className="font-mono text-2xl font-bold mt-2 tabular-nums">{emailTemplates.length}</div>
          <div className="text-xs text-blue-700 dark:text-blue-400 mt-1"><Link to="/admin/email/templates/editor" className="hover:underline">فتح المحرر</Link></div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <div className="text-xs text-slate-500">الحملات النشطة والمجدولة</div>
          <div className="font-mono text-2xl font-bold mt-2 tabular-nums">{emailCampaigns.length}</div>
          <div className="text-xs text-slate-500 mt-1">عبر {emailProviders.filter((p) => p.status === 'متصل').length} مزودين</div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <div className="text-xs text-slate-500">قائمة الاستبعاد والحظر</div>
          <div className="font-mono text-2xl font-bold mt-2 tabular-nums">{suppressions.length}</div>
          <div className="text-xs text-amber-600 mt-1"><Link to="/admin/email/suppressions" className="hover:underline">إدارة القائمة</Link></div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
        <h2 className="font-display text-base font-bold">حالة مزودي خدمة البريد</h2>
        <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
          {emailProviders.map((p) => (
            <div key={p.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <div className="font-semibold text-sm text-slate-900 dark:text-white">{p.name}</div>
                <div className="font-mono text-slate-500" dir="ltr">{p.host}:{p.port}</div>
              </div>
              <div className="flex items-center gap-6 tabular-nums">
                <span>المستخدم اليوم: <strong className="font-mono">{p.usedToday.toLocaleString('en-US')}</strong></span>
                <span className={p.status === 'متصل' ? 'text-emerald-700 dark:text-emerald-400 font-semibold' : 'text-slate-500'}>
                  {p.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AdminLayout>
  );
}

export function EmailAnalyticsPage() {
  const metrics = [
    { label: 'الرسائل المرسلة (30 يوماً)', value: '18,420,900', sub: 'متوسط يومي 614,030' },
    { label: 'معدل التسليم الناجح', value: '99.42%', sub: '+0.18% عن الشهر السابق' },
    { label: 'معدل الفتح الفريد', value: '46.8%', sub: 'للبريد المعاملاتي والحملات' },
    { label: 'معدل النقر على الروابط', value: '13.9%', sub: 'موزون حسب حجم القائمة' },
  ];

  const weeklyTrend = [
    { day: 'السبت', delivered: 580, opened: 268 },
    { day: 'الأحد', delivered: 640, opened: 305 },
    { day: 'الإثنين', delivered: 690, opened: 332 },
    { day: 'الثلاثاء', delivered: 710, opened: 344 },
    { day: 'الأربعاء', delivered: 675, opened: 318 },
    { day: 'الخميس', delivered: 620, opened: 292 },
    { day: 'الجمعة', delivered: 540, opened: 251 },
  ];

  return (
    <AdminLayout title="إحصائيات الإرسال والتسليم">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((m) => (
          <div key={m.label} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
            <div className="text-xs text-slate-500">{m.label}</div>
            <div className="font-mono text-2xl font-bold mt-2 tabular-nums">{m.value}</div>
            <div className="text-xs text-slate-500 mt-1">{m.sub}</div>
          </div>
        ))}
      </div>

      {/* 7-day Delivery vs Open SVG Chart */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-base font-bold">مقارنة التسليم والفتح خلال آخر 7 أيام (بالآلاف)</h2>
            <p className="text-xs text-slate-500">الأزرق: رسائل مسلمة · الأخضر: رسائل مفتوحة</p>
          </div>
        </div>
        <div className="w-full overflow-x-auto">
          <svg viewBox="0 0 700 200" className="w-full h-48 min-w-[460px]" aria-label="مخطط التسليم والفتح الأسبوعي">
            {weeklyTrend.map((d, idx) => {
              const x = idx * 96 + 34;
              const delH = Math.round((d.delivered / 750) * 140);
              const openH = Math.round((d.opened / 750) * 140);
              return (
                <g key={d.day}>
                  <rect x={x} y={160 - delH} width={22} height={delH} rx={3} fill="#1D4ED8" />
                  <rect x={x + 26} y={160 - openH} width={22} height={openH} rx={3} fill="#0F766E" />
                  <text x={x + 24} y={182} textAnchor="middle" fontSize="11" fill="#64748B">
                    {d.day}
                  </text>
                  <text x={x + 11} y={154 - delH} textAnchor="middle" fontSize="10" fill="#64748B">
                    {d.delivered}k
                  </text>
                </g>
              );
            })}
            <line x1="16" y1="160" x2="684" y2="160" stroke="#CBD5E1" strokeWidth="1" />
          </svg>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
        <h2 className="font-display text-base font-bold">التسليم حسب مزود البريد المستقبل</h2>
        <div className="space-y-3 text-xs">
          {[
            { domain: 'Gmail / Google Workspace', rate: 99.6 },
            { domain: 'Microsoft 365 / Outlook', rate: 99.1 },
            { domain: 'النطاقات الحكومية والمؤسسية الخاصة', rate: 99.8 },
            { domain: 'Yahoo / iCloud', rate: 98.4 },
          ].map((row) => (
            <div key={row.domain} className="space-y-1">
              <div className="flex justify-between">
                <span>{row.domain}</span>
                <span className="font-mono tabular-nums">{row.rate}%</span>
              </div>
              <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-xs overflow-hidden">
                <div className="h-full bg-blue-700" style={{ width: `${row.rate}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </AdminLayout>
  );
}

export function EmailLogsPage() {
  const { emailLogs } = useApp();
  const [filter, setFilter] = useState('');
  const rows = emailLogs.filter(
    (r) => !filter.trim() || r.to.toLowerCase().includes(filter.toLowerCase()) || r.subject.includes(filter)
  );

  return (
    <AdminLayout title="سجل عمليات الإرسال">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800">
          <input
            type="text"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="تصفية حسب البريد المستلم أو العنوان..."
            className="w-full max-w-sm px-3.5 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
          />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500">
              <tr>
                <th className="py-3 px-4 font-semibold">المعرف</th>
                <th className="py-3 px-4 font-semibold">المستلم</th>
                <th className="py-3 px-4 font-semibold">الموضوع</th>
                <th className="py-3 px-4 font-semibold">المزود</th>
                <th className="py-3 px-4 font-semibold">زمن المعالجة</th>
                <th className="py-3 px-4 font-semibold">الحالة</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {rows.map((r) => (
                <tr key={r.id}>
                  <td className="py-3 px-4 font-mono">{r.id}</td>
                  <td className="py-3 px-4 font-mono" dir="ltr">{r.to}</td>
                  <td className="py-3 px-4">{r.subject}</td>
                  <td className="py-3 px-4">{r.provider}</td>
                  <td className="py-3 px-4 font-mono tabular-nums" dir="ltr">{r.latency}</td>
                  <td className="py-3 px-4">
                    <span className={r.status === 'تم التسليم' ? 'text-emerald-700 dark:text-emerald-400 font-medium' : 'text-red-600 font-medium'}>
                      {r.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
}

export function EmailProvidersPage() {
  const { emailProviders, toggleProviderStatus } = useApp();

  return (
    <AdminLayout
      title="مزودو خدمة البريد"
      actions={
        <Link to="/admin/email/providers/create" className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg inline-flex items-center gap-1.5">
          <Plus className="w-3.5 h-3.5" />
          <span>إضافة مزود بريد</span>
        </Link>
      }
    >
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-x-auto">
        <table className="w-full text-right text-xs">
          <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500">
            <tr>
              <th className="py-3 px-4 font-semibold">المزود</th>
              <th className="py-3 px-4 font-semibold">النوع</th>
              <th className="py-3 px-4 font-semibold">المضيف والمنفذ</th>
              <th className="py-3 px-4 font-semibold">الأولوية</th>
              <th className="py-3 px-4 font-semibold">الحصة اليومية</th>
              <th className="py-3 px-4 font-semibold">الحالة</th>
              <th className="py-3 px-4 font-semibold">تحكم</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {emailProviders.map((p) => (
              <tr key={p.id}>
                <td className="py-3 px-4 font-semibold">{p.name}</td>
                <td className="py-3 px-4 font-mono">{p.type}</td>
                <td className="py-3 px-4 font-mono text-slate-500" dir="ltr">{p.host}:{p.port}</td>
                <td className="py-3 px-4 font-mono tabular-nums">{p.priority}</td>
                <td className="py-3 px-4 font-mono tabular-nums">{p.usedToday.toLocaleString('en-US')} / {p.dailyQuota.toLocaleString('en-US')}</td>
                <td className="py-3 px-4">
                  <span className={p.status === 'متصل' ? 'text-emerald-700 dark:text-emerald-400 font-medium' : 'text-slate-500'}>
                    {p.status}
                  </span>
                </td>
                <td className="py-3 px-4">
                  <button
                    type="button"
                    onClick={() => toggleProviderStatus(p.id)}
                    className="text-blue-700 dark:text-blue-400 hover:underline"
                  >
                    {p.status === 'متصل' ? 'تعطيل' : 'تفعيل'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminLayout>
  );
}

export function EmailProvidersCreatePage() {
  const { addEmailProvider } = useApp();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [type, setType] = useState<'SMTP' | 'API'>('SMTP');
  const [host, setHost] = useState('');
  const [port, setPort] = useState(587);
  const [region, setRegion] = useState('me-central-1');
  const [dailyQuota, setDailyQuota] = useState(100000);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !host.trim()) return;
    addEmailProvider({ name, type, host, port, region, priority: 5, status: 'متصل', dailyQuota });
    navigate('/admin/email/providers');
  };

  return (
    <AdminLayout title="إضافة مزود بريد جديد">
      <form onSubmit={handleSubmit} className="max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium">اسم المزود</label>
            <input type="text" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Mailgun Europe" className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg" />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium">بروتوكول الربط</label>
            <select value={type} onChange={(e) => setType(e.target.value as 'SMTP' | 'API')} className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg">
              <option value="SMTP">SMTP</option>
              <option value="API">API</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium">عنوان الخادم (Host)</label>
            <input type="text" required dir="ltr" value={host} onChange={(e) => setHost(e.target.value)} placeholder="smtp.eu.mailgun.org" className="w-full px-3.5 py-2 text-sm text-left font-mono bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg" />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium">المنفذ (Port)</label>
            <input type="number" required value={port} onChange={(e) => setPort(Number(e.target.value))} className="w-full px-3.5 py-2 text-sm font-mono bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg" />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium">المنطقة</label>
            <input type="text" dir="ltr" value={region} onChange={(e) => setRegion(e.target.value)} className="w-full px-3.5 py-2 text-sm text-left font-mono bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg" />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium">الحصة اليومية</label>
            <input type="number" value={dailyQuota} onChange={(e) => setDailyQuota(Number(e.target.value))} className="w-full px-3.5 py-2 text-sm font-mono bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg" />
          </div>
        </div>
        <button type="submit" className="px-5 py-2.5 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg">
          حفظ وإضافة المزود
        </button>
      </form>
    </AdminLayout>
  );
}

export function EmailSmtpPage() {
  const { systemSettings, updateSystemSettings } = useApp();
  const [saved, setSaved] = useState(false);

  return (
    <AdminLayout title="إعدادات SMTP">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setSaved(true);
        }}
        className="max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium">خادم SMTP</label>
            <input type="text" dir="ltr" value={systemSettings.smtpHost} onChange={(e) => { updateSystemSettings({ smtpHost: e.target.value }); setSaved(false); }} className="w-full px-3.5 py-2 text-sm text-left font-mono bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg" />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium">المنفذ</label>
            <input type="number" value={systemSettings.smtpPort} onChange={(e) => { updateSystemSettings({ smtpPort: Number(e.target.value) }); setSaved(false); }} className="w-full px-3.5 py-2 text-sm font-mono bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg" />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium">التشفير</label>
            <select value={systemSettings.smtpEncryption} onChange={(e) => { updateSystemSettings({ smtpEncryption: e.target.value as 'TLS' | 'STARTTLS' }); setSaved(false); }} className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg">
              <option value="STARTTLS">STARTTLS (587)</option>
              <option value="TLS">TLS / SSL (465)</option>
            </select>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button type="submit" className="px-5 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg">حفظ إعدادات SMTP</button>
          {saved && <span className="text-xs text-emerald-600">تم حفظ الإعدادات.</span>}
        </div>
      </form>
    </AdminLayout>
  );
}

export function EmailApiSettingsPage() {
  const [webhookUrl, setWebhookUrl] = useState('https://api.mihwar.sa/v1/email/events');
  const [rateLimit, setRateLimit] = useState(500);
  const [saved, setSaved] = useState(false);

  return (
    <AdminLayout title="إعدادات API للبريد">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setSaved(true);
        }}
        className="max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4"
      >
        <div className="space-y-1.5">
          <label className="text-xs font-medium">رابط استقبال أحداث التسليم والارتداد (Webhook URL)</label>
          <input type="url" dir="ltr" value={webhookUrl} onChange={(e) => { setWebhookUrl(e.target.value); setSaved(false); }} className="w-full px-3.5 py-2 text-sm text-left font-mono bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg" />
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-medium">الحد الأقصى للطلبات في الثانية</label>
          <input type="number" value={rateLimit} onChange={(e) => { setRateLimit(Number(e.target.value)); setSaved(false); }} className="w-full px-3.5 py-2 text-sm font-mono bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg" />
        </div>
        <div className="flex items-center gap-3">
          <button type="submit" className="px-5 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg">حفظ إعدادات API</button>
          {saved && <span className="text-xs text-emerald-600">تم الحفظ.</span>}
        </div>
      </form>
    </AdminLayout>
  );
}

export function EmailTestConnectionPage() {
  const { systemSettings, runEmailConnectionTest } = useApp();
  const [recipient, setRecipient] = useState('qa-verify@mihwar.sa');
  const [steps, setSteps] = useState<string[]>([]);
  const [running, setRunning] = useState(false);

  const runTest = async (e: React.FormEvent) => {
    e.preventDefault();
    setRunning(true);
    setSteps([`1. جاري فتح اتصال TCP مع ${systemSettings.smtpHost}:${systemSettings.smtpPort}...`]);
    const resultSteps = await runEmailConnectionTest(recipient);
    setSteps(resultSteps);
    setRunning(false);
  };

  return (
    <AdminLayout title="اختبار اتصال البريد">
      <div className="max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
        <form onSubmit={runTest} className="flex flex-col sm:flex-row gap-3">
          <input
            type="email"
            required
            dir="ltr"
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
            className="flex-1 px-3.5 py-2 text-sm text-left font-mono bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
          />
          <button
            type="submit"
            disabled={running}
            className="inline-flex items-center justify-center gap-1.5 px-5 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg whitespace-nowrap"
          >
            <Play className="w-3.5 h-3.5" />
            <span>{running ? 'جاري الاختبار...' : 'تشغيل اختبار الإرسال'}</span>
          </button>
        </form>

        {steps.length > 0 && (
          <div className="p-4 rounded-lg bg-slate-950 text-slate-200 font-mono text-xs space-y-2" dir="ltr">
            {steps.map((line, i) => <div key={i}>{line}</div>)}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}

export function EmailTemplatesPage() {
  const { emailTemplates } = useApp();

  return (
    <AdminLayout
      title="جميع قوالب البريد"
      actions={
        <Link to="/admin/email/templates/create" className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg">
          إنشاء قالب جديد
        </Link>
      }
    >
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {emailTemplates.map((t) => (
          <div key={t.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <div className="text-xs text-slate-500 flex justify-between">
                <span>{t.category}</span>
                <span className="font-mono">{t.updatedAt}</span>
              </div>
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">{t.name}</h2>
              <p className="text-xs text-slate-600 dark:text-slate-400">{t.subject}</p>
            </div>
            <div className="flex items-center gap-3 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
              <Link to="/admin/email/templates/editor" className="text-blue-700 dark:text-blue-400 font-medium hover:underline">تحرير</Link>
              <Link to="/admin/email/templates/preview" className="text-slate-600 dark:text-slate-400 hover:underline">معاينة</Link>
            </div>
          </div>
        ))}
      </div>
    </AdminLayout>
  );
}

export function EmailTemplatesCreatePage() {
  const { addEmailTemplate } = useApp();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState<'معاملاتي' | 'حملات' | 'أمني'>('معاملاتي');
  const [htmlBody, setHtmlBody] = useState('<div dir="rtl"><h2>مرحباً {{user_name}}</h2><p>محتوى الرسالة هنا.</p></div>');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !subject.trim()) return;
    addEmailTemplate({
      name,
      slug: `tpl-${Date.now()}`,
      category,
      subject,
      htmlBody,
      active: true,
    });
    navigate('/admin/email/templates/editor');
  };

  return (
    <AdminLayout title="إنشاء قالب بريد جديد">
      <form onSubmit={handleSubmit} className="max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium">اسم القالب</label>
            <input type="text" required value={name} onChange={(e) => setName(e.target.value)} className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg" />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium">التصنيف</label>
            <select value={category} onChange={(e) => setCategory(e.target.value as 'معاملاتي' | 'حملات' | 'أمني')} className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg">
              <option value="معاملاتي">معاملاتي</option>
              <option value="أمني">أمني</option>
              <option value="حملات">حملات</option>
            </select>
          </div>
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-medium">موضوع الرسالة (Subject)</label>
          <input type="text" required value={subject} onChange={(e) => setSubject(e.target.value)} className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg" />
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-medium">محتوى HTML</label>
          <textarea rows={6} dir="ltr" value={htmlBody} onChange={(e) => setHtmlBody(e.target.value)} className="w-full px-3.5 py-2 text-xs font-mono bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg" />
        </div>
        <button type="submit" className="px-5 py-2.5 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg">
          حفظ والانتقال للمحرر
        </button>
      </form>
    </AdminLayout>
  );
}

export function EmailTemplatesEditorPage() {
  const { emailTemplates, updateEmailTemplate, showToast } = useApp();
  const [selectedId, setSelectedId] = useState(emailTemplates[0]?.id || '');
  const active = emailTemplates.find((t) => t.id === selectedId) || emailTemplates[0];
  const [saved, setSaved] = useState(false);

  const templateVars = [
    { key: '{{user_name}}', label: 'اسم المستخدم' },
    { key: '{{otp_code}}', label: 'رمز التحقق' },
    { key: '{{invoice_number}}', label: 'رقم الفاتورة' },
    { key: '{{organization_name}}', label: 'اسم المؤسسة' },
    { key: '{{amount_total}}', label: 'المبلغ الإجمالي' },
  ];

  const insertVar = (token: string) => {
    if (!active) return;
    updateEmailTemplate(active.id, { htmlBody: `${active.htmlBody}\n<p>${token}</p>` });
    setSaved(false);
  };

  const previewHtml = (active?.htmlBody || '')
    .replaceAll('{{user_name}}', 'عبدالله السبيعي')
    .replaceAll('{{otp_code}}', '482910')
    .replaceAll('{{expiry_minutes}}', '10')
    .replaceAll('{{invoice_number}}', 'INV-2026-8841')
    .replaceAll('{{organization_name}}', 'مصرف الأفق الرقمي')
    .replaceAll('{{amount_total}}', '27,462 ر.س')
    .replaceAll('{{due_date}}', '2026-12-15');

  return (
    <AdminLayout
      title="محرر قوالب البريد"
      actions={
        <select
          value={active?.id}
          onChange={(e) => {
            setSelectedId(e.target.value);
            setSaved(false);
          }}
          className="px-3 py-2 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg"
        >
          {emailTemplates.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
        </select>
      }
    >
      {active && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium">موضوع الرسالة</label>
              <input
                type="text"
                value={active.subject}
                onChange={(e) => {
                  updateEmailTemplate(active.id, { subject: e.target.value });
                  setSaved(false);
                }}
                className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
              />
            </div>

            <div className="space-y-1.5">
              <div className="text-xs font-medium">إدراج متغير ديناميكي</div>
              <div className="flex flex-wrap gap-1.5">
                {templateVars.map((v) => (
                  <button
                    key={v.key}
                    type="button"
                    onClick={() => insertVar(v.key)}
                    className="px-2.5 py-1 text-[11px] font-mono bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-950/50 border border-slate-200 dark:border-slate-700 rounded-md"
                  >
                    {v.label} ({v.key})
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium">كود HTML للقالب</label>
              <textarea
                rows={11}
                dir="ltr"
                value={active.htmlBody}
                onChange={(e) => {
                  updateEmailTemplate(active.id, { htmlBody: e.target.value });
                  setSaved(false);
                }}
                className="w-full px-3 py-2 text-xs font-mono bg-slate-950 text-slate-100 border border-slate-800 rounded-lg"
              />
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setSaved(true);
                  showToast('تم حفظ تعديلات القالب في قاعدة البيانات');
                }}
                className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg"
              >
                حفظ التعديلات
              </button>
              {saved && <span className="text-xs text-emerald-600">تم حفظ القالب.</span>}
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
            <div className="text-xs font-semibold text-slate-500 border-b border-slate-100 dark:border-slate-800 pb-2">
              معاينة حية للمستلم (مع تعويض المتغيرات)
            </div>
            <iframe
              title="معاينة القالب"
              sandbox=""
              srcDoc={previewHtml}
              className="w-full h-[360px] bg-white rounded-lg border border-slate-200"
            />
          </div>
        </div>
      )}
    </AdminLayout>
  );
}

export function EmailTemplatesPreviewPage() {
  const { emailTemplates } = useApp();
  const [selectedId, setSelectedId] = useState(emailTemplates[0]?.id || '');
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');
  const active = emailTemplates.find((t) => t.id === selectedId) || emailTemplates[0];

  const html = (active?.htmlBody || '')
    .replaceAll('{{user_name}}', 'نورة الحربي')
    .replaceAll('{{otp_code}}', '719403')
    .replaceAll('{{expiry_minutes}}', '5');

  return (
    <AdminLayout
      title="معاينة قوالب البريد"
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <select value={active?.id} onChange={(e) => setSelectedId(e.target.value)} className="min-h-[38px] px-3 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg">
            {emailTemplates.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
          <button type="button" onClick={() => setViewport('desktop')} className={`min-h-[38px] px-3 py-1.5 text-xs rounded-lg border whitespace-nowrap ${viewport === 'desktop' ? 'bg-blue-700 text-white border-blue-700' : 'border-slate-200 dark:border-slate-700'}`}>سطح المكتب</button>
          <button type="button" onClick={() => setViewport('mobile')} className={`min-h-[38px] px-3 py-1.5 text-xs rounded-lg border whitespace-nowrap ${viewport === 'mobile' ? 'bg-blue-700 text-white border-blue-700' : 'border-slate-200 dark:border-slate-700'}`}>الجوال</button>
        </div>
      }
    >
      <div className="flex justify-center bg-slate-100 dark:bg-slate-900/50 p-3 sm:p-6 rounded-xl border border-slate-200 dark:border-slate-800">
        <iframe
          title="معاينة البريد"
          sandbox=""
          srcDoc={html}
          className={`bg-white rounded-xl border border-slate-200 h-[440px] transition-all ${
            viewport === 'mobile' ? 'w-full max-w-[375px]' : 'w-full max-w-2xl'
          }`}
        />
      </div>
    </AdminLayout>
  );
}

export function EmailCampaignsPage() {
  const { emailCampaigns } = useApp();

  return (
    <AdminLayout
      title="إدارة الحملات البريدية"
      actions={
        <Link to="/admin/email/campaigns/create" className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg">
          إنشاء حملة بريدية
        </Link>
      }
    >
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-x-auto">
        <table className="w-full text-right text-xs">
          <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500">
            <tr>
              <th className="py-3 px-4 font-semibold">اسم الحملة</th>
              <th className="py-3 px-4 font-semibold">القائمة</th>
              <th className="py-3 px-4 font-semibold">الحالة</th>
              <th className="py-3 px-4 font-semibold">المرسل</th>
              <th className="py-3 px-4 font-semibold">نسبة الفتح</th>
              <th className="py-3 px-4 font-semibold">نسبة النقر</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {emailCampaigns.map((c) => (
              <tr key={c.id}>
                <td className="py-3 px-4 font-semibold">{c.name}</td>
                <td className="py-3 px-4">{c.listName}</td>
                <td className="py-3 px-4">{c.status}</td>
                <td className="py-3 px-4 font-mono tabular-nums">{c.sentCount.toLocaleString('en-US')}</td>
                <td className="py-3 px-4 font-mono tabular-nums">{c.openRate}</td>
                <td className="py-3 px-4 font-mono tabular-nums">{c.clickRate}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminLayout>
  );
}

export function EmailCampaignsCreatePage() {
  const { emailLists, emailTemplates, addEmailCampaign } = useApp();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [listName, setListName] = useState(emailLists[0]?.name || '');
  const [templateName, setTemplateName] = useState(emailTemplates[0]?.name || '');
  const [status, setStatus] = useState<'مجدولة' | 'قيد الإرسال'>('قيد الإرسال');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addEmailCampaign({
      name,
      listName,
      templateName,
      status,
      scheduledAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
    });
    navigate('/admin/email/campaigns');
  };

  return (
    <AdminLayout title="إنشاء حملة بريدية">
      <form onSubmit={handleSubmit} className="max-w-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
        <div className="space-y-1.5">
          <label className="text-xs font-medium">اسم الحملة</label>
          <input type="text" required value={name} onChange={(e) => setName(e.target.value)} className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg" />
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-medium">قائمة الاشتراك المستهدفة</label>
          <select value={listName} onChange={(e) => setListName(e.target.value)} className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg">
            {emailLists.map((l) => <option key={l.id}>{l.name}</option>)}
          </select>
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-medium">قالب البريد</label>
          <select value={templateName} onChange={(e) => setTemplateName(e.target.value)} className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg">
            {emailTemplates.map((t) => <option key={t.id}>{t.name}</option>)}
          </select>
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-medium">توقيت التنفيذ</label>
          <select value={status} onChange={(e) => setStatus(e.target.value as 'مجدولة' | 'قيد الإرسال')} className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg">
            <option value="قيد الإرسال">إرسال فوري</option>
            <option value="مجدولة">جدولة لاحقاً</option>
          </select>
        </div>
        <button type="submit" className="px-5 py-2.5 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg">
          إطلاق الحملة البريدية
        </button>
      </form>
    </AdminLayout>
  );
}

export function EmailRecipientsPage() {
  const { emailRecipients, emailLists, addEmailRecipient, showToast } = useApp();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [list, setList] = useState(emailLists[0]?.name || 'جميع المشتركين');
  const [err, setErr] = useState('');

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    if (!name.trim() || !email.trim()) return;
    const res = await addEmailRecipient(name.trim(), email.trim(), list);
    if (!res.ok) {
      setErr(res.error || 'تعذر إضافة المستلم');
      return;
    }
    setName('');
    setEmail('');
  };

  const handleExportCsv = () => {
    const rows = [
      ['Name', 'Email', 'List', 'Status'],
      ...emailRecipients.map((r) => [`"${r.name}"`, r.email, `"${r.list}"`, r.status]),
    ];
    const csv = '\uFEFF' + rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'email-recipients.csv';
    a.click();
    URL.revokeObjectURL(url);
    showToast('تم تصدير قائمة المستلمين بصيغة CSV');
  };

  return (
    <AdminLayout
      title="قائمة المستلمين"
      actions={
        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800"
        >
          <Download className="w-3.5 h-3.5" />
          <span>تصدير CSV</span>
        </button>
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500">
              <tr>
                <th className="py-3 px-4 font-semibold">الاسم</th>
                <th className="py-3 px-4 font-semibold">البريد الإلكتروني</th>
                <th className="py-3 px-4 font-semibold">القائمة</th>
                <th className="py-3 px-4 font-semibold">الحالة</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {emailRecipients.map((r) => (
                <tr key={r.id}>
                  <td className="py-3 px-4 font-semibold">{r.name}</td>
                  <td className="py-3 px-4 font-mono" dir="ltr">{r.email}</td>
                  <td className="py-3 px-4">{r.list}</td>
                  <td className="py-3 px-4 text-emerald-700 dark:text-emerald-400">{r.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <form
          onSubmit={handleAdd}
          className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3 self-start"
        >
          <h2 className="font-display text-base font-bold">إضافة مستلم جديد</h2>
          {err && <div className="text-xs text-red-600">{err}</div>}
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="الاسم الكامل"
            className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
          />
          <input
            type="email"
            required
            dir="ltr"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="user@domain.sa"
            className="w-full px-3 py-2 text-xs text-left font-mono bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
          />
          <select
            value={list}
            onChange={(e) => setList(e.target.value)}
            className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
          >
            {emailLists.map((l) => <option key={l.id}>{l.name}</option>)}
          </select>
          <button type="submit" className="w-full py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg">
            إضافة للقائمة
          </button>
        </form>
      </div>
    </AdminLayout>
  );
}

export function EmailListsPage() {
  const { emailLists, addEmailList } = useApp();
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');

  return (
    <AdminLayout title="قوائم الاشتراك">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-100 dark:divide-slate-800">
          {emailLists.map((l) => (
            <div key={l.id} className="p-5 flex items-center justify-between gap-4 text-xs">
              <div>
                <div className="font-semibold text-sm text-slate-900 dark:text-white">{l.name}</div>
                <p className="text-slate-500 mt-0.5">{l.description}</p>
              </div>
              <div className="text-left shrink-0 tabular-nums">
                <div className="font-mono font-bold text-sm">{l.subscribers.toLocaleString('en-US')}</div>
                <div className="text-emerald-700 dark:text-emerald-400">نشط: {l.activeRate}</div>
              </div>
            </div>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!name.trim()) return;
            addEmailList({ name, description: desc || 'قائمة بريدية مخصصة', subscribers: 0, activeRate: '100%' });
            setName('');
            setDesc('');
          }}
          className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3 self-start"
        >
          <h2 className="font-display text-base font-bold">إنشاء قائمة اشتراك</h2>
          <input type="text" required value={name} onChange={(e) => setName(e.target.value)} placeholder="اسم القائمة" className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg" />
          <textarea rows={2} value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="وصف القائمة" className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg" />
          <button type="submit" className="w-full py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg">إضافة القائمة</button>
        </form>
      </div>
    </AdminLayout>
  );
}

export function EmailDeliveryPage() {
  const { emailLogs } = useApp();
  const [tab, setTab] = useState<'الكل' | 'مرسل' | 'فاشل'>('الكل');
  const mapped = emailLogs.map((l) => ({
    id: l.id,
    to: l.to,
    status: l.status === 'تم التسليم' ? ('مرسل' as const) : ('فاشل' as const),
    code: l.code,
    time: l.time,
  }));
  const items = mapped.filter((x) => tab === 'الكل' || x.status === tab);

  return (
    <AdminLayout
      title="البريد المرسل والفاشل"
      actions={
        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
          {(['الكل', 'مرسل', 'فاشل'] as const).map((t) => (
            <button key={t} type="button" onClick={() => setTab(t)} className={`px-3 py-1 text-xs rounded-md ${tab === t ? 'bg-white dark:bg-slate-900 font-semibold' : 'text-slate-500'}`}>{t}</button>
          ))}
        </div>
      }
    >
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-x-auto">
        <table className="w-full text-right text-xs">
          <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500">
            <tr>
              <th className="py-3 px-4 font-semibold">المعرف</th>
              <th className="py-3 px-4 font-semibold">المستلم</th>
              <th className="py-3 px-4 font-semibold">استجابة الخادم</th>
              <th className="py-3 px-4 font-semibold">الوقت</th>
              <th className="py-3 px-4 font-semibold">الحالة</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {items.map((x) => (
              <tr key={x.id}>
                <td className="py-3 px-4 font-mono">{x.id}</td>
                <td className="py-3 px-4 font-mono" dir="ltr">{x.to}</td>
                <td className="py-3 px-4 font-mono text-slate-500" dir="ltr">{x.code}</td>
                <td className="py-3 px-4 font-mono tabular-nums">{x.time}</td>
                <td className="py-3 px-4"><span className={x.status === 'مرسل' ? 'text-emerald-700 dark:text-emerald-400 font-medium' : 'text-red-600 font-medium'}>{x.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminLayout>
  );
}

export function EmailBouncesPage() {
  const { emailBounces, suppressions, addSuppression } = useApp();

  return (
    <AdminLayout title="البريد المرتد والشكاوى">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-100 dark:divide-slate-800">
        {emailBounces.map((b) => {
          const alreadySuppressed = suppressions.some((s) => s.email.toLowerCase() === b.email.toLowerCase());
          return (
            <div key={b.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div>
                <div className="font-mono font-semibold text-sm text-slate-900 dark:text-white" dir="ltr">{b.email}</div>
                <div className="text-slate-500 mt-0.5">{b.type} · {b.reason}</div>
              </div>
              <div className="flex items-center gap-4">
                <span className="font-mono text-slate-500 tabular-nums">{b.date}</span>
                {alreadySuppressed ? (
                  <span className="text-slate-400">في قائمة الاستبعاد</span>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      addSuppression({
                        email: b.email,
                        reason: b.type.includes('FBL') ? 'شكوى بريد مزعج' : 'ارتداد صلب',
                        source: 'تحويل من سجل الارتداد',
                      })
                    }
                    className="px-3 py-1.5 font-medium text-red-700 dark:text-red-400 border border-red-200 dark:border-red-900/60 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/30"
                  >
                    إضافة للاستبعاد
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </AdminLayout>
  );
}

export function EmailSuppressionsPage() {
  const { suppressions, addSuppression, removeSuppression } = useApp();
  const [email, setEmail] = useState('');
  const [reason, setReason] = useState<'ارتداد صلب' | 'شكوى بريد مزعج' | 'إلغاء اشتراك' | 'حظر يدوي'>('حظر يدوي');

  return (
    <AdminLayout title="قائمة الحظر والاستبعاد">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-100 dark:divide-slate-800">
          {suppressions.map((s) => (
            <div key={s.id} className="p-4 flex items-center justify-between gap-4 text-xs">
              <div>
                <div className="font-mono font-semibold text-slate-900 dark:text-white" dir="ltr">{s.email}</div>
                <div className="text-slate-500 mt-0.5">{s.reason} · المصدر: {s.source} · {s.addedAt}</div>
              </div>
              <button type="button" onClick={() => removeSuppression(s.id)} className="p-1.5 text-slate-400 hover:text-red-600" aria-label="إزالة من الحظر">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!email.trim()) return;
            addSuppression({ email, reason, source: 'إضافة يدوية من المشرف' });
            setEmail('');
          }}
          className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3 self-start"
        >
          <h2 className="font-display text-base font-bold">إضافة عنوان للاستبعاد</h2>
          <input type="email" required dir="ltr" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="blocked@domain.com" className="w-full px-3 py-2 text-xs text-left font-mono bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg" />
          <select value={reason} onChange={(e) => setReason(e.target.value as 'ارتداد صلب' | 'شكوى بريد مزعج' | 'إلغاء اشتراك' | 'حظر يدوي')} className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg">
            <option value="حظر يدوي">حظر يدوي</option>
            <option value="ارتداد صلب">ارتداد صلب</option>
            <option value="شكوى بريد مزعج">شكوى بريد مزعج</option>
            <option value="إلغاء اشتراك">إلغاء اشتراك</option>
          </select>
          <button type="submit" className="w-full py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg">إضافة للقائمة</button>
        </form>
      </div>
    </AdminLayout>
  );
}

export function EmailSecuritySettingsPage() {
  const { systemSettings, updateSystemSettings } = useApp();
  const [saved, setSaved] = useState(false);

  return (
    <AdminLayout title="إعدادات البريد والأمان">
      <div className="max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
        <div className="space-y-2">
          <div className="text-xs font-medium">سياسة DMARC المعتمدة</div>
          <select
            value={systemSettings.dmarcPolicy}
            onChange={(e) => {
              updateSystemSettings({ dmarcPolicy: e.target.value as 'none' | 'quarantine' | 'reject' });
              setSaved(false);
            }}
            className="w-full px-3.5 py-2 text-sm font-mono bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
          >
            <option value="none">p=none (مراقبة فقط)</option>
            <option value="quarantine">p=quarantine (عزل الرسائل المشبوهة)</option>
            <option value="reject">p=reject (رفض صارم)</option>
          </select>
        </div>
        <label className="flex items-center gap-2 text-xs cursor-pointer">
          <input
            type="checkbox"
            checked={systemSettings.dkimEnabled}
            onChange={(e) => {
              updateSystemSettings({ dkimEnabled: e.target.checked });
              setSaved(false);
            }}
            className="w-4 h-4 accent-blue-700"
          />
          <span>توقيع كافة الرسائل الصادرة بمفتاح DKIM 2048-bit</span>
        </label>
        <div className="flex items-center gap-3">
          <button type="button" onClick={() => setSaved(true)} className="px-5 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg">
            حفظ سياسات أمان البريد
          </button>
          {saved && <span className="text-xs text-emerald-600 inline-flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5" /> تم الحفظ</span>}
        </div>
      </div>
    </AdminLayout>
  );
}
