export type RouteCategory = 'public' | 'auth' | 'admin' | 'email' | 'status';

export interface RouteEntry {
  id: string;
  title: string;
  path: string;
  samplePath?: string;
  category: RouteCategory;
  group: string;
}

export const CATEGORY_LABELS: Record<RouteCategory, string> = {
  public: 'الصفحات العامة',
  auth: 'صفحات المصادقة',
  admin: 'لوحة تحكم مدير النظام',
  email: 'إدارة خدمة البريد الإلكتروني',
  status: 'صفحات الأخطاء والصيانة والتطوير',
};

export const ALL_ROUTES: RouteEntry[] = [
  // 1. الصفحات العامة (18)
  { id: 'pub-home', title: 'الرئيسية', path: '/', category: 'public', group: 'الصفحات الأساسية' },
  { id: 'pub-about', title: 'من نحن', path: '/about', category: 'public', group: 'الصفحات الأساسية' },
  { id: 'pub-services', title: 'خدماتنا', path: '/services', category: 'public', group: 'الخدمات والمنتجات' },
  { id: 'pub-service-detail', title: 'تفاصيل الخدمة', path: '/services/:slug', samplePath: '/services/cloud-architecture', category: 'public', group: 'الخدمات والمنتجات' },
  { id: 'pub-products', title: 'المنتجات والحلول', path: '/products', category: 'public', group: 'الخدمات والمنتجات' },
  { id: 'pub-product-detail', title: 'تفاصيل المنتج', path: '/products/:slug', samplePath: '/products/mihwar-mail', category: 'public', group: 'الخدمات والمنتجات' },
  { id: 'pub-pricing', title: 'الأسعار والباقات', path: '/pricing', category: 'public', group: 'الخدمات والمنتجات' },
  { id: 'pub-blog', title: 'المدونة', path: '/blog', category: 'public', group: 'المحتوى والمعرفة' },
  { id: 'pub-blog-detail', title: 'تفاصيل المقال', path: '/blog/:slug', samplePath: '/blog/dmarc-spf-dkim-guide', category: 'public', group: 'المحتوى والمعرفة' },
  { id: 'pub-faq', title: 'الأسئلة الشائعة', path: '/faq', category: 'public', group: 'المحتوى والمعرفة' },
  { id: 'pub-contact', title: 'تواصل معنا', path: '/contact', category: 'public', group: 'الصفحات الأساسية' },
  { id: 'pub-privacy', title: 'سياسة الخصوصية', path: '/privacy-policy', category: 'public', group: 'السياسات القانونية' },
  { id: 'pub-terms', title: 'شروط الاستخدام', path: '/terms', category: 'public', group: 'السياسات القانونية' },
  { id: 'pub-cookies', title: 'سياسة ملفات الارتباط', path: '/cookies', category: 'public', group: 'السياسات القانونية' },
  { id: 'pub-account-terms', title: 'شروط إنشاء حساب جديد', path: '/account-terms', category: 'public', group: 'السياسات القانونية' },
  { id: 'pub-legal-info', title: 'المعلومات القانونية', path: '/legal', category: 'public', group: 'السياسات القانونية' },
  { id: 'pub-careers', title: 'الوظائف', path: '/careers', category: 'public', group: 'الشركة والشركاء' },
  { id: 'pub-partners', title: 'شركاؤنا', path: '/partners', category: 'public', group: 'الشركة والشركاء' },
  { id: 'pub-portfolio', title: 'معرض الأعمال', path: '/portfolio', category: 'public', group: 'الشركة والشركاء' },
  { id: 'pub-404', title: 'صفحة 404', path: '/404', category: 'public', group: 'صفحات النظام' },

  // 2. صفحات المصادقة (10)
  { id: 'auth-login', title: 'تسجيل الدخول', path: '/login', category: 'auth', group: 'الوصول والحساب' },
  { id: 'auth-register', title: 'إنشاء حساب جديد', path: '/register', category: 'auth', group: 'الوصول والحساب' },
  { id: 'auth-forgot', title: 'نسيت كلمة المرور', path: '/forgot-password', category: 'auth', group: 'استعادة كلمة المرور' },
  { id: 'auth-reset', title: 'إعادة تعيين كلمة المرور', path: '/reset-password', category: 'auth', group: 'استعادة كلمة المرور' },
  { id: 'auth-activate', title: 'تفعيل الحساب', path: '/activate-account', category: 'auth', group: 'التحقق والأمان' },
  { id: 'auth-verify-email', title: 'التحقق من البريد الإلكتروني', path: '/verify-email', category: 'auth', group: 'التحقق والأمان' },
  { id: 'auth-verify-otp', title: 'التحقق برمز OTP', path: '/verify-otp', category: 'auth', group: 'التحقق والأمان' },
  { id: 'auth-2fa', title: 'المصادقة الثنائية', path: '/two-factor-auth', category: 'auth', group: 'التحقق والأمان' },
  { id: 'auth-resend', title: 'إعادة إرسال رمز التفعيل', path: '/resend-verification', category: 'auth', group: 'التحقق والأمان' },
  { id: 'auth-logout', title: 'تسجيل الخروج', path: '/logout', category: 'auth', group: 'الوصول والحساب' },

  // 3. لوحة تحكم مدير النظام (35)
  { id: 'adm-dashboard', title: 'لوحة المعلومات الرئيسية', path: '/admin/dashboard', category: 'admin', group: 'النظرة العامة' },
  { id: 'adm-users', title: 'إدارة المستخدمين', path: '/admin/users', category: 'admin', group: 'الهوية والصلاحيات' },
  { id: 'adm-users-create', title: 'إضافة مستخدم', path: '/admin/users/create', category: 'admin', group: 'الهوية والصلاحيات' },
  { id: 'adm-user-detail', title: 'تفاصيل المستخدم', path: '/admin/users/:id', samplePath: '/admin/users/usr-101', category: 'admin', group: 'الهوية والصلاحيات' },
  { id: 'adm-roles', title: 'إدارة الأدوار', path: '/admin/roles', category: 'admin', group: 'الهوية والصلاحيات' },
  { id: 'adm-permissions', title: 'إدارة الصلاحيات', path: '/admin/permissions', category: 'admin', group: 'الهوية والصلاحيات' },
  { id: 'adm-perm-groups', title: 'مجموعات الصلاحيات', path: '/admin/permission-groups', category: 'admin', group: 'الهوية والصلاحيات' },
  { id: 'adm-departments', title: 'إدارة الأقسام', path: '/admin/departments', category: 'admin', group: 'الهيكل التنظيمي' },
  { id: 'adm-teams', title: 'إدارة الفرق', path: '/admin/teams', category: 'admin', group: 'الهيكل التنظيمي' },
  { id: 'adm-subscriptions', title: 'إدارة الاشتراكات', path: '/admin/subscriptions', category: 'admin', group: 'المالية والاشتراكات' },
  { id: 'adm-plans', title: 'إدارة الباقات', path: '/admin/plans', category: 'admin', group: 'المالية والاشتراكات' },
  { id: 'adm-payments', title: 'إدارة المدفوعات', path: '/admin/payments', category: 'admin', group: 'المالية والاشتراكات' },
  { id: 'adm-invoices', title: 'إدارة الفواتير', path: '/admin/invoices', category: 'admin', group: 'المالية والاشتراكات' },
  { id: 'adm-transactions', title: 'إدارة المعاملات المالية', path: '/admin/transactions', category: 'admin', group: 'المالية والاشتراكات' },
  { id: 'adm-content', title: 'إدارة المحتوى', path: '/admin/content', category: 'admin', group: 'المحتوى والتواصل' },
  { id: 'adm-categories', title: 'إدارة التصنيفات', path: '/admin/categories', category: 'admin', group: 'المحتوى والتواصل' },
  { id: 'adm-files', title: 'إدارة الملفات', path: '/admin/files', category: 'admin', group: 'المحتوى والتواصل' },
  { id: 'adm-notifications', title: 'إدارة الإشعارات', path: '/admin/notifications', category: 'admin', group: 'المحتوى والتواصل' },
  { id: 'adm-notifications-send', title: 'إرسال الإشعارات', path: '/admin/notifications/send', category: 'admin', group: 'المحتوى والتواصل' },
  { id: 'adm-messages', title: 'إدارة الرسائل', path: '/admin/messages', category: 'admin', group: 'المحتوى والتواصل' },
  { id: 'adm-activity-logs', title: 'سجل النشاطات', path: '/admin/activity-logs', category: 'admin', group: 'المراقبة والتقارير' },
  { id: 'adm-audit-logs', title: 'سجل التدقيق الأمني', path: '/admin/audit-logs', category: 'admin', group: 'المراقبة والتقارير' },
  { id: 'adm-reports', title: 'التقارير والإحصائيات', path: '/admin/reports', category: 'admin', group: 'المراقبة والتقارير' },
  { id: 'adm-settings', title: 'إعدادات النظام', path: '/admin/settings', category: 'admin', group: 'الإعدادات والبنية' },
  { id: 'adm-site-settings', title: 'إعدادات الموقع', path: '/admin/site-settings', category: 'admin', group: 'الإعدادات والبنية' },
  { id: 'adm-email-settings', title: 'إعدادات البريد الإلكتروني', path: '/admin/email-settings', category: 'admin', group: 'الإعدادات والبنية' },
  { id: 'adm-security', title: 'إعدادات الأمان', path: '/admin/security', category: 'admin', group: 'الأمان والاستمرارية' },
  { id: 'adm-sessions', title: 'إدارة الجلسات', path: '/admin/sessions', category: 'admin', group: 'الأمان والاستمرارية' },
  { id: 'adm-backups', title: 'النسخ الاحتياطي', path: '/admin/backups', category: 'admin', group: 'الأمان والاستمرارية' },
  { id: 'adm-system-monitor', title: 'مراقبة النظام', path: '/admin/system-monitor', category: 'admin', group: 'المراقبة والتقارير' },
  { id: 'adm-languages', title: 'إدارة اللغات', path: '/admin/languages', category: 'admin', group: 'التخصيص والتكامل' },
  { id: 'adm-themes', title: 'إدارة السمات والمظهر', path: '/admin/themes', category: 'admin', group: 'التخصيص والتكامل' },
  { id: 'adm-integrations', title: 'إدارة التكاملات وواجهات API', path: '/admin/integrations', category: 'admin', group: 'التخصيص والتكامل' },
  { id: 'adm-support', title: 'مركز الدعم الفني', path: '/admin/support', category: 'admin', group: 'الدعم والحساب' },
  { id: 'adm-profile', title: 'الملف الشخصي', path: '/admin/profile', category: 'admin', group: 'الدعم والحساب' },

  // 4. إدارة خدمة البريد الإلكتروني (20)
  { id: 'eml-dashboard', title: 'لوحة معلومات البريد الإلكتروني', path: '/admin/email/dashboard', category: 'email', group: 'لوحة المعلومات والإحصائيات' },
  { id: 'eml-analytics', title: 'إحصائيات الإرسال والتسليم', path: '/admin/email/analytics', category: 'email', group: 'لوحة المعلومات والإحصائيات' },
  { id: 'eml-logs', title: 'سجل عمليات الإرسال', path: '/admin/email/logs', category: 'email', group: 'لوحة المعلومات والإحصائيات' },
  { id: 'eml-providers', title: 'مزودو خدمة البريد', path: '/admin/email/providers', category: 'email', group: 'إدارة مزودي خدمة البريد' },
  { id: 'eml-providers-create', title: 'إضافة مزود بريد', path: '/admin/email/providers/create', category: 'email', group: 'إدارة مزودي خدمة البريد' },
  { id: 'eml-smtp', title: 'إعدادات SMTP', path: '/admin/email/smtp', category: 'email', group: 'إدارة مزودي خدمة البريد' },
  { id: 'eml-api', title: 'إعدادات API للبريد', path: '/admin/email/api-settings', category: 'email', group: 'إدارة مزودي خدمة البريد' },
  { id: 'eml-test', title: 'اختبار اتصال البريد', path: '/admin/email/test-connection', category: 'email', group: 'إدارة مزودي خدمة البريد' },
  { id: 'eml-templates', title: 'جميع قوالب البريد', path: '/admin/email/templates', category: 'email', group: 'إدارة قوالب البريد' },
  { id: 'eml-templates-create', title: 'إنشاء قالب جديد', path: '/admin/email/templates/create', category: 'email', group: 'إدارة قوالب البريد' },
  { id: 'eml-templates-editor', title: 'محرر قوالب البريد', path: '/admin/email/templates/editor', category: 'email', group: 'إدارة قوالب البريد' },
  { id: 'eml-templates-preview', title: 'معاينة قوالب البريد', path: '/admin/email/templates/preview', category: 'email', group: 'إدارة قوالب البريد' },
  { id: 'eml-campaigns', title: 'إدارة الحملات البريدية', path: '/admin/email/campaigns', category: 'email', group: 'إدارة الحملات والرسائل' },
  { id: 'eml-campaigns-create', title: 'إنشاء حملة بريدية', path: '/admin/email/campaigns/create', category: 'email', group: 'إدارة الحملات والرسائل' },
  { id: 'eml-recipients', title: 'قائمة المستلمين', path: '/admin/email/recipients', category: 'email', group: 'إدارة الحملات والرسائل' },
  { id: 'eml-lists', title: 'قوائم الاشتراك', path: '/admin/email/lists', category: 'email', group: 'إدارة الحملات والرسائل' },
  { id: 'eml-delivery', title: 'البريد المرسل والفاشل', path: '/admin/email/delivery', category: 'email', group: 'المراقبة والأمان' },
  { id: 'eml-bounces', title: 'البريد المرتد والشكاوى', path: '/admin/email/bounces', category: 'email', group: 'المراقبة والأمان' },
  { id: 'eml-suppressions', title: 'قائمة الحظر والاستبعاد', path: '/admin/email/suppressions', category: 'email', group: 'المراقبة والأمان' },
  { id: 'eml-settings', title: 'إعدادات البريد والأمان', path: '/admin/email/settings', category: 'email', group: 'المراقبة والأمان' },

  // 5. صفحات الأخطاء والصيانة والتطوير (10)
  { id: 'st-404', title: 'الصفحة غير موجودة 404', path: '/404', category: 'status', group: 'صفحات الأخطاء' },
  { id: 'st-500', title: 'خطأ داخلي بالخادم 500', path: '/500', category: 'status', group: 'صفحات الأخطاء' },
  { id: 'st-403', title: 'الوصول مرفوض 403', path: '/403', category: 'status', group: 'صفحات الأخطاء' },
  { id: 'st-401', title: 'غير مصرح لك بالدخول 401', path: '/401', category: 'status', group: 'صفحات الأخطاء' },
  { id: 'st-503', title: 'الخدمة غير متاحة 503', path: '/503', category: 'status', group: 'صفحات الأخطاء' },
  { id: 'st-offline', title: 'انقطع الاتصال بالإنترنت', path: '/offline', category: 'status', group: 'صفحات الأخطاء' },
  { id: 'st-maintenance', title: 'الموقع تحت الصيانة', path: '/maintenance', category: 'status', group: 'صفحات الصيانة' },
  { id: 'st-scheduled', title: 'صيانة مجدولة', path: '/scheduled-maintenance', category: 'status', group: 'صفحات الصيانة' },
  { id: 'st-coming-soon', title: 'الصفحة قيد التطوير', path: '/coming-soon', category: 'status', group: 'صفحات التطوير' },
  { id: 'st-under-dev', title: 'الميزة قيد التطوير', path: '/under-development', category: 'status', group: 'صفحات التطوير' },
];
