import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Cookie } from 'lucide-react';
import { useApp } from '../context/AppContext';

export function CookieConsentBanner() {
  const { cookieConsent, acceptCookies } = useApp();
  const [saving, setSaving] = useState(false);

  if (!cookieConsent.loaded || cookieConsent.accepted) return null;

  const handleAccept = async (analytics: boolean, marketing: boolean) => {
    setSaving(true);
    await acceptCookies({ necessary: true, analytics, marketing });
    setSaving(false);
  };

  return (
    <div
      role="region"
      aria-label="إشعار ملفات تعريف الارتباط"
      className="fixed bottom-2.5 sm:bottom-4 inset-x-2.5 sm:inset-x-6 z-40 max-w-4xl mx-auto bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200 dark:border-slate-700 rounded-xl shadow-lg px-3.5 py-2.5 sm:px-4 sm:py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3"
    >
      <div className="flex items-start sm:items-center gap-2 text-[11px] sm:text-xs text-slate-700 dark:text-slate-300 leading-snug">
        <Cookie className="w-4 h-4 text-blue-700 dark:text-blue-400 shrink-0 mt-0.5 sm:mt-0" />
        <p>
          نستخدم الكوكيز الضرورية لتأمين الجلسة وبصمة المتصفح، وملفات قياس الأداء الاختيارية.{' '}
          <Link to="/cookies" className="text-blue-700 dark:text-blue-400 underline font-medium whitespace-nowrap">
            تخصيص التفضيلات
          </Link>
        </p>
      </div>
      <div className="grid grid-cols-2 sm:flex items-center gap-2 shrink-0">
        <button
          type="button"
          disabled={saving}
          onClick={() => handleAccept(false, false)}
          className="min-h-[40px] sm:min-h-[36px] px-3 py-1.5 text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap transition-colors"
        >
          الضرورية فقط
        </button>
        <button
          type="button"
          disabled={saving}
          onClick={() => handleAccept(true, true)}
          className="min-h-[40px] sm:min-h-[36px] px-3.5 py-1.5 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg whitespace-nowrap transition-colors"
        >
          قبول الكل
        </button>
      </div>
    </div>
  );
}
