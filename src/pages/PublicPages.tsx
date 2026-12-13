import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Check, ChevronDown, Printer, Search } from 'lucide-react';
import { PublicLayout } from '../components/PublicLayout';
import { ResilientImage } from '../components/ResilientImage';
import { AdSenseUnit } from '../components/AdSenseUnit';
import { LEGAL_DOC_ORDER, LEGAL_DOCUMENTS, type LegalDocType } from '../data/legalData';
import {
  BLOG_ARTICLES,
  CAREERS_LIST,
  FAQ_ITEMS,
  MEDIA_ASSETS,
  PARTNERS_LIST,
  PORTFOLIO_CASES,
  PRICING_PLANS,
  PRODUCTS,
  SERVICES,
} from '../data/platformData';
import { useApp } from '../context/AppContext';

export function HomePage() {
  const { setCommandOpen, showToast } = useApp();
  const [contactSent, setContactSent] = useState(false);
  const [sendingLead, setSendingLead] = useState(false);
  const [leadEmail, setLeadEmail] = useState('');
  const [leadOrg, setLeadOrg] = useState('');
  const [activeProductSlug, setActiveProductSlug] = useState(PRODUCTS[0].slug);

  const selectedProduct = PRODUCTS.find((p) => p.slug === activeProductSlug) || PRODUCTS[0];

  const handleQuickLead = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!leadEmail.trim() || !leadOrg.trim()) return;
    setSendingLead(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: leadOrg.trim(),
          email: leadEmail.trim(),
          topic: 'طلب تقييم معماري سريع',
          message: `طلب جلسة تقييم معماري للجهة: ${leadOrg.trim()}`,
        }),
      });
      if (res.ok) {
        setContactSent(true);
        setLeadEmail('');
        setLeadOrg('');
        showToast('تم تسجيل طلبك وحفظه في قاعدة البيانات بنجاح');
      } else {
        showToast('تعذر إرسال الطلب، يرجى التحقق من البيانات', 'error');
      }
    } catch {
      showToast('تعذر الاتصال بالخادم حالياً', 'error');
    } finally {
      setSendingLead(false);
    }
  };

  return (
    <PublicLayout>
      {/* Hero Split */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 sm:pt-12 pb-8 sm:pb-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center space-y-4 sm:space-y-6 py-2 sm:py-4">
            <p className="text-xs font-medium text-blue-700 dark:text-blue-400">
              منظومة التشغيل المؤسسي والبريد السحابي · الرياض
            </p>
            <h1
              className="font-display font-bold text-slate-900 dark:text-white leading-[1.22]"
              style={{ fontSize: 'clamp(1.65rem, 3.6vw, 3.25rem)' }}
            >
              بنية رقمية موحدة لإدارة الصلاحيات، الفوترة، والإرسال البريدي المؤسسي
            </h1>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
              تمنحك منصة مِحور للأعمال تحكماً مركزياً في المستخدمين والأقسام والاشتراكات، مع محرك بريد سحابي مخصص يضمن وصول رسائل التحقق والفواتير بدقة محاسبية وأمان عالٍ.
            </p>
            <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3 sm:gap-4 pt-1 sm:pt-2">
              <Link
                to="/admin/dashboard"
                className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-3 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <span>استكشف لوحة الإدارة</span>
                <ArrowLeft className="w-4 h-4" />
              </Link>
              <button
                type="button"
                onClick={() => setCommandOpen(true)}
                className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-slate-300 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <span>تصفح الـ 93 صفحة</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full min-h-[220px] sm:min-h-[320px] lg:min-h-[420px] rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900">
              <ResilientImage
                src={MEDIA_ASSETS.hero}
                alt="المقر الهندسي لمنصة مِحور للأعمال"
                className="w-full h-full object-cover"
                aspectClass="h-full"
                priority
              />
            </div>
          </div>
        </div>

        {/* Full-width 4-Column Proof Strip directly below hero */}
        <div className="mt-8 sm:mt-10 grid grid-cols-2 lg:grid-cols-4 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl divide-y sm:divide-y-0 sm:divide-x sm:divide-x-reverse divide-slate-200 dark:divide-slate-800">
          <div className="p-4 sm:p-6">
            <div className="font-mono text-lg sm:text-2xl font-bold text-slate-900 dark:text-white tabular-nums">99.98%</div>
            <div className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-400 mt-1">توافر تشغيلي موثق خلال آخر 12 شهراً</div>
          </div>
          <div className="p-4 sm:p-6">
            <div className="font-mono text-lg sm:text-2xl font-bold text-slate-900 dark:text-white tabular-nums">18.4M</div>
            <div className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-400 mt-1">رسالة معاملاتية مرسلة شهرياً عبر المنصة</div>
          </div>
          <div className="p-4 sm:p-6">
            <div className="font-mono text-lg sm:text-2xl font-bold text-slate-900 dark:text-white tabular-nums">140 ms</div>
            <div className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-400 mt-1">متوسط زمن تسليم رمز التحقق عبر SMTP/API</div>
          </div>
          <div className="p-4 sm:p-6">
            <div className="font-mono text-lg sm:text-2xl font-bold text-slate-900 dark:text-white tabular-nums">365 يوماً</div>
            <div className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-400 mt-1">حفظ كامل لسجلات التدقيق الأمني والنشاطات</div>
          </div>
        </div>
      </section>

      {/* Core Services Asymmetric Bento Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-6 sm:space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
          <div>
            <h2 className="font-display text-xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              قدرات التشغيل المؤسسي
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              حلول هندسية مترابطة تغطي دورة حياة المستخدم والرسالة والفاتورة.
            </p>
          </div>
          <Link to="/services" className="text-sm font-medium text-blue-700 dark:text-blue-400 hover:underline whitespace-nowrap">
            عرض جميع الخدمات
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
          {SERVICES.map((srv, idx) => (
            <Link
              key={srv.slug}
              to={`/services/${srv.slug}`}
              className={`group bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 hover:border-blue-600/50 transition-colors flex flex-col justify-between gap-5 sm:gap-6 ${
                idx === 0 || idx === 3 ? 'md:col-span-2' : 'md:col-span-1'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-mono">{srv.code}.</span>
                  <span>{srv.sla}</span>
                </div>
                <h3 className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-white group-hover:text-blue-700 dark:group-hover:text-blue-400 transition-colors">
                  {srv.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {srv.summary}
                </p>
              </div>
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-baseline justify-between gap-4">
                <div>
                  <span className="font-mono text-lg sm:text-xl font-bold text-slate-900 dark:text-white tabular-nums">
                    {srv.metricValue}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400 mr-2">{srv.metricLabel}</span>
                </div>
                <ArrowLeft className="w-4 h-4 text-slate-400 group-hover:text-blue-700 transition-colors shrink-0" />
              </div>
            </Link>
          ))}
        </div>

        {/* Interactive 4-Module Capability Switcher */}
        <div className="mt-8 sm:mt-10 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="grid grid-cols-2 lg:grid-cols-4 border-b border-slate-200 dark:border-slate-800 divide-x divide-x-reverse divide-slate-200 dark:divide-slate-800">
            {PRODUCTS.map((prd) => {
              const active = prd.slug === selectedProduct.slug;
              return (
                <button
                  key={prd.slug}
                  type="button"
                  onClick={() => setActiveProductSlug(prd.slug)}
                  className={`min-h-[56px] p-3 sm:p-4 text-right transition-colors ${
                    active
                      ? 'bg-blue-50/70 dark:bg-blue-950/40 text-blue-800 dark:text-blue-300 font-semibold'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                  }`}
                >
                  <div className="font-mono text-[11px] opacity-75">{prd.code}</div>
                  <div className="text-xs sm:text-sm mt-0.5 leading-snug line-clamp-2 sm:truncate">{prd.name}</div>
                </button>
              );
            })}
          </div>

          <div className="p-4 sm:p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                الفئة المستهدفة: {selectedProduct.audience}
              </div>
              <h3 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                {selectedProduct.name}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {selectedProduct.description}
              </p>
              <ul className="space-y-2 pt-1">
                {selectedProduct.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300">
                    <Check className="w-4 h-4 text-blue-700 dark:text-blue-400 shrink-0 mt-0.5" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
              <div className="pt-2">
                <Link
                  to={`/products/${selectedProduct.slug}`}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 dark:text-blue-400 hover:underline"
                >
                  <span>استعراض المواصفات الهندسية للوحدة</span>
                  <ArrowLeft className="w-4 h-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50/70 dark:bg-slate-950/40">
              {selectedProduct.specs.map((sp) => (
                <div key={sp.label} className="px-4 py-3 flex items-center justify-between text-xs gap-4">
                  <span className="text-slate-500 dark:text-slate-400">{sp.label}</span>
                  <span className="font-mono font-semibold text-slate-900 dark:text-white tabular-nums">{sp.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Proof of Impact Case Study */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-stretch bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="lg:col-span-5 min-h-[220px] sm:min-h-[260px]">
            <ResilientImage
              src={MEDIA_ASSETS.portfolioCase}
              alt={PORTFOLIO_CASES[0].title}
              className="w-full h-full object-cover"
              aspectClass="h-full"
            />
          </div>
          <div className="lg:col-span-7 p-5 sm:p-8 lg:p-10 flex flex-col justify-between space-y-5 sm:space-y-6">
            <div className="space-y-3">
              <div className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-2">
                <span>دراسة حالة</span>
                <span aria-hidden="true">·</span>
                <span>{PORTFOLIO_CASES[0].client}</span>
                <span aria-hidden="true">·</span>
                <span>{PORTFOLIO_CASES[0].sector}</span>
              </div>
              <h3 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                {PORTFOLIO_CASES[0].title}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                {PORTFOLIO_CASES[0].summary}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-100 dark:border-slate-800">
              <div>
                <div className="font-mono text-xl sm:text-2xl font-bold text-blue-700 dark:text-blue-400 tabular-nums">
                  {PORTFOLIO_CASES[0].metric}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {PORTFOLIO_CASES[0].metricNote}
                </div>
              </div>
              <Link
                to="/portfolio"
                className="min-h-[40px] inline-flex items-center px-4 py-2 text-xs font-semibold text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap"
              >
                تصفح معرض الأعمال
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <AdSenseUnit slotKey="homeBanner" />
      </div>

      {/* Lead Capture Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <div className="bg-slate-900 dark:bg-slate-900 text-white rounded-xl p-5 sm:p-8 lg:p-12 border border-slate-800 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-center">
          <div className="lg:col-span-7 space-y-2.5 sm:space-y-3">
            <h2 className="font-display text-xl sm:text-3xl font-bold">
              احجز جلسة تقييم معماري لبنية مؤسستك
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed max-w-xl">
              نراجع مع فريقك متطلبات الصلاحيات، الفوترة، وحجم الإرسال البريدي لنقترح التهيئة المناسبة وخطة التنفيذ.
            </p>
          </div>
          <div className="lg:col-span-5">
            {contactSent ? (
              <div className="p-5 rounded-lg bg-slate-800 border border-slate-700 text-sm text-emerald-300">
                تم استلام طلبك بنجاح. سيتواصل معك مهندس الحلول خلال يوم عمل واحد.
              </div>
            ) : (
              <form onSubmit={handleQuickLead} className="space-y-3">
                <input
                  type="text"
                  required
                  value={leadOrg}
                  onChange={(e) => setLeadOrg(e.target.value)}
                  placeholder="اسم الجهة أو الشركة"
                  className="w-full px-4 py-2.5 text-sm bg-slate-800 border border-slate-700 rounded-lg text-white placeholder:text-slate-400 focus:outline-none focus:border-blue-500"
                />
                <div className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="email"
                    required
                    value={leadEmail}
                    onChange={(e) => setLeadEmail(e.target.value)}
                    placeholder="البريد الإلكتروني الرسمي"
                    className="flex-1 px-4 py-2.5 text-sm bg-slate-800 border border-slate-700 rounded-lg text-white placeholder:text-slate-400 focus:outline-none focus:border-blue-500"
                  />
                  <button
                    type="submit"
                    disabled={sendingLead}
                    className="px-5 py-2.5 text-sm font-semibold bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors whitespace-nowrap shrink-0 disabled:opacity-60"
                  >
                    {sendingLead ? 'جاري الإرسال...' : 'إرسال الطلب'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}

export function AboutPage() {
  return (
    <PublicLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-12">
        <div className="max-w-3xl space-y-4">
          <p className="text-xs font-medium text-blue-700 dark:text-blue-400">عن مِحور للأعمال</p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">
            نبني البنية التحتية الإدارية التي تعتمد عليها الفرق التقنية والمالية
          </h1>
          <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            تأسست مِحور في الرياض لتوحيد الأدوات المتفرقة التي تحتاجها المؤسسات الحديثة: إدارة المستخدمين والأدوار، الفوترة والاشتراكات، ومراسلات البريد الإلكتروني الموثوقة تحت سقف هندسي واحد.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { num: '01.', title: 'الدقة التشغيلية أولاً', text: 'كل إجراء مالي أو أمني مسجل ومؤرخ بدقة مع إمكانية المراجعة والتصدير الفوري.' },
            { num: '02.', title: 'تصميم عربي أصيل RTL', text: 'واجهات وقوالب بريدية مصممة من الصفر للغة العربية مع توافق كامل في الجداول والأرقام.' },
            { num: '03.', title: 'استقلالية المزودين', text: 'لا ترتبط بمزود بريد أو دفع واحد؛ يمكنك التبديل الفوري وفق قواعد الاعتمادية.' },
          ].map((item) => (
            <div key={item.num} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-3">
              <div className="font-mono text-sm text-blue-700 dark:text-blue-400">{item.num}</div>
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">{item.title}</h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{item.text}</p>
            </div>
          ))}
        </div>

        <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 h-80">
          <ResilientImage src={MEDIA_ASSETS.hero} alt="مقر مِحور للأعمال" className="w-full h-full object-cover" />
        </div>
      </div>
    </PublicLayout>
  );
}

export function ServicesPage() {
  return (
    <PublicLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-10">
        <div className="max-w-2xl space-y-3">
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">خدماتنا المؤسسية</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            نقدم أربع ركائز هندسية متكاملة قابلة للتشغيل الفوري أو التخصيص وفق متطلبات قطاعك.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {SERVICES.map((srv) => (
            <div key={srv.slug} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-7 flex flex-col justify-between gap-6">
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="font-mono">{srv.code}.</span>
                  <span>{srv.sla}</span>
                </div>
                <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">{srv.title}</h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{srv.description}</p>
              </div>
              <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
                <span className="font-mono text-sm font-semibold text-slate-900 dark:text-white tabular-nums">{srv.metricValue}</span>
                <Link
                  to={`/services/${srv.slug}`}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-700 dark:text-blue-400 hover:underline"
                >
                  <span>تفاصيل الخدمة</span>
                  <ArrowLeft className="w-4 h-4" />
                </Link>
              </div>
            </div>
          ))}
        </div>

        <AdSenseUnit slotKey="catalogRect" />
      </div>
    </PublicLayout>
  );
}

export function ServiceDetailPage() {
  const { slug } = useParams();
  const service = SERVICES.find((s) => s.slug === slug) || SERVICES[0];
  const [requested, setRequested] = useState(false);

  return (
    <PublicLayout>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-10">
        <div className="space-y-3">
          <div className="text-xs text-slate-500 flex items-center gap-2">
            <Link to="/services" className="hover:text-slate-900 dark:hover:text-white">خدماتنا</Link>
            <span>/</span>
            <span>{service.title}</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">{service.title}</h1>
          <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">{service.description}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">نطاق التسليمات الهندسية</h2>
            <ul className="space-y-3">
              {service.deliverables.map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm text-slate-700 dark:text-slate-300">
                  <Check className="w-4 h-4 text-blue-700 dark:text-blue-400 shrink-0 mt-1" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="text-xs text-slate-500">اتفاقية مستوى الخدمة</div>
              <div className="font-mono text-lg font-bold text-slate-900 dark:text-white">{service.sla}</div>
              <div className="text-xs text-slate-500 pt-2">الأثر الموثق</div>
              <div className="font-mono text-2xl font-bold text-blue-700 dark:text-blue-400 tabular-nums">{service.metricValue}</div>
              <div className="text-xs text-slate-600 dark:text-slate-400">{service.metricLabel}</div>
            </div>
            {requested ? (
              <div className="text-xs text-emerald-700 dark:text-emerald-400 font-medium">
                تم تسجيل طلب العرض الفني لهذه الخدمة.
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setRequested(true)}
                className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors"
              >
                اطلب عرضاً فنياً
              </button>
            )}
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}

export function ProductsPage() {
  return (
    <PublicLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-10">
        <div className="max-w-2xl space-y-3">
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">المنتجات والحلول</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            أربع وحدات برمجية متكاملة تعمل معاً أو بشكل مستقل داخل بيئة مؤسستك.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {PRODUCTS.map((prd) => (
            <div key={prd.slug} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-7 space-y-5">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span className="font-mono">{prd.code}</span>
                <span>{prd.audience}</span>
              </div>
              <div className="space-y-2">
                <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">{prd.name}</h2>
                <p className="text-sm text-slate-600 dark:text-slate-400">{prd.tagline}</p>
              </div>
              <div className="grid grid-cols-2 gap-3 pt-2">
                {prd.specs.slice(0, 2).map((sp) => (
                  <div key={sp.label} className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60">
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">{sp.label}</div>
                    <div className="text-xs font-semibold text-slate-900 dark:text-white mt-0.5 tabular-nums">{sp.value}</div>
                  </div>
                ))}
              </div>
              <Link
                to={`/products/${prd.slug}`}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-700 dark:text-blue-400 hover:underline"
              >
                <span>عرض المواصفات الكاملة</span>
                <ArrowLeft className="w-4 h-4" />
              </Link>
            </div>
          ))}
        </div>

        <AdSenseUnit slotKey="catalogRect" />
      </div>
    </PublicLayout>
  );
}

export function ProductDetailPage() {
  const { slug } = useParams();
  const product = PRODUCTS.find((p) => p.slug === slug) || PRODUCTS[0];

  return (
    <PublicLayout>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-10">
        <div className="space-y-3">
          <div className="text-xs text-slate-500 flex items-center gap-2">
            <Link to="/products" className="hover:text-slate-900 dark:hover:text-white">المنتجات</Link>
            <span>/</span>
            <span className="font-mono">{product.code}</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">{product.name}</h1>
          <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">{product.description}</p>
        </div>

        <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 h-72">
          <ResilientImage
            src={product.image || MEDIA_ASSETS.productWorkspace}
            alt={product.name}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">المواصفات الفنية</h2>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {product.specs.map((sp) => (
                <div key={sp.label} className="py-3 flex items-center justify-between text-sm">
                  <span className="text-slate-600 dark:text-slate-400">{sp.label}</span>
                  <span className="font-mono font-semibold text-slate-900 dark:text-white tabular-nums">{sp.value}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4 flex flex-col justify-between">
            <div className="space-y-4">
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">المزايا التشغيلية</h2>
              <ul className="space-y-3">
                {product.features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-300">
                    <Check className="w-4 h-4 text-blue-700 dark:text-blue-400 shrink-0 mt-1" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>
            <Link
              to="/admin/dashboard"
              className="block w-full text-center py-2.5 px-4 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors"
            >
              معاينة الوحدة في لوحة الإدارة
            </Link>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}

export function PricingPage() {
  const [annual, setAnnual] = useState(true);

  return (
    <PublicLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">الأسعار والباقات</h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              تسعير شفاف بحدود واضحة للمستخدمين والرسائل وسجلات التدقيق.
            </p>
          </div>

          <div className="inline-flex items-center p-1 bg-slate-100 dark:bg-slate-800 rounded-lg shrink-0 self-start">
            <button
              type="button"
              onClick={() => setAnnual(false)}
              className={`px-4 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                !annual ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs' : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              فوترة شهرية
            </button>
            <button
              type="button"
              onClick={() => setAnnual(true)}
              className={`px-4 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                annual ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs' : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              فوترة سنوية (خصم 17%)
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {PRICING_PLANS.map((plan) => {
            const price = annual ? plan.annualPrice : plan.monthlyPrice;
            return (
              <div
                key={plan.id}
                className={`bg-white dark:bg-slate-900 rounded-xl p-7 flex flex-col justify-between gap-6 border ${
                  plan.featured ? 'border-blue-700 dark:border-blue-500' : 'border-slate-200 dark:border-slate-800'
                }`}
              >
                <div className="space-y-4">
                  <div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">{plan.audience}</div>
                    <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white mt-1">{plan.name}</h2>
                  </div>
                  <div className="flex items-baseline gap-2 pb-4 border-b border-slate-100 dark:border-slate-800">
                    <span className="font-mono text-3xl font-bold text-slate-900 dark:text-white tabular-nums">{price}</span>
                    <span className="text-xs text-slate-500">{plan.currency} / شهرياً</span>
                  </div>
                  <div className="space-y-3">
                    {plan.limits.map((lim) => (
                      <div key={lim.label} className="flex items-center justify-between text-xs gap-3">
                        <span className="text-slate-500 dark:text-slate-400">{lim.label}</span>
                        <span className="font-medium text-slate-900 dark:text-slate-100 tabular-nums">{lim.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <Link
                  to="/register"
                  className={`block w-full text-center py-2.5 px-4 text-sm font-semibold rounded-lg transition-colors ${
                    plan.featured
                      ? 'bg-blue-700 hover:bg-blue-800 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-white'
                  }`}
                >
                  ابدأ بهذه الباقة
                </Link>
              </div>
            );
          })}
        </div>

        {/* Full Plan Comparison Matrix */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-x-auto">
          <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              مقارنة الحدود التقنية والمالية بين الباقات
            </h2>
          </div>
          <table className="w-full text-right text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500">
              <tr>
                <th className="py-3 px-5 font-semibold">المعيار التشغيلي</th>
                {PRICING_PLANS.map((p) => (
                  <th key={p.id} className="py-3 px-5 font-semibold text-slate-900 dark:text-white">{p.name}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {PRICING_PLANS[0].limits.map((lim, idx) => (
                <tr key={lim.label}>
                  <td className="py-3 px-5 font-medium text-slate-600 dark:text-slate-400">{lim.label}</td>
                  {PRICING_PLANS.map((p) => (
                    <td key={p.id} className="py-3 px-5 font-mono text-slate-900 dark:text-white tabular-nums">
                      {p.limits[idx]?.value}
                    </td>
                  ))}
                </tr>
              ))}
              <tr>
                <td className="py-3 px-5 font-medium text-slate-600 dark:text-slate-400">ترحيل PostgreSQL مخصص</td>
                <td className="py-3 px-5 text-slate-500">مخطط قياسي</td>
                <td className="py-3 px-5 text-emerald-700 dark:text-emerald-400 font-medium">مدعوم بالكامل</td>
                <td className="py-3 px-5 text-emerald-700 dark:text-emerald-400 font-medium">مدعوم + عنقود معزول</td>
              </tr>
            </tbody>
          </table>
        </div>

        <AdSenseUnit slotKey="footerMux" />
      </div>
    </PublicLayout>
  );
}

export function BlogPage() {
  const [category, setCategory] = useState('الكل');
  const categories = ['الكل', 'هندسة البريد', 'الأمن والحوكمة', 'البنية التحتية'];
  const items = category === 'الكل' ? BLOG_ARTICLES : BLOG_ARTICLES.filter((a) => a.category === category);

  return (
    <PublicLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">المدونة التقنية</h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              مقالات هندسية حول اعتمادية البريد، حوكمة الصلاحيات، واستمرارية الأنظمة.
            </p>
          </div>
          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg overflow-x-auto">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap transition-colors ${
                  category === cat ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs' : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <AdSenseUnit slotKey="blogList" />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {items.map((art) => (
            <Link
              key={art.slug}
              to={`/blog/${art.slug}`}
              className="group bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden flex flex-col"
            >
              <div className="h-48 overflow-hidden bg-slate-100 dark:bg-slate-800">
                <ResilientImage src={art.image} alt={art.title} className="w-full h-full object-cover" />
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-2.5">
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span>{art.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{art.date}</span>
                    <span aria-hidden="true">·</span>
                    <span>{art.readTime}</span>
                  </div>
                  <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white group-hover:text-blue-700 dark:group-hover:text-blue-400 transition-colors">
                    {art.title}
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-3">{art.excerpt}</p>
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 pt-3 border-t border-slate-100 dark:border-slate-800">
                  بقلم {art.author} · {art.authorRole}
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </PublicLayout>
  );
}

export function BlogDetailPage() {
  const { slug } = useParams();
  const article = BLOG_ARTICLES.find((a) => a.slug === slug) || BLOG_ARTICLES[0];

  return (
    <PublicLayout>
      <article className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <Link to="/blog" className="hover:text-slate-900 dark:hover:text-white">المدونة</Link>
            <span>/</span>
            <span>{article.category}</span>
            <span aria-hidden="true">·</span>
            <span>{article.date}</span>
            <span aria-hidden="true">·</span>
            <span>{article.readTime}</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white leading-snug">
            {article.title}
          </h1>
          <div className="text-sm text-slate-600 dark:text-slate-400">
            {article.author} — {article.authorRole}
          </div>
        </div>

        <div className="h-72 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800">
          <ResilientImage src={article.image} alt={article.title} className="w-full h-full object-cover" />
        </div>

        <div className="space-y-8">
          <p className="text-base text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
            {article.excerpt}
          </p>
          {article.sections.map((sec, idx) => (
            <React.Fragment key={sec.heading}>
              <section className="space-y-3">
                <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">{sec.heading}</h2>
                <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">{sec.body}</p>
              </section>
              {idx === 0 && <AdSenseUnit slotKey="blogArticle" />}
            </React.Fragment>
          ))}
        </div>

        <AdSenseUnit slotKey="footerMux" />
      </article>
    </PublicLayout>
  );
}

export function FaqPage() {
  const [query, setQuery] = useState('');
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const filtered = FAQ_ITEMS.filter(
    (item) => item.q.includes(query) || item.a.includes(query)
  );

  return (
    <PublicLayout>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
        <div className="space-y-3">
          <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-white">الأسئلة الشائعة</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">إجابات مباشرة حول البريد، الأمان، الفوترة، والتشغيل.</p>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-3" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث في الأسئلة..."
            className="w-full pr-10 pl-4 py-2.5 text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none focus:border-blue-600"
          />
        </div>

        <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900">
          {filtered.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={item.q}>
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="w-full flex items-center justify-between gap-4 p-5 text-right font-medium text-sm text-slate-900 dark:text-white"
                >
                  <span>{item.q}</span>
                  <ChevronDown className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                </button>
                {isOpen && (
                  <div className="px-5 pb-5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <AdSenseUnit slotKey="catalogRect" />
      </div>
    </PublicLayout>
  );
}

export function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('استشارة بنية سحابية');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, topic, message }),
    });
    setSubmitted(true);
  };

  return (
    <PublicLayout>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 space-y-6">
          <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-white">تواصل معنا</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            فريقنا الهندسي والتجاري متاح للرد على استفسارات المؤسسات وطلبات التكامل والباقات المخصصة.
          </p>
          <div className="space-y-4 pt-2 border-t border-slate-200 dark:border-slate-800 text-sm">
            <div>
              <div className="text-xs text-slate-500">المقر الرئيسي</div>
              <div className="font-medium text-slate-900 dark:text-white mt-0.5">الرياض — حي العليا، طريق الملك فهد</div>
            </div>
            <div>
              <div className="text-xs text-slate-500">البريد الرسمي</div>
              <div className="font-mono text-slate-900 dark:text-white mt-0.5" dir="ltr">enterprise@mihwar.sa</div>
            </div>
            <div>
              <div className="text-xs text-slate-500">ساعات الاستجابة</div>
              <div className="text-slate-900 dark:text-white mt-0.5">الأحد – الخميس · 08:30 صباحاً – 05:30 مساءً</div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8">
          {submitted ? (
            <div className="space-y-4 py-8 text-center">
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">تم إرسال رسالتك بنجاح</h2>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                تم فتح تذكرة متابعة لرسالتك وسيتم الرد على بريدك <span className="font-mono">{email}</span> قريباً.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  setName('');
                  setEmail('');
                  setMessage('');
                }}
                className="px-4 py-2 text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline"
              >
                إرسال رسالة أخرى
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-700 dark:text-slate-300">الاسم الكامل</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-700 dark:text-slate-300">البريد الإلكتروني</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300">موضوع التواصل</label>
                <select
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
                >
                  <option>استشارة بنية سحابية</option>
                  <option>خدمة البريد الإلكتروني المؤسسي</option>
                  <option>عرض سعر للباقة المؤسسية</option>
                  <option>دعم فني وشراكات</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300">تفاصيل الطلب</label>
                <textarea
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
                />
              </div>
              <button
                type="submit"
                className="px-6 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors"
              >
                إرسال الرسالة
              </button>
            </form>
          )}
        </div>
      </div>
    </PublicLayout>
  );
}

export function LegalPage({ type }: { type: LegalDocType }) {
  const { cookieConsent, acceptCookies } = useApp();
  const [analyticsCookies, setAnalyticsCookies] = useState(cookieConsent.analytics);
  const [marketingCookies, setMarketingCookies] = useState(cookieConsent.marketing);
  const [savedPrefs, setSavedPrefs] = useState(false);

  const doc = LEGAL_DOCUMENTS[type];

  return (
    <PublicLayout>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
        <nav
          aria-label="الوثائق القانونية وشروط التسجيل"
          className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl max-w-full overflow-x-auto print:hidden"
        >
          {LEGAL_DOC_ORDER.map((docKey) => {
            const item = LEGAL_DOCUMENTS[docKey];
            const active = docKey === type;
            return (
              <Link
                key={docKey}
                to={item.path}
                className={`min-h-[40px] px-3.5 py-2 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 inline-flex items-center transition-colors ${
                  active
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs font-semibold'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {item.shortLabel}
              </Link>
            );
          })}
        </nav>

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
          <div className="space-y-2.5 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>{doc.version}</span>
              <span aria-hidden="true">·</span>
              <span>آخر تحديث: {doc.updated}</span>
              <span aria-hidden="true">·</span>
              <span>{doc.scope}</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900 dark:text-white text-balance">
              {doc.title}
            </h1>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              {doc.summary}
            </p>
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            className="min-h-[40px] px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 self-start md:self-auto print:hidden"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>طباعة الوثيقة</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
              <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                ملخص البنود المعتمدة
              </h2>
              <dl className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                {doc.highlights.map((hl) => (
                  <div key={hl.label} className="py-2.5 first:pt-0 last:pb-0 space-y-1">
                    <dt className="text-slate-500 dark:text-slate-400">{hl.label}</dt>
                    <dd className="font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                      {hl.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="hidden lg:block bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3 print:hidden">
              <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                فهرس المواد
              </h2>
              <ul className="space-y-2 text-xs">
                {doc.sections.map((sec) => (
                  <li key={sec.id}>
                    <a
                      href={`#${sec.id}`}
                      className="text-slate-600 dark:text-slate-400 hover:text-blue-700 dark:hover:text-blue-400 transition-colors block py-0.5"
                    >
                      {sec.h}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </aside>

          <div className="lg:col-span-8 space-y-6">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-100 dark:divide-slate-800">
              {doc.sections.map((sec) => (
                <section key={sec.id} id={sec.id} className="p-5 sm:p-7 space-y-3 scroll-mt-24">
                  <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                    {sec.h}
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {sec.p}
                  </p>
                  {sec.bullets && sec.bullets.length > 0 && (
                    <ul className="space-y-2 pt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                      {sec.bullets.map((b) => (
                        <li key={b} className="flex items-start gap-2.5">
                          <Check className="w-4 h-4 text-blue-700 dark:text-blue-400 shrink-0 mt-0.5" />
                          <span className="leading-relaxed">{b}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              ))}
            </div>

            {type === 'cookies' && (
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                    إدارة تفضيلات ملفات الارتباط
                  </h3>
                  {cookieConsent.fingerprintHash && (
                    <span className="text-[11px] font-mono text-slate-500" dir="ltr">
                      {cookieConsent.fingerprintHash}
                    </span>
                  )}
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span>ملفات الجلسة الضرورية والأمان</span>
                  <span className="text-xs text-emerald-700 dark:text-emerald-400 font-medium">
                    مفعلة دائماً
                  </span>
                </div>
                <label className="flex items-center justify-between text-sm cursor-pointer min-h-[36px]">
                  <span>ملفات قياس الأداء والتحسين</span>
                  <input
                    type="checkbox"
                    checked={analyticsCookies}
                    onChange={(e) => {
                      setAnalyticsCookies(e.target.checked);
                      setSavedPrefs(false);
                    }}
                    className="w-4 h-4 accent-blue-700"
                  />
                </label>
                <label className="flex items-center justify-between text-sm cursor-pointer min-h-[36px]">
                  <span>تفضيلات الإعلانات والتخصيص</span>
                  <input
                    type="checkbox"
                    checked={marketingCookies}
                    onChange={(e) => {
                      setMarketingCookies(e.target.checked);
                      setSavedPrefs(false);
                    }}
                    className="w-4 h-4 accent-blue-700"
                  />
                </label>
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={async () => {
                      await acceptCookies({
                        necessary: true,
                        analytics: analyticsCookies,
                        marketing: marketingCookies,
                      });
                      setSavedPrefs(true);
                    }}
                    className="min-h-[40px] px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg whitespace-nowrap"
                  >
                    حفظ وتأكيد الموافقة
                  </button>
                  {savedPrefs && (
                    <span className="text-xs text-emerald-600 dark:text-emerald-400">
                      تم توثيق موافقتك في قاعدة البيانات.
                    </span>
                  )}
                </div>
              </div>
            )}

            <div className="bg-slate-100/80 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
              <div className="space-y-1">
                <div className="text-sm font-bold text-slate-900 dark:text-white">
                  الخطوة التالية والامتثال التعاقدي
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  للاستفسارات التعاقدية أو طلبات الخصوصية، راسل المسؤول القانوني عبر{' '}
                  <span className="font-mono" dir="ltr">legal@mihwar.sa</span>
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <Link
                  to={doc.cta.secondaryTo}
                  className="min-h-[40px] px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-lg inline-flex items-center justify-center whitespace-nowrap"
                >
                  {doc.cta.secondaryLabel}
                </Link>
                <Link
                  to={doc.cta.to}
                  className="min-h-[40px] px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                >
                  <span>{doc.cta.label}</span>
                  <ArrowLeft className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}

export function CareersPage() {
  const { showToast } = useApp();
  const [department, setDepartment] = useState('الكل');
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const [applicantName, setApplicantName] = useState('');
  const [applicantEmail, setApplicantEmail] = useState('');
  const [portfolioUrl, setPortfolioUrl] = useState('');
  const [submittedIds, setSubmittedIds] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const departments = ['الكل', ...Array.from(new Set(CAREERS_LIST.map((j) => j.department)))];
  const jobs = department === 'الكل' ? CAREERS_LIST : CAREERS_LIST.filter((j) => j.department === department);
  const selectedJob = CAREERS_LIST.find((j) => j.id === selectedJobId) || null;

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedJob || !applicantName.trim() || !applicantEmail.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: applicantName.trim(),
          email: applicantEmail.trim(),
          topic: `طلب توظيف: ${selectedJob.title}`,
          message: `التقديم على وظيفة (${selectedJob.title}) — القسم: ${selectedJob.department}. رابط الملف المهني: ${portfolioUrl || 'غير مرفق'}`,
        }),
      });
      if (res.ok) {
        setSubmittedIds((prev) => [...prev, selectedJob.id]);
        setSelectedJobId(null);
        setApplicantName('');
        setApplicantEmail('');
        setPortfolioUrl('');
        showToast('تم إرسال طلب التوظيف بنجاح وسيتم مراجعته من فريق الموارد البشرية');
      } else {
        showToast('تعذر إرسال طلب التوظيف', 'error');
      }
    } catch {
      showToast('تعذر الاتصال بالخادم', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PublicLayout>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2">
            <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-white">الوظائف المتاحة</h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              انضم إلى فريق يبني بنية سحابية ومؤسسية باللغة العربية بمعايير هندسية رفيعة.
            </p>
          </div>
          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg overflow-x-auto self-start">
            {departments.map((dep) => (
              <button
                key={dep}
                type="button"
                onClick={() => setDepartment(dep)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap transition-colors ${
                  department === dep ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs' : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {dep}
              </button>
            ))}
          </div>
        </div>

        <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900">
          {jobs.map((job) => {
            const isApplied = submittedIds.includes(job.id);
            const isOpen = selectedJobId === job.id;
            return (
              <div key={job.id} className="p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="text-xs text-slate-500 flex items-center gap-2">
                      <span>{job.department}</span>
                      <span aria-hidden="true">·</span>
                      <span>{job.location}</span>
                      <span aria-hidden="true">·</span>
                      <span>{job.type}</span>
                    </div>
                    <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">{job.title}</h2>
                    <p className="text-sm text-slate-600 dark:text-slate-400">{job.summary}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedJobId(isOpen ? null : job.id)}
                    className={`px-4 py-2 text-xs font-semibold rounded-lg border whitespace-nowrap shrink-0 transition-colors ${
                      isApplied
                        ? 'border-emerald-700 text-emerald-700 dark:text-emerald-400'
                        : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    {isApplied ? 'تم تقديم الطلب' : isOpen ? 'إغلاق النموذج' : 'تقديم طلب'}
                  </button>
                </div>

                {isOpen && !isApplied && (
                  <form onSubmit={handleApply} className="pt-4 border-t border-slate-100 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      type="text"
                      required
                      value={applicantName}
                      onChange={(e) => setApplicantName(e.target.value)}
                      placeholder="الاسم الكامل"
                      className="px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
                    />
                    <input
                      type="email"
                      required
                      dir="ltr"
                      value={applicantEmail}
                      onChange={(e) => setApplicantEmail(e.target.value)}
                      placeholder="name@domain.com"
                      className="px-3 py-2 text-xs text-left font-mono bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
                    />
                    <div className="flex gap-2">
                      <input
                        type="url"
                        dir="ltr"
                        value={portfolioUrl}
                        onChange={(e) => setPortfolioUrl(e.target.value)}
                        placeholder="GitHub / LinkedIn URL"
                        className="flex-1 min-w-0 px-3 py-2 text-xs text-left font-mono bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
                      />
                      <button
                        type="submit"
                        disabled={submitting}
                        className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg whitespace-nowrap"
                      >
                        {submitting ? 'جاري الإرسال...' : 'إرسال'}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </PublicLayout>
  );
}

export function PartnersPage() {
  return (
    <PublicLayout>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-10">
        <div className="space-y-2 max-w-2xl">
          <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-white">شركاؤنا</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            منظومة شراكات تقنية وأمنية ومالية تضمن تكاملاً سلساً لعملائنا في المنطقة.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {PARTNERS_LIST.map((p) => (
            <div key={p.name} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-2">
              <div className="text-xs text-blue-700 dark:text-blue-400 font-medium">{p.tier}</div>
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">{p.name}</h2>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {p.category} · {p.region}
              </div>
            </div>
          ))}
        </div>
      </div>
    </PublicLayout>
  );
}

export function PortfolioPage() {
  const [sector, setSector] = useState('الكل');
  const sectors = ['الكل', 'التقنية المالية', 'سلاسل الإمداد', 'التعليم السحابي'];
  const items = sector === 'الكل' ? PORTFOLIO_CASES : PORTFOLIO_CASES.filter((c) => c.sector === sector);

  return (
    <PublicLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-white">معرض الأعمال ودراسات الحالة</h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              نتائج قابلة للقياس في مشاريع التحول السحابي، الحوكمة، وأتمتة البريد المؤسسي.
            </p>
          </div>
          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg overflow-x-auto self-start">
            {sectors.map((sec) => (
              <button
                key={sec}
                type="button"
                onClick={() => setSector(sec)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap transition-colors ${
                  sector === sec ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs' : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {sec}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {items.map((item) => (
            <div key={item.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden flex flex-col justify-between">
              <div>
                <div className="h-48 overflow-hidden bg-slate-100 dark:bg-slate-800">
                  <ResilientImage src={item.image} alt={item.title} className="w-full h-full object-cover" />
                </div>
                <div className="p-6 space-y-2">
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {item.client} · {item.sector} · {item.year}
                  </div>
                  <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">{item.title}</h2>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{item.summary}</p>
                </div>
              </div>
              <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-800">
                <div className="font-mono text-xl font-bold text-blue-700 dark:text-blue-400 tabular-nums">{item.metric}</div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{item.metricNote}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </PublicLayout>
  );
}
