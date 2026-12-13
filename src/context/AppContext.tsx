import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { MEDIA_ASSETS } from '../data/platformData';
import { getFingerprintHeaders } from '../utils/fingerprint';

export interface AuditAttribution {
  createdBy?: string | null;
  createdAt?: string | null;
  updatedBy?: string | null;
  updatedAt?: string | null;
  deletedBy?: string | null;
  deletedAt?: string | null;
}

export interface AdminUser extends AuditAttribution {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  roleCode?: string;
  department: string;
  team: string;
  status: 'نشط' | 'موقوف' | 'بانتظار التفعيل';
  twoFactor: boolean;
  lastLogin: string;
  createdAt: string;
}

export interface RoleItem extends AuditAttribution {
  id: string;
  name: string;
  code: string;
  description: string;
  usersCount: number;
  permissions: string[];
}

export interface DepartmentItem extends AuditAttribution {
  id: string;
  name: string;
  manager: string;
  membersCount: number;
  budget: string;
  status: 'نشط' | 'إعادة هيكلة';
}

export interface TeamItem extends AuditAttribution {
  id: string;
  name: string;
  department: string;
  lead: string;
  membersCount: number;
  focus: string;
}

export interface SubscriptionItem extends AuditAttribution {
  id: string;
  organization: string;
  plan: string;
  cycle: 'شهري' | 'سنوي';
  amount: number;
  status: 'ساري' | 'متأخر' | 'ملغي';
  renewalDate: string;
}

export interface PaymentItem extends AuditAttribution {
  id: string;
  client: string;
  method: string;
  date: string;
  amount: number;
  status: string;
}

export interface InvoiceItem extends AuditAttribution {
  id: string;
  number: string;
  client: string;
  issueDate: string;
  dueDate: string;
  amount: number;
  tax: number;
  status: 'مدفوعة' | 'قيد الانتظار' | 'متأخرة';
}

export interface TransactionItem extends AuditAttribution {
  id: string;
  type: string;
  account: string;
  amount: string;
  time: string;
}

export interface ContentEntry extends AuditAttribution {
  id: string;
  title: string;
  category: string;
  author: string;
  status: 'منشور' | 'مسودة' | 'مؤرشف';
  updatedAt: string;
  views: number;
}

export interface CategoryItem extends AuditAttribution {
  id: string;
  name: string;
  slug: string;
  count: number;
}

export interface FileItem extends AuditAttribution {
  id: string;
  name: string;
  size: string;
  folder: string;
  date: string;
}

export interface MessageThread extends AuditAttribution {
  id: string;
  sender: string;
  subject: string;
  time: string;
  body: string;
  replies: string[];
}

export interface ActivityLogItem {
  id: string;
  time: string;
  actor: string;
  actor_user_id?: string | null;
  action: string;
  target: string;
  fingerprint_hash?: string | null;
}

export interface AuditLogItem {
  id: string;
  event: string;
  ip: string;
  actor: string;
  actor_user_id?: string | null;
  level: string;
  time: string;
  fingerprint_hash?: string | null;
}

export interface LanguageItem {
  code: string;
  name: string;
  active: boolean;
  coverage: string;
}

export interface IntegrationItem {
  id: string;
  name: string;
  active: boolean;
  endpoint: string;
}

export interface EmailProvider extends AuditAttribution {
  id: string;
  name: string;
  type: 'SMTP' | 'API';
  host: string;
  port: number;
  region: string;
  priority: number;
  status: 'متصل' | 'احتياطي' | 'معطل';
  dailyQuota: number;
  usedToday: number;
}

export interface EmailTemplate extends AuditAttribution {
  id: string;
  name: string;
  slug: string;
  category: 'معاملاتي' | 'حملات' | 'أمني';
  subject: string;
  htmlBody: string;
  updatedAt: string;
  active: boolean;
}

export interface EmailCampaign extends AuditAttribution {
  id: string;
  name: string;
  listName: string;
  templateName: string;
  status: 'مكتملة' | 'قيد الإرسال' | 'مجدولة' | 'مسودة';
  sentCount: number;
  openRate: string;
  clickRate: string;
  scheduledAt: string;
}

export interface EmailList extends AuditAttribution {
  id: string;
  name: string;
  description: string;
  subscribers: number;
  activeRate: string;
  updatedAt: string;
}

export interface EmailRecipient extends AuditAttribution {
  id: string;
  email: string;
  name: string;
  list: string;
  status: string;
}

export interface EmailLogItem {
  id: string;
  to: string;
  subject: string;
  provider: string;
  status: string;
  code: string;
  latency: string;
  time: string;
}

export interface EmailBounceItem {
  id: string;
  email: string;
  type: string;
  reason: string;
  date: string;
}

export interface SuppressionEntry extends AuditAttribution {
  id: string;
  email: string;
  reason: 'ارتداد صلب' | 'شكوى بريد مزعج' | 'إلغاء اشتراك' | 'حظر يدوي';
  addedAt: string;
  source: string;
}

export interface SupportTicket extends AuditAttribution {
  id: string;
  subject: string;
  requester: string;
  priority: 'عاجل' | 'متوسط' | 'عادي';
  status: 'مفتوحة' | 'قيد المعالجة' | 'مغلقة';
  updatedAt: string;
}

export interface NotificationItem extends AuditAttribution {
  id: string;
  title: string;
  channel: 'بريد إلكتروني' | 'داخل النظام' | 'تنبيه أمني';
  audience: string;
  sentAt: string;
  readRate: string;
}

export interface SessionItem extends AuditAttribution {
  id: string;
  userId?: string | null;
  user: string;
  roleCode?: string;
  device: string;
  ip: string;
  location: string;
  fingerprintHash?: string;
  lastActive: string;
  expiresAt?: string;
  current: boolean;
}

export interface BackupItem extends AuditAttribution {
  id: string;
  label: string;
  size: string;
  type: 'تلقائي' | 'يدوي';
  encryption: string;
  createdAt: string;
  status: 'مكتمل' | 'قيد التحقق';
}

export interface CookieConsentState {
  loaded: boolean;
  accepted: boolean;
  necessary: boolean;
  analytics: boolean;
  marketing: boolean;
  acceptedAt?: string;
  fingerprintHash?: string;
}

export interface CurrentSessionInfo {
  id: string;
  device: string;
  ip: string;
  fingerprintHash: string;
  lastActive: string;
  expiresAt: string;
}

interface AuthStatusInfo {
  claimed: boolean;
  envPasscodeActive: boolean;
  adminHint: { email: string; name: string; role: string; roleCode?: string } | null;
  loaded: boolean;
}

interface DbSummary {
  driver: string;
  sqliteFile: string;
  sizeBytes: number;
  postgresMigrationReady: boolean;
  counts: { table: string; label: string; rows: number }[];
}

interface ToastItem {
  id: number;
  message: string;
  kind: 'success' | 'error';
}

export interface VisitorAnalyticsSummary {
  totalVisits: number;
  uniqueVisitors: number;
  consentedVisits: number;
  gaTrackedVisits: number;
  devices: { device: string; count: number }[];
  topPages: { path: string; title: string; views: number }[];
  topReferrers: { source: string; count: number }[];
  recentVisits: {
    id: string;
    path: string;
    title: string;
    deviceType: string;
    browser: string;
    gaId: string;
    consentAnalytics: boolean;
    createdAt: string;
  }[];
}

export interface GoogleVerificationCheck {
  key: string;
  label: string;
  status: 'pass' | 'warn' | 'fail';
  detail: string;
}

export interface GoogleVerifyResult {
  ok: boolean;
  overallStatus: 'verified' | 'partial' | 'failed';
  verifiedAt: string;
  origin: string;
  sitemapUrlsCount: number;
  checks: GoogleVerificationCheck[];
}

export function getDashboardRouteForRole(roleCode?: string): string {
  switch (roleCode) {
    case 'SUPER_ADMIN':
      return '/admin/dashboard';
    case 'EMAIL_ADMIN':
      return '/admin/email/dashboard';
    case 'FINANCE_LEAD':
      return '/admin/invoices';
    case 'SECURITY_AUDITOR':
      return '/admin/audit-logs';
    case 'CONTENT_EDITOR':
      return '/admin/content';
    case 'REGISTERED_USER':
    default:
      return '/admin/profile';
  }
}

interface AppState {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  isCommandOpen: boolean;
  setCommandOpen: (open: boolean) => void;
  toast: ToastItem | null;
  showToast: (message: string, kind?: 'success' | 'error') => void;
  dismissToast: () => void;
  adminLoading: boolean;
  adminHydrated: boolean;
  dbInfo: { driver: string; sqliteFile: string; sizeBytes: number } | null;
  dbSummary: DbSummary | null;
  refreshDbSummary: () => Promise<void>;
  downloadPostgresMigration: () => Promise<void>;
  visitorAnalytics: VisitorAnalyticsSummary | null;
  refreshVisitorAnalytics: () => Promise<void>;
  googleVerifyResult: GoogleVerifyResult | null;
  verifyGoogleIntegration: () => Promise<GoogleVerifyResult | null>;

  cookieConsent: CookieConsentState;
  acceptCookies: (prefs: { necessary: boolean; analytics: boolean; marketing: boolean }) => Promise<void>;

  authStatus: AuthStatusInfo;
  authToken: string | null;
  currentSession: CurrentSessionInfo | null;
  authUser: {
    id: string;
    name: string;
    email: string;
    role: string;
    roleCode: string;
    permissions: string[];
    homePath: string;
    avatar: string;
    isAuthenticated: boolean;
    twoFactorEnabled: boolean;
  };
  hasPermission: (...perms: string[]) => boolean;
  setupAdmin: (name: string, email: string, password: string) => Promise<{ ok: boolean; error?: string; homePath?: string }>;
  authenticateAdmin: (email: string, password: string) => Promise<{ ok: boolean; error?: string; homePath?: string }>;
  registerAccount: (name: string, email: string, password: string, acceptedTerms?: boolean) => Promise<{ ok: boolean; error?: string }>;
  activateRegisteredAccount: (email: string) => Promise<{ ok: boolean; error?: string; homePath?: string }>;
  setUserCredentials: (id: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  loginUser: (email: string, name?: string) => void;
  logoutUser: () => Promise<void>;
  updateProfile: (data: { name: string; email: string; twoFactorEnabled: boolean }) => void;

  users: AdminUser[];
  addUser: (user: Omit<AdminUser, 'id' | 'lastLogin' | 'createdAt'> & { password?: string }) => string;
  updateUserStatus: (id: string, status: AdminUser['status']) => void;
  updateUserDetails: (id: string, role: string, department: string) => void;
  deleteUser: (id: string) => void;

  roles: RoleItem[];
  addRole: (role: Omit<RoleItem, 'id'>) => void;
  permissionMatrix: Record<string, boolean>;
  togglePermission: (permKey: string, roleIndex: number) => void;

  departments: DepartmentItem[];
  addDepartment: (dept: Omit<DepartmentItem, 'id'>) => void;

  teams: TeamItem[];
  addTeam: (team: Omit<TeamItem, 'id'>) => void;

  subscriptions: SubscriptionItem[];
  payments: PaymentItem[];
  invoices: InvoiceItem[];
  markInvoicePaid: (id: string) => void;
  transactions: TransactionItem[];

  contentEntries: ContentEntry[];
  addContentEntry: (entry: Omit<ContentEntry, 'id' | 'updatedAt' | 'views'>) => void;
  deleteContentEntry: (id: string) => void;
  categories: CategoryItem[];
  addCategory: (name: string) => void;
  files: FileItem[];
  addFile: (name: string, folder: string) => void;
  deleteFile: (id: string) => void;

  notifications: NotificationItem[];
  sendNotification: (item: Omit<NotificationItem, 'id' | 'sentAt' | 'readRate'>) => void;
  messages: MessageThread[];
  replyToMessage: (id: string, reply: string) => void;

  activityLogs: ActivityLogItem[];
  auditLogs: AuditLogItem[];
  sessions: SessionItem[];
  revokeSession: (id: string) => void;

  backups: BackupItem[];
  createBackup: (label: string) => void;

  languages: LanguageItem[];
  toggleLanguage: (code: string) => void;

  integrations: IntegrationItem[];
  toggleIntegration: (id: string) => void;
  rotateApiKey: () => Promise<void>;

  supportTickets: SupportTicket[];
  addSupportTicket: (ticket: Omit<SupportTicket, 'id' | 'updatedAt'>) => void;
  updateTicketStatus: (id: string, status: SupportTicket['status']) => void;

  emailProviders: EmailProvider[];
  addEmailProvider: (provider: Omit<EmailProvider, 'id' | 'usedToday'>) => void;
  toggleProviderStatus: (id: string) => void;
  runEmailConnectionTest: (recipient: string) => Promise<string[]>;

  emailTemplates: EmailTemplate[];
  addEmailTemplate: (tpl: Omit<EmailTemplate, 'id' | 'updatedAt'>) => string;
  updateEmailTemplate: (id: string, updates: Partial<EmailTemplate>) => void;

  emailCampaigns: EmailCampaign[];
  addEmailCampaign: (camp: Omit<EmailCampaign, 'id' | 'sentCount' | 'openRate' | 'clickRate'>) => void;

  emailLists: EmailList[];
  addEmailList: (list: Omit<EmailList, 'id' | 'updatedAt'>) => void;

  emailRecipients: EmailRecipient[];
  addEmailRecipient: (name: string, email: string, list: string) => Promise<{ ok: boolean; error?: string }>;
  emailLogs: EmailLogItem[];
  emailBounces: EmailBounceItem[];

  suppressions: SuppressionEntry[];
  addSuppression: (entry: Omit<SuppressionEntry, 'id' | 'addedAt'>) => void;
  removeSuppression: (id: string) => void;

  systemSettings: {
    siteName: string;
    supportEmail: string;
    defaultLanguage: string;
    maintenanceMode: boolean;
    enforce2FA: boolean;
    sessionTimeoutMinutes: number;
    smtpHost: string;
    smtpPort: number;
    smtpEncryption: 'TLS' | 'STARTTLS';
    fromName: string;
    fromAddress: string;
    dmarcPolicy: 'none' | 'quarantine' | 'reject';
    dkimEnabled: boolean;
    apiKeyPrefix?: string;
    gaEnabled: boolean;
    gaMeasurementId: string;
    gtmContainerId: string;
    respectCookieConsent: boolean;
    anonymizeIp: boolean;
    siteVerificationToken: string;
    verificationFileName: string;
    canonicalBaseUrl: string;
    seoDefaultTitle: string;
    seoDefaultDescription: string;
    seoRobotsIndex: boolean;
    gaLastVerifiedAt?: string;
    gaVerificationStatus?: string;
    adsenseEnabled: boolean;
    adsenseClientId: string;
    adsenseAutoAds: boolean;
    adsenseTestMode: boolean;
    adsensePreviewForAdmin: boolean;
    adsenseHideOnMobile: boolean;
    adsenseSlots: {
      homeBanner: string;
      blogList: string;
      blogArticle: string;
      catalogRect: string;
      footerMux: string;
    };
    adsTxtCustomLines: string;
  };
  updateSystemSettings: (patch: Partial<AppState['systemSettings']>) => void;
}

const AppContext = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      return localStorage.getItem('mihwar_theme') === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });
  const [isCommandOpen, setCommandOpen] = useState(false);
  const [toast, setToast] = useState<ToastItem | null>(null);

  const dismissToast = useCallback(() => {
    setToast(null);
  }, []);

  const showToast = useCallback((message: string, kind: 'success' | 'error' = 'success') => {
    const id = Date.now();
    setToast({ id, message, kind });
    setTimeout(() => {
      setToast((curr) => (curr?.id === id ? null : curr));
    }, 3200);
  }, []);

  const [authToken, setAuthToken] = useState<string | null>(null);
  const [adminLoading, setAdminLoading] = useState(false);
  const [adminHydrated, setAdminHydrated] = useState(false);
  const [currentSession, setCurrentSession] = useState<CurrentSessionInfo | null>(null);
  const [dbInfo, setDbInfo] = useState<{ driver: string; sqliteFile: string; sizeBytes: number } | null>(null);
  const [dbSummary, setDbSummary] = useState<DbSummary | null>(null);
  const [visitorAnalytics, setVisitorAnalytics] = useState<VisitorAnalyticsSummary | null>(null);
  const [googleVerifyResult, setGoogleVerifyResult] = useState<GoogleVerifyResult | null>(null);
  const [cookieConsent, setCookieConsent] = useState<CookieConsentState>({
    loaded: false,
    accepted: false,
    necessary: true,
    analytics: false,
    marketing: false,
  });

  const [authStatus, setAuthStatus] = useState<AuthStatusInfo>({
    claimed: false,
    envPasscodeActive: false,
    adminHint: null,
    loaded: false,
  });

  const [authUser, setAuthUser] = useState({
    id: 'usr-101',
    name: 'عبدالله السبيعي',
    email: 'a.alsubaie@mihwar.sa',
    role: 'مدير النظام العام',
    roleCode: 'SUPER_ADMIN',
    permissions: [] as string[],
    homePath: '/admin/dashboard',
    avatar: MEDIA_ASSETS.adminAvatar,
    isAuthenticated: false,
    twoFactorEnabled: true,
  });

  const [users, setUsers] = useState<AdminUser[]>([]);
  const [roles, setRoles] = useState<RoleItem[]>([]);
  const [permissionMatrix, setPermissionMatrix] = useState<Record<string, boolean>>({});
  const [departments, setDepartments] = useState<DepartmentItem[]>([]);
  const [teams, setTeams] = useState<TeamItem[]>([]);
  const [subscriptions, setSubscriptions] = useState<SubscriptionItem[]>([]);
  const [payments, setPayments] = useState<PaymentItem[]>([]);
  const [invoices, setInvoices] = useState<InvoiceItem[]>([]);
  const [transactions, setTransactions] = useState<TransactionItem[]>([]);
  const [contentEntries, setContentEntries] = useState<ContentEntry[]>([]);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [files, setFiles] = useState<FileItem[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [messages, setMessages] = useState<MessageThread[]>([]);
  const [activityLogs, setActivityLogs] = useState<ActivityLogItem[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>([]);
  const [sessions, setSessions] = useState<SessionItem[]>([]);
  const [backups, setBackups] = useState<BackupItem[]>([]);
  const [languages, setLanguages] = useState<LanguageItem[]>([]);
  const [integrations, setIntegrations] = useState<IntegrationItem[]>([]);
  const [supportTickets, setSupportTickets] = useState<SupportTicket[]>([]);
  const [emailProviders, setEmailProviders] = useState<EmailProvider[]>([]);
  const [emailTemplates, setEmailTemplates] = useState<EmailTemplate[]>([]);
  const [emailCampaigns, setEmailCampaigns] = useState<EmailCampaign[]>([]);
  const [emailLists, setEmailLists] = useState<EmailList[]>([]);
  const [emailRecipients, setEmailRecipients] = useState<EmailRecipient[]>([]);
  const [emailLogs, setEmailLogs] = useState<EmailLogItem[]>([]);
  const [emailBounces, setEmailBounces] = useState<EmailBounceItem[]>([]);
  const [suppressions, setSuppressions] = useState<SuppressionEntry[]>([]);

  const [systemSettings, setSystemSettings] = useState({
    siteName: 'مِحور للأعمال',
    supportEmail: 'support@mihwar.sa',
    defaultLanguage: 'العربية (ar-SA)',
    maintenanceMode: false,
    enforce2FA: true,
    sessionTimeoutMinutes: 60,
    smtpHost: 'email-smtp.me-central-1.amazonaws.com',
    smtpPort: 587,
    smtpEncryption: 'STARTTLS' as 'TLS' | 'STARTTLS',
    fromName: 'منصة مِحور للأعمال',
    fromAddress: 'no-reply@mihwar.sa',
    dmarcPolicy: 'quarantine' as 'none' | 'quarantine' | 'reject',
    dkimEnabled: true,
    apiKeyPrefix: 'mh_live_99481029384710a8b7c6d5',
    gaEnabled: false,
    gaMeasurementId: '',
    gtmContainerId: '',
    respectCookieConsent: true,
    anonymizeIp: true,
    siteVerificationToken: '',
    verificationFileName: '',
    canonicalBaseUrl: '',
    seoDefaultTitle: 'مِحور للأعمال — منصة إدارة المؤسسات وخدمات البريد السحابي',
    seoDefaultDescription: 'منصة متكاملة لإدارة المؤسسات والهويات والصلاحيات والفوترة الإلكترونية وخدمات البريد السحابي عالية الاعتمادية.',
    seoRobotsIndex: true,
    gaLastVerifiedAt: '',
    gaVerificationStatus: 'pending',
    adsenseEnabled: false,
    adsenseClientId: '',
    adsenseAutoAds: true,
    adsenseTestMode: false,
    adsensePreviewForAdmin: true,
    adsenseHideOnMobile: false,
    adsenseSlots: {
      homeBanner: '',
      blogList: '',
      blogArticle: '',
      catalogRect: '',
      footerMux: '',
    },
    adsTxtCustomLines: '',
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
    try {
      localStorage.setItem('mihwar_theme', theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const clearAdminData = useCallback(() => {
    setUsers([]);
    setRoles([]);
    setPermissionMatrix({});
    setDepartments([]);
    setTeams([]);
    setSubscriptions([]);
    setPayments([]);
    setInvoices([]);
    setTransactions([]);
    setContentEntries([]);
    setCategories([]);
    setFiles([]);
    setNotifications([]);
    setMessages([]);
    setActivityLogs([]);
    setAuditLogs([]);
    setSessions([]);
    setBackups([]);
    setLanguages([]);
    setIntegrations([]);
    setSupportTickets([]);
    setEmailProviders([]);
    setEmailTemplates([]);
    setEmailCampaigns([]);
    setEmailLists([]);
    setEmailRecipients([]);
    setEmailLogs([]);
    setEmailBounces([]);
    setSuppressions([]);
    setDbSummary(null);
    setVisitorAnalytics(null);
    setGoogleVerifyResult(null);
    setAdminHydrated(false);
  }, []);

  const authFetch = useCallback(
    async (url: string, options: RequestInit = {}) => {
      const fpHeaders = getFingerprintHeaders();
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
        ...fpHeaders,
      };
      if (authToken && authToken !== 'cookie-session') {
        headers.Authorization = `Bearer ${authToken}`;
      }
      if (options.headers && !Array.isArray(options.headers) && !(options.headers instanceof Headers)) {
        Object.assign(headers, options.headers);
      }
      const res = await fetch(url, {
        ...options,
        credentials: 'include',
        headers,
      });
      if (res.status === 401 && url.startsWith('/api/admin')) {
        setAuthToken(null);
        setCurrentSession(null);
        setAuthUser((prev) => ({ ...prev, isAuthenticated: false }));
      }
      return res;
    },
    [authToken]
  );

  const fetchAdminState = useCallback(
    async (overrideToken?: string | null) => {
      const fpHeaders = getFingerprintHeaders();
      const effectiveToken = overrideToken !== undefined ? overrideToken : authToken;
      const headers: Record<string, string> = {
        ...fpHeaders,
        'X-Requested-With': 'XMLHttpRequest',
        ...(effectiveToken && effectiveToken !== 'cookie-session'
          ? { Authorization: `Bearer ${effectiveToken}` }
          : {}),
      };
      setAdminLoading(true);
      try {
        const [stateRes, sumRes] = await Promise.all([
          fetch('/api/admin/state', { credentials: 'include', headers }),
          fetch('/api/admin/db-summary', { credentials: 'include', headers }),
        ]);
        if (stateRes.ok) {
          const data = await stateRes.json();
          setUsers(data.users || []);
          setRoles(data.roles || []);
          setPermissionMatrix(data.permissionMatrix || {});
          setDepartments(data.departments || []);
          setTeams(data.teams || []);
          setSubscriptions(data.subscriptions || []);
          setPayments(data.payments || []);
          setInvoices(data.invoices || []);
          setTransactions(data.transactions || []);
          setContentEntries(data.contentEntries || []);
          setCategories(data.categories || []);
          setFiles(data.files || []);
          setNotifications(data.notifications || []);
          setMessages(data.messages || []);
          setActivityLogs(data.activityLogs || []);
          setAuditLogs(data.auditLogs || []);
          setSessions(data.sessions || []);
          setBackups(data.backups || []);
          setLanguages(data.languages || []);
          setIntegrations(data.integrations || []);
          setSupportTickets(data.supportTickets || []);
          setEmailProviders(data.emailProviders || []);
          setEmailTemplates(data.emailTemplates || []);
          setEmailCampaigns(data.emailCampaigns || []);
          setEmailLists(data.emailLists || []);
          setEmailRecipients(data.emailRecipients || []);
          setEmailLogs(data.emailLogs || []);
          setEmailBounces(data.emailBounces || []);
          setSuppressions(data.suppressions || []);
          if (data.systemSettings) setSystemSettings((prev) => ({ ...prev, ...data.systemSettings }));
          setAdminHydrated(true);
        }
        if (sumRes.ok) {
          setDbSummary(await sumRes.json());
        }
      } finally {
        setAdminLoading(false);
      }
    },
    [authToken]
  );

  const refreshBootstrapStatus = useCallback(async () => {
    const fpHeaders = getFingerprintHeaders();
    try {
      const [statusRes, healthRes, pubRes, meRes, consentRes] = await Promise.all([
        fetch('/api/auth/status'),
        fetch('/api/health'),
        fetch('/api/public/settings'),
        fetch('/api/auth/me', { credentials: 'include', headers: fpHeaders }),
        fetch('/api/consent', { credentials: 'include', headers: fpHeaders }),
      ]);
      if (statusRes.ok) {
        const s = await statusRes.json();
        setAuthStatus({ ...s, loaded: true });
      } else {
        setAuthStatus((prev) => ({ ...prev, loaded: true }));
      }
      if (healthRes.ok) {
        const h = await healthRes.json();
        setDbInfo({ driver: h.driver, sqliteFile: h.sqliteFile, sizeBytes: h.sizeBytes });
      }
      if (pubRes.ok) {
        const p = await pubRes.json();
        setSystemSettings((prev) => ({
          ...prev,
          siteName: p.siteName || prev.siteName,
          supportEmail: p.supportEmail || prev.supportEmail,
          maintenanceMode: Boolean(p.maintenanceMode),
          gaEnabled: Boolean(p.gaEnabled),
          gaMeasurementId: typeof p.gaMeasurementId === 'string' ? p.gaMeasurementId : prev.gaMeasurementId,
          gtmContainerId: typeof p.gtmContainerId === 'string' ? p.gtmContainerId : prev.gtmContainerId,
          respectCookieConsent: p.respectCookieConsent !== false,
          anonymizeIp: p.anonymizeIp !== false,
          siteVerificationToken: typeof p.siteVerificationToken === 'string' ? p.siteVerificationToken : prev.siteVerificationToken,
          verificationFileName: typeof p.verificationFileName === 'string' ? p.verificationFileName : prev.verificationFileName,
          canonicalBaseUrl: typeof p.canonicalBaseUrl === 'string' ? p.canonicalBaseUrl : prev.canonicalBaseUrl,
          seoDefaultTitle: typeof p.seoDefaultTitle === 'string' ? p.seoDefaultTitle : prev.seoDefaultTitle,
          seoDefaultDescription: typeof p.seoDefaultDescription === 'string' ? p.seoDefaultDescription : prev.seoDefaultDescription,
          seoRobotsIndex: p.seoRobotsIndex !== false,
          adsenseEnabled: Boolean(p.adsenseEnabled),
          adsenseClientId: typeof p.adsenseClientId === 'string' ? p.adsenseClientId : prev.adsenseClientId,
          adsenseAutoAds: p.adsenseAutoAds !== false,
          adsenseTestMode: Boolean(p.adsenseTestMode),
          adsensePreviewForAdmin: p.adsensePreviewForAdmin !== false,
          adsenseHideOnMobile: Boolean(p.adsenseHideOnMobile),
          adsenseSlots:
            p.adsenseSlots && typeof p.adsenseSlots === 'object'
              ? { ...prev.adsenseSlots, ...p.adsenseSlots }
              : prev.adsenseSlots,
        }));
      }
      if (consentRes.ok) {
        const c = await consentRes.json();
        setCookieConsent({ ...c, loaded: true });
      } else {
        setCookieConsent((prev) => ({ ...prev, loaded: true }));
      }
      if (meRes.ok) {
        const me = await meRes.json();
        if (me.authenticated && me.user) {
          setAuthUser((prev) => ({
            ...prev,
            ...me.user,
            homePath: me.user.homePath || getDashboardRouteForRole(me.user.roleCode),
            isAuthenticated: true,
          }));
          setCurrentSession(me.session || null);
          setAuthToken('cookie-session');
        }
      }
    } catch {
      setAuthStatus((prev) => ({ ...prev, loaded: true }));
      setCookieConsent((prev) => ({ ...prev, loaded: true }));
    }
  }, []);

  useEffect(() => {
    refreshBootstrapStatus();
  }, [refreshBootstrapStatus]);

  useEffect(() => {
    if (authUser.isAuthenticated) {
      fetchAdminState(authToken === 'cookie-session' ? null : authToken);
    }
  }, [authUser.isAuthenticated, authToken, fetchAdminState]);

  const hasPermission = useCallback(
    (...perms: string[]) => {
      if (!authUser.isAuthenticated) return false;
      if (authUser.roleCode === 'SUPER_ADMIN' || authUser.permissions.includes('*')) return true;
      return perms.some((p) => authUser.permissions.includes(p));
    },
    [authUser.isAuthenticated, authUser.roleCode, authUser.permissions]
  );

  const acceptCookies = async (prefs: { necessary: boolean; analytics: boolean; marketing: boolean }) => {
    const res = await authFetch('/api/consent', {
      method: 'POST',
      body: JSON.stringify(prefs),
    });
    if (res.ok) {
      const data = await res.json();
      setCookieConsent({
        loaded: true,
        accepted: true,
        necessary: true,
        analytics: Boolean(data.consent?.analytics),
        marketing: Boolean(data.consent?.marketing),
        acceptedAt: data.consent?.acceptedAt,
        fingerprintHash: data.fingerprintHash,
      });
      showToast('تم حفظ موافقة ملفات تعريف الارتباط بنجاح');
    }
  };

  const refreshDbSummary = async () => {
    if (!authUser.isAuthenticated) return;
    const res = await authFetch('/api/admin/db-summary');
    if (res.ok) setDbSummary(await res.json());
  };

  const refreshVisitorAnalytics = useCallback(async () => {
    if (!authUser.isAuthenticated) return;
    const res = await authFetch('/api/admin/analytics/visitors');
    if (res.ok) setVisitorAnalytics(await res.json());
  }, [authFetch, authUser.isAuthenticated]);

  const verifyGoogleIntegration = async (): Promise<GoogleVerifyResult | null> => {
    if (!authUser.isAuthenticated) return null;
    const res = await authFetch('/api/admin/google/verify', { method: 'POST' });
    if (!res.ok) {
      showToast('تعذر التحقق من إعدادات جوجل', 'error');
      return null;
    }
    const data = await res.json();
    if (data.settings) setSystemSettings((prev) => ({ ...prev, ...data.settings }));
    const result: GoogleVerifyResult = {
      ok: Boolean(data.ok),
      overallStatus: data.overallStatus,
      verifiedAt: data.verifiedAt,
      origin: data.origin,
      sitemapUrlsCount: data.sitemapUrlsCount,
      checks: data.checks || [],
    };
    setGoogleVerifyResult(result);
    showToast(result.ok ? 'اكتمل التحقق من ربط جوجل وملفات SEO بنجاح' : 'توجد ملاحظات تحتاج مراجعة في التحقق', result.ok ? 'success' : 'error');
    return result;
  };

  const downloadPostgresMigration = async () => {
    if (!authUser.isAuthenticated) return;
    const fpHeaders = getFingerprintHeaders();
    const res = await fetch('/api/admin/postgres-migration', {
      credentials: 'include',
      headers: {
        ...fpHeaders,
        ...(authToken && authToken !== 'cookie-session' ? { Authorization: `Bearer ${authToken}` } : {}),
      },
    });
    if (!res.ok) {
      showToast('ليس لديك صلاحية تحميل ملف الترحيل', 'error');
      return;
    }
    const sql = await res.text();
    const blob = new Blob([sql], { type: 'application/sql;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'postgres_migration.sql';
    a.click();
    URL.revokeObjectURL(url);
    showToast('تم تحميل ملف ترحيل PostgreSQL بنجاح');
  };

  const applyAuthenticatedResponse = (data: {
    token?: string;
    session?: CurrentSessionInfo;
    user: {
      id: string;
      name: string;
      email: string;
      role: string;
      roleCode: string;
      permissions: string[];
      homePath?: string;
      twoFactorEnabled: boolean;
    };
  }) => {
    const homePath = data.user.homePath || getDashboardRouteForRole(data.user.roleCode);
    setAuthToken(data.token || 'cookie-session');
    setCurrentSession(data.session || null);
    setAuthUser((prev) => ({
      ...prev,
      ...data.user,
      homePath,
      isAuthenticated: true,
    }));
    return homePath;
  };

  const setupAdmin = async (name: string, email: string, password: string) => {
    const res = await authFetch('/api/auth/setup', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    });
    const data = await res.json();
    if (!res.ok) return { ok: false, error: data.error || 'تعذر إتمام الإعداد.' };
    const homePath = applyAuthenticatedResponse(data);
    setAuthStatus((prev) => ({
      ...prev,
      claimed: true,
      adminHint: { email: data.user.email, name: data.user.name, role: data.user.role, roleCode: data.user.roleCode },
    }));
    showToast('تم إعداد حساب المدير وتشفير البيانات بنجاح');
    return { ok: true, homePath };
  };

  const authenticateAdmin = async (email: string, password: string) => {
    const res = await authFetch('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) return { ok: false, error: data.error || 'بيانات الدخول غير صحيحة.' };
    const homePath = applyAuthenticatedResponse(data);
    showToast(`مرحباً ${data.user.name} · تم توجيهك حسب صلاحياتك`);
    return { ok: true, homePath };
  };

  const registerAccount = async (name: string, email: string, password: string, acceptedTerms = true) => {
    const res = await authFetch('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password, acceptedTerms }),
    });
    const data = await res.json();
    if (!res.ok) return { ok: false, error: data.error || 'تعذر إنشاء الحساب.' };
    setAuthUser((prev) => ({ ...prev, id: data.id || prev.id, name, email, role: 'مستخدم مسجل', roleCode: 'REGISTERED_USER' }));
    showToast('تم إنشاء الحساب وتوثيق الموافقة على الشروط وإرساله لمرحلة التفعيل');
    return { ok: true };
  };

  const activateRegisteredAccount = async (email: string) => {
    const res = await authFetch('/api/auth/activate', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
    const data = await res.json();
    if (!res.ok) return { ok: false, error: data.error || 'تعذر تفعيل الحساب.' };
    const homePath = applyAuthenticatedResponse(data);
    showToast('تم تفعيل الحساب وبدء جلستك الآمنة');
    return { ok: true, homePath };
  };

  const setUserCredentials = async (id: string, password: string) => {
    const res = await authFetch(`/api/admin/users/${encodeURIComponent(id)}/credentials`, {
      method: 'POST',
      body: JSON.stringify({ password }),
    });
    const data = await res.json();
    if (!res.ok) return { ok: false, error: data.error || 'تعذر حفظ كلمة المرور.' };
    showToast('تم حفظ كلمة مرور الدخول للمستخدم');
    return { ok: true };
  };

  const toggleTheme = () => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));

  const loginUser = (email: string, name?: string) => {
    setAuthUser((prev) => ({ ...prev, email, name: name || prev.name }));
  };

  const logoutUser = useCallback(async () => {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          ...getFingerprintHeaders(),
          ...(authToken && authToken !== 'cookie-session' ? { Authorization: `Bearer ${authToken}` } : {}),
        },
      });
    } catch {
      // ignore network error during logout
    }
    setAuthToken(null);
    setCurrentSession(null);
    setAuthUser((prev) => ({
      ...prev,
      isAuthenticated: false,
      permissions: [],
    }));
    clearAdminData();
  }, [authToken, clearAdminData]);

  const updateProfile = (data: { name: string; email: string; twoFactorEnabled: boolean }) => {
    setAuthUser((prev) => ({ ...prev, ...data }));
    authFetch('/api/admin/profile', { method: 'PATCH', body: JSON.stringify(data) }).then((r) => {
      if (r.ok) showToast('تم حفظ بيانات الملف الشخصي في قاعدة البيانات');
    });
  };

  const addUser = (user: Omit<AdminUser, 'id' | 'lastLogin' | 'createdAt'> & { password?: string }) => {
    const tempId = `usr-${Math.floor(200 + Math.random() * 7999)}`;
    const optimistic: AdminUser = {
      ...user,
      id: tempId,
      lastLogin: 'لم يسجل الدخول بعد',
      createdAt: new Date().toISOString().slice(0, 10),
      createdBy: authUser.id,
    };
    setUsers((prev) => [optimistic, ...prev]);
    authFetch('/api/admin/users', { method: 'POST', body: JSON.stringify(user) })
      .then((r) => (r.ok ? r.json() : null))
      .then((created) => {
        if (created?.id) {
          setUsers((prev) =>
            prev.map((u) =>
              u.id === tempId
                ? { ...u, id: created.id, createdAt: created.createdAt || u.createdAt, createdBy: created.createdBy, roleCode: created.roleCode }
                : u
            )
          );
          showToast('تم إنشاء المستخدم وحفظه في قاعدة البيانات');
        }
      });
    return tempId;
  };

  const updateUserStatus = (id: string, status: AdminUser['status']) => {
    const nowIso = new Date().toISOString().slice(0, 19).replace('T', ' ');
    setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, status, updatedBy: authUser.id, updatedAt: nowIso } : u)));
    authFetch(`/api/admin/users/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }).then((r) => {
      if (r.ok) showToast(`تم تحديث حالة المستخدم إلى: ${status}`);
      else showToast('ليس لديك صلاحية تعديل حالة المستخدم', 'error');
    });
  };

  const updateUserDetails = (id: string, role: string, department: string) => {
    const nowIso = new Date().toISOString().slice(0, 19).replace('T', ' ');
    setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, role, department, updatedBy: authUser.id, updatedAt: nowIso } : u)));
    authFetch(`/api/admin/users/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify({ role, department }),
    }).then((r) => {
      if (r.ok) showToast('تم تحديث دور وقسم المستخدم');
      else showToast('ليس لديك صلاحية تعديل بيانات المستخدم', 'error');
    });
  };

  const deleteUser = (id: string) => {
    authFetch(`/api/admin/users/${encodeURIComponent(id)}`, { method: 'DELETE' }).then(async (r) => {
      if (r.ok) {
        setUsers((prev) => prev.filter((u) => u.id !== id));
        showToast('تم أرشفة/حذف المستخدم وتوثيق تاريخ الحذف ورقم المنفذ');
      } else {
        const err = await r.json().catch(() => ({}));
        showToast(err.error || 'تعذر حذف المستخدم', 'error');
      }
    });
  };

  const addRole = (role: Omit<RoleItem, 'id'>) => {
    const id = `role-${Date.now()}`;
    setRoles((prev) => [{ ...role, id, createdBy: authUser.id, createdAt: new Date().toISOString().slice(0, 10) }, ...prev]);
    authFetch('/api/admin/roles', { method: 'POST', body: JSON.stringify(role) }).then((r) => {
      if (r.ok) showToast('تم إضافة الدور الوظيفي');
      else showToast('ليس لديك صلاحية إضافة دور', 'error');
    });
  };

  const togglePermission = (permKey: string, roleIndex: number) => {
    const key = `${permKey}-${roleIndex}`;
    const next = !permissionMatrix[key];
    setPermissionMatrix((prev) => ({ ...prev, [key]: next }));
    authFetch('/api/admin/permissions', {
      method: 'PUT',
      body: JSON.stringify({ permKey, roleIndex, granted: next }),
    }).then((r) => {
      if (r.ok) showToast('تم تحديث مصفوفة الصلاحيات');
      else showToast('ليس لديك صلاحية تعديل الصلاحيات', 'error');
    });
  };

  const addDepartment = (dept: Omit<DepartmentItem, 'id'>) => {
    const id = `dep-${Date.now()}`;
    setDepartments((prev) => [{ ...dept, id, createdBy: authUser.id, createdAt: new Date().toISOString().slice(0, 10) }, ...prev]);
    authFetch('/api/admin/departments', { method: 'POST', body: JSON.stringify(dept) }).then((r) => {
      if (r.ok) showToast('تم إنشاء القسم الجديد');
    });
  };

  const addTeam = (team: Omit<TeamItem, 'id'>) => {
    const id = `tm-${Date.now()}`;
    setTeams((prev) => [{ ...team, id, createdBy: authUser.id, createdAt: new Date().toISOString().slice(0, 10) }, ...prev]);
    authFetch('/api/admin/teams', { method: 'POST', body: JSON.stringify(team) }).then((r) => {
      if (r.ok) showToast('تم تشكيل الفريق بنجاح');
    });
  };

  const markInvoicePaid = (id: string) => {
    const nowIso = new Date().toISOString().slice(0, 19).replace('T', ' ');
    setInvoices((prev) => prev.map((inv) => (inv.id === id ? { ...inv, status: 'مدفوعة', updatedBy: authUser.id, updatedAt: nowIso } : inv)));
    authFetch(`/api/admin/invoices/${encodeURIComponent(id)}/pay`, { method: 'PATCH' }).then((r) => {
      if (r.ok) {
        fetchAdminState(authToken === 'cookie-session' ? null : authToken);
        showToast('تم تأكيد تحصيل الفاتورة وقيد المعاملة المالية');
      } else {
        showToast('ليس لديك صلاحية تحصيل الفواتير', 'error');
      }
    });
  };

  const addContentEntry = (entry: Omit<ContentEntry, 'id' | 'updatedAt' | 'views'>) => {
    setContentEntries((prev) => [
      { ...entry, id: `cnt-${Date.now()}`, updatedAt: new Date().toISOString().slice(0, 10), views: 0, createdBy: authUser.id, createdAt: new Date().toISOString().slice(0, 10) },
      ...prev,
    ]);
    authFetch('/api/admin/content', { method: 'POST', body: JSON.stringify(entry) }).then((r) => {
      if (r.ok) showToast('تم حفظ ونشر المحتوى');
    });
  };

  const deleteContentEntry = (id: string) => {
    setContentEntries((prev) => prev.filter((c) => c.id !== id));
    authFetch(`/api/admin/content/${encodeURIComponent(id)}`, { method: 'DELETE' }).then((r) => {
      if (r.ok) showToast('تم حذف المحتوى وتوثيق تاريخ الحذف');
    });
  };

  const addCategory = (name: string) => {
    authFetch('/api/admin/categories', { method: 'POST', body: JSON.stringify({ name }) })
      .then((r) => (r.ok ? r.json() : null))
      .then((res) => {
        if (res?.id) {
          setCategories((prev) => [...prev, { id: res.id, name, slug: res.slug, count: 0, createdBy: res.createdBy, createdAt: res.createdAt }]);
          showToast('تم إضافة التصنيف');
        }
      });
  };

  const addFile = (name: string, folder: string) => {
    authFetch('/api/admin/files', { method: 'POST', body: JSON.stringify({ name, folder, size: '310 KB' }) })
      .then((r) => (r.ok ? r.json() : null))
      .then((res) => {
        if (res?.id) {
          setFiles((prev) => [{ id: res.id, name, size: '310 KB', folder, date: res.date, createdBy: res.createdBy, createdAt: res.createdAt }, ...prev]);
          showToast('تم تسجيل الملف في قاعدة البيانات');
        }
      });
  };

  const deleteFile = (id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
    authFetch(`/api/admin/files/${encodeURIComponent(id)}`, { method: 'DELETE' }).then((r) => {
      if (r.ok) showToast('تم حذف الملف وتوثيق المنفذ والتاريخ');
    });
  };

  const sendNotification = (item: Omit<NotificationItem, 'id' | 'sentAt' | 'readRate'>) => {
    setNotifications((prev) => [
      {
        ...item,
        id: `ntf-${Date.now()}`,
        sentAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
        readRate: '100% (مرسل الآن)',
        createdBy: authUser.id,
      },
      ...prev,
    ]);
    authFetch('/api/admin/notifications', { method: 'POST', body: JSON.stringify(item) }).then((r) => {
      if (r.ok) showToast('تم بث الإشعار بنجاح');
    });
  };

  const replyToMessage = (id: string, reply: string) => {
    setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, replies: [...m.replies, reply], updatedBy: authUser.id } : m)));
    authFetch(`/api/admin/messages/${encodeURIComponent(id)}/reply`, {
      method: 'POST',
      body: JSON.stringify({ reply }),
    }).then((r) => {
      if (r.ok) showToast('تم إرسال وحفظ الرد');
    });
  };

  const revokeSession = (id: string) => {
    authFetch(`/api/admin/sessions/${encodeURIComponent(id)}`, { method: 'DELETE' }).then(async (r) => {
      if (r.ok) {
        setSessions((prev) => prev.filter((s) => s.id !== id));
        showToast('تم إنهاء الجلسة عن بُعد وتوثيق الإجراء');
      } else {
        const err = await r.json().catch(() => ({}));
        showToast(err.error || 'تعذر إنهاء الجلسة', 'error');
      }
    });
  };

  const createBackup = (label: string) => {
    setBackups((prev) => [
      {
        id: `bkp-${Date.now()}`,
        label,
        size: '4.85 GB',
        type: 'يدوي',
        encryption: 'AES-256-GCM',
        createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
        status: 'مكتمل',
        createdBy: authUser.id,
      },
      ...prev,
    ]);
    authFetch('/api/admin/backups', { method: 'POST', body: JSON.stringify({ label }) }).then((r) => {
      if (r.ok) showToast('تم إنشاء نسخة احتياطية مشفرة');
    });
  };

  const toggleLanguage = (code: string) => {
    setLanguages((prev) => prev.map((l) => (l.code === code ? { ...l, active: !l.active } : l)));
    authFetch(`/api/admin/languages/${encodeURIComponent(code)}/toggle`, { method: 'PATCH' }).then((r) => {
      if (r.ok) showToast('تم تحديث حالة اللغة');
    });
  };

  const toggleIntegration = (id: string) => {
    setIntegrations((prev) => prev.map((i) => (i.id === id ? { ...i, active: !i.active } : i)));
    authFetch(`/api/admin/integrations/${encodeURIComponent(id)}/toggle`, { method: 'PATCH' }).then((r) => {
      if (r.ok) showToast('تم تحديث حالة التكامل');
    });
  };

  const rotateApiKey = async () => {
    const res = await authFetch('/api/admin/integrations/rotate-key', { method: 'POST' });
    if (res.ok) {
      const data = await res.json();
      setSystemSettings((prev) => ({ ...prev, apiKeyPrefix: data.apiKeyPrefix }));
      showToast('تم تدوير مفتاح API الرئيسي بنجاح');
    }
  };

  const addSupportTicket = (ticket: Omit<SupportTicket, 'id' | 'updatedAt'>) => {
    setSupportTickets((prev) => [
      { ...ticket, id: `TCK-${Math.floor(4100 + Math.random() * 899)}`, updatedAt: 'الآن', createdBy: authUser.id },
      ...prev,
    ]);
    authFetch('/api/admin/support', { method: 'POST', body: JSON.stringify(ticket) }).then((r) => {
      if (r.ok) showToast('تم فتح تذكرة الدعم الفني');
    });
  };

  const updateTicketStatus = (id: string, status: SupportTicket['status']) => {
    setSupportTickets((prev) => prev.map((t) => (t.id === id ? { ...t, status, updatedAt: 'الآن', updatedBy: authUser.id } : t)));
    authFetch(`/api/admin/support/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }).then((r) => {
      if (r.ok) showToast('تم تحديث حالة التذكرة');
    });
  };

  const addEmailProvider = (provider: Omit<EmailProvider, 'id' | 'usedToday'>) => {
    setEmailProviders((prev) => [...prev, { ...provider, id: `prv-${Date.now()}`, usedToday: 0, createdBy: authUser.id }]);
    authFetch('/api/admin/email/providers', { method: 'POST', body: JSON.stringify(provider) }).then((r) => {
      if (r.ok) showToast('تمت إضافة مزود البريد');
    });
  };

  const toggleProviderStatus = (id: string) => {
    setEmailProviders((prev) =>
      prev.map((p) => (p.id === id ? { ...p, status: p.status === 'متصل' ? 'معطل' : 'متصل', updatedBy: authUser.id } : p))
    );
    authFetch(`/api/admin/email/providers/${encodeURIComponent(id)}/toggle`, { method: 'PATCH' }).then((r) => {
      if (r.ok) showToast('تم تحديث حالة مزود البريد');
    });
  };

  const runEmailConnectionTest = async (recipient: string): Promise<string[]> => {
    const res = await authFetch('/api/admin/email/test-connection', {
      method: 'POST',
      body: JSON.stringify({ recipient }),
    });
    if (!res.ok) return ['Error: failed to execute SMTP test.'];
    const data = await res.json();
    fetchAdminState(authToken === 'cookie-session' ? null : authToken);
    showToast('تم تنفيذ فحص الاتصال وتسجيل النتيجة في السجل');
    return data.steps || [];
  };

  const addEmailTemplate = (tpl: Omit<EmailTemplate, 'id' | 'updatedAt'>) => {
    const id = `tpl-${Date.now()}`;
    setEmailTemplates((prev) => [{ ...tpl, id, updatedAt: new Date().toISOString().slice(0, 10), createdBy: authUser.id }, ...prev]);
    authFetch('/api/admin/email/templates', { method: 'POST', body: JSON.stringify(tpl) }).then((r) => {
      if (r.ok) showToast('تم إنشاء قالب البريد');
    });
    return id;
  };

  const updateEmailTemplate = (id: string, updates: Partial<EmailTemplate>) => {
    setEmailTemplates((prev) =>
      prev.map((t) =>
        t.id === id ? { ...t, ...updates, updatedAt: new Date().toISOString().slice(0, 10), updatedBy: authUser.id } : t
      )
    );
    authFetch(`/api/admin/email/templates/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
  };

  const addEmailCampaign = (camp: Omit<EmailCampaign, 'id' | 'sentCount' | 'openRate' | 'clickRate'>) => {
    setEmailCampaigns((prev) => [
      {
        ...camp,
        id: `cmp-${Date.now()}`,
        sentCount: camp.status === 'قيد الإرسال' ? 1200 : 0,
        openRate: camp.status === 'قيد الإرسال' ? '34.0%' : '—',
        clickRate: camp.status === 'قيد الإرسال' ? '11.4%' : '—',
        createdBy: authUser.id,
      },
      ...prev,
    ]);
    authFetch('/api/admin/email/campaigns', { method: 'POST', body: JSON.stringify(camp) }).then((r) => {
      if (r.ok) showToast('تم إنشاء الحملة البريدية');
    });
  };

  const addEmailList = (list: Omit<EmailList, 'id' | 'updatedAt'>) => {
    setEmailLists((prev) => [
      { ...list, id: `lst-${Date.now()}`, updatedAt: new Date().toISOString().slice(0, 10), createdBy: authUser.id },
      ...prev,
    ]);
    authFetch('/api/admin/email/lists', { method: 'POST', body: JSON.stringify(list) }).then((r) => {
      if (r.ok) showToast('تم إنشاء قائمة الاشتراك');
    });
  };

  const addEmailRecipient = async (name: string, email: string, list: string) => {
    const res = await authFetch('/api/admin/email/recipients', {
      method: 'POST',
      body: JSON.stringify({ name, email, list }),
    });
    const data = await res.json();
    if (!res.ok) return { ok: false, error: data.error };
    setEmailRecipients((prev) => [{ id: data.id, name, email, list, status: 'مشترك نشط', createdBy: data.createdBy }, ...prev]);
    showToast('تمت إضافة المستلم بنجاح');
    return { ok: true };
  };

  const addSuppression = (entry: Omit<SuppressionEntry, 'id' | 'addedAt'>) => {
    setSuppressions((prev) => [
      { ...entry, id: `sup-${Date.now()}`, addedAt: new Date().toISOString().slice(0, 10), createdBy: authUser.id },
      ...prev,
    ]);
    authFetch('/api/admin/email/suppressions', { method: 'POST', body: JSON.stringify(entry) }).then((r) => {
      if (r.ok) showToast('تمت إضافة البريد إلى قائمة الاستبعاد');
    });
  };

  const removeSuppression = (id: string) => {
    setSuppressions((prev) => prev.filter((s) => s.id !== id));
    authFetch(`/api/admin/email/suppressions/${encodeURIComponent(id)}`, { method: 'DELETE' }).then((r) => {
      if (r.ok) showToast('تمت إزالة البريد من قائمة الاستبعاد وتوثيق المنفذ');
    });
  };

  const updateSystemSettings = (patch: Partial<AppState['systemSettings']>) => {
    setSystemSettings((prev) => ({ ...prev, ...patch }));
    authFetch('/api/admin/settings', { method: 'PATCH', body: JSON.stringify(patch) }).then((r) => {
      if (r.ok) showToast('تم تحديث إعدادات النظام');
    });
  };

  return (
    <AppContext.Provider
      value={{
        theme,
        toggleTheme,
        isCommandOpen,
        setCommandOpen,
        toast,
        showToast,
        dismissToast,
        adminLoading,
        adminHydrated,
        dbInfo,
        dbSummary,
        refreshDbSummary,
        downloadPostgresMigration,
        visitorAnalytics,
        refreshVisitorAnalytics,
        googleVerifyResult,
        verifyGoogleIntegration,
        cookieConsent,
        acceptCookies,
        authStatus,
        authToken,
        currentSession,
        authUser,
        hasPermission,
        setupAdmin,
        authenticateAdmin,
        registerAccount,
        activateRegisteredAccount,
        setUserCredentials,
        loginUser,
        logoutUser,
        updateProfile,
        users,
        addUser,
        updateUserStatus,
        updateUserDetails,
        deleteUser,
        roles,
        addRole,
        permissionMatrix,
        togglePermission,
        departments,
        addDepartment,
        teams,
        addTeam,
        subscriptions,
        payments,
        invoices,
        markInvoicePaid,
        transactions,
        contentEntries,
        addContentEntry,
        deleteContentEntry,
        categories,
        addCategory,
        files,
        addFile,
        deleteFile,
        notifications,
        sendNotification,
        messages,
        replyToMessage,
        activityLogs,
        auditLogs,
        sessions,
        revokeSession,
        backups,
        createBackup,
        languages,
        toggleLanguage,
        integrations,
        toggleIntegration,
        rotateApiKey,
        supportTickets,
        addSupportTicket,
        updateTicketStatus,
        emailProviders,
        addEmailProvider,
        toggleProviderStatus,
        runEmailConnectionTest,
        emailTemplates,
        addEmailTemplate,
        updateEmailTemplate,
        emailCampaigns,
        addEmailCampaign,
        emailLists,
        addEmailList,
        emailRecipients,
        addEmailRecipient,
        emailLogs,
        emailBounces,
        suppressions,
        addSuppression,
        removeSuppression,
        systemSettings,
        updateSystemSettings,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
