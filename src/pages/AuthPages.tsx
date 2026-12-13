import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, ChevronDown, Eye, EyeOff, Fingerprint, KeyRound, ShieldCheck } from 'lucide-react';
import { AuthLayout } from '../components/AuthLayout';
import { useApp } from '../context/AppContext';
import { LEGAL_DOCUMENTS } from '../data/legalData';
import { getDeviceFingerprintMeta } from '../utils/fingerprint';

export function LoginPage() {
  const { authStatus, authUser, setupAdmin, authenticateAdmin } = useApp();
  const navigate = useNavigate();
  const isFirstRun = !authStatus.claimed && !authStatus.envPasscodeActive;
  const [name, setName] = useState('عبدالله السبيعي');
  const [email, setEmail] = useState(authStatus.adminHint?.email || 'a.alsubaie@mihwar.sa');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [use2FA, setUse2FA] = useState(false);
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
      setError(res.error || 'تعذر تسجيل الدخول.');
      return;
    }
    navigate(use2FA ? '/two-factor-auth' : res.homePath || authUser.homePath);
  };

  return (
    <AuthLayout
      title={isFirstRun ? 'تهيئة حساب المدير وتسجيل الدخول' : 'تسجيل الدخول'}
      subtitle={
        isFirstRun
          ? 'اختر كلمة مرور لحساب المدير الأول ليتم حفظها مشفرة في قاعدة البيانات المحلية.'
          : 'أدخل بيانات حسابك ليتم توجيهك تلقائياً إلى لوحة التحكم الخاصة بنوع حسابك وصلاحياتك.'
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 border-b border-slate-100 dark:border-slate-800 pb-2.5">
          <span className="inline-flex items-center gap-1.5">
            <Fingerprint className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400" />
            <span>ربط الجلسة ببصمة المتصفح</span>
          </span>
          <span className="font-mono" dir="ltr">{deviceMeta.fingerprint}</span>
        </div>

        {isFirstRun && (
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300">اسم المدير</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
            />
          </div>
        )}

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-slate-700 dark:text-slate-300">البريد الإلكتروني</label>
          <input
            type="email"
            required
            dir="ltr"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm text-left bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              كلمة المرور {isFirstRun && '(8 أحرف فأكثر)'}
            </label>
            <Link to="/forgot-password" className="text-xs text-blue-700 dark:text-blue-400 hover:underline">
              نسيت كلمة المرور؟
            </Link>
          </div>
          <div className="relative">
            <input
              type={showPass ? 'text' : 'password'}
              required
              minLength={isFirstRun ? 8 : 1}
              dir="ltr"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm text-left bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
            />
            <button
              type="button"
              onClick={() => setShowPass((s) => !s)}
              className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-700"
              aria-label="إظهار أو إخفاء كلمة المرور"
            >
              {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 cursor-pointer">
          <input
            type="checkbox"
            checked={use2FA}
            onChange={(e) => setUse2FA(e.target.checked)}
            className="w-4 h-4 accent-blue-700"
          />
          <span>طلب التحقق الثنائي (2FA) عند الدخول</span>
        </label>

        {error && <p className="text-xs text-red-600 dark:text-red-400">{error}</p>}

        <button
          type="submit"
          disabled={submitting}
          className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors"
        >
          {submitting ? 'جاري التحقق...' : isFirstRun ? 'حفظ كلمة المرور والدخول' : 'تسجيل الدخول'}
        </button>

        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2.5 text-xs text-slate-500">
          <div className="flex items-center justify-between">
            <span>ليس لديك حساب؟</span>
            <Link to="/register" className="font-semibold text-blue-700 dark:text-blue-400 hover:underline">
              إنشاء حساب جديد
            </Link>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
            <Link to="/account-terms" className="hover:text-slate-900 dark:hover:text-white underline-offset-2 hover:underline">
              شروط إنشاء حساب جديد
            </Link>
            <span aria-hidden="true">·</span>
            <Link to="/legal" className="hover:text-slate-900 dark:hover:text-white underline-offset-2 hover:underline">
              المعلومات القانونية
            </Link>
            <span aria-hidden="true">·</span>
            <Link to="/privacy-policy" className="hover:text-slate-900 dark:hover:text-white underline-offset-2 hover:underline">
              سياسة الخصوصية
            </Link>
          </div>
        </div>
      </form>
    </AuthLayout>
  );
}

export function RegisterPage() {
  const { registerAccount } = useApp();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [showTermsSummary, setShowTermsSummary] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const strength = password.length >= 10 ? 'قوية' : password.length >= 6 ? 'متوسطة' : 'ضعيفة';
  const accountTerms = LEGAL_DOCUMENTS['account-terms'];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    if (!acceptedTerms) {
      setError('يجب قراءة والموافقة على شروط إنشاء حساب جديد والمعلومات القانونية للمتابعة.');
      return;
    }
    setError('');
    setSubmitting(true);
    const res = await registerAccount(name, email, password, acceptedTerms);
    setSubmitting(false);
    if (!res.ok) {
      setError(res.error || 'تعذر التسجيل.');
      return;
    }
    navigate('/verify-email');
  };

  return (
    <AuthLayout
      title="إنشاء حساب جديد"
      subtitle="أنشئ مساحة عمل لمؤسستك وابدأ إدارة الفرق وخدمات البريد."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-slate-700 dark:text-slate-300">الاسم الكامل</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="مثال: طارق المنصور"
            className="w-full min-h-[42px] px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-slate-700 dark:text-slate-300">البريد الإلكتروني للعمل</label>
          <input
            type="email"
            required
            dir="ltr"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@company.sa"
            className="w-full min-h-[42px] px-3.5 py-2.5 text-sm text-left bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <label className="font-medium text-slate-700 dark:text-slate-300">كلمة المرور</label>
            {password && <span className="text-slate-500">القوة: {strength}</span>}
          </div>
          <input
            type="password"
            required
            minLength={6}
            dir="ltr"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full min-h-[42px] px-3.5 py-2.5 text-sm text-left bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
          />
        </div>

        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-3.5 space-y-2.5">
          <label className="flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-300 cursor-pointer leading-relaxed">
            <input
              type="checkbox"
              checked={acceptedTerms}
              onChange={(e) => {
                setAcceptedTerms(e.target.checked);
                if (e.target.checked) setError('');
              }}
              className="w-4 h-4 mt-0.5 accent-blue-700 shrink-0"
            />
            <span>
              أقر بقراءة والموافقة على{' '}
              <Link to="/account-terms" className="text-blue-700 dark:text-blue-400 font-semibold hover:underline">
                شروط إنشاء حساب جديد
              </Link>
              {' '}و{' '}
              <Link to="/legal" className="text-blue-700 dark:text-blue-400 font-semibold hover:underline">
                المعلومات القانونية
              </Link>
              {' '}و{' '}
              <Link to="/privacy-policy" className="text-blue-700 dark:text-blue-400 font-semibold hover:underline">
                سياسة الخصوصية
              </Link>
              .
            </span>
          </label>

          <button
            type="button"
            onClick={() => setShowTermsSummary((s) => !s)}
            className="text-[11px] font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white inline-flex items-center gap-1"
            aria-expanded={showTermsSummary}
          >
            <span>{showTermsSummary ? 'إخفاء ملخص الشروط' : 'عرض ملخص شروط التسجيل هنا'}</span>
            <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showTermsSummary ? 'rotate-180' : ''}`} />
          </button>

          {showTermsSummary && (
            <dl className="pt-2 border-t border-slate-200 dark:border-slate-700 space-y-1.5 text-[11px]">
              {accountTerms.highlights.map((hl) => (
                <div key={hl.label} className="flex items-center justify-between gap-2">
                  <dt className="text-slate-500 dark:text-slate-400">{hl.label}</dt>
                  <dd className="font-medium text-slate-800 dark:text-slate-200 tabular-nums">{hl.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>

        {error && <p className="text-xs text-red-600 dark:text-red-400">{error}</p>}

        <button
          type="submit"
          disabled={submitting}
          className="w-full min-h-[44px] py-2.5 px-4 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors"
        >
          {submitting ? 'جاري التسجيل...' : 'متابعة وإنشاء الحساب'}
        </button>

        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
          <span>لديك حساب مسجل؟</span>
          <Link to="/login" className="font-semibold text-blue-700 dark:text-blue-400 hover:underline">
            تسجيل الدخول
          </Link>
        </div>
      </form>
    </AuthLayout>
  );
}

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  return (
    <AuthLayout
      title="استعادة كلمة المرور"
      subtitle="أدخل بريدك الإلكتروني لإرسال رابط إعادة التعيين الآمن."
    >
      {sent ? (
        <div className="space-y-4 text-sm">
          <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200">
            تم إرسال رابط إعادة التعيين إلى <span className="font-mono" dir="ltr">{email}</span>.
          </div>
          <Link
            to="/reset-password"
            className="block w-full text-center py-2.5 px-4 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg"
          >
            الانتقال إلى إعادة تعيين كلمة المرور
          </Link>
        </div>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (email.trim()) setSent(true);
          }}
          className="space-y-4"
        >
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300">البريد الإلكتروني</label>
            <input
              type="email"
              required
              dir="ltr"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@company.sa"
              className="w-full px-3.5 py-2.5 text-sm text-left bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
            />
          </div>
          <button
            type="submit"
            className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg"
          >
            إرسال رابط الاستعادة
          </button>
          <div className="text-center text-xs pt-2">
            <Link to="/login" className="text-slate-600 dark:text-slate-400 hover:underline">
              العودة لتسجيل الدخول
            </Link>
          </div>
        </form>
      )}
    </AuthLayout>
  );
}

export function ResetPasswordPage() {
  const [pass, setPass] = useState('');
  const [confirm, setConfirm] = useState('');
  const [done, setDone] = useState(false);
  const mismatch = confirm.length > 0 && pass !== confirm;

  return (
    <AuthLayout
      title="إعادة تعيين كلمة المرور"
      subtitle="اختر كلمة مرور جديدة لا تقل عن 8 أحرف وتشمل أرقاماً ورموزاً."
    >
      {done ? (
        <div className="space-y-4 text-center">
          <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
          <p className="text-sm text-slate-700 dark:text-slate-300">تم تحديث كلمة المرور بنجاح.</p>
          <Link
            to="/login"
            className="block w-full py-2.5 px-4 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg"
          >
            تسجيل الدخول الآن
          </Link>
        </div>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!mismatch && pass.length >= 8) setDone(true);
          }}
          className="space-y-4"
        >
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300">كلمة المرور الجديدة</label>
            <input
              type="password"
              required
              minLength={8}
              dir="ltr"
              value={pass}
              onChange={(e) => setPass(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm text-left bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300">تأكيد كلمة المرور</label>
            <input
              type="password"
              required
              dir="ltr"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm text-left bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
            />
            {mismatch && <p className="text-xs text-red-600">كلمتا المرور غير متطابقتين.</p>}
          </div>
          <button
            type="submit"
            disabled={mismatch}
            className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-50 rounded-lg"
          >
            حفظ كلمة المرور الجديدة
          </button>
        </form>
      )}
    </AuthLayout>
  );
}

export function ActivateAccountPage() {
  const { authUser, activateRegisteredAccount } = useApp();
  const [email, setEmail] = useState(authUser.email || '');
  const [token, setToken] = useState('ACT-9482-MHWR');
  const [activated, setActivated] = useState(false);
  const [homeTarget, setHomeTarget] = useState(authUser.homePath);
  const [error, setError] = useState('');

  return (
    <AuthLayout
      title="تفعيل الحساب المؤسسي"
      subtitle="أدخل بريدك الإلكتروني ورمز التفعيل لإكمال تهيئة الحساب وتوجيهك إلى لوحتك."
    >
      {activated ? (
        <div className="space-y-4 text-center">
          <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">تم تفعيل الحساب بنجاح</h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">يمكنك الآن الوصول إلى لوحة التحكم الخاصة بحسابك.</p>
          <Link
            to={homeTarget}
            className="block w-full py-2.5 px-4 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg"
          >
            الدخول إلى لوحة التحكم
          </Link>
        </div>
      ) : (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            setError('');
            if (!token.trim() || !email.trim()) return;
            const res = await activateRegisteredAccount(email);
            if (!res.ok) {
              setError(res.error || 'تعذر تفعيل الحساب.');
              return;
            }
            setHomeTarget(res.homePath || '/admin/profile');
            setActivated(true);
          }}
          className="space-y-4"
        >
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300">البريد الإلكتروني</label>
            <input
              type="email"
              required
              dir="ltr"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm text-left font-mono bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300">رمز التفعيل</label>
            <input
              type="text"
              required
              dir="ltr"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm font-mono text-center bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
            />
          </div>
          {error && <p className="text-xs text-red-600 dark:text-red-400">{error}</p>}
          <button
            type="submit"
            className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg"
          >
            تفعيل الحساب الآن
          </button>
        </form>
      )}
    </AuthLayout>
  );
}

export function VerifyEmailPage() {
  const { authUser, activateRegisteredAccount } = useApp();
  const [verified, setVerified] = useState(false);
  const [homeTarget, setHomeTarget] = useState(authUser.homePath);
  const [error, setError] = useState('');

  return (
    <AuthLayout
      title="التحقق من البريد الإلكتروني"
      subtitle="أرسلنا رسالة تأكيد إلى بريدك الإلكتروني لتوثيق الملكية وتفعيل الجلسة."
    >
      <div className="space-y-5">
        <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300 space-y-1">
          <div>البريد المسجل:</div>
          <div className="font-mono text-sm font-semibold text-slate-900 dark:text-white" dir="ltr">
            {authUser.email}
          </div>
        </div>

        {verified ? (
          <div className="space-y-4">
            <div className="text-sm text-emerald-700 dark:text-emerald-400 font-medium">
              تم توثيق البريد الإلكتروني وتفعيل الحساب بنجاح.
            </div>
            <Link
              to={homeTarget}
              className="block w-full text-center py-2.5 px-4 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg"
            >
              الانتقال للوحة التحكم الخاصة بك
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {error && <p className="text-xs text-red-600 dark:text-red-400">{error}</p>}
            <button
              type="button"
              onClick={async () => {
                setError('');
                const res = await activateRegisteredAccount(authUser.email);
                if (!res.ok) {
                  setError(res.error || 'تعذر توثيق الحساب.');
                  return;
                }
                setHomeTarget(res.homePath || '/admin/profile');
                setVerified(true);
              }}
              className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg"
            >
              تأكيد التحقق الآن
            </button>
            <div className="flex items-center justify-between text-xs pt-2">
              <Link to="/verify-otp" className="text-blue-700 dark:text-blue-400 hover:underline">
                التحقق برمز OTP بدلاً من ذلك
              </Link>
              <Link to="/resend-verification" className="text-slate-600 dark:text-slate-400 hover:underline">
                إعادة إرسال الرمز
              </Link>
            </div>
          </div>
        )}
      </div>
    </AuthLayout>
  );
}

export function VerifyOtpPage() {
  const { authUser } = useApp();
  const navigate = useNavigate();
  const [digits, setDigits] = useState(['4', '8', '2', '9', '1', '0']);
  const [error, setError] = useState('');

  const updateDigit = (idx: number, val: string) => {
    const clean = val.replace(/\D/g, '').slice(-1);
    const next = [...digits];
    next[idx] = clean;
    setDigits(next);
    setError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (digits.some((d) => !d)) {
      setError('يرجى إدخال جميع الأرقام الستة.');
      return;
    }
    navigate(authUser.homePath || '/admin/dashboard');
  };

  return (
    <AuthLayout
      title="التحقق برمز OTP"
      subtitle="أدخل الرمز المكون من 6 أرقام المرسل إلى بريدك الإلكتروني أو هاتفك."
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-6 gap-2" dir="ltr">
          {digits.map((d, i) => (
            <input
              key={i}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={d}
              onChange={(e) => updateDigit(i, e.target.value)}
              className="h-12 text-center font-mono text-lg font-bold bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600 tabular-nums"
            />
          ))}
        </div>
        {error && <p className="text-xs text-red-600">{error}</p>}
        <button
          type="submit"
          className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg"
        >
          تأكيد رمز التحقق
        </button>
        <div className="flex items-center justify-between text-xs text-slate-500">
          <Link to="/resend-verification" className="hover:underline">إعادة إرسال الرمز</Link>
          <Link to="/two-factor-auth" className="hover:underline">استخدام تطبيق المصادقة</Link>
        </div>
      </form>
    </AuthLayout>
  );
}

export function TwoFactorAuthPage() {
  const { authUser } = useApp();
  const navigate = useNavigate();
  const [useBackup, setUseBackup] = useState(false);
  const [code, setCode] = useState('593812');

  return (
    <AuthLayout
      title="المصادقة الثنائية (2FA)"
      subtitle="طبقة حماية إضافية لحسابات الإدارة والعمليات الحساسة."
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (code.trim()) navigate(authUser.homePath || '/admin/dashboard');
        }}
        className="space-y-4"
      >
        <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
          {useBackup ? <KeyRound className="w-4 h-4 text-blue-700" /> : <ShieldCheck className="w-4 h-4 text-blue-700" />}
          <span>{useBackup ? 'أدخل أحد رموز الاسترداد الاحتياطية' : 'أدخل الرمز من تطبيق المصادقة'}</span>
        </div>
        <input
          type="text"
          required
          dir="ltr"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          className="w-full px-3.5 py-2.5 font-mono text-center text-lg tracking-widest bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg tabular-nums"
        />
        <button
          type="submit"
          className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg"
        >
          التحقق والدخول
        </button>
        <button
          type="button"
          onClick={() => {
            setUseBackup((prev) => !prev);
            setCode(useBackup ? '593812' : 'BKUP-8821-XA90');
          }}
          className="w-full text-center text-xs text-blue-700 dark:text-blue-400 hover:underline"
        >
          {useBackup ? 'العودة لرمز تطبيق المصادقة' : 'استخدام رمز استرداد احتياطي'}
        </button>
      </form>
    </AuthLayout>
  );
}

export function ResendVerificationPage() {
  const [email, setEmail] = useState('a.alsubaie@mihwar.sa');
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  return (
    <AuthLayout
      title="إعادة إرسال رمز التفعيل"
      subtitle="إذا لم تصلك رسالة التفعيل خلال دقيقتين، يمكنك طلب إعادة الإرسال هنا."
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (cooldown === 0 && email.trim()) setCooldown(45);
        }}
        className="space-y-4"
      >
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-slate-700 dark:text-slate-300">البريد الإلكتروني</label>
          <input
            type="email"
            required
            dir="ltr"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm text-left bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
          />
        </div>
        <button
          type="submit"
          disabled={cooldown > 0}
          className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-lg tabular-nums"
        >
          {cooldown > 0 ? `تم الإرسال · أعد المحاولة بعد ${cooldown} ث` : 'إرسال رمز تفعيل جديد'}
        </button>
        <div className="text-center text-xs pt-2">
          <Link to="/activate-account" className="text-blue-700 dark:text-blue-400 hover:underline">
            لدي الرمز بالفعل — تفعيل الحساب
          </Link>
        </div>
      </form>
    </AuthLayout>
  );
}

export function LogoutPage() {
  const { logoutUser } = useApp();
  const [done, setDone] = useState(false);
  const calledRef = useRef(false);

  useEffect(() => {
    if (calledRef.current) return;
    calledRef.current = true;
    let active = true;
    logoutUser().finally(() => {
      if (active) setDone(true);
    });
    return () => {
      active = false;
    };
  }, [logoutUser]);

  return (
    <AuthLayout
      title="تم تسجيل الخروج"
      subtitle="تم إبطال الجلسة في قاعدة البيانات وحذف ملف تعريف الارتباط الآمن."
    >
      <div className="space-y-4 text-center">
        <p className="text-sm text-slate-600 dark:text-slate-400">
          {done
            ? 'شكراً لاستخدامك منصة مِحور للأعمال. تم إنهاء الجلسة وفك ربط بصمة المتصفح.'
            : 'جاري إنهاء الجلسة بأمان...'}
        </p>
        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <Link
            to="/login"
            className="flex-1 py-2.5 px-4 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg"
          >
            إعادة تسجيل الدخول
          </Link>
          <Link
            to="/"
            className="flex-1 py-2.5 px-4 text-sm font-medium text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            الصفحة الرئيسية
          </Link>
        </div>
      </div>
    </AuthLayout>
  );
}
