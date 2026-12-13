import React, { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ALL_ROUTES } from '../data/routesRegistry';

export function PublicLayout({ children }: { children: React.ReactNode }) {
  const { authUser, setCommandOpen, systemSettings } = useApp();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const navLinks = [
    { label: 'الرئيسية', to: '/' },
    { label: 'الخدمات', to: '/services' },
    { label: 'المنتجات', to: '/products' },
    { label: 'الأسعار', to: '/pricing' },
    { label: 'تواصل معنا', to: '/contact' },
  ];

  const primaryHref = authUser.isAuthenticated ? authUser.homePath : '/login';
  const primaryLabel = authUser.isAuthenticated ? 'لوحتي' : 'دخول المنصة';

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Single text element wordmark */}
          <Link
            to="/"
            className="font-display text-lg sm:text-xl font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0"
          >
            {systemSettings.siteName}
          </Link>

          {/* Zone 2: 5 concise single-line text nav links */}
          <nav className="hidden md:flex items-center gap-5 lg:gap-7 text-sm font-medium text-slate-600 dark:text-slate-300">
            {navLinks.map((item) => {
              const active =
                item.to === '/'
                  ? location.pathname === '/'
                  : location.pathname.startsWith(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                    active
                      ? 'text-blue-700 dark:text-blue-400 border-blue-700 dark:border-blue-400'
                      : 'border-transparent hover:text-slate-900 dark:hover:text-white hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action + mobile drawer trigger */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <Link
              to={primaryHref}
              className="hidden sm:inline-flex items-center justify-center min-h-[38px] px-4 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              {primaryLabel}
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="md:hidden min-w-[44px] min-h-[44px] flex items-center justify-center text-slate-700 dark:text-slate-200 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800"
              aria-label={mobileOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="md:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3 space-y-2 shadow-lg">
            <nav className="flex flex-col">
              {navLinks.map((item) => {
                const active =
                  item.to === '/'
                    ? location.pathname === '/'
                    : location.pathname.startsWith(item.to);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className={`min-h-[44px] px-3 flex items-center text-sm font-medium rounded-lg transition-colors ${
                      active
                        ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 font-semibold'
                        : 'text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
              <Link
                to={primaryHref}
                onClick={() => setMobileOpen(false)}
                className="min-h-[44px] flex items-center justify-center w-full px-4 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg"
              >
                {primaryLabel}
              </Link>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 mt-12 sm:mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8 sm:gap-10">
            <div className="sm:col-span-2 space-y-4">
              <div className="font-display text-lg font-bold text-slate-900 dark:text-white">
                {systemSettings.siteName}
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-md">
                بنية تشغيلية موحدة للمؤسسات تجمع بين إدارة المستخدمين والصلاحيات، الفوترة الإلكترونية، ومنظومة البريد السحابي عالية الاعتمادية.
              </p>
              <div className="pt-2 flex flex-wrap items-center gap-3 sm:gap-4 text-xs text-slate-500 dark:text-slate-400">
                <span>الرياض · دبي · القاهرة</span>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => setCommandOpen(true)}
                  className="text-blue-700 dark:text-blue-400 hover:underline font-medium min-h-[36px] inline-flex items-center"
                >
                  استعراض دليل المسارات الكامل ({ALL_ROUTES.length} صفحة)
                </button>
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">الشركة والحلول</h3>
              <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
                <li><Link to="/about" className="hover:text-slate-900 dark:hover:text-white inline-block py-0.5">من نحن</Link></li>
                <li><Link to="/services" className="hover:text-slate-900 dark:hover:text-white inline-block py-0.5">خدماتنا</Link></li>
                <li><Link to="/products" className="hover:text-slate-900 dark:hover:text-white inline-block py-0.5">المنتجات والحلول</Link></li>
                <li><Link to="/portfolio" className="hover:text-slate-900 dark:hover:text-white inline-block py-0.5">معرض الأعمال</Link></li>
                <li><Link to="/partners" className="hover:text-slate-900 dark:hover:text-white inline-block py-0.5">شركاؤنا</Link></li>
                <li><Link to="/careers" className="hover:text-slate-900 dark:hover:text-white inline-block py-0.5">الوظائف</Link></li>
              </ul>
            </div>

            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">المعرفة والقانونية</h3>
              <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
                <li><Link to="/blog" className="hover:text-slate-900 dark:hover:text-white inline-block py-0.5">المدونة التقنية</Link></li>
                <li><Link to="/faq" className="hover:text-slate-900 dark:hover:text-white inline-block py-0.5">الأسئلة الشائعة</Link></li>
                <li><Link to="/account-terms" className="hover:text-slate-900 dark:hover:text-white inline-block py-0.5">شروط إنشاء حساب جديد</Link></li>
                <li><Link to="/legal" className="hover:text-slate-900 dark:hover:text-white inline-block py-0.5">المعلومات القانونية</Link></li>
                <li><Link to="/privacy-policy" className="hover:text-slate-900 dark:hover:text-white inline-block py-0.5">سياسة الخصوصية</Link></li>
                <li><Link to="/terms" className="hover:text-slate-900 dark:hover:text-white inline-block py-0.5">شروط الاستخدام</Link></li>
                <li><Link to="/cookies" className="hover:text-slate-900 dark:hover:text-white inline-block py-0.5">سياسة ملفات الارتباط</Link></li>
              </ul>
            </div>

            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">بوابات النظام والحالة</h3>
              <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
                <li><Link to="/login" className="hover:text-slate-900 dark:hover:text-white inline-block py-0.5">تسجيل الدخول</Link></li>
                <li><Link to="/register" className="hover:text-slate-900 dark:hover:text-white inline-block py-0.5">إنشاء حساب جديد</Link></li>
                <li><Link to="/admin/dashboard" className="hover:text-slate-900 dark:hover:text-white inline-block py-0.5">لوحة مدير النظام</Link></li>
                <li><Link to="/admin/email/dashboard" className="hover:text-slate-900 dark:hover:text-white inline-block py-0.5">إدارة خدمة البريد</Link></li>
                <li><Link to="/scheduled-maintenance" className="hover:text-slate-900 dark:hover:text-white inline-block py-0.5">جدول الصيانة</Link></li>
                <li><Link to="/coming-soon" className="hover:text-slate-900 dark:hover:text-white inline-block py-0.5">تحديثات قيد التطوير</Link></li>
              </ul>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
            <span>© 2026 {systemSettings.siteName}. جميع الحقوق محفوظة.</span>
            <div className="flex items-center gap-4">
              <Link to="/404" className="hover:text-slate-900 dark:hover:text-white">404</Link>
              <Link to="/403" className="hover:text-slate-900 dark:hover:text-white">403</Link>
              <Link to="/500" className="hover:text-slate-900 dark:hover:text-white">500</Link>
              <Link to="/maintenance" className="hover:text-slate-900 dark:hover:text-white">حالة الصيانة</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
