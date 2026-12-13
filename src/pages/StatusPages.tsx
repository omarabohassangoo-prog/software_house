import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { RefreshCw, ArrowRight, WifiOff, Wrench, Clock, ShieldAlert } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface StatusShellProps {
  code: string;
  label: string;
  title: string;
  description: string;
  details?: string;
  primaryAction?: React.ReactNode;
  secondaryAction?: React.ReactNode;
  children?: React.ReactNode;
}

function StatusShell({
  code,
  label,
  title,
  description,
  details,
  primaryAction,
  secondaryAction,
  children,
}: StatusShellProps) {
  const { setCommandOpen, systemSettings } = useApp();

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col justify-between p-6 sm:p-10">
      <div className="max-w-3xl w-full mx-auto flex items-center justify-between text-sm">
        <Link to="/" className="font-display font-bold text-slate-900 dark:text-white">
          {systemSettings.siteName}
        </Link>
        <button
          type="button"
          onClick={() => setCommandOpen(true)}
          className="text-xs text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
        >
          استعراض جميع المسارات
        </button>
      </div>

      <div className="max-w-2xl w-full mx-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-8 sm:p-12 space-y-6 my-8">
        <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
          <span className="font-mono font-semibold text-blue-700 dark:text-blue-400 tabular-nums">{code}</span>
          <span aria-hidden="true">·</span>
          <span>{label}</span>
        </div>

        <div className="space-y-3">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            {title}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            {description}
          </p>
          {details && (
            <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 font-mono text-xs text-slate-600 dark:text-slate-300" dir="ltr">
              {details}
            </div>
          )}
        </div>

        {children}

        <div className="flex flex-wrap items-center gap-3 pt-2">
          {primaryAction}
          {secondaryAction}
        </div>
      </div>

      <div className="max-w-3xl w-full mx-auto flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
        <span>مركز استقرار النظام</span>
        <div className="flex flex-wrap items-center gap-4">
          <Link to="/404" className="hover:underline">404</Link>
          <Link to="/500" className="hover:underline">500</Link>
          <Link to="/403" className="hover:underline">403</Link>
          <Link to="/401" className="hover:underline">401</Link>
          <Link to="/503" className="hover:underline">503</Link>
          <Link to="/offline" className="hover:underline">انقطاع الشبكة</Link>
          <Link to="/maintenance" className="hover:underline">الصيانة</Link>
          <Link to="/scheduled-maintenance" className="hover:underline">صيانة مجدولة</Link>
          <Link to="/coming-soon" className="hover:underline">قيد التطوير</Link>
          <Link to="/under-development" className="hover:underline">ميزة قادمة</Link>
        </div>
      </div>
    </div>
  );
}

export function Error404Page() {
  const navigate = useNavigate();
  return (
    <StatusShell
      code="404"
      label="خطأ مسار"
      title="الصفحة غير موجودة"
      description="تعذر العثور على الصفحة التي طلبتها. ربما تم نقل الرابط أو تعديل مساره."
      primaryAction={
        <Link to="/" className="px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg inline-flex items-center gap-2">
          <ArrowRight className="w-4 h-4" />
          <span>العودة للرئيسية</span>
        </Link>
      }
      secondaryAction={
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="px-5 py-2.5 text-sm font-medium border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800"
        >
          الرجوع للخلف
        </button>
      }
    />
  );
}

export function Error500Page() {
  const [retrying, setRetrying] = useState(false);
  return (
    <StatusShell
      code="500"
      label="خطأ داخلي"
      title="حدث خطأ داخلي في الخادم"
      description="واجه الخادم ظرفاً غير متوقع أثناء معالجة الطلب. تم تسجيل تفاصيل الحادثة تلقائياً لفريق الاعتمادية."
      details="Incident-ID: INC-2026-9941-RYD"
      primaryAction={
        <button
          type="button"
          onClick={() => {
            setRetrying(true);
            setTimeout(() => setRetrying(false), 900);
          }}
          className="px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg inline-flex items-center gap-2"
        >
          <RefreshCw className={`w-4 h-4 ${retrying ? 'animate-spin' : ''}`} />
          <span>{retrying ? 'جاري إعادة المحاولة...' : 'إعادة المحاولة'}</span>
        </button>
      }
      secondaryAction={
        <Link to="/admin/support" className="px-5 py-2.5 text-sm font-medium border border-slate-200 dark:border-slate-700 rounded-lg">
          فتح تذكرة دعم
        </Link>
      }
    />
  );
}

export function Error403Page() {
  return (
    <StatusShell
      code="403"
      label="صلاحيات مقيدة"
      title="الوصول مرفوض لهذه الصفحة"
      description="حسابك الحالي لا يملك الصلاحية المطلوبة لاستعراض هذا المورد. تواصل مع مدير النظام لتعديل دورك الوظيفي."
      primaryAction={
        <Link to="/admin/dashboard" className="px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg inline-flex items-center gap-2">
          <ShieldAlert className="w-4 h-4" />
          <span>العودة للوحة التحكم</span>
        </Link>
      }
      secondaryAction={
        <Link to="/" className="px-5 py-2.5 text-sm font-medium border border-slate-200 dark:border-slate-700 rounded-lg">
          الصفحة الرئيسية
        </Link>
      }
    />
  );
}

export function Error401Page() {
  return (
    <StatusShell
      code="401"
      label="مطلوب مصادقة"
      title="غير مصرح لك بالدخول"
      description="انتهت صلاحية جلستك أو أنك تحاول الوصول إلى منطقة محمية دون تسجيل الدخول."
      primaryAction={
        <Link to="/login" className="px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg">
          تسجيل الدخول
        </Link>
      }
      secondaryAction={
        <Link to="/" className="px-5 py-2.5 text-sm font-medium border border-slate-200 dark:border-slate-700 rounded-lg">
          الصفحة الرئيسية
        </Link>
      }
    />
  );
}

export function Error503Page() {
  return (
    <StatusShell
      code="503"
      label="الخدمة متوقفة مؤقتاً"
      title="الخدمة غير متاحة حالياً"
      description="النظام يتعامل مع ضغط مرتفع أو عملية تحديث سريعة لعناقيد الخدمة. ستعود الاستجابة خلال دقائق."
      primaryAction={
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg inline-flex items-center gap-2"
        >
          <RefreshCw className="w-4 h-4" />
          <span>تحديث الصفحة</span>
        </button>
      }
    />
  );
}

export function OfflinePage() {
  const [online, setOnline] = useState(typeof navigator !== 'undefined' ? navigator.onLine : true);
  const check = () => setOnline(navigator.onLine);

  return (
    <StatusShell
      code="OFFLINE"
      label="حالة الاتصال"
      title="انقطع الاتصال بالإنترنت"
      description="تعذر الوصول إلى خوادم المنصة من جهازك. تحقق من اتصال الشبكة المحلية أو الواي فاي ثم أعد المحاولة."
      primaryAction={
        <button
          type="button"
          onClick={check}
          className="px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg inline-flex items-center gap-2"
        >
          <WifiOff className="w-4 h-4" />
          <span>فحص الاتصال الآن</span>
        </button>
      }
    >
      <div className="text-xs font-medium text-slate-600 dark:text-slate-400">
        حالة المتصفح الحالية: {online ? 'متصل بالشبكة — يمكنك العودة للعمل' : 'غير متصل بالإنترنت'}
      </div>
    </StatusShell>
  );
}

export function MaintenancePage() {
  return (
    <StatusShell
      code="MAINTENANCE"
      label="صيانة جارية"
      title="الموقع تحت الصيانة حالياً"
      description="نقوم حالياً بتحديث قواعد البيانات وتطبيق ترقيات أمنية. بياناتك محفوظة بالكامل ولن تتأثر أي مهام مجدولة."
      primaryAction={
        <Link to="/scheduled-maintenance" className="px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg inline-flex items-center gap-2">
          <Wrench className="w-4 h-4" />
          <span>عرض جدول الصيانة</span>
        </Link>
      }
      secondaryAction={
        <Link to="/" className="px-5 py-2.5 text-sm font-medium border border-slate-200 dark:border-slate-700 rounded-lg">
          العودة للرئيسية
        </Link>
      }
    />
  );
}

export function ScheduledMaintenancePage() {
  const [secondsLeft, setSecondsLeft] = useState(5420);

  useEffect(() => {
    const timer = setInterval(() => setSecondsLeft((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(timer);
  }, []);

  const hrs = String(Math.floor(secondsLeft / 3600)).padStart(2, '0');
  const mins = String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  return (
    <StatusShell
      code="SCHEDULED"
      label="نافذة صيانة معلنة"
      title="صيانة مجدولة للبنية السحابية"
      description="تبدأ نافذة الترقية المجدولة لتحديث محرك الإرسال البريدي وموازنات الأحمال دون فقدان أي رسائل في قائمة الانتظار."
      primaryAction={
        <Link to="/" className="px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg">
          العودة للمنصة
        </Link>
      }
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
        <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
          <div className="text-xs text-slate-500 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" />
            <span>الوقت المتبقي للانتهاء</span>
          </div>
          <div className="font-mono text-2xl font-bold text-slate-900 dark:text-white mt-1 tabular-nums" dir="ltr">
            {hrs}:{mins}:{secs}
          </div>
        </div>
        <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
          <div className="text-xs text-slate-500">الخدمات المتأثرة</div>
          <div className="text-sm font-semibold text-slate-900 dark:text-white mt-1">
            لوحة التحليلات · بوابة التصدير الفوري
          </div>
        </div>
      </div>
    </StatusShell>
  );
}

export function ComingSoonPage() {
  const [email, setEmail] = useState('');
  const [joined, setJoined] = useState(false);

  return (
    <StatusShell
      code="UPCOMING"
      label="إطلاق قريب"
      title="هذه الصفحة قيد التطوير والإطلاق"
      description="يعمل فريق المنتجات على إتاحة هذه الوحدة ضمن الإصدار القادم. سجّل بريدك لتصلك رسالة فور توفرها."
      primaryAction={
        <Link to="/" className="px-5 py-2.5 text-sm font-medium border border-slate-200 dark:border-slate-700 rounded-lg">
          العودة للرئيسية
        </Link>
      }
    >
      {joined ? (
        <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800 text-sm text-emerald-700 dark:text-emerald-400">
          تم تسجيل بريدك <span className="font-mono">{email}</span> في قائمة التنبيه المبكر.
        </div>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (email.trim()) setJoined(true);
          }}
          className="flex flex-col sm:flex-row gap-3"
        >
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="أدخل بريدك الإلكتروني للتنبيه عند الإطلاق"
            className="flex-1 px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
          />
          <button
            type="submit"
            className="px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg whitespace-nowrap"
          >
            نبهني عند الإطلاق
          </button>
        </form>
      )}
    </StatusShell>
  );
}

export function UnderDevelopmentPage() {
  return (
    <StatusShell
      code="IN_PROGRESS"
      label="تطوير نشط"
      title="الميزة قيد التطوير والاختبار"
      description="هذه الميزة في مرحلة الاختبارات الأمنية ومراجعة الأداء قبل تعميمها على كافة الحسابات."
      primaryAction={
        <Link to="/admin/dashboard" className="px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg">
          الذهاب للوحة الإدارة
        </Link>
      }
      secondaryAction={
        <Link to="/contact" className="px-5 py-2.5 text-sm font-medium border border-slate-200 dark:border-slate-700 rounded-lg">
          اطلب وصولاً تجريبياً
        </Link>
      }
    >
      <div className="space-y-2 pt-1">
        <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
          <span>اكتمال البناء الهندسي</span>
          <span className="font-mono tabular-nums">78%</span>
        </div>
        <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
          <div className="h-full bg-blue-700 w-[78%]" />
        </div>
      </div>
    </StatusShell>
  );
}
