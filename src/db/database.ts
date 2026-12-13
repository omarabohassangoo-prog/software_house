import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const DB_DIR = path.resolve(process.cwd(), 'database');

function resolveSafeSqlitePath(): string {
  fs.mkdirSync(DB_DIR, { recursive: true });
  const requested = process.env.SQLITE_PATH || path.join(DB_DIR, 'mihwar.sqlite');
  const resolved = path.resolve(process.cwd(), requested);
  if (!resolved.startsWith(DB_DIR + path.sep)) {
    throw new Error('SQLITE_PATH must remain inside the project database directory.');
  }
  return resolved;
}

export const ACTIVE_DB_DRIVER = (process.env.DB_DRIVER || 'sqlite').toLowerCase();
export const SQLITE_FILE_PATH = resolveSafeSqlitePath();

let dbInstance: DatabaseSync | null = null;

const ROLE_NAME_TO_CODE: Record<string, string> = {
  'مدير النظام العام': 'SUPER_ADMIN',
  'مشرف خدمة البريد': 'EMAIL_ADMIN',
  'مدير الفوترة والمالية': 'FINANCE_LEAD',
  'مراقب التدقيق الأمني': 'SECURITY_AUDITOR',
  'مراقب أمني': 'SECURITY_AUDITOR',
  'محرر المحتوى والتقارير': 'CONTENT_EDITOR',
  'مستخدم مسجل': 'REGISTERED_USER',
};

export function resolveRoleCode(roleName: string): string {
  return ROLE_NAME_TO_CODE[roleName] || 'REGISTERED_USER';
}

export function getDb(): DatabaseSync {
  if (dbInstance) return dbInstance;

  if (ACTIVE_DB_DRIVER === 'postgres') {
    if (!process.env.DATABASE_URL) {
      throw new Error('DATABASE_URL is required when DB_DRIVER=postgres.');
    }
    throw new Error(
      'PostgreSQL driver selected: install pg/drizzle-orm and apply database/postgres_migration.sql.'
    );
  }

  const db = new DatabaseSync(SQLITE_FILE_PATH);
  const schemaPath = path.join(DB_DIR, 'schema.sql');
  const schemaSql = fs.readFileSync(schemaPath, 'utf8');
  db.exec(schemaSql);
  ensureColumnMigrations(db);
  seedInitialRecords(db);
  backfillAttributionMetadata(db);
  dbInstance = db;
  return db;
}

function ensureColumnMigrations(db: DatabaseSync): void {
  const columnMap: Record<string, [string, string][]> = {
    auth_credentials: [
      ['user_id', 'TEXT'],
      ['role_code', "TEXT NOT NULL DEFAULT 'SUPER_ADMIN'"],
      ['created_by', 'TEXT'],
      ['updated_by', 'TEXT'],
      ['updated_at', 'TEXT'],
      ['deleted_by', 'TEXT'],
      ['deleted_at', 'TEXT'],
    ],
    users: [
      ['role_code', "TEXT NOT NULL DEFAULT 'REGISTERED_USER'"],
      ['created_by', 'TEXT'],
      ['updated_by', 'TEXT'],
      ['updated_at', 'TEXT'],
      ['deleted_by', 'TEXT'],
      ['deleted_at', 'TEXT'],
    ],
    roles: [
      ['created_by', 'TEXT'],
      ['created_at', 'TEXT'],
      ['updated_by', 'TEXT'],
      ['updated_at', 'TEXT'],
      ['deleted_by', 'TEXT'],
      ['deleted_at', 'TEXT'],
    ],
    permission_matrix: [
      ['updated_by', 'TEXT'],
      ['updated_at', 'TEXT'],
    ],
    departments: [
      ['created_by', 'TEXT'],
      ['created_at', 'TEXT'],
      ['updated_by', 'TEXT'],
      ['updated_at', 'TEXT'],
      ['deleted_by', 'TEXT'],
      ['deleted_at', 'TEXT'],
    ],
    teams: [
      ['created_by', 'TEXT'],
      ['created_at', 'TEXT'],
      ['updated_by', 'TEXT'],
      ['updated_at', 'TEXT'],
      ['deleted_by', 'TEXT'],
      ['deleted_at', 'TEXT'],
    ],
    subscriptions: [
      ['owner_user_id', 'TEXT'],
      ['created_by', 'TEXT'],
      ['created_at', 'TEXT'],
      ['updated_by', 'TEXT'],
      ['updated_at', 'TEXT'],
      ['deleted_by', 'TEXT'],
      ['deleted_at', 'TEXT'],
    ],
    payments: [
      ['owner_user_id', 'TEXT'],
      ['created_by', 'TEXT'],
      ['created_at', 'TEXT'],
      ['updated_by', 'TEXT'],
      ['updated_at', 'TEXT'],
      ['deleted_by', 'TEXT'],
      ['deleted_at', 'TEXT'],
    ],
    invoices: [
      ['owner_user_id', 'TEXT'],
      ['created_by', 'TEXT'],
      ['created_at', 'TEXT'],
      ['updated_by', 'TEXT'],
      ['updated_at', 'TEXT'],
      ['deleted_by', 'TEXT'],
      ['deleted_at', 'TEXT'],
    ],
    transactions: [
      ['owner_user_id', 'TEXT'],
      ['created_by', 'TEXT'],
      ['created_at', 'TEXT'],
      ['updated_by', 'TEXT'],
      ['updated_at', 'TEXT'],
      ['deleted_by', 'TEXT'],
      ['deleted_at', 'TEXT'],
    ],
    content_entries: [
      ['owner_user_id', 'TEXT'],
      ['created_by', 'TEXT'],
      ['created_at', 'TEXT'],
      ['updated_by', 'TEXT'],
      ['deleted_by', 'TEXT'],
      ['deleted_at', 'TEXT'],
    ],
    categories: [
      ['created_by', 'TEXT'],
      ['created_at', 'TEXT'],
      ['updated_by', 'TEXT'],
      ['updated_at', 'TEXT'],
      ['deleted_by', 'TEXT'],
      ['deleted_at', 'TEXT'],
    ],
    files: [
      ['owner_user_id', 'TEXT'],
      ['created_by', 'TEXT'],
      ['created_at', 'TEXT'],
      ['updated_by', 'TEXT'],
      ['updated_at', 'TEXT'],
      ['deleted_by', 'TEXT'],
      ['deleted_at', 'TEXT'],
    ],
    notifications: [
      ['target_user_id', 'TEXT'],
      ['target_role', 'TEXT'],
      ['created_by', 'TEXT'],
      ['created_at', 'TEXT'],
      ['updated_by', 'TEXT'],
      ['updated_at', 'TEXT'],
      ['deleted_by', 'TEXT'],
      ['deleted_at', 'TEXT'],
    ],
    messages: [
      ['owner_user_id', 'TEXT'],
      ['created_by', 'TEXT'],
      ['created_at', 'TEXT'],
      ['updated_by', 'TEXT'],
      ['updated_at', 'TEXT'],
      ['deleted_by', 'TEXT'],
      ['deleted_at', 'TEXT'],
    ],
    activity_logs: [
      ['actor_user_id', 'TEXT'],
      ['fingerprint_hash', 'TEXT'],
    ],
    audit_logs: [
      ['actor_user_id', 'TEXT'],
      ['fingerprint_hash', 'TEXT'],
    ],
    sessions: [
      ['user_id', 'TEXT'],
      ['role_code', "TEXT DEFAULT 'SUPER_ADMIN'"],
      ['fingerprint_hash', 'TEXT'],
      ['user_agent', 'TEXT'],
      ['accept_language', 'TEXT'],
      ['timezone', 'TEXT'],
      ['screen_info', 'TEXT'],
      ['expires_at', 'TEXT'],
      ['revoked_at', 'TEXT'],
      ['created_by', 'TEXT'],
      ['created_at', 'TEXT'],
      ['updated_by', 'TEXT'],
      ['updated_at', 'TEXT'],
      ['deleted_by', 'TEXT'],
      ['deleted_at', 'TEXT'],
    ],
    backups: [
      ['created_by', 'TEXT'],
      ['updated_by', 'TEXT'],
      ['updated_at', 'TEXT'],
      ['deleted_by', 'TEXT'],
      ['deleted_at', 'TEXT'],
    ],
    languages: [
      ['updated_by', 'TEXT'],
      ['updated_at', 'TEXT'],
    ],
    integrations: [
      ['updated_by', 'TEXT'],
      ['updated_at', 'TEXT'],
    ],
    support_tickets: [
      ['owner_user_id', 'TEXT'],
      ['created_by', 'TEXT'],
      ['created_at', 'TEXT'],
      ['updated_by', 'TEXT'],
      ['deleted_by', 'TEXT'],
      ['deleted_at', 'TEXT'],
    ],
    email_providers: [
      ['created_by', 'TEXT'],
      ['created_at', 'TEXT'],
      ['updated_by', 'TEXT'],
      ['updated_at', 'TEXT'],
      ['deleted_by', 'TEXT'],
      ['deleted_at', 'TEXT'],
    ],
    email_templates: [
      ['created_by', 'TEXT'],
      ['created_at', 'TEXT'],
      ['updated_by', 'TEXT'],
      ['deleted_by', 'TEXT'],
      ['deleted_at', 'TEXT'],
    ],
    email_campaigns: [
      ['created_by', 'TEXT'],
      ['created_at', 'TEXT'],
      ['updated_by', 'TEXT'],
      ['updated_at', 'TEXT'],
      ['deleted_by', 'TEXT'],
      ['deleted_at', 'TEXT'],
    ],
    email_lists: [
      ['created_by', 'TEXT'],
      ['created_at', 'TEXT'],
      ['updated_by', 'TEXT'],
      ['deleted_by', 'TEXT'],
      ['deleted_at', 'TEXT'],
    ],
    email_recipients: [
      ['created_by', 'TEXT'],
      ['created_at', 'TEXT'],
      ['updated_by', 'TEXT'],
      ['updated_at', 'TEXT'],
      ['deleted_by', 'TEXT'],
      ['deleted_at', 'TEXT'],
    ],
    email_logs: [['created_by', 'TEXT']],
    suppressions: [
      ['created_by', 'TEXT'],
      ['created_at', 'TEXT'],
      ['updated_by', 'TEXT'],
      ['updated_at', 'TEXT'],
      ['deleted_by', 'TEXT'],
      ['deleted_at', 'TEXT'],
    ],
    system_settings: [
      ['updated_by', 'TEXT'],
      ['updated_at', 'TEXT'],
    ],
  };

  for (const [table, cols] of Object.entries(columnMap)) {
    const existing = db.prepare(`PRAGMA table_info(${table})`).all() as { name: string }[];
    const existingNames = new Set(existing.map((c) => c.name));
    for (const [colName, colDef] of cols) {
      if (!existingNames.has(colName)) {
        db.exec(`ALTER TABLE ${table} ADD COLUMN ${colName} ${colDef}`);
      }
    }
  }
}

function seedIfEmpty(db: DatabaseSync, tableName: string, fn: () => void): void {
  const allowedTables = new Set([
    'users',
    'roles',
    'permission_matrix',
    'departments',
    'teams',
    'subscriptions',
    'payments',
    'invoices',
    'transactions',
    'content_entries',
    'categories',
    'files',
    'notifications',
    'messages',
    'activity_logs',
    'audit_logs',
    'sessions',
    'backups',
    'languages',
    'integrations',
    'support_tickets',
    'email_providers',
    'email_templates',
    'email_campaigns',
    'email_lists',
    'email_recipients',
    'email_logs',
    'email_bounces',
    'suppressions',
    'system_settings',
  ]);
  if (!allowedTables.has(tableName)) return;
  const row = db.prepare(`SELECT COUNT(*) AS count FROM ${tableName}`).get() as { count: number };
  if (row.count === 0) fn();
}

function seedInitialRecords(db: DatabaseSync): void {
  seedIfEmpty(db, 'users', () => {
    const stmt = db.prepare(`
      INSERT INTO users (id, name, email, phone, role, role_code, department, team, status, two_factor, last_login, created_by, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const rows = [
      ['usr-101', 'عبدالله السبيعي', 'a.alsubaie@mihwar.sa', '+966 50 412 8890', 'مدير النظام العام', 'SUPER_ADMIN', 'الهندسة والاعتمادية', 'فريق البنية السحابية', 'نشط', 1, 'منذ 12 دقيقة', 'usr-101', '2025-03-14'],
      ['usr-102', 'نورة الحربي', 'n.alharbi@mihwar.sa', '+966 55 831 2041', 'مشرف خدمة البريد', 'EMAIL_ADMIN', 'منظومة المراسلات', 'فريق التسليم البريدي', 'نشط', 1, 'منذ ساعة', 'usr-101', '2025-06-02'],
      ['usr-103', 'خالد الدوسري', 'k.aldossari@mihwar.sa', '+966 54 119 7732', 'مدير الفوترة والمالية', 'FINANCE_LEAD', 'الإدارة المالية', 'فريق التحصيل والضرائب', 'نشط', 1, 'أمس 17:40', 'usr-101', '2025-08-19'],
      ['usr-104', 'ريم الشهري', 'r.alshehri@mihwar.sa', '+966 56 302 4418', 'محرر المحتوى والتقارير', 'CONTENT_EDITOR', 'المنتج والمحتوى', 'فريق التوثيق', 'نشط', 0, 'منذ يومين', 'usr-101', '2026-11-28'],
      ['usr-105', 'ماجد الغامدي', 'm.alghamdi@mihwar.sa', '+966 53 920 1105', 'مراقب التدقيق الأمني', 'SECURITY_AUDITOR', 'الأمن السيبراني', 'مركز العمليات الأمنية', 'نشط', 1, '2026-12-10', 'usr-101', '2025-01-22'],
      ['usr-106', 'سلمان العتيبي', 'client@mihwar.sa', '+966 55 771 9034', 'مستخدم مسجل', 'REGISTERED_USER', 'العملاء', 'حسابات العملاء', 'نشط', 0, 'منذ 3 ساعات', 'usr-101', '2026-11-15'],
    ];
    for (const r of rows) stmt.run(...r);
  });

  seedIfEmpty(db, 'roles', () => {
    const stmt = db.prepare(`
      INSERT INTO roles (id, name, code, description, users_count, permissions_json, created_by, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const rows = [
      ['role-1', 'مدير النظام العام', 'SUPER_ADMIN', 'صلاحيات كاملة على إعدادات النظام، الأمان، المستخدمين، والفوترة.', 3, JSON.stringify(['users.manage', 'roles.manage', 'billing.invoices', 'email.providers', 'email.campaigns', 'content.manage', 'security.audit']), 'usr-101', '2025-03-14'],
      ['role-2', 'مشرف خدمة البريد', 'EMAIL_ADMIN', 'إدارة مزودي SMTP، القوالب، الحملات، وقوائم الاستبعاد.', 6, JSON.stringify(['email.providers', 'email.templates', 'email.campaigns', 'email.logs']), 'usr-101', '2025-03-14'],
      ['role-3', 'مدير الفوترة والمالية', 'FINANCE_LEAD', 'إصدار الفواتير، متابعة الاشتراكات، ومطابقة المدفوعات.', 4, JSON.stringify(['billing.invoices', 'billing.payments', 'reports.financial']), 'usr-101', '2025-03-14'],
      ['role-4', 'مراقب التدقيق الأمني', 'SECURITY_AUDITOR', 'قراءة سجلات النشاط والتدقيق وإدارة الجلسات النشطة.', 2, JSON.stringify(['security.audit', 'sessions.revoke', 'monitor.read']), 'usr-101', '2025-03-14'],
      ['role-5', 'محرر المحتوى والتقارير', 'CONTENT_EDITOR', 'إدارة المقالات والتصنيفات ومكتبة الملفات.', 3, JSON.stringify(['content.manage', 'files.manage']), 'usr-101', '2025-06-01'],
      ['role-6', 'مستخدم مسجل', 'REGISTERED_USER', 'الوصول إلى الملف الشخصي والفواتير الخاصة وتذاكر الدعم.', 12, JSON.stringify(['profile.self', 'support.self']), 'usr-101', '2025-06-01'],
    ];
    for (const r of rows) stmt.run(...r);
  });

  seedIfEmpty(db, 'permission_matrix', () => {
    const stmt = db.prepare(`INSERT INTO permission_matrix (perm_key, role_index, granted) VALUES (?, ?, ?)`);
    const entries: [string, number, number][] = [
      ['users.manage', 0, 1], ['roles.manage', 0, 1], ['billing.invoices', 0, 1], ['email.providers', 0, 1], ['email.campaigns', 0, 1], ['security.audit', 0, 1],
      ['email.providers', 1, 1], ['email.campaigns', 1, 1],
      ['billing.invoices', 2, 1],
      ['security.audit', 3, 1],
    ];
    for (const e of entries) stmt.run(...e);
  });

  seedIfEmpty(db, 'departments', () => {
    const stmt = db.prepare(`INSERT INTO departments (id, name, manager, members_count, budget, status, created_by, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`);
    const rows = [
      ['dep-1', 'الهندسة والاعتمادية', 'عبدالله السبيعي', 18, '420,000 ر.س', 'نشط', 'usr-101', '2025-03-14'],
      ['dep-2', 'منظومة المراسلات والبريد', 'نورة الحربي', 11, '260,000 ر.س', 'نشط', 'usr-101', '2025-03-14'],
      ['dep-3', 'الإدارة المالية والفوترة', 'خالد الدوسري', 8, '190,000 ر.س', 'نشط', 'usr-101', '2025-03-14'],
      ['dep-4', 'الأمن السيبراني والامتثال', 'سارة القحطاني', 9, '310,000 ر.س', 'نشط', 'usr-101', '2025-03-14'],
    ];
    for (const r of rows) stmt.run(...r);
  });

  seedIfEmpty(db, 'teams', () => {
    const stmt = db.prepare(`INSERT INTO teams (id, name, department, lead, members_count, focus, created_by, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`);
    const rows = [
      ['tm-1', 'فريق البنية السحابية', 'الهندسة والاعتمادية', 'فيصل العتيبي', 7, 'العناقيد الموزعة والتوافر العالي', 'usr-101', '2025-03-14'],
      ['tm-2', 'فريق التسليم البريدي', 'منظومة المراسلات والبريد', 'طارق المنصور', 5, 'جودة الإرسال وإعدادات DMARC', 'usr-101', '2025-03-14'],
      ['tm-3', 'فريق التحصيل والضرائب', 'الإدارة المالية والفوترة', 'خالد الدوسري', 4, 'الفوترة الإلكترونية والاشتراكات', 'usr-103', '2025-03-14'],
      ['tm-4', 'مركز العمليات الأمنية', 'الأمن السيبراني والامتثال', 'سارة القحطاني', 6, 'تحليل الجلسات والتدقيق', 'usr-105', '2025-03-14'],
    ];
    for (const r of rows) stmt.run(...r);
  });

  seedIfEmpty(db, 'subscriptions', () => {
    const stmt = db.prepare(`INSERT INTO subscriptions (id, organization, plan, cycle, amount, status, renewal_date, owner_user_id, created_by, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
    const rows = [
      ['sub-1', 'مصرف الأفق الرقمي', 'الباقة المؤسسية', 'سنوي', 23880, 'ساري', '2027-04-15', 'usr-101', 'usr-103', '2026-04-15'],
      ['sub-2', 'مجموعة مدار اللوجستية', 'باقة الأعمال المتقدمة', 'شهري', 890, 'ساري', '2027-01-01', 'usr-106', 'usr-103', '2026-11-01'],
      ['sub-3', 'منصة ركيزة التعليمية', 'الباقة المؤسسية', 'سنوي', 23880, 'ساري', '2027-02-18', 'usr-101', 'usr-103', '2026-02-18'],
      ['sub-4', 'شركة بناء للتطوير', 'الباقة الأساسية', 'شهري', 290, 'متأخر', '2026-12-05', 'usr-106', 'usr-103', '2026-11-05'],
    ];
    for (const r of rows) stmt.run(...r);
  });

  seedIfEmpty(db, 'payments', () => {
    const stmt = db.prepare(`INSERT INTO payments (id, client, method, date, amount, status, owner_user_id, created_by, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`);
    const rows = [
      ['PAY-9012', 'مصرف الأفق الرقمي', 'حوالة بنكية IBAN', '2026-12-01', 23880, 'مؤكدة', 'usr-101', 'usr-103', '2026-12-01'],
      ['PAY-9011', 'مجموعة مدار اللوجستية', 'بطاقة ائتمانية · 4412', '2026-12-02', 890, 'مؤكدة', 'usr-106', 'usr-103', '2026-12-02'],
      ['PAY-9010', 'شركة بناء للتطوير', 'مدى · 9910', '2026-12-05', 290, 'فشلت المحاولة', 'usr-106', 'usr-103', '2026-12-05'],
    ];
    for (const r of rows) stmt.run(...r);
  });

  seedIfEmpty(db, 'invoices', () => {
    const stmt = db.prepare(`INSERT INTO invoices (id, number, client, issue_date, due_date, amount, tax, status, owner_user_id, created_by, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
    const rows = [
      ['inv-1', 'INV-2026-8841', 'مصرف الأفق الرقمي', '2026-12-01', '2026-12-15', 23880, 3582, 'مدفوعة', 'usr-101', 'usr-103', '2026-12-01'],
      ['inv-2', 'INV-2026-8842', 'مجموعة مدار اللوجستية', '2026-12-02', '2026-12-16', 890, 133.5, 'مدفوعة', 'usr-106', 'usr-103', '2026-12-02'],
      ['inv-3', 'INV-2026-8843', 'شركة بناء للتطوير', '2026-11-25', '2026-12-05', 290, 43.5, 'متأخرة', 'usr-106', 'usr-103', '2026-11-25'],
      ['inv-4', 'INV-2026-8844', 'مؤسسة نبض الطبية', '2026-12-10', '2026-12-24', 890, 133.5, 'قيد الانتظار', 'usr-101', 'usr-103', '2026-12-10'],
    ];
    for (const r of rows) stmt.run(...r);
  });

  seedIfEmpty(db, 'transactions', () => {
    const stmt = db.prepare(`INSERT INTO transactions (id, type, account, amount_display, time, owner_user_id, created_by, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`);
    const rows = [
      ['TXN-55401', 'إيراد اشتراك', 'مصرف الأفق الرقمي', '+27,462.00 ر.س', '2026-12-01 10:12', 'usr-101', 'usr-103', '2026-12-01'],
      ['TXN-55400', 'رسوم بوابة دفع', 'تسوية تلقائية', '-428.50 ر.س', '2026-12-01 10:12', 'usr-103', 'usr-103', '2026-12-01'],
      ['TXN-55399', 'إيراد اشتراك', 'مجموعة مدار اللوجستية', '+1,023.50 ر.س', '2026-12-02 14:05', 'usr-106', 'usr-103', '2026-12-02'],
    ];
    for (const r of rows) stmt.run(...r);
  });

  seedIfEmpty(db, 'content_entries', () => {
    const stmt = db.prepare(`INSERT INTO content_entries (id, title, category, author, status, updated_at, views, owner_user_id, created_by, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
    const rows = [
      ['cnt-1', 'دليل تطبيق سياسات SPF وDKIM وDMARC', 'هندسة البريد', 'طارق المنصور', 'منشور', '2026-11-14', 4820, 'usr-102', 'usr-104', '2026-11-10'],
      ['cnt-2', 'تصميم نظام صلاحيات RBAC قابل للتوسع', 'الأمن والحوكمة', 'سارة القحطاني', 'منشور', '2026-11-02', 3190, 'usr-105', 'usr-104', '2026-11-01'],
      ['cnt-3', 'إدارة نوافذ الصيانة المجدولة وأخطاء النظام', 'البنية التحتية', 'فيصل العتيبي', 'منشور', '2026-10-19', 2650, 'usr-104', 'usr-104', '2026-10-15'],
      ['cnt-4', 'تحديثات معايير الفوترة الإلكترونية للربع الأول', 'المالية والامتثال', 'خالد الدوسري', 'مسودة', '2026-12-11', 0, 'usr-103', 'usr-104', '2026-12-11'],
    ];
    for (const r of rows) stmt.run(...r);
  });

  seedIfEmpty(db, 'categories', () => {
    const stmt = db.prepare(`INSERT INTO categories (id, name, slug, items_count, created_by, created_at) VALUES (?, ?, ?, ?, ?, ?)`);
    const rows = [
      ['cat-1', 'هندسة البريد', 'email-engineering', 14, 'usr-104', '2026-09-01'],
      ['cat-2', 'الأمن والحوكمة', 'security-governance', 9, 'usr-104', '2026-09-01'],
      ['cat-3', 'البنية التحتية', 'infrastructure', 11, 'usr-104', '2026-09-01'],
      ['cat-4', 'المالية والامتثال', 'finance-compliance', 6, 'usr-104', '2026-09-01'],
    ];
    for (const r of rows) stmt.run(...r);
  });

  seedIfEmpty(db, 'files', () => {
    const stmt = db.prepare(`INSERT INTO files (id, name, size, folder, uploaded_at, owner_user_id, created_by, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`);
    const rows = [
      ['f-1', 'sla-enterprise-2026.pdf', '1.8 MB', 'المستندات القانونية', '2026-12-04', 'usr-101', 'usr-101', '2026-12-04'],
      ['f-2', 'dmarc-architecture-diagram.svg', '420 KB', 'المدونة التقنية', '2026-11-18', 'usr-102', 'usr-104', '2026-11-18'],
      ['f-3', 'brand-guidelines-rtl.pdf', '6.4 MB', 'الهوية البصرية', '2026-10-29', 'usr-104', 'usr-104', '2026-10-29'],
    ];
    for (const r of rows) stmt.run(...r);
  });

  seedIfEmpty(db, 'notifications', () => {
    const stmt = db.prepare(`INSERT INTO notifications (id, title, channel, audience, sent_at, read_rate, target_role, created_by, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`);
    const rows = [
      ['ntf-1', 'تذكير بنسخة احتياطية مجدولة الساعة 02:00 صباحاً', 'داخل النظام', 'مديرو الأنظمة', '2026-12-13 06:00', '92%', 'SUPER_ADMIN', 'usr-101', '2026-12-13'],
      ['ntf-2', 'تنبيه: ارتفاع معدل الارتداد في مزود SendGrid', 'تنبيه أمني', 'فريق البريد', '2026-12-12 18:15', '100%', 'EMAIL_ADMIN', 'usr-102', '2026-12-12'],
      ['ntf-3', 'صدور الفواتير الشهرية لدورة ديسمبر 2026', 'بريد إلكتروني', 'عملاء الباقات المدفوعة', '2026-12-01 09:00', '84%', 'ALL', 'usr-103', '2026-12-01'],
    ];
    for (const r of rows) stmt.run(...r);
  });

  seedIfEmpty(db, 'messages', () => {
    const stmt = db.prepare(`INSERT INTO messages (id, sender, subject, time, body, replies_json, owner_user_id, created_by, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`);
    const rows = [
      ['m-1', 'مصرف الأفق الرقمي', 'طلب تفعيل عنوان IP مخصص', '10:20 ص', 'نرغب في تخصيص عنوان IP مستقل لإرسال إشعارات البطاقات البنكية.', '[]', 'usr-101', 'usr-101', '2026-12-12'],
      ['m-2', 'سلمان العتيبي', 'استفسار عن الفاتورة الضريبية', 'أمس', 'هل يمكن إضافة الرقم الضريبي المحدث إلى قالب الفاتورة الشهرية؟', '[]', 'usr-106', 'usr-106', '2026-12-11'],
    ];
    for (const r of rows) stmt.run(...r);
  });

  seedIfEmpty(db, 'activity_logs', () => {
    const stmt = db.prepare(`INSERT INTO activity_logs (id, time, actor, actor_user_id, action, target) VALUES (?, ?, ?, ?, ?, ?)`);
    const rows = [
      ['act-1', '2026-12-13 08:42', 'عبدالله السبيعي', 'usr-101', 'تحديث إعدادات DMARC للنطاق الرئيسي', 'mihwar.sa'],
      ['act-2', '2026-12-13 08:10', 'نورة الحربي', 'usr-102', 'تعديل قالب البريد المعاملاتي', 'otp-verification'],
      ['act-3', '2026-12-12 19:05', 'خالد الدوسري', 'usr-103', 'تأكيد تحصيل الفاتورة رقم INV-2026-8841', 'مصرف الأفق الرقمي'],
      ['act-4', '2026-12-12 15:30', 'سارة القحطاني', 'usr-105', 'إضافة صلاحية security.audit لدور المراقب', 'SECURITY_AUDITOR'],
    ];
    for (const r of rows) stmt.run(...r);
  });

  seedIfEmpty(db, 'audit_logs', () => {
    const stmt = db.prepare(`INSERT INTO audit_logs (id, event, ip, actor, actor_user_id, level, time) VALUES (?, ?, ?, ?, ?, ?, ?)`);
    const rows = [
      ['AUD-901', 'تسجيل دخول ناجح عبر المصادقة الثنائية', '185.24.112.14', 'عبدالله السبيعي', 'usr-101', 'عادي', '2026-12-13 08:00'],
      ['AUD-900', 'تدوير مفتاح API الخاص بمزود Amazon SES', '185.24.112.88', 'نورة الحربي', 'usr-102', 'حساس', '2026-12-12 21:14'],
      ['AUD-899', 'محاولة وصول مرفوضة لمسار الفوترة', '94.98.41.203', 'حساب غير مصرح', 'usr-106', 'تحذير', '2026-12-12 16:48'],
    ];
    for (const r of rows) stmt.run(...r);
  });

  seedIfEmpty(db, 'sessions', () => {
    const stmt = db.prepare(`
      INSERT INTO sessions (id, user_id, user_name, role_code, device, ip, location, fingerprint_hash, last_active, is_current, created_by, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const rows = [
      ['ses-1', 'usr-101', 'عبدالله السبيعي', 'SUPER_ADMIN', 'Chrome 131 · macOS Sequoia', '185.24.112.14', 'الرياض، السعودية', 'fp_8a92d10e4c21', 'نشط الآن', 0, 'usr-101', '2026-12-13 08:00'],
      ['ses-2', 'usr-102', 'نورة الحربي', 'EMAIL_ADMIN', 'Edge 130 · Windows 11', '185.24.112.88', 'جدة، السعودية', 'fp_41b7f8209a12', 'منذ 18 دقيقة', 0, 'usr-102', '2026-12-13 07:42'],
      ['ses-3', 'usr-103', 'خالد الدوسري', 'FINANCE_LEAD', 'Safari 18 · iPadOS', '94.98.41.203', 'الدمام، السعودية', 'fp_77e12c390f55', 'منذ ساعتين', 0, 'usr-103', '2026-12-13 06:15'],
    ];
    for (const r of rows) stmt.run(...r);
  });

  seedIfEmpty(db, 'backups', () => {
    const stmt = db.prepare(`INSERT INTO backups (id, label, size, type, encryption, created_at, status, created_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`);
    const rows = [
      ['bkp-1', 'نسخة يومية شاملة — قاعدة البيانات والقوالب', '4.82 GB', 'تلقائي', 'AES-256-GCM', '2026-12-13 03:00', 'مكتمل', 'usr-101'],
      ['bkp-2', 'نسخة ما قبل تحديث الصلاحيات', '4.79 GB', 'يدوي', 'AES-256-GCM', '2026-12-10 14:22', 'مكتمل', 'usr-101'],
    ];
    for (const r of rows) stmt.run(...r);
  });

  seedIfEmpty(db, 'languages', () => {
    const stmt = db.prepare(`INSERT INTO languages (code, name, active, coverage) VALUES (?, ?, ?, ?)`);
    const rows = [
      ['ar-SA', 'العربية (RTL)', 1, '100%'],
      ['en-US', 'English (LTR)', 1, '96%'],
      ['fr-FR', 'Français (LTR)', 0, '64%'],
    ];
    for (const r of rows) stmt.run(...r);
  });

  seedIfEmpty(db, 'integrations', () => {
    const stmt = db.prepare(`INSERT INTO integrations (id, name, active, endpoint) VALUES (?, ?, ?, ?)`);
    const rows = [
      ['int-1', 'بوابة الدفع الإلكتروني (HyperPay)', 1, 'https://api.mihwar.sa/webhooks/pay'],
      ['int-2', 'ربط التنبيهات الفورية (Slack / Teams)', 1, 'https://hooks.mihwar.sa/alerts'],
      ['int-3', 'مزامنة دليل الموظفين (SCIM 2.0)', 0, 'https://api.mihwar.sa/scim/v2'],
    ];
    for (const r of rows) stmt.run(...r);
  });

  seedIfEmpty(db, 'support_tickets', () => {
    const stmt = db.prepare(`INSERT INTO support_tickets (id, subject, requester, priority, status, updated_at, owner_user_id, created_by, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`);
    const rows = [
      ['TCK-4091', 'طلب زيادة الحصة اليومية لإرسال الفواتير', 'مصرف الأفق الرقمي', 'عاجل', 'قيد المعالجة', 'منذ 35 دقيقة', 'usr-101', 'usr-101', '2026-12-13'],
      ['TCK-4088', 'استفسار حول ربط سجل DKIM لنطاق فرعي', 'سلمان العتيبي', 'متوسط', 'مفتوحة', 'منذ 3 ساعات', 'usr-106', 'usr-106', '2026-12-13'],
      ['TCK-4082', 'إعادة تفعيل حساب موظف بعد تحديث الصلاحيات', 'منصة ركيزة التعليمية', 'عادي', 'مغلقة', 'أمس', 'usr-101', 'usr-101', '2026-12-12'],
    ];
    for (const r of rows) stmt.run(...r);
  });

  seedIfEmpty(db, 'email_providers', () => {
    const stmt = db.prepare(`INSERT INTO email_providers (id, name, type, host, port, region, priority, status, daily_quota, used_today, created_by, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
    const rows = [
      ['prv-1', 'Amazon SES — الشرق الأوسط', 'API', 'email-smtp.me-central-1.amazonaws.com', 587, 'me-central-1', 1, 'متصل', 500000, 184220, 'usr-102', '2026-01-10'],
      ['prv-2', 'Postmark Transactional', 'API', 'api.postmarkapp.com', 443, 'EU-West', 2, 'متصل', 200000, 62410, 'usr-102', '2026-02-14'],
      ['prv-3', 'خادم SMTP المؤسسي الخاص', 'SMTP', 'smtp-relay.mihwar.sa', 465, 'Riyadh-DC1', 3, 'احتياطي', 150000, 4120, 'usr-101', '2026-03-01'],
      ['prv-4', 'SendGrid Marketing Pool', 'API', 'smtp.sendgrid.net', 587, 'Global', 4, 'معطل', 300000, 0, 'usr-102', '2026-04-19'],
    ];
    for (const r of rows) stmt.run(...r);
  });

  seedIfEmpty(db, 'email_templates', () => {
    const stmt = db.prepare(`INSERT INTO email_templates (id, name, slug, category, subject, html_body, updated_at, active, created_by, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
    const rows = [
      [
        'tpl-1',
        'رمز التحقق لمرة واحدة (OTP)',
        'otp-verification',
        'أمني',
        'رمز التحقق الخاص بحسابك في مِحور: {{otp_code}}',
        '<div dir="rtl" style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 8px;"><h2 style="color: #0f172a; margin-bottom: 12px;">مرحباً {{user_name}}،</h2><p style="color: #475569; line-height: 1.7;">استخدم رمز التحقق التالي لإتمام تسجيل الدخول إلى حسابك المؤسسي:</p><div style="background: #f1f5f9; padding: 16px; text-align: center; font-size: 26px; font-weight: bold; letter-spacing: 6px; color: #1e40af; margin: 20px 0;">{{otp_code}}</div><p style="color: #64748b; font-size: 13px;">ينتهي صلاحية هذا الرمز خلال {{expiry_minutes}} دقائق.</p></div>',
        '2026-12-08',
        1,
        'usr-102',
        '2026-06-15',
      ],
      [
        'tpl-2',
        'إشعار صدور الفاتورة الشهرية',
        'monthly-invoice-ready',
        'معاملاتي',
        'فاتورتك رقم {{invoice_number}} جاهزة للمراجعة',
        '<div dir="rtl" style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 8px;"><h2 style="color: #0f172a; margin-bottom: 12px;">إشعار فوترة إلكترونية</h2><p style="color: #475569; line-height: 1.7;">السادة {{organization_name}}، صدرت الفاتورة رقم <strong>{{invoice_number}}</strong> بمبلغ إجمالي قدره <strong>{{amount_total}}</strong>.</p><p style="color: #64748b; font-size: 13px;">تاريخ الاستحقاق: {{due_date}}.</p></div>',
        '2026-11-29',
        1,
        'usr-102',
        '2026-07-02',
      ],
      [
        'tpl-3',
        'النشرة الشهرية لتحديثات المنصة',
        'platform-release-digest',
        'حملات',
        'تحديثات مِحور لشهر ديسمبر: تحسينات الأمان وسرعة البريد',
        '<div dir="rtl" style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 8px;"><h2 style="color: #0f172a; margin-bottom: 12px;">أهلاً {{user_name}}،</h2><p style="color: #475569; line-height: 1.7;">أطلقنا هذا الشهر حزمة تحسينات تشمل التبديل التلقائي بين مزودي SMTP ومؤشرات فحص DMARC المباشرة.</p></div>',
        '2026-12-04',
        1,
        'usr-104',
        '2026-09-12',
      ],
    ];
    for (const r of rows) stmt.run(...r);
  });

  seedIfEmpty(db, 'email_campaigns', () => {
    const stmt = db.prepare(`INSERT INTO email_campaigns (id, name, list_name, template_name, status, sent_count, open_rate, click_rate, scheduled_at, created_by, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
    const rows = [
      ['cmp-1', 'إعلان إطلاق محرك التقارير الجديد', 'عملاء الباقة المؤسسية', 'النشرة الشهرية لتحديثات المنصة', 'مكتملة', 14280, '48.4%', '14.2%', '2026-12-01 09:00', 'usr-102', '2026-11-28'],
      ['cmp-2', 'تذكير تفعيل المصادقة الثنائية الإلزامية', 'مديرو الأنظمة النشطون', 'رمز التحقق لمرة واحدة (OTP)', 'قيد الإرسال', 3890, '71.2%', '39.5%', '2026-12-13 08:00', 'usr-102', '2026-12-12'],
      ['cmp-3', 'تحديث شروط الخدمة للربع الأول 2027', 'جميع المشتركين', 'النشرة الشهرية لتحديثات المنصة', 'مجدولة', 0, '—', '—', '2026-12-20 10:00', 'usr-102', '2026-12-13'],
    ];
    for (const r of rows) stmt.run(...r);
  });

  seedIfEmpty(db, 'email_lists', () => {
    const stmt = db.prepare(`INSERT INTO email_lists (id, name, description, subscribers, active_rate, updated_at, created_by, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`);
    const rows = [
      ['lst-1', 'جميع المشتركين', 'القائمة الرئيسية لكافة الحسابات النشطة والمفعلة.', 28450, '96.4%', '2026-12-12', 'usr-102', '2026-01-15'],
      ['lst-2', 'عملاء الباقة المؤسسية', 'جهات الاتصال التقنية والمالية لعقود المؤسسات.', 14280, '99.1%', '2026-12-10', 'usr-102', '2026-02-01'],
      ['lst-3', 'مديرو الأنظمة النشطون', 'حسابات المشرفين المصرح لهم بإدارة الصلاحيات.', 4120, '98.7%', '2026-12-13', 'usr-101', '2026-03-10'],
    ];
    for (const r of rows) stmt.run(...r);
  });

  seedIfEmpty(db, 'email_recipients', () => {
    const stmt = db.prepare(`INSERT INTO email_recipients (id, email, name, list_name, status, created_by, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)`);
    const rows = [
      ['rcp-1', 'f.alotaibi@horizonbank.sa', 'فهد العتيبي', 'عملاء الباقة المؤسسية', 'مشترك نشط', 'usr-102', '2026-05-01'],
      ['rcp-2', 's.alzahrani@madar.sa', 'سلطان الزهراني', 'جميع المشتركين', 'مشترك نشط', 'usr-102', '2026-05-14'],
      ['rcp-3', 'm.qahtani@rakeezah.edu.sa', 'منى القحطاني', 'مديرو الأنظمة النشطون', 'مشترك نشط', 'usr-102', '2026-06-03'],
    ];
    for (const r of rows) stmt.run(...r);
  });

  seedIfEmpty(db, 'email_logs', () => {
    const stmt = db.prepare(`INSERT INTO email_logs (id, recipient, subject, provider, status, response_code, latency, time, created_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`);
    const rows = [
      ['MSG-99210', 'k.omar@horizonbank.sa', 'رمز التحقق الخاص بحسابك: 482910', 'Amazon SES', 'مرسل', '250 2.0.0 OK', '112 ms', '08:44:12', 'usr-102'],
      ['MSG-99209', 'billing@madar.sa', 'فاتورتك رقم INV-2026-8842 جاهزة', 'Postmark', 'مرسل', '250 2.0.0 OK', '94 ms', '08:41:05', 'usr-103'],
      ['MSG-99208', 'old-inbox@legacy.org', 'تحديث شروط الاستخدام', 'SMTP Relay', 'فاشل', '550 5.1.1 User Unknown', '410 ms', '08:36:49', 'usr-102'],
    ];
    for (const r of rows) stmt.run(...r);
  });

  seedIfEmpty(db, 'email_bounces', () => {
    const stmt = db.prepare(`INSERT INTO email_bounces (id, email, type, reason, date) VALUES (?, ?, ?, ?, ?)`);
    const rows = [
      ['bnc-1', 'bounce-old@legacy-corp.sa', 'ارتداد صلب (Hard Bounce)', 'صندوق البريد غير موجود 550', '2026-12-11'],
      ['bnc-2', 'noreply-test@invalid-mail.org', 'شكوى بريد مزعج (FBL)', 'تم الإبلاغ بواسطة المستلم', '2026-12-09'],
    ];
    for (const r of rows) stmt.run(...r);
  });

  seedIfEmpty(db, 'suppressions', () => {
    const stmt = db.prepare(`INSERT INTO suppressions (id, email, reason, added_at, source, created_by, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)`);
    const rows = [
      ['sup-1', 'bounce-old@legacy-corp.sa', 'ارتداد صلب', '2026-12-11', 'Amazon SES Webhook', 'usr-102', '2026-12-11'],
      ['sup-2', 'noreply-test@invalid-mail.org', 'شكوى بريد مزعج', '2026-12-09', 'Postmark FBL', 'usr-102', '2026-12-09'],
      ['sup-3', 'procurement@horizon-sa.com', 'إلغاء اشتراك', '2026-12-06', 'رابط إلغاء الاشتراك', 'usr-102', '2026-12-06'],
    ];
    for (const r of rows) stmt.run(...r);
  });

  seedIfEmpty(db, 'system_settings', () => {
    const defaultSettings = {
      siteName: 'مِحور للأعمال',
      supportEmail: 'support@mihwar.sa',
      defaultLanguage: 'العربية (ar-SA)',
      maintenanceMode: false,
      enforce2FA: true,
      sessionTimeoutMinutes: 60,
      smtpHost: 'email-smtp.me-central-1.amazonaws.com',
      smtpPort: 587,
      smtpEncryption: 'STARTTLS',
      fromName: 'منصة مِحور للأعمال',
      fromAddress: 'no-reply@mihwar.sa',
      dmarcPolicy: 'quarantine',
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
    };
    db.prepare('INSERT INTO system_settings (id, settings_json, updated_by, updated_at) VALUES (1, ?, ?, ?)').run(
      JSON.stringify(defaultSettings),
      'usr-101',
      '2026-12-13'
    );
  });
}

function backfillAttributionMetadata(db: DatabaseSync): void {
  // Ensure existing rows on disk have consistent role_code and attribution columns
  const existingUsers = db.prepare('SELECT id, role, role_code FROM users').all() as {
    id: string;
    role: string;
    role_code: string | null;
  }[];
  for (const u of existingUsers) {
    const code = resolveRoleCode(u.role);
    if (!u.role_code || u.role_code !== code) {
      db.prepare('UPDATE users SET role_code = ?, created_by = COALESCE(created_by, ?) WHERE id = ?').run(code, 'usr-101', u.id);
    }
  }

  // Ensure standard registered client account usr-106 exists on pre-seeded databases too
  const clientRow = db.prepare('SELECT id FROM users WHERE id = ?').get('usr-106');
  if (!clientRow) {
    db.prepare(`
      INSERT OR IGNORE INTO users (id, name, email, phone, role, role_code, department, team, status, two_factor, last_login, created_by, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run('usr-106', 'سلمان العتيبي', 'client@mihwar.sa', '+966 55 771 9034', 'مستخدم مسجل', 'REGISTERED_USER', 'العملاء', 'حسابات العملاء', 'نشط', 0, 'منذ 3 ساعات', 'usr-101', '2026-11-15');
  }

  // Ensure new roles CONTENT_EDITOR and REGISTERED_USER exist in roles table
  db.prepare(`
    INSERT OR IGNORE INTO roles (id, name, code, description, users_count, permissions_json, created_by, created_at)
    VALUES ('role-5', 'محرر المحتوى والتقارير', 'CONTENT_EDITOR', 'إدارة المقالات والتصنيفات ومكتبة الملفات.', 3, '["content.manage","files.manage"]', 'usr-101', '2025-06-01')
  `).run();
  db.prepare(`
    INSERT OR IGNORE INTO roles (id, name, code, description, users_count, permissions_json, created_by, created_at)
    VALUES ('role-6', 'مستخدم مسجل', 'REGISTERED_USER', 'الوصول إلى الملف الشخصي والفواتير الخاصة وتذاكر الدعم.', 12, '["profile.self","support.self"]', 'usr-101', '2025-06-01')
  `).run();

  // Backfill created_by / created_at on existing tables if null
  const tablesWithCreatedBy = [
    'roles', 'departments', 'teams', 'subscriptions', 'payments', 'invoices',
    'transactions', 'content_entries', 'categories', 'files', 'notifications',
    'messages', 'backups', 'support_tickets', 'email_providers', 'email_templates',
    'email_campaigns', 'email_lists', 'email_recipients', 'suppressions',
  ];
  for (const tbl of tablesWithCreatedBy) {
    db.exec(`UPDATE ${tbl} SET created_by = COALESCE(created_by, 'usr-101'), created_at = COALESCE(created_at, '2026-12-01')`);
  }

  db.exec(`UPDATE invoices SET owner_user_id = COALESCE(owner_user_id, CASE WHEN id IN ('inv-2', 'inv-3') THEN 'usr-106' ELSE 'usr-101' END)`);
  db.exec(`UPDATE support_tickets SET owner_user_id = COALESCE(owner_user_id, CASE WHEN id = 'TCK-4088' THEN 'usr-106' ELSE 'usr-101' END)`);
  db.exec(`UPDATE messages SET owner_user_id = COALESCE(owner_user_id, CASE WHEN id = 'm-2' THEN 'usr-106' ELSE 'usr-101' END)`);
  db.exec(`UPDATE sessions SET user_id = COALESCE(user_id, CASE WHEN id = 'ses-1' THEN 'usr-101' WHEN id = 'ses-2' THEN 'usr-102' WHEN id = 'ses-3' THEN 'usr-103' ELSE 'usr-101' END)`);

  const settingsRow = db.prepare('SELECT settings_json FROM system_settings WHERE id = 1').get() as
    | { settings_json: string }
    | undefined;
  if (settingsRow) {
    try {
      const current = JSON.parse(settingsRow.settings_json);
      const seoDefaults = {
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
      };
      let changed = false;
      for (const [k, v] of Object.entries(seoDefaults)) {
        if (current[k] === undefined) {
          current[k] = v;
          changed = true;
        }
      }
      if (changed) {
        db.prepare('UPDATE system_settings SET settings_json = ? WHERE id = 1').run(JSON.stringify(current));
      }
    } catch {
      // ignore invalid settings JSON
    }
  }
}
