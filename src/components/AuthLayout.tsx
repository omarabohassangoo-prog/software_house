import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Compass } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { MEDIA_ASSETS } from '../data/platformData';
import { ResilientImage } from './ResilientImage';

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}

export function AuthLayout({ title, subtitle, children }: AuthLayoutProps) {
  const { setCommandOpen, systemSettings } = useApp();

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <div className="lg:col-span-7 flex flex-col justify-between p-4 sm:p-8 lg:p-12">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link to="/" className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white whitespace-nowrap">
            {systemSettings.siteName}
          </Link>
          <div className="flex items-center gap-3 sm:gap-4 text-xs font-medium">
            <button
              type="button"
              onClick={() => setCommandOpen(true)}
              className="min-h-[36px] inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white whitespace-nowrap"
            >
              <Compass className="w-3.5 h-3.5" />
              <span>دليل المسارات</span>
            </button>
            <Link
              to="/"
              className="min-h-[36px] inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white whitespace-nowrap"
            >
              <ArrowRight className="w-3.5 h-3.5" />
              <span>الرئيسية</span>
            </Link>
          </div>
        </div>

        <div className="w-full max-w-md mx-auto my-6 sm:my-10">
          <div className="mb-5 sm:mb-8 space-y-1.5 sm:space-y-2">
            <h1 className="font-display text-xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              {title}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              {subtitle}
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 sm:p-8">
            {children}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
          <span>بوابة الوصول الموحدة · تشفير TLS 1.3</span>
          <div className="flex items-center gap-4">
            <Link to="/privacy-policy" className="hover:text-slate-900 dark:hover:text-white">الخصوصية</Link>
            <Link to="/terms" className="hover:text-slate-900 dark:hover:text-white">الشروط</Link>
            <Link to="/contact" className="hover:text-slate-900 dark:hover:text-white">المساعدة</Link>
          </div>
        </div>
      </div>

      <div className="hidden lg:block lg:col-span-5 relative bg-slate-900 overflow-hidden border-r border-slate-200 dark:border-slate-800">
        <ResilientImage
          src={MEDIA_ASSETS.hero}
          alt="مقر العمليات المؤسسية لمنصة مِحور"
          className="w-full h-full object-cover opacity-80"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-transparent flex flex-col justify-end p-12 text-white">
          <p className="text-xs font-medium text-blue-300 mb-2">حوكمة الوصول المؤسسي</p>
          <h2 className="font-display text-2xl font-bold leading-snug mb-3">
            إدارة مركزية آمنة لجميع الحسابات والصلاحيات وقنوات البريد
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            تدعم البوابة التحقق الثنائي، رموز OTP اللحظية، ومراقبة الجلسات النشطة مع تسجيل كامل في سجل التدقيق الأمني.
          </p>
        </div>
      </div>
    </div>
  );
}
