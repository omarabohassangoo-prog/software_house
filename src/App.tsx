/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';
import { AppProvider, useApp } from './context/AppContext';
import { CommandNavigator } from './components/CommandNavigator';
import { CookieConsentBanner } from './components/CookieConsentBanner';
import { SeoHeadManager } from './components/SeoHeadManager';
import { HomePage } from './pages/PublicPages';

function lazyNamed<T extends Record<string, React.ComponentType<any>>, K extends keyof T>(
  loader: () => Promise<T>,
  key: K
) {
  return lazy(() => loader().then((mod) => ({ default: mod[key] })));
}

const loadPublic = () => import('./pages/PublicPages');
const loadAuth = () => import('./pages/AuthPages');
const loadAdminCore = () => import('./pages/AdminCorePages');
const loadAdminFinance = () => import('./pages/AdminFinanceContentPages');
const loadAdminSystem = () => import('./pages/AdminSystemPages');
const loadEmail = () => import('./pages/EmailServicePages');
const loadStatus = () => import('./pages/StatusPages');

const AboutPage = lazyNamed(loadPublic, 'AboutPage');
const ServicesPage = lazyNamed(loadPublic, 'ServicesPage');
const ServiceDetailPage = lazyNamed(loadPublic, 'ServiceDetailPage');
const ProductsPage = lazyNamed(loadPublic, 'ProductsPage');
const ProductDetailPage = lazyNamed(loadPublic, 'ProductDetailPage');
const PricingPage = lazyNamed(loadPublic, 'PricingPage');
const BlogPage = lazyNamed(loadPublic, 'BlogPage');
const BlogDetailPage = lazyNamed(loadPublic, 'BlogDetailPage');
const FaqPage = lazyNamed(loadPublic, 'FaqPage');
const ContactPage = lazyNamed(loadPublic, 'ContactPage');
const LegalPage = lazyNamed(loadPublic, 'LegalPage');
const CareersPage = lazyNamed(loadPublic, 'CareersPage');
const PartnersPage = lazyNamed(loadPublic, 'PartnersPage');
const PortfolioPage = lazyNamed(loadPublic, 'PortfolioPage');

const LoginPage = lazyNamed(loadAuth, 'LoginPage');
const RegisterPage = lazyNamed(loadAuth, 'RegisterPage');
const ForgotPasswordPage = lazyNamed(loadAuth, 'ForgotPasswordPage');
const ResetPasswordPage = lazyNamed(loadAuth, 'ResetPasswordPage');
const ActivateAccountPage = lazyNamed(loadAuth, 'ActivateAccountPage');
const VerifyEmailPage = lazyNamed(loadAuth, 'VerifyEmailPage');
const VerifyOtpPage = lazyNamed(loadAuth, 'VerifyOtpPage');
const TwoFactorAuthPage = lazyNamed(loadAuth, 'TwoFactorAuthPage');
const ResendVerificationPage = lazyNamed(loadAuth, 'ResendVerificationPage');
const LogoutPage = lazyNamed(loadAuth, 'LogoutPage');

const AdminDashboardPage = lazyNamed(loadAdminCore, 'AdminDashboardPage');
const AdminUsersPage = lazyNamed(loadAdminCore, 'AdminUsersPage');
const AdminUserCreatePage = lazyNamed(loadAdminCore, 'AdminUserCreatePage');
const AdminUserDetailPage = lazyNamed(loadAdminCore, 'AdminUserDetailPage');
const AdminRolesPage = lazyNamed(loadAdminCore, 'AdminRolesPage');
const AdminPermissionsPage = lazyNamed(loadAdminCore, 'AdminPermissionsPage');
const AdminPermissionGroupsPage = lazyNamed(loadAdminCore, 'AdminPermissionGroupsPage');
const AdminDepartmentsPage = lazyNamed(loadAdminCore, 'AdminDepartmentsPage');
const AdminTeamsPage = lazyNamed(loadAdminCore, 'AdminTeamsPage');

const AdminSubscriptionsPage = lazyNamed(loadAdminFinance, 'AdminSubscriptionsPage');
const AdminPlansPage = lazyNamed(loadAdminFinance, 'AdminPlansPage');
const AdminPaymentsPage = lazyNamed(loadAdminFinance, 'AdminPaymentsPage');
const AdminInvoicesPage = lazyNamed(loadAdminFinance, 'AdminInvoicesPage');
const AdminTransactionsPage = lazyNamed(loadAdminFinance, 'AdminTransactionsPage');
const AdminContentPage = lazyNamed(loadAdminFinance, 'AdminContentPage');
const AdminCategoriesPage = lazyNamed(loadAdminFinance, 'AdminCategoriesPage');
const AdminFilesPage = lazyNamed(loadAdminFinance, 'AdminFilesPage');
const AdminNotificationsPage = lazyNamed(loadAdminFinance, 'AdminNotificationsPage');
const AdminNotificationsSendPage = lazyNamed(loadAdminFinance, 'AdminNotificationsSendPage');
const AdminMessagesPage = lazyNamed(loadAdminFinance, 'AdminMessagesPage');

const AdminActivityLogsPage = lazyNamed(loadAdminSystem, 'AdminActivityLogsPage');
const AdminAuditLogsPage = lazyNamed(loadAdminSystem, 'AdminAuditLogsPage');
const AdminReportsPage = lazyNamed(loadAdminSystem, 'AdminReportsPage');
const AdminSettingsPage = lazyNamed(loadAdminSystem, 'AdminSettingsPage');
const AdminSiteSettingsPage = lazyNamed(loadAdminSystem, 'AdminSiteSettingsPage');
const AdminEmailSettingsPage = lazyNamed(loadAdminSystem, 'AdminEmailSettingsPage');
const AdminSecurityPage = lazyNamed(loadAdminSystem, 'AdminSecurityPage');
const AdminSessionsPage = lazyNamed(loadAdminSystem, 'AdminSessionsPage');
const AdminBackupsPage = lazyNamed(loadAdminSystem, 'AdminBackupsPage');
const AdminSystemMonitorPage = lazyNamed(loadAdminSystem, 'AdminSystemMonitorPage');
const AdminLanguagesPage = lazyNamed(loadAdminSystem, 'AdminLanguagesPage');
const AdminThemesPage = lazyNamed(loadAdminSystem, 'AdminThemesPage');
const AdminIntegrationsPage = lazyNamed(loadAdminSystem, 'AdminIntegrationsPage');
const AdminSupportPage = lazyNamed(loadAdminSystem, 'AdminSupportPage');
const AdminProfilePage = lazyNamed(loadAdminSystem, 'AdminProfilePage');

const EmailDashboardPage = lazyNamed(loadEmail, 'EmailDashboardPage');
const EmailAnalyticsPage = lazyNamed(loadEmail, 'EmailAnalyticsPage');
const EmailLogsPage = lazyNamed(loadEmail, 'EmailLogsPage');
const EmailProvidersPage = lazyNamed(loadEmail, 'EmailProvidersPage');
const EmailProvidersCreatePage = lazyNamed(loadEmail, 'EmailProvidersCreatePage');
const EmailSmtpPage = lazyNamed(loadEmail, 'EmailSmtpPage');
const EmailApiSettingsPage = lazyNamed(loadEmail, 'EmailApiSettingsPage');
const EmailTestConnectionPage = lazyNamed(loadEmail, 'EmailTestConnectionPage');
const EmailTemplatesPage = lazyNamed(loadEmail, 'EmailTemplatesPage');
const EmailTemplatesCreatePage = lazyNamed(loadEmail, 'EmailTemplatesCreatePage');
const EmailTemplatesEditorPage = lazyNamed(loadEmail, 'EmailTemplatesEditorPage');
const EmailTemplatesPreviewPage = lazyNamed(loadEmail, 'EmailTemplatesPreviewPage');
const EmailCampaignsPage = lazyNamed(loadEmail, 'EmailCampaignsPage');
const EmailCampaignsCreatePage = lazyNamed(loadEmail, 'EmailCampaignsCreatePage');
const EmailRecipientsPage = lazyNamed(loadEmail, 'EmailRecipientsPage');
const EmailListsPage = lazyNamed(loadEmail, 'EmailListsPage');
const EmailDeliveryPage = lazyNamed(loadEmail, 'EmailDeliveryPage');
const EmailBouncesPage = lazyNamed(loadEmail, 'EmailBouncesPage');
const EmailSuppressionsPage = lazyNamed(loadEmail, 'EmailSuppressionsPage');
const EmailSecuritySettingsPage = lazyNamed(loadEmail, 'EmailSecuritySettingsPage');

const Error404Page = lazyNamed(loadStatus, 'Error404Page');
const Error500Page = lazyNamed(loadStatus, 'Error500Page');
const Error403Page = lazyNamed(loadStatus, 'Error403Page');
const Error401Page = lazyNamed(loadStatus, 'Error401Page');
const Error503Page = lazyNamed(loadStatus, 'Error503Page');
const OfflinePage = lazyNamed(loadStatus, 'OfflinePage');
const MaintenancePage = lazyNamed(loadStatus, 'MaintenancePage');
const ScheduledMaintenancePage = lazyNamed(loadStatus, 'ScheduledMaintenancePage');
const ComingSoonPage = lazyNamed(loadStatus, 'ComingSoonPage');
const UnderDevelopmentPage = lazyNamed(loadStatus, 'UnderDevelopmentPage');

function RouteSkeleton() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 p-4 sm:p-8">
      <div className="max-w-7xl mx-auto space-y-6 animate-pulse">
        <div className="h-12 bg-slate-200/80 dark:bg-slate-800/80 rounded-xl w-full" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="h-24 bg-slate-200/70 dark:bg-slate-800/70 rounded-xl" />
          <div className="h-24 bg-slate-200/70 dark:bg-slate-800/70 rounded-xl" />
          <div className="h-24 bg-slate-200/70 dark:bg-slate-800/70 rounded-xl hidden sm:block" />
          <div className="h-24 bg-slate-200/70 dark:bg-slate-800/70 rounded-xl hidden lg:block" />
        </div>
        <div className="h-64 bg-slate-200/60 dark:bg-slate-800/60 rounded-xl w-full" />
      </div>
    </div>
  );
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function RoleAdminRedirect() {
  const { authUser } = useApp();
  return <Navigate to={authUser.isAuthenticated ? authUser.homePath : '/admin/dashboard'} replace />;
}

function ToastBanner() {
  const { toast, dismissToast } = useApp();
  if (!toast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-4 inset-x-3 sm:inset-x-auto sm:left-5 sm:max-w-sm z-50 px-3.5 py-3 rounded-xl border shadow-lg flex items-center justify-between gap-2.5 text-xs font-medium transition-all ${
        toast.kind === 'error'
          ? 'bg-red-950 text-red-100 border-red-800'
          : 'bg-slate-900 dark:bg-slate-800 text-white border-slate-700'
      }`}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        {toast.kind === 'error' ? (
          <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
        ) : (
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
        )}
        <span className="leading-snug">{toast.message}</span>
      </div>
      <button
        type="button"
        onClick={dismissToast}
        className="p-1 text-slate-400 hover:text-white shrink-0"
        aria-label="إغلاق التنبيه"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <ScrollToTop />
        <SeoHeadManager />
        <CommandNavigator />
        <ToastBanner />
        <CookieConsentBanner />
        <Suspense fallback={<RouteSkeleton />}>
          <Routes>
            {/* 1. الصفحات العامة (18) */}
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/services" element={<ServicesPage />} />
            <Route path="/services/:slug" element={<ServiceDetailPage />} />
            <Route path="/products" element={<ProductsPage />} />
            <Route path="/products/:slug" element={<ProductDetailPage />} />
            <Route path="/pricing" element={<PricingPage />} />
            <Route path="/blog" element={<BlogPage />} />
            <Route path="/blog/:slug" element={<BlogDetailPage />} />
            <Route path="/faq" element={<FaqPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/privacy-policy" element={<LegalPage type="privacy" />} />
            <Route path="/terms" element={<LegalPage type="terms" />} />
            <Route path="/cookies" element={<LegalPage type="cookies" />} />
            <Route path="/account-terms" element={<LegalPage type="account-terms" />} />
            <Route path="/legal" element={<LegalPage type="legal-info" />} />
            <Route path="/legal-info" element={<Navigate to="/legal" replace />} />
            <Route path="/careers" element={<CareersPage />} />
            <Route path="/partners" element={<PartnersPage />} />
            <Route path="/portfolio" element={<PortfolioPage />} />

            {/* 2. صفحات المصادقة (10) */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
            <Route path="/activate-account" element={<ActivateAccountPage />} />
            <Route path="/verify-email" element={<VerifyEmailPage />} />
            <Route path="/verify-otp" element={<VerifyOtpPage />} />
            <Route path="/two-factor-auth" element={<TwoFactorAuthPage />} />
            <Route path="/resend-verification" element={<ResendVerificationPage />} />
            <Route path="/logout" element={<LogoutPage />} />

            {/* 3. لوحة تحكم مدير النظام (35) */}
            <Route path="/admin" element={<RoleAdminRedirect />} />
            <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
            <Route path="/admin/users" element={<AdminUsersPage />} />
            <Route path="/admin/users/create" element={<AdminUserCreatePage />} />
            <Route path="/admin/users/:id" element={<AdminUserDetailPage />} />
            <Route path="/admin/roles" element={<AdminRolesPage />} />
            <Route path="/admin/permissions" element={<AdminPermissionsPage />} />
            <Route path="/admin/permission-groups" element={<AdminPermissionGroupsPage />} />
            <Route path="/admin/departments" element={<AdminDepartmentsPage />} />
            <Route path="/admin/teams" element={<AdminTeamsPage />} />
            <Route path="/admin/subscriptions" element={<AdminSubscriptionsPage />} />
            <Route path="/admin/plans" element={<AdminPlansPage />} />
            <Route path="/admin/payments" element={<AdminPaymentsPage />} />
            <Route path="/admin/invoices" element={<AdminInvoicesPage />} />
            <Route path="/admin/transactions" element={<AdminTransactionsPage />} />
            <Route path="/admin/content" element={<AdminContentPage />} />
            <Route path="/admin/categories" element={<AdminCategoriesPage />} />
            <Route path="/admin/files" element={<AdminFilesPage />} />
            <Route path="/admin/notifications" element={<AdminNotificationsPage />} />
            <Route path="/admin/notifications/send" element={<AdminNotificationsSendPage />} />
            <Route path="/admin/messages" element={<AdminMessagesPage />} />
            <Route path="/admin/activity-logs" element={<AdminActivityLogsPage />} />
            <Route path="/admin/audit-logs" element={<AdminAuditLogsPage />} />
            <Route path="/admin/reports" element={<AdminReportsPage />} />
            <Route path="/admin/settings" element={<AdminSettingsPage />} />
            <Route path="/admin/site-settings" element={<AdminSiteSettingsPage />} />
            <Route path="/admin/email-settings" element={<AdminEmailSettingsPage />} />
            <Route path="/admin/security" element={<AdminSecurityPage />} />
            <Route path="/admin/sessions" element={<AdminSessionsPage />} />
            <Route path="/admin/backups" element={<AdminBackupsPage />} />
            <Route path="/admin/system-monitor" element={<AdminSystemMonitorPage />} />
            <Route path="/admin/languages" element={<AdminLanguagesPage />} />
            <Route path="/admin/themes" element={<AdminThemesPage />} />
            <Route path="/admin/integrations" element={<AdminIntegrationsPage />} />
            <Route path="/admin/support" element={<AdminSupportPage />} />
            <Route path="/admin/profile" element={<AdminProfilePage />} />

            {/* 4. إدارة خدمة البريد الإلكتروني (20) */}
            <Route path="/admin/email" element={<Navigate to="/admin/email/dashboard" replace />} />
            <Route path="/admin/email/dashboard" element={<EmailDashboardPage />} />
            <Route path="/admin/email/analytics" element={<EmailAnalyticsPage />} />
            <Route path="/admin/email/logs" element={<EmailLogsPage />} />
            <Route path="/admin/email/providers" element={<EmailProvidersPage />} />
            <Route path="/admin/email/providers/create" element={<EmailProvidersCreatePage />} />
            <Route path="/admin/email/smtp" element={<EmailSmtpPage />} />
            <Route path="/admin/email/api-settings" element={<EmailApiSettingsPage />} />
            <Route path="/admin/email/test-connection" element={<EmailTestConnectionPage />} />
            <Route path="/admin/email/templates" element={<EmailTemplatesPage />} />
            <Route path="/admin/email/templates/create" element={<EmailTemplatesCreatePage />} />
            <Route path="/admin/email/templates/editor" element={<EmailTemplatesEditorPage />} />
            <Route path="/admin/email/templates/preview" element={<EmailTemplatesPreviewPage />} />
            <Route path="/admin/email/campaigns" element={<EmailCampaignsPage />} />
            <Route path="/admin/email/campaigns/create" element={<EmailCampaignsCreatePage />} />
            <Route path="/admin/email/recipients" element={<EmailRecipientsPage />} />
            <Route path="/admin/email/lists" element={<EmailListsPage />} />
            <Route path="/admin/email/delivery" element={<EmailDeliveryPage />} />
            <Route path="/admin/email/bounces" element={<EmailBouncesPage />} />
            <Route path="/admin/email/suppressions" element={<EmailSuppressionsPage />} />
            <Route path="/admin/email/settings" element={<EmailSecuritySettingsPage />} />

            {/* 5. صفحات الأخطاء والصيانة والتطوير (10) */}
            <Route path="/404" element={<Error404Page />} />
            <Route path="/500" element={<Error500Page />} />
            <Route path="/403" element={<Error403Page />} />
            <Route path="/401" element={<Error401Page />} />
            <Route path="/503" element={<Error503Page />} />
            <Route path="/offline" element={<OfflinePage />} />
            <Route path="/maintenance" element={<MaintenancePage />} />
            <Route path="/scheduled-maintenance" element={<ScheduledMaintenancePage />} />
            <Route path="/coming-soon" element={<ComingSoonPage />} />
            <Route path="/under-development" element={<UnderDevelopmentPage />} />

            {/* Fallback */}
            <Route path="*" element={<Error404Page />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </AppProvider>
  );
}
