import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Shield,
  Building2,
  CreditCard,
  FileText,
  Bell,
  Settings,
  Mail,
  Send,
  FileCode2,
  Server,
  ShieldAlert,
  ChevronDown,
  Search,
  Sun,
  Moon,
  Menu,
  X,
  LogOut,
  ExternalLink,
  Database,
  Fingerprint,
  Lock,
  PanelRightClose,
  PanelRightOpen,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ALL_ROUTES } from '../data/routesRegistry';
import { ResilientImage } from './ResilientImage';
import { getDeviceFingerprintMeta } from '../utils/fingerprint';

interface NavItem {
  label: string;
  to: string;
  requiredPerms?: string[];
  selfAllowed?: boolean;
}

interface NavGroup {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  items: NavItem[];
}

const ADMIN_GROUPS: NavGroup[] = [
  {
    id: 'overview',
    label: 'النظرة العامة والمراقبة',
    icon: LayoutDashboard,
    items: [
      { label: 'لوحة المعلومات الرئيسية', to: '/admin/dashboard', requiredPerms: ['*'] },
      { label: 'التقارير والإحصائيات', to: '/admin/reports', requiredPerms: ['reports.financial', 'security.audit'] },
      { label: 'مراقبة النظام', to: '/admin/system-monitor', requiredPerms: ['monitor.read', 'security.audit'] },
    ],
  },
  {
    id: 'iam',
    label: 'المستخدمون والصلاحيات',
    icon: Users,
    items: [
      { label: 'إدارة المستخدمين', to: '/admin/users', requiredPerms: ['users.manage'] },
      { label: 'إضافة مستخدم', to: '/admin/users/create', requiredPerms: ['users.manage'] },
      { label: 'تفاصيل المستخدم (عينة)', to: '/admin/users/usr-101', requiredPerms: ['users.manage'] },
      { label: 'إدارة الأدوار', to: '/admin/roles', requiredPerms: ['roles.manage'] },
      { label: 'إدارة الصلاحيات', to: '/admin/permissions', requiredPerms: ['roles.manage'] },
      { label: 'مجموعات الصلاحيات', to: '/admin/permission-groups', requiredPerms: ['roles.manage'] },
    ],
  },
  {
    id: 'org',
    label: 'الهيكل التنظيمي',
    icon: Building2,
    items: [
      { label: 'إدارة الأقسام', to: '/admin/departments', requiredPerms: ['users.manage'] },
      { label: 'إدارة الفرق', to: '/admin/teams', requiredPerms: ['users.manage'] },
    ],
  },
  {
    id: 'finance',
    label: 'المالية والاشتراكات',
    icon: CreditCard,
    items: [
      { label: 'إدارة الاشتراكات', to: '/admin/subscriptions', requiredPerms: ['billing.invoices', 'billing.payments'], selfAllowed: true },
      { label: 'إدارة الباقات', to: '/admin/plans', requiredPerms: ['billing.invoices', 'billing.payments'], selfAllowed: true },
      { label: 'إدارة المدفوعات', to: '/admin/payments', requiredPerms: ['billing.payments', 'billing.invoices'] },
      { label: 'إدارة الفواتير', to: '/admin/invoices', requiredPerms: ['billing.invoices', 'billing.payments'], selfAllowed: true },
      { label: 'المعاملات المالية', to: '/admin/transactions', requiredPerms: ['billing.invoices', 'billing.payments'] },
    ],
  },
  {
    id: 'content',
    label: 'المحتوى والتواصل',
    icon: FileText,
    items: [
      { label: 'إدارة المحتوى', to: '/admin/content', requiredPerms: ['content.manage'] },
      { label: 'إدارة التصنيفات', to: '/admin/categories', requiredPerms: ['content.manage'] },
      { label: 'إدارة الملفات', to: '/admin/files', requiredPerms: ['files.manage', 'content.manage'] },
      { label: 'إدارة الإشعارات', to: '/admin/notifications', selfAllowed: true },
      { label: 'إرسال الإشعارات', to: '/admin/notifications/send', requiredPerms: ['users.manage', 'email.campaigns', 'content.manage'] },
      { label: 'إدارة الرسائل', to: '/admin/messages', selfAllowed: true },
      { label: 'مركز الدعم الفني', to: '/admin/support', selfAllowed: true },
    ],
  },
  {
    id: 'security',
    label: 'الأمان والسجلات',
    icon: Shield,
    items: [
      { label: 'سجل النشاطات', to: '/admin/activity-logs', selfAllowed: true },
      { label: 'سجل التدقيق الأمني', to: '/admin/audit-logs', requiredPerms: ['security.audit'] },
      { label: 'إعدادات الأمان', to: '/admin/security', requiredPerms: ['security.audit', 'roles.manage'] },
      { label: 'إدارة الجلسات', to: '/admin/sessions', selfAllowed: true },
      { label: 'النسخ الاحتياطي', to: '/admin/backups', requiredPerms: ['security.audit'] },
    ],
  },
  {
    id: 'settings',
    label: 'إعدادات المنصة',
    icon: Settings,
    items: [
      { label: 'إعدادات النظام', to: '/admin/settings', requiredPerms: ['roles.manage', 'security.audit'] },
      { label: 'إعدادات الموقع', to: '/admin/site-settings', requiredPerms: ['roles.manage'] },
      { label: 'إعدادات البريد الإلكتروني', to: '/admin/email-settings', requiredPerms: ['roles.manage', 'email.providers'] },
      { label: 'إدارة اللغات', to: '/admin/languages', requiredPerms: ['roles.manage'] },
      { label: 'السمات والمظهر', to: '/admin/themes', selfAllowed: true },
      { label: 'التكاملات وواجهات API', to: '/admin/integrations', requiredPerms: ['roles.manage'] },
      { label: 'الملف الشخصي', to: '/admin/profile', selfAllowed: true },
    ],
  },
  {
    id: 'email-overview',
    label: 'البريد: الإحصائيات والسجل',
    icon: Mail,
    items: [
      { label: 'لوحة معلومات البريد', to: '/admin/email/dashboard', requiredPerms: ['email.providers', 'email.campaigns', 'email.logs'] },
      { label: 'إحصائيات الإرسال والتسليم', to: '/admin/email/analytics', requiredPerms: ['email.providers', 'email.campaigns', 'email.logs'] },
      { label: 'سجل عمليات الإرسال', to: '/admin/email/logs', requiredPerms: ['email.logs', 'email.providers', 'email.campaigns'] },
    ],
  },
  {
    id: 'email-providers',
    label: 'البريد: المزودون والربط',
    icon: Server,
    items: [
      { label: 'مزودو خدمة البريد', to: '/admin/email/providers', requiredPerms: ['email.providers'] },
      { label: 'إضافة مزود بريد', to: '/admin/email/providers/create', requiredPerms: ['email.providers'] },
      { label: 'إعدادات SMTP', to: '/admin/email/smtp', requiredPerms: ['email.providers'] },
      { label: 'إعدادات API للبريد', to: '/admin/email/api-settings', requiredPerms: ['email.providers'] },
      { label: 'اختبار اتصال البريد', to: '/admin/email/test-connection', requiredPerms: ['email.providers', 'email.campaigns'] },
    ],
  },
  {
    id: 'email-templates',
    label: 'البريد: القوالب والمحرر',
    icon: FileCode2,
    items: [
      { label: 'جميع قوالب البريد', to: '/admin/email/templates', requiredPerms: ['email.templates', 'email.campaigns'] },
      { label: 'إنشاء قالب جديد', to: '/admin/email/templates/create', requiredPerms: ['email.templates', 'email.campaigns'] },
      { label: 'محرر قوالب البريد', to: '/admin/email/templates/editor', requiredPerms: ['email.templates', 'email.campaigns'] },
      { label: 'معاينة قوالب البريد', to: '/admin/email/templates/preview', requiredPerms: ['email.templates', 'email.campaigns'] },
    ],
  },
  {
    id: 'email-campaigns',
    label: 'البريد: الحملات والقوائم',
    icon: Send,
    items: [
      { label: 'إدارة الحملات البريدية', to: '/admin/email/campaigns', requiredPerms: ['email.campaigns'] },
      { label: 'إنشاء حملة بريدية', to: '/admin/email/campaigns/create', requiredPerms: ['email.campaigns'] },
      { label: 'قائمة المستلمين', to: '/admin/email/recipients', requiredPerms: ['email.campaigns'] },
      { label: 'قوائم الاشتراك', to: '/admin/email/lists', requiredPerms: ['email.campaigns'] },
    ],
  },
  {
    id: 'email-security',
    label: 'البريد: التسليم والحظر',
    icon: ShieldAlert,
    items: [
      { label: 'البريد المرسل والفاشل', to: '/admin/email/delivery', requiredPerms: ['email.logs', 'email.providers', 'email.campaigns'] },
      { label: 'البريد المرتد والشكاوى', to: '/admin/email/bounces', requiredPerms: ['email.logs', 'email.providers', 'email.campaigns'] },
      { label: 'قائمة الحظر والاستبعاد', to: '/admin/email/suppressions', requiredPerms: ['email.providers', 'email.campaigns'] },
      { label: 'إعدادات البريد والأمان', to: '/admin/email/settings', requiredPerms: ['email.providers'] },
    ],
  },
];

function canAccessItem(item: NavItem, roleCode: string, hasPermission: (...perms: string[]) => boolean): boolean {
  if (roleCode === 'SUPER_ADMIN') return true;
  if (item.selfAllowed) return true;
  if (!item.requiredPerms || item.requiredPerms.length === 0) return true;
  return hasPermission(...item.requiredPerms);
}

function AdminSkeleton() {
  return (
    <div className="space-y-4 animate-pulse">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="h-24 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl" />
        <div className="h-24 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl" />
        <div className="h-24 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl hidden sm:block" />
        <div className="h-24 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl hidden lg:block" />
      </div>
      <div className="h-64 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl" />
    </div>
  );
}

function AdminAuthGate() {
  const { authStatus, setupAdmin, authenticateAdmin, dbInfo } = useApp();
  const navigate = useNavigate();
  const isFirstRun = !authStatus.claimed && !authStatus.envPasscodeActive;

  const [name, setName] = useState('عبدالله السبيعي');
  const [email, setEmail] = useState(authStatus.adminHint?.email || 'a.alsubaie@mihwar.sa');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const deviceMeta = getDeviceFingerprintMeta();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    const res = isFirstRun
      ? await setupAdmin(name, email, password)
      : await authenticateAdmin(email, password);
    setSubmitting(false);
    if (!res.ok) {
      setError(res.error || 'تعذر التحقق من البيانات.');
      return;
    }
    if (res.homePath) navigate(res.homePath);
  };

  return (
    <div className="max-w-md mx-auto my-4 sm:my-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-8 space-y-5">
      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-blue-700 dark:text-blue-400 font-medium">
          <span className="inline-flex items-center gap-1.5">
            <Database className="w-3.5 h-3.5" />
            <span>{dbInfo?.sqliteFile || 'database/mihwar.sqlite'}</span>
          </span>
          <span className="font-mono text-[11px] text-slate-400" dir="ltr">{deviceMeta.fingerprint}</span>
        </div>
        <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
          {isFirstRun ? 'إعداد كلمة مرور مدير النظام (لأول مرة)' : 'تسجيل الدخول للوحة التحكم'}
        </h2>
        <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
          {isFirstRun
            ? 'اختر كلمة مرور لحساب المدير ليتم تشفيرها وحفظها في قاعدة البيانات داخل مجلد المشروع.'
            : 'أدخل بريدك الإلكتروني وكلمة المرور للوصول إلى البيانات المخصصة لرقمك وصلاحياتك.'}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {isFirstRun && (
          <div className="space-y-1">
            <label className="text-xs font-medium">اسم المدير</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full min-h-[42px] px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
            />
          </div>
        )}
        <div className="space-y-1">
          <label className="text-xs font-medium">البريد الإلكتروني</label>
          <input
            type="email"
            required
            dir="ltr"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full min-h-[42px] px-3.5 py-2 text-sm text-left font-mono bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
          />
        </div>
        <div className="space-y-1">
          <label className="text-xs font-medium">كلمة المرور {isFirstRun && '(8 أحرف فأكثر)'}</label>
          <input
            type="password"
            required
            minLength={isFirstRun ? 8 : 1}
            dir="ltr"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full min-h-[42px] px-3.5 py-2 text-sm text-left bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
          />
        </div>
        {error && <div className="text-xs text-red-600 dark:text-red-400">{error}</div>}
        <button
          type="submit"
          disabled={submitting}
          className="w-full min-h-[44px] py-2.5 px-4 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg"
        >
          {submitting ? 'جاري التحقق...' : isFirstRun ? 'اعتماد كلمة المرور والدخول' : 'دخول آمن'}
        </button>
      </form>
    </div>
  );
}

export function AdminLayout({
  title,
  actions,
  children,
}: {
  title: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  const {
    theme,
    toggleTheme,
    setCommandOpen,
    authUser,
    authToken,
    authStatus,
    adminLoading,
    adminHydrated,
    currentSession,
    hasPermission,
    systemSettings,
    dbInfo,
  } = useApp();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!sidebarOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSidebarOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [sidebarOpen]);

  const visibleGroups = authUser.isAuthenticated
    ? ADMIN_GROUPS.map((g) => ({
        ...g,
        items: g.items.filter((item) => canAccessItem(item, authUser.roleCode, hasPermission)),
      })).filter((g) => g.items.length > 0)
    : ADMIN_GROUPS;

  const activeGroupId =
    visibleGroups.find((g) => g.items.some((i) => location.pathname === i.to))?.id || visibleGroups[0]?.id || 'overview';

  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    overview: true,
    iam: true,
    content: true,
    settings: true,
    'email-overview': true,
    [activeGroupId]: true,
  });

  const toggleGroup = (id: string) => {
    if (collapsed) {
      setCollapsed(false);
      setOpenGroups((prev) => ({ ...prev, [id]: true }));
      return;
    }
    setOpenGroups((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const matchedNavItem = ADMIN_GROUPS.flatMap((g) => g.items).find(
    (item) =>
      location.pathname === item.to ||
      (location.pathname.startsWith('/admin/users/') && item.to === '/admin/users/usr-101')
  );
  const routeAuthorized =
    !authUser.isAuthenticated || !matchedNavItem || canAccessItem(matchedNavItem, authUser.roleCode, hasPermission);

  const currentRouteMeta = ALL_ROUTES.find(
    (r) => r.path === location.pathname || (r.path.includes(':') && location.pathname.startsWith(r.path.split(':')[0]))
  );

  const renderSidebar = (isCompactRail: boolean) => (
    <div className="flex flex-col h-full bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800">
      <div className={`h-14 sm:h-16 flex items-center border-b border-slate-200 dark:border-slate-800 shrink-0 ${isCompactRail ? 'justify-center px-2' : 'justify-between px-4 sm:px-5'}`}>
        {!isCompactRail && (
          <Link to={authUser.isAuthenticated ? authUser.homePath : '/admin/dashboard'} className="font-display text-lg font-bold text-slate-900 dark:text-white whitespace-nowrap truncate">
            {systemSettings.siteName}
          </Link>
        )}
        <button
          type="button"
          onClick={() => setCollapsed((c) => !c)}
          className="hidden lg:inline-flex min-w-[36px] min-h-[36px] items-center justify-center text-slate-500 hover:text-slate-900 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
          aria-label={isCompactRail ? 'توسيع القائمة الجانبية' : 'طي القائمة الجانبية'}
          title={isCompactRail ? 'توسيع القائمة الجانبية' : 'طي القائمة الجانبية'}
        >
          {isCompactRail ? <PanelRightOpen className="w-4 h-4" /> : <PanelRightClose className="w-4 h-4" />}
        </button>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden min-w-[44px] min-h-[44px] flex items-center justify-center text-slate-500 hover:text-slate-900 dark:hover:text-white"
          aria-label="إغلاق القائمة الجانبية"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="p-2.5 sm:p-3 border-b border-slate-200 dark:border-slate-800">
        <button
          type="button"
          onClick={() => setCommandOpen(true)}
          title="انتقال سريع (Ctrl+K)"
          className={`w-full min-h-[40px] flex items-center ${isCompactRail ? 'justify-center px-2' : 'justify-between px-3'} gap-2 py-2 text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg hover:border-slate-300 dark:hover:border-slate-600 transition-colors`}
        >
          <span className="flex items-center gap-2 truncate">
            <Search className="w-4 h-4 text-slate-400 shrink-0" />
            {!isCompactRail && <span>انتقال سريع ({ALL_ROUTES.length} مساراً)</span>}
          </span>
          {!isCompactRail && <span className="font-mono text-[11px] text-slate-400 shrink-0" dir="ltr">Ctrl+K</span>}
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto p-2.5 sm:p-3 space-y-1">
        {visibleGroups.map((group) => {
          const Icon = group.icon;
          const isOpen = !isCompactRail && (!!openGroups[group.id] || group.id === activeGroupId);
          const groupActive = group.items.some((i) => location.pathname === i.to);
          return (
            <div key={group.id} className="space-y-0.5">
              <button
                type="button"
                onClick={() => toggleGroup(group.id)}
                title={group.label}
                className={`w-full min-h-[40px] flex items-center ${isCompactRail ? 'justify-center px-2' : 'justify-between px-3'} gap-2 py-2 text-xs font-semibold rounded-lg transition-colors ${
                  isCompactRail && groupActive
                    ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <Icon className={`w-4 h-4 shrink-0 ${isCompactRail && groupActive ? 'text-blue-700 dark:text-blue-300' : 'text-slate-400'}`} />
                  {!isCompactRail && <span className="truncate">{group.label}</span>}
                </span>
                {!isCompactRail && (
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                  />
                )}
              </button>
              {isOpen && (
                <div className="pr-5 pl-1 space-y-0.5">
                  {group.items.map((item) => {
                    const active = location.pathname === item.to;
                    return (
                      <Link
                        key={item.to}
                        to={item.to}
                        onClick={() => setSidebarOpen(false)}
                        className={`min-h-[36px] flex items-center px-3 py-1.5 text-xs rounded-md transition-colors truncate ${
                          active
                            ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 font-semibold'
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800/50'
                        }`}
                      >
                        <span className="truncate">{item.label}</span>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      <div className="p-2.5 sm:p-3 border-t border-slate-200 dark:border-slate-800 space-y-1.5">
        {!isCompactRail && authUser.isAuthenticated && (
          <div className="px-3 py-1.5 text-[11px] text-slate-500 dark:text-slate-400 space-y-0.5 border-b border-slate-100 dark:border-slate-800 pb-2">
            <div className="flex items-center justify-between gap-2">
              <span className="truncate font-medium text-slate-700 dark:text-slate-200">{authUser.role}</span>
              <span className="font-mono tabular-nums" dir="ltr">{authUser.id}</span>
            </div>
            {currentSession?.fingerprintHash && (
              <div className="flex items-center gap-1 font-mono text-[10px] text-slate-400 truncate" dir="ltr">
                <Fingerprint className="w-3 h-3 shrink-0" />
                <span className="truncate">{currentSession.fingerprintHash}</span>
              </div>
            )}
          </div>
        )}
        {!isCompactRail && dbInfo && (
          <div className="px-3 py-1 text-[11px] font-mono text-slate-500 dark:text-slate-400 truncate" dir="ltr">
            {dbInfo.driver.toUpperCase()} · {dbInfo.sqliteFile}
          </div>
        )}
        <Link
          to="/"
          title="معاينة الموقع العام"
          className={`min-h-[38px] flex items-center ${isCompactRail ? 'justify-center px-2' : 'justify-between px-3'} py-2 text-xs text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/60`}
        >
          {!isCompactRail && <span>معاينة الموقع العام</span>}
          <ExternalLink className="w-3.5 h-3.5 shrink-0" />
        </Link>
        <Link
          to="/logout"
          title="تسجيل الخروج"
          className={`min-h-[38px] flex items-center ${isCompactRail ? 'justify-center px-2' : 'justify-between px-3'} py-2 text-xs text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-lg`}
        >
          {!isCompactRail && <span>تسجيل الخروج</span>}
          <LogOut className="w-3.5 h-3.5 shrink-0" />
        </Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <aside className={`hidden lg:block shrink-0 sticky top-0 h-screen transition-[width] duration-200 ${collapsed ? 'w-[72px]' : 'w-[264px]'}`}>
        {renderSidebar(collapsed)}
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-[min(84vw,296px)] h-full shadow-2xl">{renderSidebar(false)}</div>
          <div className="flex-1 bg-slate-950/60 backdrop-blur-xs" onClick={() => setSidebarOpen(false)} />
        </div>
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-14 sm:h-16 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm border-b border-slate-200 dark:border-slate-800 px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0"
              aria-label="فتح القائمة"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-1.5 sm:gap-2 text-xs text-slate-500 dark:text-slate-400 min-w-0">
              <Link to={authUser.isAuthenticated ? authUser.homePath : '/admin/dashboard'} className="hidden xs:inline sm:inline hover:text-slate-900 dark:hover:text-white whitespace-nowrap">
                الإدارة
              </Link>
              <span className="hidden sm:inline" aria-hidden="true">/</span>
              {currentRouteMeta && (
                <>
                  <span className="hidden md:inline whitespace-nowrap">{currentRouteMeta.group}</span>
                  <span className="hidden md:inline" aria-hidden="true">/</span>
                </>
              )}
              <span className="font-semibold text-slate-900 dark:text-white truncate">{title}</span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              aria-label={theme === 'light' ? 'تفعيل الوضع الداكن' : 'تفعيل الوضع الفاتح'}
            >
              {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </button>

            <Link
              to="/admin/notifications"
              className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              aria-label="الإشعارات"
            >
              <Bell className="w-4 h-4" />
            </Link>

            <Link
              to="/admin/profile"
              className="min-h-[40px] flex items-center gap-2 px-2 sm:pr-2 sm:pl-3 py-1 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              <div className="w-7 h-7 rounded-md overflow-hidden shrink-0">
                <ResilientImage
                  src={authUser.avatar}
                  alt={authUser.name}
                  className="w-full h-full object-cover"
                  aspectClass="aspect-square"
                  priority
                />
              </div>
              <div className="hidden md:flex flex-col items-start leading-tight">
                <span className="text-xs font-medium text-slate-800 dark:text-slate-200 whitespace-nowrap">
                  {authUser.name}
                </span>
                <span className="text-[10px] text-slate-500 dark:text-slate-400 whitespace-nowrap">
                  {authUser.role} · <span className="font-mono" dir="ltr">{authUser.id}</span>
                </span>
              </div>
            </Link>
          </div>
        </header>

        <main className="flex-1 p-3.5 sm:p-6 max-w-[1360px] w-full mx-auto space-y-5 sm:space-y-6 min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 pb-3.5 sm:pb-4 border-b border-slate-200 dark:border-slate-800">
            <div className="min-w-0">
              <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white truncate">
                {title}
              </h1>
              <p className="text-[11px] sm:text-xs font-mono text-slate-500 dark:text-slate-400 mt-1 truncate" dir="ltr">
                {location.pathname}
              </p>
            </div>
            {actions && authToken && routeAuthorized && (
              <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 shrink-0">{actions}</div>
            )}
          </div>

          {!authStatus.loaded || (authToken && adminLoading && !adminHydrated && !routeAuthorized) ? (
            <AdminSkeleton />
          ) : !authToken ? (
            <AdminAuthGate />
          ) : !routeAuthorized ? (
            <div className="max-w-lg mx-auto my-6 sm:my-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-4 text-center">
              <Lock className="w-8 h-8 text-amber-600 mx-auto" />
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                صلاحية الوصول غير متوفرة لهذا المسار
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                أنت مسجل الدخول بدور <span className="font-semibold">{authUser.role}</span> (رقم المستخدم:{' '}
                <span className="font-mono" dir="ltr">{authUser.id}</span>)، ولا تشمل صلاحياتك هذه الصفحة.
              </p>
              <Link
                to={authUser.homePath}
                className="min-h-[42px] inline-flex items-center justify-center px-5 py-2.5 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg"
              >
                الانتقال إلى لوحة التحكم الخاصة بك
              </Link>
            </div>
          ) : adminLoading && !adminHydrated ? (
            <AdminSkeleton />
          ) : (
            children
          )}
        </main>
      </div>
    </div>
  );
}
