import { BLOG_ARTICLES, FAQ_ITEMS, PRODUCTS, SERVICES } from './platformData';
import { LEGAL_DOCUMENTS } from './legalData';
import { ALL_ROUTES } from './routesRegistry';

export interface RouteSeoMeta {
  title: string;
  description: string;
  ogType: 'website' | 'article';
  robots: string;
  jsonLd: Record<string, unknown>;
}

const STATIC_PUBLIC_SEO: Record<string, { title: string; description: string }> = {
  '/': {
    title: 'مِحور للأعمال — منصة إدارة المؤسسات وخدمات البريد السحابي',
    description:
      'منصة متكاملة لإدارة المؤسسات والهويات والصلاحيات والفوترة الإلكترونية وخدمات البريد السحابي عالية الاعتمادية.',
  },
  '/about': {
    title: 'من نحن — مِحور للأعمال',
    description:
      'تعرف على البنية الهندسية لفريق مِحور للأعمال ومعايير الاعتمادية والحوكمة المؤسسية في المنطقة العربية.',
  },
  '/services': {
    title: 'خدماتنا الهندسية والسحابية — مِحور للأعمال',
    description:
      'استعرض خدمات هندسة البنية السحابية، حوكمة الهويات، وبناء أنظمة الإرسال البريدي عالية الموثوقية.',
  },
  '/products': {
    title: 'المنتجات والحلول المؤسسية — مِحور للأعمال',
    description:
      'حلول مِحور المتكاملة لإدارة الهويات والصلاحيات، الفوترة الضريبية، وخدمة البريد الإلكتروني المؤسسي.',
  },
  '/pricing': {
    title: 'الأسعار والباقات — مِحور للأعمال',
    description:
      'قارن باقات مِحور للأعمال الشهرية والسنوية مع حدود واضحة للمستخدمين وسجلات التدقيق والإرسال البريدي.',
  },
  '/blog': {
    title: 'المدونة التقنية — مِحور للأعمال',
    description:
      'مقالات هندسية متخصصة في أمن البريد الإلكتروني SPF وDKIM وDMARC، حوكمة الصلاحيات، وقواعد البيانات.',
  },
  '/faq': {
    title: 'الأسئلة الشائعة — مِحور للأعمال',
    description:
      'إجابات مباشرة حول أمن الجلسات، خدمة البريد المؤسسي، الفوترة، والترحيل إلى PostgreSQL.',
  },
  '/contact': {
    title: 'تواصل معنا — مِحور للأعمال',
    description:
      'تواصل مع الفريق الهندسي والتجاري لمنصة مِحور للأعمال لطلب الاستشارات أو العروض المؤسسية.',
  },
  '/careers': {
    title: 'الوظائف المتاحة — مِحور للأعمال',
    description:
      'انضم إلى فريق الهندسة والمنتج في مِحور للأعمال لبناء بنية سحابية عربية بمعايير اعتمادية رفيعة.',
  },
  '/partners': {
    title: 'شركاؤنا — مِحور للأعمال',
    description:
      'شبكة الشركاء التقنيين ومزودي البنية السحابية والتكاملات المعتمدة مع منصة مِحور للأعمال.',
  },
  '/portfolio': {
    title: 'معرض الأعمال ودراسات الحالة — مِحور للأعمال',
    description:
      'نتائج حقيقية ومؤشرات أداء لمشاريع التحول السحابي وخدمات البريد المؤسسي في كبرى المنشآت.',
  },
  '/login': {
    title: 'تسجيل الدخول الآمن — مِحور للأعمال',
    description:
      'بوابة الدخول الموحدة لحسابات العملاء والمديرين مع ربط الجلسة ببصمة المتصفح والتحقق الثنائي.',
  },
  '/register': {
    title: 'إنشاء حساب جديد — مِحور للأعمال',
    description:
      'سجّل حسابك المؤسسي في مِحور للأعمال وفق شروط التسجيل المعتمدة والمعلومات القانونية.',
  },
};

export function resolveRouteSeo(
  pathname: string,
  origin: string,
  defaults: {
    siteName: string;
    defaultTitle: string;
    defaultDescription: string;
    allowIndex: boolean;
  }
): RouteSeoMeta {
  const isPrivateOrStatus =
    pathname.startsWith('/admin') ||
    ['/404', '/500', '/403', '/401', '/503', '/offline', '/maintenance', '/scheduled-maintenance', '/logout', '/reset-password', '/verify-otp', '/two-factor-auth'].includes(
      pathname
    );

  const robots = !defaults.allowIndex || isPrivateOrStatus ? 'noindex, nofollow' : 'index, follow';

  // Dynamic blog detail
  if (pathname.startsWith('/blog/') && pathname !== '/blog') {
    const slug = pathname.replace('/blog/', '');
    const art = BLOG_ARTICLES.find((a) => a.slug === slug);
    if (art) {
      return {
        title: `${art.title} — ${defaults.siteName}`,
        description: art.excerpt.slice(0, 158),
        ogType: 'article',
        robots,
        jsonLd: {
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: art.title,
          description: art.excerpt,
          author: { '@type': 'Person', name: art.author },
          publisher: { '@type': 'Organization', name: defaults.siteName },
          inLanguage: 'ar',
          mainEntityOfPage: `${origin}${pathname}`,
        },
      };
    }
  }

  // Dynamic service detail
  if (pathname.startsWith('/services/') && pathname !== '/services') {
    const slug = pathname.replace('/services/', '');
    const svc = SERVICES.find((s) => s.slug === slug);
    if (svc) {
      return {
        title: `${svc.title} — ${defaults.siteName}`,
        description: svc.summary.slice(0, 158),
        ogType: 'website',
        robots,
        jsonLd: {
          '@context': 'https://schema.org',
          '@type': 'Service',
          name: svc.title,
          description: svc.summary,
          provider: { '@type': 'Organization', name: defaults.siteName },
          areaServed: 'SA',
        },
      };
    }
  }

  // Dynamic product detail
  if (pathname.startsWith('/products/') && pathname !== '/products') {
    const slug = pathname.replace('/products/', '');
    const prod = PRODUCTS.find((p) => p.slug === slug);
    if (prod) {
      return {
        title: `${prod.name} — ${defaults.siteName}`,
        description: prod.tagline.slice(0, 158),
        ogType: 'website',
        robots,
        jsonLd: {
          '@context': 'https://schema.org',
          '@type': 'SoftwareApplication',
          name: prod.name,
          description: prod.tagline,
          applicationCategory: 'BusinessApplication',
          operatingSystem: 'Web',
        },
      };
    }
  }

  // Legal docs
  const legalMatch = (Object.values(LEGAL_DOCUMENTS) as Array<(typeof LEGAL_DOCUMENTS)['terms']>).find(
    (doc) => doc.path === pathname
  );
  if (legalMatch) {
    return {
      title: `${legalMatch.title} — ${defaults.siteName}`,
      description: legalMatch.summary.slice(0, 158),
      ogType: 'website',
      robots,
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: legalMatch.title,
        description: legalMatch.summary,
        inLanguage: 'ar',
        url: `${origin}${pathname}`,
      },
    };
  }

  // FAQ Schema
  if (pathname === '/faq') {
    const meta = STATIC_PUBLIC_SEO['/faq'];
    return {
      title: meta.title,
      description: meta.description,
      ogType: 'website',
      robots,
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: FAQ_ITEMS.slice(0, 6).map((item) => ({
          '@type': 'Question',
          name: item.q,
          acceptedAnswer: { '@type': 'Answer', text: item.a },
        })),
      },
    };
  }

  if (pathname === '/' && defaults.defaultTitle) {
    return {
      title: defaults.defaultTitle,
      description: defaults.defaultDescription,
      ogType: 'website',
      robots,
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: defaults.siteName,
        url: origin,
        inLanguage: 'ar',
        description: defaults.defaultDescription,
        publisher: {
          '@type': 'Organization',
          name: 'شركة مِحور للأنظمة السحابية والأعمال',
          email: 'support@mihwar.sa',
        },
      },
    };
  }

  const staticMatch = STATIC_PUBLIC_SEO[pathname];
  if (staticMatch) {
    return {
      title: staticMatch.title,
      description: staticMatch.description,
      ogType: 'website',
      robots,
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: staticMatch.title,
        description: staticMatch.description,
        url: `${origin}${pathname}`,
        inLanguage: 'ar',
      },
    };
  }

  const registryEntry = ALL_ROUTES.find(
    (r) => r.path === pathname || (r.path.includes(':') && pathname.startsWith(r.path.split(':')[0]))
  );
  const title = registryEntry ? `${registryEntry.title} — ${defaults.siteName}` : defaults.defaultTitle;
  const description = defaults.defaultDescription;

  return {
    title,
    description,
    ogType: 'website',
    robots,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: title,
      description,
      url: `${origin}${pathname}`,
      inLanguage: 'ar',
    },
  };
}
