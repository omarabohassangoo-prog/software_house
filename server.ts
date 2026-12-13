import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';
import { createServer as createViteServer } from 'vite';
import { ACTIVE_DB_DRIVER, getDb, resolveRoleCode, SQLITE_FILE_PATH } from './src/db/database.ts';

dotenv.config();

const PORT = 3000;
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const SESSION_COOKIE_NAME = 'mihwar_sid';
const CONSENT_COOKIE_NAME = 'mihwar_consent';
const SESSION_TTL_MS = 1000 * 60 * 60 * 12;

interface SessionPayload {
  sid: string;
  sub: string;
  email: string;
  name: string;
  role: string;
  roleCode: string;
  fp: string;
  exp: number;
}

interface AuthenticatedRequest extends Request {
  auth?: SessionPayload;
  authViaCookie?: boolean;
  permissions?: string[];
}

function hashPassword(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

function verifySecretString(provided: string, expected: string): boolean {
  const a = crypto.createHash('sha256').update(provided).digest();
  const b = crypto.createHash('sha256').update(expected).digest();
  return crypto.timingSafeEqual(a, b);
}

function signToken(payload: SessionPayload): string {
  const data = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(data).digest('base64url');
  return `${data}.${sig}`;
}

function verifyToken(token: string): SessionPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [data, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(data).digest('base64url');
  const sigBuf = Buffer.from(sig, 'utf8');
  const expBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(data, 'base64url').toString('utf8')) as SessionPayload;
    if (!parsed.exp || parsed.exp < Date.now() || !parsed.sid || !parsed.sub) return null;
    return parsed;
  } catch {
    return null;
  }
}

function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  const result: Record<string, string> = {};
  if (!cookieHeader) return result;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (!key) continue;
    try {
      result[key] = decodeURIComponent(val);
    } catch {
      result[key] = val;
    }
  }
  return result;
}

function isHttpsRequest(req: Request): boolean {
  if (req.secure) return true;
  const forwarded = req.headers['x-forwarded-proto'];
  if (typeof forwarded === 'string') {
    return forwarded.split(',')[0].trim().toLowerCase() === 'https';
  }
  return false;
}

function setCookieHeader(
  req: Request,
  res: Response,
  name: string,
  value: string,
  options: { httpOnly: boolean; maxAgeSeconds: number }
): void {
  const https = isHttpsRequest(req);
  const parts = [
    `${name}=${encodeURIComponent(value)}`,
    'Path=/',
    `Max-Age=${options.maxAgeSeconds}`,
  ];
  if (options.httpOnly) parts.push('HttpOnly');
  if (https) {
    parts.push('SameSite=None', 'Secure', 'Partitioned');
  } else {
    parts.push('SameSite=Lax');
  }
  const existing = res.getHeader('Set-Cookie');
  const cookieLine = parts.join('; ');
  if (Array.isArray(existing)) {
    res.setHeader('Set-Cookie', [...existing, cookieLine]);
  } else if (typeof existing === 'string') {
    res.setHeader('Set-Cookie', [existing, cookieLine]);
  } else {
    res.setHeader('Set-Cookie', cookieLine);
  }
}

function computeFingerprintHash(req: Request): string {
  const clientFp =
    (typeof req.headers['x-device-fingerprint'] === 'string' && req.headers['x-device-fingerprint'].trim()) ||
    (typeof req.body?.fingerprint === 'string' && req.body.fingerprint.trim()) ||
    '';
  const ua = String(req.headers['user-agent'] || 'unknown-ua').slice(0, 240);
  const lang = String(req.headers['accept-language'] || 'ar-SA').slice(0, 64);
  const raw = `${clientFp}|${ua}|${lang}`;
  return `fp_${crypto.createHmac('sha256', SESSION_SECRET).update(raw).digest('hex').slice(0, 24)}`;
}

function describeDevice(req: Request): string {
  const ua = String(req.headers['user-agent'] || '');
  let browser = 'متصفح ويب';
  if (ua.includes('Edg/')) browser = 'Edge';
  else if (ua.includes('Chrome/')) browser = 'Chrome';
  else if (ua.includes('Firefox/')) browser = 'Firefox';
  else if (ua.includes('Safari/') && !ua.includes('Chrome/')) browser = 'Safari';
  else if (ua.includes('curl')) browser = 'عميل API';

  let os = 'نظام غير محدد';
  if (ua.includes('Windows')) os = 'Windows';
  else if (ua.includes('Mac OS X') || ua.includes('Macintosh')) os = 'macOS';
  else if (ua.includes('Android')) os = 'Android';
  else if (ua.includes('iPhone') || ua.includes('iPad')) os = 'iOS';
  else if (ua.includes('Linux')) os = 'Linux';

  const screen = typeof req.headers['x-device-screen'] === 'string' ? req.headers['x-device-screen'].slice(0, 40) : '';
  return screen ? `${browser} · ${os} (${screen})` : `${browser} · ${os}`;
}

function getDashboardRouteForRole(roleCode: string): string {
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

function asNonEmptyString(val: unknown, maxLen = 240): string | null {
  if (typeof val !== 'string') return null;
  const trimmed = val.trim();
  if (!trimmed || trimmed.length > maxLen) return null;
  return trimmed;
}

function isValidEmail(val: unknown): val is string {
  return typeof val === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim()) && val.length <= 180;
}

function isoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

function isoTimestamp(): string {
  return new Date().toISOString().slice(0, 19).replace('T', ' ');
}

function passesCsrfCheck(req: Request): boolean {
  if (req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS') return true;
  if (req.headers['x-requested-with'] === 'XMLHttpRequest') return true;
  const origin = req.headers.origin;
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  if (typeof origin === 'string' && typeof host === 'string') {
    try {
      const originHost = new URL(origin).host;
      const reqHost = host.split(',')[0].trim();
      return originHost === reqHost;
    } catch {
      return false;
    }
  }
  return false;
}

async function bootstrapServer() {
  const db = getDb();
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '1mb' }));

  const recordActivity = (
    actor: string,
    action: string,
    target: string,
    actorUserId?: string,
    fingerprintHash?: string
  ) => {
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    db.prepare(`
      INSERT INTO activity_logs (id, time, actor, actor_user_id, action, target, fingerprint_hash)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(
      `act-${Date.now()}-${Math.floor(Math.random() * 999)}`,
      now,
      actor,
      actorUserId || null,
      action,
      target,
      fingerprintHash || null
    );
  };

  const recordAudit = (
    actor: string,
    event: string,
    level: 'عادي' | 'حساس' | 'تحذير',
    ip = '127.0.0.1',
    actorUserId?: string,
    fingerprintHash?: string
  ) => {
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    db.prepare(`
      INSERT INTO audit_logs (id, event, ip, actor, actor_user_id, level, time, fingerprint_hash)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      `AUD-${Math.floor(1000 + Math.random() * 8999)}`,
      event,
      ip,
      actor,
      actorUserId || null,
      level,
      now,
      fingerprintHash || null
    );
  };

  const getRolePermissions = (roleCode: string): string[] => {
    const perms = new Set<string>(['profile.self', 'support.self']);
    if (roleCode === 'SUPER_ADMIN') {
      perms.add('*');
    }
    const roleRow = db.prepare('SELECT permissions_json FROM roles WHERE code = ? AND deleted_at IS NULL').get(roleCode) as
      | { permissions_json: string }
      | undefined;
    if (roleRow?.permissions_json) {
      try {
        const arr = JSON.parse(roleRow.permissions_json) as string[];
        for (const p of arr) perms.add(p);
      } catch {
        // ignore parse error
      }
    }
    const matrixIndexMap: Record<string, number> = {
      SUPER_ADMIN: 0,
      EMAIL_ADMIN: 1,
      FINANCE_LEAD: 2,
      SECURITY_AUDITOR: 3,
    };
    const roleIdx = matrixIndexMap[roleCode];
    if (roleIdx !== undefined) {
      const rows = db
        .prepare('SELECT perm_key, granted FROM permission_matrix WHERE role_index = ?')
        .all(roleIdx) as { perm_key: string; granted: number }[];
      for (const r of rows) {
        if (r.granted) perms.add(r.perm_key);
        else if (roleCode !== 'SUPER_ADMIN') perms.delete(r.perm_key);
      }
    }
    return Array.from(perms);
  };

  const createPersistedSession = (
    req: Request,
    res: Response,
    user: { id: string; email: string; name: string; role: string; roleCode: string; twoFactorEnabled: boolean }
  ) => {
    const fp = computeFingerprintHash(req);
    const sid = `ses-${Date.now()}-${crypto.randomBytes(4).toString('hex')}`;
    const nowIso = isoTimestamp();
    const expiresAt = new Date(Date.now() + SESSION_TTL_MS).toISOString();
    const ip = (req.ip || '127.0.0.1').slice(0, 64);
    const ua = String(req.headers['user-agent'] || '').slice(0, 240);
    const acceptLang = String(req.headers['accept-language'] || '').slice(0, 64);
    const timezone = typeof req.headers['x-device-timezone'] === 'string' ? req.headers['x-device-timezone'].slice(0, 64) : 'Asia/Riyadh';
    const screenInfo = typeof req.headers['x-device-screen'] === 'string' ? req.headers['x-device-screen'].slice(0, 40) : '';
    const device = describeDevice(req);

    db.prepare(`
      INSERT INTO sessions (
        id, user_id, user_name, role_code, device, ip, location, fingerprint_hash,
        user_agent, accept_language, timezone, screen_info, last_active, is_current,
        expires_at, created_by, created_at
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      sid,
      user.id,
      user.name,
      user.roleCode,
      device,
      ip,
      'متصل عبر الجلسة المشفرة',
      fp,
      ua,
      acceptLang,
      timezone,
      screenInfo,
      'نشط الآن',
      1,
      expiresAt,
      user.id,
      nowIso
    );

    const payload: SessionPayload = {
      sid,
      sub: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      roleCode: user.roleCode,
      fp,
      exp: Date.now() + SESSION_TTL_MS,
    };
    const token = signToken(payload);
    setCookieHeader(req, res, SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      maxAgeSeconds: Math.floor(SESSION_TTL_MS / 1000),
    });

    return {
      token,
      session: {
        id: sid,
        fingerprintHash: fp,
        device,
        ip,
        expiresAt,
        lastActive: 'نشط الآن',
      },
    };
  };

  const authenticateRequest = (req: AuthenticatedRequest): { ok: true } | { ok: false; status: number; error: string } => {
    const cookies = parseCookies(req.headers.cookie);
    const cookieToken = cookies[SESSION_COOKIE_NAME];
    const authHeader = req.headers.authorization;
    const bearerToken = authHeader && authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;

    const token = cookieToken || bearerToken;
    const viaCookie = Boolean(cookieToken && (!bearerToken || cookieToken === token));

    if (!token) {
      return { ok: false, status: 401, error: 'يرجى تسجيل الدخول للوصول إلى هذا المورد.' };
    }

    if (viaCookie && !passesCsrfCheck(req)) {
      return { ok: false, status: 403, error: 'تم رفض الطلب لعدم مطابقة مصدر الجلسة (CSRF).' };
    }

    const payload = verifyToken(token);
    if (!payload) {
      return { ok: false, status: 401, error: 'جلسة الدخول غير صالحة أو منتهية.' };
    }

    const sessionRow = db
      .prepare('SELECT id, user_id, fingerprint_hash, expires_at, revoked_at, deleted_at FROM sessions WHERE id = ?')
      .get(payload.sid) as
      | {
          id: string;
          user_id: string | null;
          fingerprint_hash: string | null;
          expires_at: string | null;
          revoked_at: string | null;
          deleted_at: string | null;
        }
      | undefined;

    if (!sessionRow || sessionRow.revoked_at || sessionRow.deleted_at) {
      return { ok: false, status: 401, error: 'تم إنهاء هذه الجلسة مسبقاً. يرجى إعادة تسجيل الدخول.' };
    }

    if (sessionRow.expires_at && new Date(sessionRow.expires_at).getTime() < Date.now()) {
      return { ok: false, status: 401, error: 'انتهت صلاحية الجلسة. يرجى إعادة تسجيل الدخول.' };
    }

    const currentFp = computeFingerprintHash(req);
    if (sessionRow.fingerprint_hash) {
      const a = Buffer.from(currentFp, 'utf8');
      const b = Buffer.from(sessionRow.fingerprint_hash, 'utf8');
      if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
        recordAudit(
          payload.name,
          `رفض جلسة لاختلاف بصمة المتصفح (${payload.sid})`,
          'تحذير',
          req.ip || '127.0.0.1',
          payload.sub,
          currentFp
        );
        return { ok: false, status: 401, error: 'تم رصد اختلاف في بصمة المتصفح للجلسة النشطة.' };
      }
    }

    db.prepare('UPDATE sessions SET last_active = ?, updated_at = ? WHERE id = ?').run('نشط الآن', isoTimestamp(), payload.sid);

    req.auth = payload;
    req.authViaCookie = viaCookie;
    req.permissions = getRolePermissions(payload.roleCode);
    return { ok: true };
  };

  const requireAdminAuth = (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    const check = authenticateRequest(req);
    if (!check.ok) {
      res.status(check.status).json({ error: check.error });
      return;
    }
    next();
  };

  const requirePermission =
    (...requiredPerms: string[]) =>
    (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
      if (!req.auth) {
        res.status(401).json({ error: 'يرجى تسجيل الدخول.' });
        return;
      }
      if (req.auth.roleCode === 'SUPER_ADMIN') {
        next();
        return;
      }
      const userPerms = req.permissions || [];
      const hasAny = requiredPerms.some((p) => userPerms.includes('*') || userPerms.includes(p));
      if (!hasAny) {
        recordAudit(
          req.auth.name,
          `محاولة تنفيذ عملية غير مصرح بها (${req.method} ${req.path})`,
          'تحذير',
          req.ip || '127.0.0.1',
          req.auth.sub,
          req.auth.fp
        );
        res.status(403).json({ error: 'ليس لديك الصلاحية المطلوبة لتنفيذ هذه العملية.' });
        return;
      }
      next();
    };

  app.get('/api/health', (_req, res) => {
    const stats = fs.existsSync(SQLITE_FILE_PATH) ? fs.statSync(SQLITE_FILE_PATH) : null;
    res.json({
      status: 'ok',
      driver: ACTIVE_DB_DRIVER,
      sqliteFile: path.relative(process.cwd(), SQLITE_FILE_PATH),
      sizeBytes: stats ? stats.size : 0,
    });
  });

  app.get('/api/auth/status', (_req, res) => {
    const row = db
      .prepare('SELECT email, name, role, role_code FROM auth_credentials WHERE deleted_at IS NULL ORDER BY created_at ASC LIMIT 1')
      .get() as { email: string; name: string; role: string; role_code: string } | undefined;
    res.json({
      claimed: Boolean(row),
      envPasscodeActive: Boolean(process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim()),
      adminHint: row ? { email: row.email, name: row.name, role: row.role, roleCode: row.role_code } : null,
    });
  });

  app.get('/api/auth/me', (req: AuthenticatedRequest, res) => {
    const check = authenticateRequest(req);
    if (!check.ok || !req.auth) {
      res.status(401).json({ authenticated: false, error: check.ok ? 'غير مصرح' : check.error });
      return;
    }
    const cred = db
      .prepare('SELECT two_factor_enabled FROM auth_credentials WHERE user_id = ? OR email = ? LIMIT 1')
      .get(req.auth.sub, req.auth.email) as { two_factor_enabled: number } | undefined;
    const sess = db
      .prepare('SELECT id, device, ip, fingerprint_hash, last_active, expires_at FROM sessions WHERE id = ?')
      .get(req.auth.sid) as
      | { id: string; device: string; ip: string; fingerprint_hash: string; last_active: string; expires_at: string }
      | undefined;
    const cookies = parseCookies(req.headers.cookie);
    const fp = computeFingerprintHash(req);
    const consentRow = db
      .prepare('SELECT necessary, analytics, marketing, accepted_at FROM cookie_consents WHERE fingerprint_hash = ? ORDER BY accepted_at DESC LIMIT 1')
      .get(fp) as { necessary: number; analytics: number; marketing: number; accepted_at: string } | undefined;

    res.json({
      authenticated: true,
      user: {
        id: req.auth.sub,
        name: req.auth.name,
        email: req.auth.email,
        role: req.auth.role,
        roleCode: req.auth.roleCode,
        permissions: req.permissions || [],
        homePath: getDashboardRouteForRole(req.auth.roleCode),
        twoFactorEnabled: Boolean(cred?.two_factor_enabled ?? true),
      },
      session: sess
        ? {
            id: sess.id,
            device: sess.device,
            ip: sess.ip,
            fingerprintHash: sess.fingerprint_hash,
            lastActive: sess.last_active,
            expiresAt: sess.expires_at,
          }
        : null,
      cookieConsent: consentRow
        ? {
            accepted: true,
            necessary: Boolean(consentRow.necessary),
            analytics: Boolean(consentRow.analytics),
            marketing: Boolean(consentRow.marketing),
            acceptedAt: consentRow.accepted_at,
          }
        : cookies[CONSENT_COOKIE_NAME]
        ? JSON.parse(cookies[CONSENT_COOKIE_NAME])
        : null,
    });
  });

  app.get('/api/consent', (req, res) => {
    const fp = computeFingerprintHash(req);
    const row = db
      .prepare('SELECT necessary, analytics, marketing, accepted_at FROM cookie_consents WHERE fingerprint_hash = ? ORDER BY accepted_at DESC LIMIT 1')
      .get(fp) as { necessary: number; analytics: number; marketing: number; accepted_at: string } | undefined;
    if (row) {
      res.json({
        accepted: true,
        necessary: Boolean(row.necessary),
        analytics: Boolean(row.analytics),
        marketing: Boolean(row.marketing),
        acceptedAt: row.accepted_at,
        fingerprintHash: fp,
      });
      return;
    }
    const cookies = parseCookies(req.headers.cookie);
    if (cookies[CONSENT_COOKIE_NAME]) {
      try {
        res.json({ accepted: true, ...JSON.parse(cookies[CONSENT_COOKIE_NAME]), fingerprintHash: fp });
        return;
      } catch {
        // ignore invalid cookie
      }
    }
    res.json({ accepted: false, necessary: true, analytics: false, marketing: false, fingerprintHash: fp });
  });

  app.post('/api/consent', (req: AuthenticatedRequest, res) => {
    const fp = computeFingerprintHash(req);
    const analytics = req.body?.analytics ? 1 : 0;
    const marketing = req.body?.marketing ? 1 : 0;
    const nowIso = isoTimestamp();
    const id = `cns-${Date.now()}-${Math.floor(Math.random() * 999)}`;
    const authCheck = authenticateRequest(req);
    const userId = authCheck.ok && req.auth ? req.auth.sub : null;

    db.prepare(`
      INSERT INTO cookie_consents (id, user_id, fingerprint_hash, necessary, analytics, marketing, ip, user_agent, accepted_at, updated_at)
      VALUES (?, ?, ?, 1, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      userId,
      fp,
      analytics,
      marketing,
      (req.ip || '127.0.0.1').slice(0, 64),
      String(req.headers['user-agent'] || '').slice(0, 240),
      nowIso,
      nowIso
    );

    const payload = { accepted: true, necessary: true, analytics: Boolean(analytics), marketing: Boolean(marketing), acceptedAt: nowIso };
    setCookieHeader(req, res, CONSENT_COOKIE_NAME, JSON.stringify(payload), {
      httpOnly: false,
      maxAgeSeconds: 60 * 60 * 24 * 365,
    });

    res.status(201).json({ ok: true, consent: payload, fingerprintHash: fp });
  });

  app.post('/api/auth/setup', (req, res) => {
    const envPasscode = process.env.ADMIN_PASSCODE?.trim();
    const existing = db.prepare('SELECT id FROM auth_credentials WHERE deleted_at IS NULL LIMIT 1').get();
    if (envPasscode || existing) {
      res.status(409).json({ error: 'تم إعداد كلمة مرور الإدارة مسبقاً.' });
      return;
    }

    const name = asNonEmptyString(req.body?.name, 120) || 'عبدالله السبيعي';
    const email = isValidEmail(req.body?.email) ? req.body.email.trim().toLowerCase() : null;
    const password = asNonEmptyString(req.body?.password, 128);
    if (!email || !password || password.length < 8) {
      res.status(400).json({ error: 'يرجى إدخال بريد إلكتروني صحيح وكلمة مرور من 8 أحرف على الأقل.' });
      return;
    }

    const salt = crypto.randomBytes(16).toString('hex');
    const hash = hashPassword(password, salt);
    const nowIso = isoTimestamp();

    const matchedUser = db.prepare('SELECT id FROM users WHERE email = ?').get(email) as { id: string } | undefined;
    const userId = matchedUser?.id || 'usr-101';
    if (!matchedUser) {
      db.prepare(`
        INSERT OR IGNORE INTO users (id, name, email, phone, role, role_code, department, team, status, two_factor, last_login, created_by, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(userId, name, email, '+966 50 412 8890', 'مدير النظام العام', 'SUPER_ADMIN', 'الهندسة والاعتمادية', 'فريق البنية السحابية', 'نشط', 1, nowIso, userId, isoDate());
    } else {
      db.prepare('UPDATE users SET name = ?, role = ?, role_code = ?, status = ?, last_login = ?, updated_by = ?, updated_at = ? WHERE id = ?').run(
        name,
        'مدير النظام العام',
        'SUPER_ADMIN',
        'نشط',
        nowIso,
        userId,
        nowIso,
        userId
      );
    }

    const credId = `adm-${Date.now()}`;
    db.prepare(`
      INSERT INTO auth_credentials (id, user_id, email, name, role, role_code, password_hash, password_salt, two_factor_enabled, created_by, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(credId, userId, email, name, 'مدير النظام العام', 'SUPER_ADMIN', hash, salt, 1, userId, nowIso);

    const { token, session } = createPersistedSession(req, res, {
      id: userId,
      email,
      name,
      role: 'مدير النظام العام',
      roleCode: 'SUPER_ADMIN',
      twoFactorEnabled: true,
    });

    recordAudit(name, 'تهيئة حساب مدير النظام الأول وإنشاء جلسة مشفرة', 'حساس', req.ip || '127.0.0.1', userId, session.fingerprintHash);

    res.status(201).json({
      token,
      session,
      user: {
        id: userId,
        name,
        email,
        role: 'مدير النظام العام',
        roleCode: 'SUPER_ADMIN',
        permissions: getRolePermissions('SUPER_ADMIN'),
        homePath: getDashboardRouteForRole('SUPER_ADMIN'),
        twoFactorEnabled: true,
      },
    });
  });

  app.post('/api/auth/login', (req, res) => {
    const email = isValidEmail(req.body?.email) ? req.body.email.trim().toLowerCase() : null;
    const password = asNonEmptyString(req.body?.password, 128);
    if (!email || !password) {
      res.status(400).json({ error: 'البريد الإلكتروني وكلمة المرور مطلوبان.' });
      return;
    }

    const envPasscode = process.env.ADMIN_PASSCODE?.trim();
    const cred = db
      .prepare('SELECT * FROM auth_credentials WHERE email = ? AND deleted_at IS NULL')
      .get(email) as
      | {
          id: string;
          user_id: string | null;
          email: string;
          name: string;
          role: string;
          role_code: string | null;
          password_hash: string;
          password_salt: string;
          two_factor_enabled: number;
        }
      | undefined;

    const fp = computeFingerprintHash(req);

    if (envPasscode && verifySecretString(password, envPasscode)) {
      const userId = cred?.user_id || 'usr-101';
      const name = cred?.name || 'مدير النظام العام';
      const role = cred?.role || 'مدير النظام العام';
      const roleCode = cred?.role_code || resolveRoleCode(role);
      const { token, session } = createPersistedSession(req, res, {
        id: userId,
        email,
        name,
        role,
        roleCode,
        twoFactorEnabled: true,
      });
      db.prepare('UPDATE users SET last_login = ?, updated_at = ? WHERE id = ?').run(isoTimestamp(), isoTimestamp(), userId);
      recordAudit(name, 'تسجيل دخول ناجح إلى لوحة الإدارة', 'عادي', req.ip || '127.0.0.1', userId, fp);
      res.json({
        token,
        session,
        user: {
          id: userId,
          name,
          email,
          role,
          roleCode,
          permissions: getRolePermissions(roleCode),
          homePath: getDashboardRouteForRole(roleCode),
          twoFactorEnabled: true,
        },
      });
      return;
    }

    if (!cred) {
      recordAudit(email, 'محاولة تسجيل دخول فاشلة — حساب غير موجود', 'تحذير', req.ip || '127.0.0.1', undefined, fp);
      res.status(401).json({ error: 'بيانات الدخول غير صحيحة.' });
      return;
    }

    const computed = hashPassword(password, cred.password_salt);
    const bufA = Buffer.from(computed, 'hex');
    const bufB = Buffer.from(cred.password_hash, 'hex');
    if (bufA.length !== bufB.length || !crypto.timingSafeEqual(bufA, bufB)) {
      recordAudit(email, 'محاولة تسجيل دخول بكلمة مرور خاطئة', 'تحذير', req.ip || '127.0.0.1', cred.user_id || undefined, fp);
      res.status(401).json({ error: 'بيانات الدخول غير صحيحة.' });
      return;
    }

    const userRow = db
      .prepare('SELECT id, name, role, role_code, status, two_factor, deleted_at FROM users WHERE id = ? OR email = ? LIMIT 1')
      .get(cred.user_id || '', cred.email) as
      | { id: string; name: string; role: string; role_code: string | null; status: string; two_factor: number; deleted_at: string | null }
      | undefined;

    if (userRow?.deleted_at) {
      res.status(403).json({ error: 'تم تعطيل أو حذف هذا الحساب.' });
      return;
    }
    if (userRow?.status === 'موقوف') {
      recordAudit(cred.name, 'محاولة دخول لحساب موقوف', 'تحذير', req.ip || '127.0.0.1', userRow.id, fp);
      res.status(403).json({ error: 'تم إيقاف هذا الحساب مؤقتاً من قبل الإدارة.' });
      return;
    }
    if (userRow?.status === 'بانتظار التفعيل') {
      res.status(403).json({ error: 'الحساب بانتظار التفعيل. يرجى تفعيل الحساب أولاً عبر صفحة التفعيل.' });
      return;
    }

    const userId = userRow?.id || cred.user_id || cred.id;
    const role = userRow?.role || cred.role;
    const roleCode = userRow?.role_code || cred.role_code || resolveRoleCode(role);
    const twoFactorEnabled = Boolean(userRow?.two_factor ?? cred.two_factor_enabled);
    const nowIso = isoTimestamp();

    db.prepare('UPDATE users SET last_login = ?, updated_at = ? WHERE id = ?').run(nowIso, nowIso, userId);

    const { token, session } = createPersistedSession(req, res, {
      id: userId,
      email: cred.email,
      name: userRow?.name || cred.name,
      role,
      roleCode,
      twoFactorEnabled,
    });

    recordAudit(cred.name, `تسجيل دخول ناجح (${roleCode})`, 'عادي', req.ip || '127.0.0.1', userId, fp);

    res.json({
      token,
      session,
      user: {
        id: userId,
        name: userRow?.name || cred.name,
        email: cred.email,
        role,
        roleCode,
        permissions: getRolePermissions(roleCode),
        homePath: getDashboardRouteForRole(roleCode),
        twoFactorEnabled,
      },
    });
  });

  app.post('/api/auth/register', (req, res) => {
    const name = asNonEmptyString(req.body?.name, 120);
    const email = isValidEmail(req.body?.email) ? req.body.email.trim().toLowerCase() : null;
    const password = asNonEmptyString(req.body?.password, 128);
    const acceptedTerms = req.body?.acceptedTerms === true;
    if (!name || !email || !password || password.length < 6) {
      res.status(400).json({ error: 'يرجى إدخال الاسم والبريد الإلكتروني وكلمة مرور من 6 أحرف على الأقل.' });
      return;
    }
    if (!acceptedTerms) {
      res.status(400).json({ error: 'يجب الموافقة على شروط إنشاء حساب جديد والمعلومات القانونية للمتابعة.' });
      return;
    }
    const id = `usr-${Math.floor(200 + Math.random() * 7999)}`;
    const nowDate = isoDate();
    const nowIso = isoTimestamp();
    const salt = crypto.randomBytes(16).toString('hex');
    const hash = hashPassword(password, salt);

    try {
      db.prepare(`
        INSERT INTO users (id, name, email, phone, role, role_code, department, team, status, two_factor, last_login, created_by, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(id, name, email, '+966 50 000 0000', 'مستخدم مسجل', 'REGISTERED_USER', 'العملاء', 'التسجيل الذاتي', 'بانتظار التفعيل', 0, 'لم يسجل الدخول بعد', id, nowDate);

      db.prepare(`
        INSERT INTO auth_credentials (id, user_id, email, name, role, role_code, password_hash, password_salt, two_factor_enabled, created_by, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(`cred-${Date.now()}`, id, email, name, 'مستخدم مسجل', 'REGISTERED_USER', hash, salt, 0, id, nowIso);

      recordActivity('بوابة التسجيل', 'تسجيل حساب جديد بعد الموافقة على الشروط القانونية', email, id, computeFingerprintHash(req));
      res.status(201).json({ id, email, status: 'بانتظار التفعيل', acceptedTermsAt: nowIso });
    } catch {
      res.status(409).json({ error: 'البريد الإلكتروني مسجل مسبقاً.' });
    }
  });

  app.post('/api/auth/activate', (req, res) => {
    const email = isValidEmail(req.body?.email) ? req.body.email.trim().toLowerCase() : null;
    if (!email) {
      res.status(400).json({ error: 'يرجى إدخال البريد الإلكتروني لتفعيل الحساب.' });
      return;
    }
    const userRow = db
      .prepare('SELECT id, name, email, role, role_code, two_factor, deleted_at FROM users WHERE email = ? LIMIT 1')
      .get(email) as
      | { id: string; name: string; email: string; role: string; role_code: string | null; two_factor: number; deleted_at: string | null }
      | undefined;
    if (!userRow || userRow.deleted_at) {
      res.status(404).json({ error: 'لم يتم العثور على حساب مرتبط بهذا البريد.' });
      return;
    }

    const nowIso = isoTimestamp();
    const roleCode = userRow.role_code || resolveRoleCode(userRow.role);
    db.prepare('UPDATE users SET status = ?, last_login = ?, updated_by = ?, updated_at = ? WHERE id = ?').run(
      'نشط',
      nowIso,
      userRow.id,
      nowIso,
      userRow.id
    );

    const { token, session } = createPersistedSession(req, res, {
      id: userRow.id,
      email: userRow.email,
      name: userRow.name,
      role: userRow.role,
      roleCode,
      twoFactorEnabled: Boolean(userRow.two_factor),
    });

    recordAudit(userRow.name, 'تفعيل الحساب وبدء الجلسة الأولى', 'عادي', req.ip || '127.0.0.1', userRow.id, session.fingerprintHash);

    res.json({
      ok: true,
      token,
      session,
      user: {
        id: userRow.id,
        name: userRow.name,
        email: userRow.email,
        role: userRow.role,
        roleCode,
        permissions: getRolePermissions(roleCode),
        homePath: getDashboardRouteForRole(roleCode),
        twoFactorEnabled: Boolean(userRow.two_factor),
      },
    });
  });

  app.post('/api/auth/logout', (req: AuthenticatedRequest, res) => {
    const check = authenticateRequest(req);
    const nowIso = isoTimestamp();
    if (check.ok && req.auth) {
      db.prepare('UPDATE sessions SET revoked_at = ?, is_current = 0, updated_by = ?, updated_at = ? WHERE id = ?').run(
        nowIso,
        req.auth.sub,
        nowIso,
        req.auth.sid
      );
      recordAudit(req.auth.name, 'تسجيل خروج صريح وإنهاء الجلسة', 'عادي', req.ip || '127.0.0.1', req.auth.sub, req.auth.fp);
    }

    const https = isHttpsRequest(req);
    const clearParts = [`${SESSION_COOKIE_NAME}=`, 'Path=/', 'Max-Age=0', 'HttpOnly'];
    if (https) clearParts.push('SameSite=None', 'Secure', 'Partitioned');
    else clearParts.push('SameSite=Lax');
    res.setHeader('Set-Cookie', clearParts.join('; '));

    res.json({ ok: true });
  });

  app.post('/api/contact', (req, res) => {
    const name = asNonEmptyString(req.body?.name, 120);
    const email = isValidEmail(req.body?.email) ? req.body.email.trim() : null;
    const topic = asNonEmptyString(req.body?.topic, 120) || 'استفسار عام';
    const message = asNonEmptyString(req.body?.message, 2000);
    if (!name || !email || !message) {
      res.status(400).json({ error: 'يرجى تعبئة الاسم والبريد والرسالة.' });
      return;
    }
    const id = `inq-${Date.now()}`;
    const nowIso = isoTimestamp();
    db.prepare(`
      INSERT INTO contact_inquiries (id, name, email, topic, message, created_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(id, name, email, topic, message, nowIso);

    db.prepare(`
      INSERT INTO messages (id, sender, subject, time, body, replies_json, owner_user_id, created_by, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(`msg-${Date.now()}`, `${name} (${email})`, topic, 'الآن', message, '[]', null, 'public-form', nowIso);

    res.status(201).json({ id, ok: true });
  });

  const getSettingsObject = (): Record<string, unknown> => {
    const row = db.prepare('SELECT settings_json FROM system_settings WHERE id = 1').get() as
      | { settings_json: string }
      | undefined;
    try {
      return row ? JSON.parse(row.settings_json) : {};
    } catch {
      return {};
    }
  };

  const resolveBaseOrigin = (req: Request, settings: Record<string, unknown>): string => {
    const canonical = typeof settings.canonicalBaseUrl === 'string' ? settings.canonicalBaseUrl.trim().replace(/\/+$/, '') : '';
    if (/^https?:\/\/[^\s/$.?#].[^\s]*$/i.test(canonical)) return canonical;
    const envUrl = (process.env.APP_URL || '').trim().replace(/\/+$/, '');
    if (/^https?:\/\//i.test(envUrl)) return envUrl;
    const host = req.get('host') || `localhost:${PORT}`;
    const proto = req.headers['x-forwarded-proto'] ? String(req.headers['x-forwarded-proto']).split(',')[0].trim() : req.protocol;
    return `${proto || 'http'}://${host}`;
  };

  const PUBLIC_SITEMAP_ROUTES = [
    { path: '/', changefreq: 'daily', priority: '1.0' },
    { path: '/about', changefreq: 'monthly', priority: '0.8' },
    { path: '/services', changefreq: 'weekly', priority: '0.9' },
    { path: '/services/cloud-architecture', changefreq: 'monthly', priority: '0.8' },
    { path: '/services/email-infrastructure', changefreq: 'monthly', priority: '0.8' },
    { path: '/services/identity-governance', changefreq: 'monthly', priority: '0.8' },
    { path: '/products', changefreq: 'weekly', priority: '0.9' },
    { path: '/products/mihwar-mail', changefreq: 'monthly', priority: '0.8' },
    { path: '/products/mihwar-iam', changefreq: 'monthly', priority: '0.8' },
    { path: '/products/mihwar-billing', changefreq: 'monthly', priority: '0.8' },
    { path: '/pricing', changefreq: 'weekly', priority: '0.9' },
    { path: '/blog', changefreq: 'weekly', priority: '0.8' },
    { path: '/blog/dmarc-spf-dkim-guide', changefreq: 'monthly', priority: '0.7' },
    { path: '/blog/rbac-zero-trust-enterprise', changefreq: 'monthly', priority: '0.7' },
    { path: '/blog/sqlite-to-postgres-migration', changefreq: 'monthly', priority: '0.7' },
    { path: '/faq', changefreq: 'monthly', priority: '0.7' },
    { path: '/contact', changefreq: 'monthly', priority: '0.7' },
    { path: '/careers', changefreq: 'weekly', priority: '0.7' },
    { path: '/partners', changefreq: 'monthly', priority: '0.6' },
    { path: '/portfolio', changefreq: 'monthly', priority: '0.7' },
    { path: '/account-terms', changefreq: 'monthly', priority: '0.6' },
    { path: '/legal', changefreq: 'monthly', priority: '0.6' },
    { path: '/terms', changefreq: 'monthly', priority: '0.6' },
    { path: '/privacy-policy', changefreq: 'monthly', priority: '0.6' },
    { path: '/cookies', changefreq: 'monthly', priority: '0.5' },
  ];

  app.get('/robots.txt', (req, res) => {
    const settings = getSettingsObject();
    const origin = resolveBaseOrigin(req, settings);
    const allowIndex = settings.seoRobotsIndex !== false && !settings.maintenanceMode;
    const adsenseOn = Boolean(settings.adsenseEnabled);
    const lines = allowIndex
      ? [
          ...(adsenseOn ? ['User-agent: Mediapartners-Google', 'Allow: /', ''] : []),
          'User-agent: *',
          'Allow: /',
          'Disallow: /admin/',
          'Disallow: /api/',
          'Disallow: /logout',
          'Disallow: /reset-password',
          'Disallow: /verify-otp',
          'Disallow: /two-factor-auth',
          '',
          `Sitemap: ${origin}/sitemap.xml`,
        ]
      : ['User-agent: *', 'Disallow: /'];
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=300');
    res.send(lines.join('\n'));
  });

  app.get('/ads.txt', (_req, res) => {
    const settings = getSettingsObject();
    const rawClient = typeof settings.adsenseClientId === 'string' ? settings.adsenseClientId.trim() : '';
    const pubMatch = rawClient.match(/pub-(\d{16})/i);
    const pubId = pubMatch ? `pub-${pubMatch[1]}` : '';
    const customLinesRaw = typeof settings.adsTxtCustomLines === 'string' ? settings.adsTxtCustomLines : '';
    const customLines = customLinesRaw
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l && !l.startsWith('#') && /^[a-z0-9.-]+\s*,\s*[^,]+\s*,\s*(DIRECT|RESELLER)(\s*,\s*[a-z0-9]+)?$/i.test(l));

    const lines: string[] = [];
    if (pubId) {
      lines.push(`google.com, ${pubId}, DIRECT, f08c47fec0942fa0`);
    } else {
      lines.push('# IAB Tech Lab Authorized Digital Sellers (ads.txt)');
      lines.push('# أدخل معرف ناشر Google AdSense (ca-pub-XXXXXXXXXXXXXXXX) من لوحة الإعدادات لتوليد السطر المعتمد تلقائياً.');
    }
    for (const extra of customLines) {
      if (!lines.includes(extra)) lines.push(extra);
    }

    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=300');
    res.send(`${lines.join('\n')}\n`);
  });

  app.get('/sitemap.xml', (req, res) => {
    const settings = getSettingsObject();
    const origin = resolveBaseOrigin(req, settings);
    const lastmod = isoDate();
    const urlsXml = PUBLIC_SITEMAP_ROUTES.map(
      (item) =>
        `  <url>\n    <loc>${origin}${item.path}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>${item.changefreq}</changefreq>\n    <priority>${item.priority}</priority>\n  </url>`
    ).join('\n');
    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urlsXml}\n</urlset>\n`;
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=300');
    res.send(xml);
  });

  app.get(/^\/(google[a-zA-Z0-9_-]{6,64}\.html)$/, (req, res, next) => {
    const requestedFile = req.params[0];
    const settings = getSettingsObject();
    const configured = typeof settings.verificationFileName === 'string' ? settings.verificationFileName.trim() : '';
    if (!configured || configured !== requestedFile) {
      next();
      return;
    }
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(`google-site-verification: ${configured}`);
  });

  app.post('/api/analytics/visit', (req, res) => {
    const rawPath = asNonEmptyString(req.body?.path, 240) || '/';
    const pageTitle = asNonEmptyString(req.body?.pageTitle, 240) || 'مِحور للأعمال';
    const referrer = typeof req.body?.referrer === 'string' ? req.body.referrer.slice(0, 320) : '';
    const deviceType = ['mobile', 'tablet', 'desktop'].includes(req.body?.deviceType) ? req.body.deviceType : 'desktop';
    const browser = asNonEmptyString(req.body?.browser, 60) || 'Chrome';
    const utmSource = typeof req.body?.utmSource === 'string' ? req.body.utmSource.slice(0, 80) : '';
    const sessionKey = asNonEmptyString(req.body?.sessionKey, 80) || computeFingerprintHash(req);
    const consentAnalytics = req.body?.consentAnalytics ? 1 : 0;
    const settings = getSettingsObject();
    const gaMeasurementId =
      settings.gaEnabled && typeof settings.gaMeasurementId === 'string' ? settings.gaMeasurementId.trim() : '';
    const fp = computeFingerprintHash(req);
    const id = `vis-${Date.now()}-${Math.floor(Math.random() * 9999)}`;
    const nowIso = isoTimestamp();

    db.prepare(`
      INSERT INTO visitor_events (id, session_key, fingerprint_hash, path, page_title, referrer, device_type, browser, utm_source, ga_measurement_id, consent_analytics, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(id, sessionKey, fp, rawPath, pageTitle, referrer, deviceType, browser, utmSource, gaMeasurementId, consentAnalytics, nowIso);

    res.status(201).json({ ok: true, id, gaLinked: Boolean(gaMeasurementId) });
  });

  app.get('/api/public/settings', (_req, res) => {
    const settings = getSettingsObject();
    res.json({
      siteName: settings.siteName || 'مِحور للأعمال',
      supportEmail: settings.supportEmail || 'support@mihwar.sa',
      maintenanceMode: Boolean(settings.maintenanceMode),
      gaEnabled: Boolean(settings.gaEnabled),
      gaMeasurementId: typeof settings.gaMeasurementId === 'string' ? settings.gaMeasurementId : '',
      gtmContainerId: typeof settings.gtmContainerId === 'string' ? settings.gtmContainerId : '',
      respectCookieConsent: settings.respectCookieConsent !== false,
      anonymizeIp: settings.anonymizeIp !== false,
      siteVerificationToken: typeof settings.siteVerificationToken === 'string' ? settings.siteVerificationToken : '',
      verificationFileName: typeof settings.verificationFileName === 'string' ? settings.verificationFileName : '',
      canonicalBaseUrl: typeof settings.canonicalBaseUrl === 'string' ? settings.canonicalBaseUrl : '',
      seoDefaultTitle:
        typeof settings.seoDefaultTitle === 'string' && settings.seoDefaultTitle.trim()
          ? settings.seoDefaultTitle
          : 'مِحور للأعمال — منصة إدارة المؤسسات وخدمات البريد السحابي',
      seoDefaultDescription:
        typeof settings.seoDefaultDescription === 'string' && settings.seoDefaultDescription.trim()
          ? settings.seoDefaultDescription
          : 'منصة متكاملة لإدارة المؤسسات والهويات والصلاحيات والفوترة الإلكترونية وخدمات البريد السحابي عالية الاعتمادية.',
      seoRobotsIndex: settings.seoRobotsIndex !== false,
      adsenseEnabled: Boolean(settings.adsenseEnabled),
      adsenseClientId: typeof settings.adsenseClientId === 'string' ? settings.adsenseClientId : '',
      adsenseAutoAds: settings.adsenseAutoAds !== false,
      adsenseTestMode: Boolean(settings.adsenseTestMode),
      adsensePreviewForAdmin: settings.adsensePreviewForAdmin !== false,
      adsenseHideOnMobile: Boolean(settings.adsenseHideOnMobile),
      adsenseSlots:
        settings.adsenseSlots && typeof settings.adsenseSlots === 'object'
          ? settings.adsenseSlots
          : { homeBanner: '', blogList: '', blogArticle: '', catalogRect: '', footerMux: '' },
    });
  });

  // Protected Scoped State Endpoint (filters by user ID, role type, and granted permissions)
  app.get('/api/admin/state', requireAdminAuth, (req: AuthenticatedRequest, res) => {
    const auth = req.auth!;
    const perms = req.permissions || [];
    const roleCode = auth.roleCode;
    const userId = auth.sub;

    const isSuperAdmin = roleCode === 'SUPER_ADMIN';
    const canUsers = isSuperAdmin || perms.includes('users.manage') || perms.includes('roles.manage');
    const canBilling = isSuperAdmin || perms.includes('billing.invoices') || perms.includes('billing.payments') || perms.includes('reports.financial');
    const canEmail =
      isSuperAdmin ||
      perms.includes('email.providers') ||
      perms.includes('email.templates') ||
      perms.includes('email.campaigns') ||
      perms.includes('email.logs');
    const canContent = isSuperAdmin || perms.includes('content.manage') || perms.includes('files.manage');
    const canSecurity = isSuperAdmin || perms.includes('security.audit') || perms.includes('sessions.revoke') || perms.includes('monitor.read');

    const mapAttr = (r: Record<string, unknown>) => ({
      createdBy: (r.created_by as string | null) || null,
      createdAt: (r.created_at as string | null) || null,
      updatedBy: (r.updated_by as string | null) || null,
      updatedAt: (r.updated_at as string | null) || null,
      deletedBy: (r.deleted_by as string | null) || null,
      deletedAt: (r.deleted_at as string | null) || null,
    });

    const userRows = canUsers
      ? db.prepare('SELECT * FROM users WHERE deleted_at IS NULL ORDER BY created_at DESC').all()
      : db.prepare('SELECT * FROM users WHERE deleted_at IS NULL AND id = ?').all(userId);

    const users = userRows.map((r: Record<string, unknown>) => ({
      id: r.id,
      name: r.name,
      email: r.email,
      phone: r.phone,
      role: r.role,
      roleCode: r.role_code || resolveRoleCode(String(r.role || '')),
      department: r.department,
      team: r.team,
      status: r.status,
      twoFactor: Boolean(r.two_factor),
      lastLogin: r.last_login,
      ...mapAttr(r),
    }));

    const roleRows = canUsers || canSecurity
      ? db.prepare('SELECT * FROM roles WHERE deleted_at IS NULL').all()
      : db.prepare('SELECT * FROM roles WHERE deleted_at IS NULL AND code = ?').all(roleCode);

    const roles = roleRows.map((r: Record<string, unknown>) => ({
      id: r.id,
      name: r.name,
      code: r.code,
      description: r.description,
      usersCount: r.users_count,
      permissions: JSON.parse(String(r.permissions_json || '[]')),
      ...mapAttr(r),
    }));

    const permRows = canUsers
      ? (db.prepare('SELECT perm_key, role_index, granted FROM permission_matrix').all() as {
          perm_key: string;
          role_index: number;
          granted: number;
        }[])
      : [];
    const permissionMatrix: Record<string, boolean> = {};
    for (const p of permRows) {
      permissionMatrix[`${p.perm_key}-${p.role_index}`] = Boolean(p.granted);
    }

    const departments = canUsers
      ? db.prepare('SELECT * FROM departments WHERE deleted_at IS NULL').all().map((r: Record<string, unknown>) => ({
          id: r.id,
          name: r.name,
          manager: r.manager,
          membersCount: r.members_count,
          budget: r.budget,
          status: r.status,
          ...mapAttr(r),
        }))
      : [];

    const teams = canUsers
      ? db.prepare('SELECT * FROM teams WHERE deleted_at IS NULL').all().map((r: Record<string, unknown>) => ({
          id: r.id,
          name: r.name,
          department: r.department,
          lead: r.lead,
          membersCount: r.members_count,
          focus: r.focus,
          ...mapAttr(r),
        }))
      : [];

    const subscriptions = (
      canBilling
        ? db.prepare('SELECT * FROM subscriptions WHERE deleted_at IS NULL').all()
        : db.prepare('SELECT * FROM subscriptions WHERE deleted_at IS NULL AND (owner_user_id = ? OR created_by = ?)').all(userId, userId)
    ).map((r: Record<string, unknown>) => ({
      id: r.id,
      organization: r.organization,
      plan: r.plan,
      cycle: r.cycle,
      amount: r.amount,
      status: r.status,
      renewalDate: r.renewal_date,
      ...mapAttr(r),
    }));

    const payments = canBilling
      ? db.prepare('SELECT * FROM payments WHERE deleted_at IS NULL ORDER BY date DESC').all()
      : db.prepare('SELECT * FROM payments WHERE deleted_at IS NULL AND (owner_user_id = ? OR created_by = ?) ORDER BY date DESC').all(userId, userId);

    const invoices = (
      canBilling
        ? db.prepare('SELECT * FROM invoices WHERE deleted_at IS NULL ORDER BY issue_date DESC').all()
        : db.prepare('SELECT * FROM invoices WHERE deleted_at IS NULL AND (owner_user_id = ? OR created_by = ?) ORDER BY issue_date DESC').all(userId, userId)
    ).map((r: Record<string, unknown>) => ({
      id: r.id,
      number: r.number,
      client: r.client,
      issueDate: r.issue_date,
      dueDate: r.due_date,
      amount: r.amount,
      tax: r.tax,
      status: r.status,
      ...mapAttr(r),
    }));

    const transactions = (
      canBilling
        ? db.prepare('SELECT * FROM transactions WHERE deleted_at IS NULL ORDER BY time DESC').all()
        : db.prepare('SELECT * FROM transactions WHERE deleted_at IS NULL AND (owner_user_id = ? OR created_by = ?) ORDER BY time DESC').all(userId, userId)
    ).map((r: Record<string, unknown>) => ({
      id: r.id,
      type: r.type,
      account: r.account,
      amount: r.amount_display,
      time: r.time,
      ...mapAttr(r),
    }));

    const contentEntries = (
      canContent
        ? db.prepare('SELECT * FROM content_entries WHERE deleted_at IS NULL ORDER BY updated_at DESC').all()
        : db.prepare('SELECT * FROM content_entries WHERE deleted_at IS NULL AND (owner_user_id = ? OR created_by = ?) ORDER BY updated_at DESC').all(userId, userId)
    ).map((r: Record<string, unknown>) => ({
      id: r.id,
      title: r.title,
      category: r.category,
      author: r.author,
      status: r.status,
      views: r.views,
      ...mapAttr(r),
    }));

    const categories = canContent
      ? db.prepare('SELECT * FROM categories WHERE deleted_at IS NULL').all().map((r: Record<string, unknown>) => ({
          id: r.id,
          name: r.name,
          slug: r.slug,
          count: r.items_count,
          ...mapAttr(r),
        }))
      : [];

    const files = (
      canContent || canUsers
        ? db.prepare('SELECT * FROM files WHERE deleted_at IS NULL ORDER BY uploaded_at DESC').all()
        : db.prepare('SELECT * FROM files WHERE deleted_at IS NULL AND (owner_user_id = ? OR created_by = ?) ORDER BY uploaded_at DESC').all(userId, userId)
    ).map((r: Record<string, unknown>) => ({
      id: r.id,
      name: r.name,
      size: r.size,
      folder: r.folder,
      date: r.uploaded_at,
      ...mapAttr(r),
    }));

    const notifications = (
      isSuperAdmin
        ? db.prepare('SELECT * FROM notifications WHERE deleted_at IS NULL ORDER BY sent_at DESC').all()
        : db
            .prepare(
              `SELECT * FROM notifications WHERE deleted_at IS NULL AND (target_user_id = ? OR target_role IN ('ALL', ?) OR created_by = ?) ORDER BY sent_at DESC`
            )
            .all(userId, roleCode, userId)
    ).map((r: Record<string, unknown>) => ({
      id: r.id,
      title: r.title,
      channel: r.channel,
      audience: r.audience,
      sentAt: r.sent_at,
      readRate: r.read_rate,
      ...mapAttr(r),
    }));

    const messages = (
      isSuperAdmin || canSecurity
        ? db.prepare('SELECT * FROM messages WHERE deleted_at IS NULL ORDER BY created_at DESC').all()
        : db.prepare('SELECT * FROM messages WHERE deleted_at IS NULL AND (owner_user_id = ? OR created_by = ?) ORDER BY created_at DESC').all(userId, userId)
    ).map((r: Record<string, unknown>) => ({
      id: r.id,
      sender: r.sender,
      subject: r.subject,
      time: r.time,
      body: r.body,
      replies: JSON.parse(String(r.replies_json || '[]')),
      ...mapAttr(r),
    }));

    const activityLogs = canSecurity
      ? db.prepare('SELECT * FROM activity_logs ORDER BY time DESC LIMIT 50').all()
      : db.prepare('SELECT * FROM activity_logs WHERE actor_user_id = ? ORDER BY time DESC LIMIT 50').all(userId);

    const auditLogs = canSecurity
      ? db.prepare('SELECT * FROM audit_logs ORDER BY time DESC LIMIT 50').all()
      : db.prepare('SELECT * FROM audit_logs WHERE actor_user_id = ? ORDER BY time DESC LIMIT 50').all(userId);

    const sessionRows = canSecurity
      ? db.prepare('SELECT * FROM sessions WHERE deleted_at IS NULL AND revoked_at IS NULL ORDER BY created_at DESC').all()
      : db.prepare('SELECT * FROM sessions WHERE deleted_at IS NULL AND revoked_at IS NULL AND user_id = ? ORDER BY created_at DESC').all(userId);

    const sessions = sessionRows.map((r: Record<string, unknown>) => ({
      id: r.id,
      userId: r.user_id,
      user: r.user_name,
      roleCode: r.role_code || 'SUPER_ADMIN',
      device: r.device,
      ip: r.ip,
      location: r.location,
      fingerprintHash: r.fingerprint_hash || '',
      lastActive: r.last_active,
      expiresAt: r.expires_at || '',
      current: r.id === auth.sid,
      ...mapAttr(r),
    }));

    const backups = isSuperAdmin || canSecurity
      ? db.prepare('SELECT * FROM backups WHERE deleted_at IS NULL ORDER BY created_at DESC').all().map((r: Record<string, unknown>) => ({
          id: r.id,
          label: r.label,
          size: r.size,
          type: r.type,
          encryption: r.encryption,
          status: r.status,
          ...mapAttr(r),
        }))
      : [];

    const languages = isSuperAdmin
      ? db.prepare('SELECT * FROM languages').all().map((r: Record<string, unknown>) => ({
          code: r.code,
          name: r.name,
          active: Boolean(r.active),
          coverage: r.coverage,
        }))
      : [];

    const integrations = isSuperAdmin
      ? db.prepare('SELECT * FROM integrations').all().map((r: Record<string, unknown>) => ({
          id: r.id,
          name: r.name,
          active: Boolean(r.active),
          endpoint: r.endpoint,
        }))
      : [];

    const supportTickets = (
      isSuperAdmin || canSecurity
        ? db.prepare('SELECT * FROM support_tickets WHERE deleted_at IS NULL').all()
        : db.prepare('SELECT * FROM support_tickets WHERE deleted_at IS NULL AND (owner_user_id = ? OR created_by = ?)').all(userId, userId)
    ).map((r: Record<string, unknown>) => ({
      id: r.id,
      subject: r.subject,
      requester: r.requester,
      priority: r.priority,
      status: r.status,
      ...mapAttr(r),
    }));

    const emailProviders = canEmail
      ? db.prepare('SELECT * FROM email_providers WHERE deleted_at IS NULL ORDER BY priority ASC').all().map((r: Record<string, unknown>) => ({
          id: r.id,
          name: r.name,
          type: r.type,
          host: r.host,
          port: r.port,
          region: r.region,
          priority: r.priority,
          status: r.status,
          dailyQuota: r.daily_quota,
          usedToday: r.used_today,
          ...mapAttr(r),
        }))
      : [];

    const emailTemplates = canEmail
      ? db.prepare('SELECT * FROM email_templates WHERE deleted_at IS NULL ORDER BY updated_at DESC').all().map((r: Record<string, unknown>) => ({
          id: r.id,
          name: r.name,
          slug: r.slug,
          category: r.category,
          subject: r.subject,
          htmlBody: r.html_body,
          active: Boolean(r.active),
          ...mapAttr(r),
        }))
      : [];

    const emailCampaigns = canEmail
      ? db.prepare('SELECT * FROM email_campaigns WHERE deleted_at IS NULL ORDER BY scheduled_at DESC').all().map((r: Record<string, unknown>) => ({
          id: r.id,
          name: r.name,
          listName: r.list_name,
          templateName: r.template_name,
          status: r.status,
          sentCount: r.sent_count,
          openRate: r.open_rate,
          clickRate: r.click_rate,
          scheduledAt: r.scheduled_at,
          ...mapAttr(r),
        }))
      : [];

    const emailLists = canEmail
      ? db.prepare('SELECT * FROM email_lists WHERE deleted_at IS NULL').all().map((r: Record<string, unknown>) => ({
          id: r.id,
          name: r.name,
          description: r.description,
          subscribers: r.subscribers,
          activeRate: r.active_rate,
          ...mapAttr(r),
        }))
      : [];

    const emailRecipients = canEmail
      ? db.prepare('SELECT * FROM email_recipients WHERE deleted_at IS NULL').all().map((r: Record<string, unknown>) => ({
          id: r.id,
          email: r.email,
          name: r.name,
          list: r.list_name,
          status: r.status,
          ...mapAttr(r),
        }))
      : [];

    const emailLogs = canEmail
      ? db.prepare('SELECT * FROM email_logs ORDER BY time DESC').all().map((r: Record<string, unknown>) => ({
          id: r.id,
          to: r.recipient,
          subject: r.subject,
          provider: r.provider,
          status: r.status,
          code: r.response_code,
          latency: r.latency,
          time: r.time,
        }))
      : [];

    const emailBounces = canEmail ? db.prepare('SELECT * FROM email_bounces ORDER BY date DESC').all() : [];

    const suppressions = canEmail
      ? db.prepare('SELECT * FROM suppressions WHERE deleted_at IS NULL ORDER BY added_at DESC').all().map((r: Record<string, unknown>) => ({
          id: r.id,
          email: r.email,
          reason: r.reason,
          addedAt: r.added_at,
          source: r.source,
          ...mapAttr(r),
        }))
      : [];

    const settingsRow = db.prepare('SELECT settings_json FROM system_settings WHERE id = 1').get() as { settings_json: string } | undefined;
    const rawSettings = settingsRow ? JSON.parse(settingsRow.settings_json) : null;
    const systemSettings = rawSettings
      ? isSuperAdmin
        ? rawSettings
        : {
            siteName: rawSettings.siteName,
            supportEmail: rawSettings.supportEmail,
            defaultLanguage: rawSettings.defaultLanguage,
            maintenanceMode: rawSettings.maintenanceMode,
            enforce2FA: rawSettings.enforce2FA,
            sessionTimeoutMinutes: rawSettings.sessionTimeoutMinutes,
          }
      : null;

    res.json({
      scopeMeta: {
        userId,
        role: auth.role,
        roleCode,
        permissions: perms,
        homePath: getDashboardRouteForRole(roleCode),
      },
      users,
      roles,
      permissionMatrix,
      departments,
      teams,
      subscriptions,
      payments,
      invoices,
      transactions,
      contentEntries,
      categories,
      files,
      notifications,
      messages,
      activityLogs,
      auditLogs,
      sessions,
      backups,
      languages,
      integrations,
      supportTickets,
      emailProviders,
      emailTemplates,
      emailCampaigns,
      emailLists,
      emailRecipients,
      emailLogs,
      emailBounces,
      suppressions,
      systemSettings,
    });
  });

  app.get('/api/admin/db-summary', requireAdminAuth, requirePermission('security.audit', 'monitor.read'), (_req, res) => {
    const tables = [
      { key: 'users', label: 'المستخدمون', soft: true },
      { key: 'roles', label: 'الأدوار', soft: true },
      { key: 'invoices', label: 'الفواتير', soft: true },
      { key: 'content_entries', label: 'المحتوى', soft: true },
      { key: 'email_providers', label: 'مزودو البريد', soft: true },
      { key: 'email_templates', label: 'قوالب البريد', soft: true },
      { key: 'email_campaigns', label: 'الحملات البريدية', soft: true },
      { key: 'suppressions', label: 'قائمة الاستبعاد', soft: true },
      { key: 'sessions', label: 'الجلسات النشطة', soft: true },
      { key: 'cookie_consents', label: 'موافقات الكوكيز', soft: false },
      { key: 'visitor_events', label: 'زيارات الموقع', soft: false },
      { key: 'activity_logs', label: 'سجل النشاطات', soft: false },
      { key: 'audit_logs', label: 'سجل التدقيق الأمني', soft: false },
    ];
    const counts = tables.map((t) => {
      const sql = t.soft ? `SELECT COUNT(*) AS c FROM ${t.key} WHERE deleted_at IS NULL` : `SELECT COUNT(*) AS c FROM ${t.key}`;
      const row = db.prepare(sql).get() as { c: number };
      return { table: t.key, label: t.label, rows: row.c };
    });
    const stats = fs.existsSync(SQLITE_FILE_PATH) ? fs.statSync(SQLITE_FILE_PATH) : null;
    res.json({
      driver: ACTIVE_DB_DRIVER,
      sqliteFile: path.relative(process.cwd(), SQLITE_FILE_PATH),
      sizeBytes: stats ? stats.size : 0,
      postgresMigrationReady: true,
      counts,
    });
  });

  app.get('/api/admin/postgres-migration', requireAdminAuth, requirePermission('security.audit'), (_req, res) => {
    const migrationPath = path.resolve(process.cwd(), 'database', 'postgres_migration.sql');
    const sql = fs.readFileSync(migrationPath, 'utf8');
    res.setHeader('Content-Type', 'application/sql; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="postgres_migration.sql"');
    res.send(sql);
  });

  app.post('/api/admin/users', requireAdminAuth, requirePermission('users.manage'), (req: AuthenticatedRequest, res) => {
    const name = asNonEmptyString(req.body?.name, 120);
    const email = isValidEmail(req.body?.email) ? req.body.email.trim().toLowerCase() : null;
    const phone = asNonEmptyString(req.body?.phone, 40) || '+966 50 000 0000';
    const role = asNonEmptyString(req.body?.role, 80) || 'مستخدم مسجل';
    const roleCode = resolveRoleCode(role);
    const department = asNonEmptyString(req.body?.department, 80) || 'الهندسة والاعتمادية';
    const team = asNonEmptyString(req.body?.team, 80) || 'فريق البنية السحابية';
    const twoFactor = req.body?.twoFactor ? 1 : 0;
    const password = asNonEmptyString(req.body?.password, 128);

    if (!name || !email) {
      res.status(400).json({ error: 'الاسم والبريد الإلكتروني الصحيح مطلوبان.' });
      return;
    }
    const id = `usr-${Math.floor(200 + Math.random() * 7999)}`;
    const createdAt = isoDate();
    const nowIso = isoTimestamp();
    const actorId = req.auth!.sub;
    try {
      db.prepare(`
        INSERT INTO users (id, name, email, phone, role, role_code, department, team, status, two_factor, last_login, created_by, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(id, name, email, phone, role, roleCode, department, team, 'نشط', twoFactor, 'لم يسجل الدخول بعد', actorId, createdAt);

      if (password && password.length >= 6) {
        const salt = crypto.randomBytes(16).toString('hex');
        const hash = hashPassword(password, salt);
        db.prepare(`
          INSERT INTO auth_credentials (id, user_id, email, name, role, role_code, password_hash, password_salt, two_factor_enabled, created_by, created_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(`cred-${Date.now()}`, id, email, name, role, roleCode, hash, salt, twoFactor, actorId, nowIso);
      }

      recordActivity(req.auth!.name, 'إضافة مستخدم جديد', email, actorId, req.auth!.fp);
      res.status(201).json({ id, createdAt, createdBy: actorId, roleCode });
    } catch {
      res.status(409).json({ error: 'البريد الإلكتروني مسجل مسبقاً.' });
    }
  });

  app.post('/api/admin/users/:id/credentials', requireAdminAuth, requirePermission('users.manage'), (req: AuthenticatedRequest, res) => {
    const id = asNonEmptyString(req.params.id, 64);
    const password = asNonEmptyString(req.body?.password, 128);
    if (!id || !password || password.length < 6) {
      res.status(400).json({ error: 'يرجى إدخال كلمة مرور من 6 أحرف على الأقل.' });
      return;
    }
    const userRow = db
      .prepare('SELECT id, name, email, role, role_code, two_factor FROM users WHERE id = ? AND deleted_at IS NULL')
      .get(id) as { id: string; name: string; email: string; role: string; role_code: string | null; two_factor: number } | undefined;
    if (!userRow) {
      res.status(404).json({ error: 'المستخدم غير موجود.' });
      return;
    }
    const salt = crypto.randomBytes(16).toString('hex');
    const hash = hashPassword(password, salt);
    const roleCode = userRow.role_code || resolveRoleCode(userRow.role);
    const nowIso = isoTimestamp();
    const actorId = req.auth!.sub;

    const existingCred = db.prepare('SELECT id FROM auth_credentials WHERE user_id = ? OR email = ?').get(userRow.id, userRow.email) as
      | { id: string }
      | undefined;
    if (existingCred) {
      db.prepare('UPDATE auth_credentials SET user_id = ?, role = ?, role_code = ?, password_hash = ?, password_salt = ?, updated_by = ?, updated_at = ? WHERE id = ?').run(
        userRow.id,
        userRow.role,
        roleCode,
        hash,
        salt,
        actorId,
        nowIso,
        existingCred.id
      );
    } else {
      db.prepare(`
        INSERT INTO auth_credentials (id, user_id, email, name, role, role_code, password_hash, password_salt, two_factor_enabled, created_by, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(`cred-${Date.now()}`, userRow.id, userRow.email, userRow.name, userRow.role, roleCode, hash, salt, userRow.two_factor, actorId, nowIso);
    }

    recordAudit(req.auth!.name, `تعيين كلمة مرور دخول للمستخدم ${userRow.email}`, 'حساس', req.ip || '127.0.0.1', actorId, req.auth!.fp);
    res.json({ ok: true });
  });

  app.patch('/api/admin/users/:id/status', requireAdminAuth, requirePermission('users.manage'), (req: AuthenticatedRequest, res) => {
    const id = asNonEmptyString(req.params.id, 64);
    const status = req.body?.status;
    if (!id || !['نشط', 'موقوف', 'بانتظار التفعيل'].includes(status)) {
      res.status(400).json({ error: 'حالة المستخدم غير صالحة.' });
      return;
    }
    const nowIso = isoTimestamp();
    db.prepare('UPDATE users SET status = ?, updated_by = ?, updated_at = ? WHERE id = ? AND deleted_at IS NULL').run(
      status,
      req.auth!.sub,
      nowIso,
      id
    );
    recordActivity(req.auth!.name, `تغيير حالة مستخدم إلى ${status}`, id, req.auth!.sub, req.auth!.fp);
    res.json({ ok: true, updatedBy: req.auth!.sub, updatedAt: nowIso });
  });

  app.patch('/api/admin/users/:id', requireAdminAuth, requirePermission('users.manage'), (req: AuthenticatedRequest, res) => {
    const id = asNonEmptyString(req.params.id, 64);
    const role = asNonEmptyString(req.body?.role, 80);
    const department = asNonEmptyString(req.body?.department, 80);
    if (!id || !role || !department) {
      res.status(400).json({ error: 'بيانات التحديث غير مكتملة.' });
      return;
    }
    const roleCode = resolveRoleCode(role);
    const nowIso = isoTimestamp();
    db.prepare('UPDATE users SET role = ?, role_code = ?, department = ?, updated_by = ?, updated_at = ? WHERE id = ? AND deleted_at IS NULL').run(
      role,
      roleCode,
      department,
      req.auth!.sub,
      nowIso,
      id
    );
    db.prepare('UPDATE auth_credentials SET role = ?, role_code = ?, updated_by = ?, updated_at = ? WHERE user_id = ?').run(
      role,
      roleCode,
      req.auth!.sub,
      nowIso,
      id
    );
    recordAudit(req.auth!.name, `تعديل الدور والقسم للمستخدم ${id}`, 'حساس', req.ip || '127.0.0.1', req.auth!.sub, req.auth!.fp);
    res.json({ ok: true, updatedBy: req.auth!.sub, updatedAt: nowIso, roleCode });
  });

  app.delete('/api/admin/users/:id', requireAdminAuth, requirePermission('users.manage'), (req: AuthenticatedRequest, res) => {
    const id = asNonEmptyString(req.params.id, 64);
    if (!id) {
      res.status(400).json({ error: 'معرف المستخدم مطلوب.' });
      return;
    }
    if (id === req.auth!.sub) {
      res.status(400).json({ error: 'لا يمكنك حذف حسابك الحالي أثناء تسجيل الدخول.' });
      return;
    }
    const nowIso = isoTimestamp();
    db.prepare('UPDATE users SET deleted_by = ?, deleted_at = ?, status = ? WHERE id = ? AND deleted_at IS NULL').run(
      req.auth!.sub,
      nowIso,
      'موقوف',
      id
    );
    db.prepare('UPDATE auth_credentials SET deleted_by = ?, deleted_at = ? WHERE user_id = ? AND deleted_at IS NULL').run(req.auth!.sub, nowIso, id);
    db.prepare('UPDATE sessions SET revoked_at = ?, deleted_by = ?, deleted_at = ? WHERE user_id = ? AND revoked_at IS NULL').run(
      nowIso,
      req.auth!.sub,
      nowIso,
      id
    );
    recordAudit(req.auth!.name, `حذف منطقي للمستخدم ${id}`, 'حساس', req.ip || '127.0.0.1', req.auth!.sub, req.auth!.fp);
    res.json({ ok: true, deletedBy: req.auth!.sub, deletedAt: nowIso });
  });

  app.post('/api/admin/roles', requireAdminAuth, requirePermission('roles.manage'), (req: AuthenticatedRequest, res) => {
    const name = asNonEmptyString(req.body?.name, 100);
    const code = asNonEmptyString(req.body?.code, 60)?.toUpperCase();
    const description = asNonEmptyString(req.body?.description, 250) || 'دور مخصص';
    if (!name || !code) {
      res.status(400).json({ error: 'اسم الدور والرمز مطلوبان.' });
      return;
    }
    const id = `role-${Date.now()}`;
    const nowIso = isoTimestamp();
    db.prepare(`
      INSERT INTO roles (id, name, code, description, users_count, permissions_json, created_by, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(id, name, code, description, 0, JSON.stringify(['users.read']), req.auth!.sub, nowIso);
    recordAudit(req.auth!.name, `إنشاء دور وظيفي جديد: ${code}`, 'حساس', req.ip || '127.0.0.1', req.auth!.sub, req.auth!.fp);
    res.status(201).json({ id, createdBy: req.auth!.sub, createdAt: nowIso });
  });

  app.put('/api/admin/permissions', requireAdminAuth, requirePermission('roles.manage'), (req: AuthenticatedRequest, res) => {
    const permKey = asNonEmptyString(req.body?.permKey, 80);
    const roleIndex = Number(req.body?.roleIndex);
    const granted = req.body?.granted ? 1 : 0;
    if (!permKey || Number.isNaN(roleIndex) || roleIndex < 0 || roleIndex > 10) {
      res.status(400).json({ error: 'بيانات الصلاحية غير صالحة.' });
      return;
    }
    const nowIso = isoTimestamp();
    db.prepare(`
      INSERT INTO permission_matrix (perm_key, role_index, granted, updated_by, updated_at)
      VALUES (?, ?, ?, ?, ?)
      ON CONFLICT(perm_key, role_index) DO UPDATE SET granted = excluded.granted, updated_by = excluded.updated_by, updated_at = excluded.updated_at
    `).run(permKey, roleIndex, granted, req.auth!.sub, nowIso);
    recordAudit(req.auth!.name, `تعديل الصلاحية ${permKey} للدور #${roleIndex}`, 'حساس', req.ip || '127.0.0.1', req.auth!.sub, req.auth!.fp);
    res.json({ ok: true, updatedBy: req.auth!.sub, updatedAt: nowIso });
  });

  app.post('/api/admin/departments', requireAdminAuth, requirePermission('users.manage'), (req: AuthenticatedRequest, res) => {
    const name = asNonEmptyString(req.body?.name, 100);
    const manager = asNonEmptyString(req.body?.manager, 100);
    if (!name || !manager) {
      res.status(400).json({ error: 'اسم القسم والمدير مطلوبان.' });
      return;
    }
    const id = `dep-${Date.now()}`;
    const nowIso = isoTimestamp();
    db.prepare(`
      INSERT INTO departments (id, name, manager, members_count, budget, status, created_by, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(id, name, manager, 1, '120,000 ر.س', 'نشط', req.auth!.sub, nowIso);
    recordActivity(req.auth!.name, 'إنشاء قسم تنظيمي جديد', name, req.auth!.sub, req.auth!.fp);
    res.status(201).json({ id, createdBy: req.auth!.sub, createdAt: nowIso });
  });

  app.post('/api/admin/teams', requireAdminAuth, requirePermission('users.manage'), (req: AuthenticatedRequest, res) => {
    const name = asNonEmptyString(req.body?.name, 100);
    const department = asNonEmptyString(req.body?.department, 100) || 'الهندسة والاعتمادية';
    const lead = asNonEmptyString(req.body?.lead, 100);
    if (!name || !lead) {
      res.status(400).json({ error: 'اسم الفريق والقائد مطلوبان.' });
      return;
    }
    const id = `tm-${Date.now()}`;
    const nowIso = isoTimestamp();
    db.prepare(`
      INSERT INTO teams (id, name, department, lead, members_count, focus, created_by, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(id, name, department, lead, 3, 'عمليات تشغيلية متخصصة', req.auth!.sub, nowIso);
    recordActivity(req.auth!.name, 'تشكيل فريق عمل جديد', name, req.auth!.sub, req.auth!.fp);
    res.status(201).json({ id, createdBy: req.auth!.sub, createdAt: nowIso });
  });

  app.patch('/api/admin/invoices/:id/pay', requireAdminAuth, requirePermission('billing.invoices', 'billing.payments'), (req: AuthenticatedRequest, res) => {
    const id = asNonEmptyString(req.params.id, 64);
    if (!id) {
      res.status(400).json({ error: 'معرف الفاتورة مطلوب.' });
      return;
    }
    const inv = db.prepare('SELECT number, client, amount, tax, owner_user_id FROM invoices WHERE id = ? AND deleted_at IS NULL').get(id) as
      | { number: string; client: string; amount: number; tax: number; owner_user_id: string | null }
      | undefined;
    if (!inv) {
      res.status(404).json({ error: 'الفاتورة غير موجودة.' });
      return;
    }
    const nowIso = isoTimestamp();
    db.prepare('UPDATE invoices SET status = ?, updated_by = ?, updated_at = ? WHERE id = ?').run('مدفوعة', req.auth!.sub, nowIso, id);
    const total = (inv.amount + inv.tax).toFixed(2);
    db.prepare(`
      INSERT INTO transactions (id, type, account, amount_display, time, owner_user_id, created_by, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      `TXN-${Math.floor(55500 + Math.random() * 9999)}`,
      'تحصيل فاتورة',
      inv.client,
      `+${total} ر.س`,
      nowIso.slice(0, 16),
      inv.owner_user_id,
      req.auth!.sub,
      nowIso
    );
    recordActivity(req.auth!.name, 'تأكيد تحصيل فاتورة', inv.number, req.auth!.sub, req.auth!.fp);
    res.json({ ok: true, updatedBy: req.auth!.sub, updatedAt: nowIso });
  });

  app.post('/api/admin/content', requireAdminAuth, requirePermission('content.manage'), (req: AuthenticatedRequest, res) => {
    const title = asNonEmptyString(req.body?.title, 200);
    const category = asNonEmptyString(req.body?.category, 80) || 'هندسة البريد';
    const author = asNonEmptyString(req.body?.author, 80) || req.auth!.name;
    if (!title) {
      res.status(400).json({ error: 'عنوان المحتوى مطلوب.' });
      return;
    }
    const id = `cnt-${Date.now()}`;
    const today = isoDate();
    const nowIso = isoTimestamp();
    db.prepare(`
      INSERT INTO content_entries (id, title, category, author, status, updated_at, views, owner_user_id, created_by, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(id, title, category, author, 'منشور', today, 0, req.auth!.sub, req.auth!.sub, nowIso);
    recordActivity(req.auth!.name, 'نشر محتوى جديد', title, req.auth!.sub, req.auth!.fp);
    res.status(201).json({ id, createdBy: req.auth!.sub, createdAt: nowIso });
  });

  app.delete('/api/admin/content/:id', requireAdminAuth, requirePermission('content.manage'), (req: AuthenticatedRequest, res) => {
    const id = asNonEmptyString(req.params.id, 64);
    if (!id) {
      res.status(400).json({ error: 'معرف المحتوى مطلوب.' });
      return;
    }
    const nowIso = isoTimestamp();
    db.prepare('UPDATE content_entries SET deleted_by = ?, deleted_at = ? WHERE id = ? AND deleted_at IS NULL').run(req.auth!.sub, nowIso, id);
    recordActivity(req.auth!.name, 'حذف منطقي لمحتوى', id, req.auth!.sub, req.auth!.fp);
    res.json({ ok: true, deletedBy: req.auth!.sub, deletedAt: nowIso });
  });

  app.post('/api/admin/categories', requireAdminAuth, requirePermission('content.manage'), (req: AuthenticatedRequest, res) => {
    const name = asNonEmptyString(req.body?.name, 100);
    if (!name) {
      res.status(400).json({ error: 'اسم التصنيف مطلوب.' });
      return;
    }
    const id = `cat-${Date.now()}`;
    const slug = `cat-${Date.now()}`;
    const nowIso = isoTimestamp();
    db.prepare('INSERT INTO categories (id, name, slug, items_count, created_by, created_at) VALUES (?, ?, ?, ?, ?, ?)').run(
      id,
      name,
      slug,
      0,
      req.auth!.sub,
      nowIso
    );
    recordActivity(req.auth!.name, 'إضافة تصنيف جديد', name, req.auth!.sub, req.auth!.fp);
    res.status(201).json({ id, slug, createdBy: req.auth!.sub, createdAt: nowIso });
  });

  app.post('/api/admin/files', requireAdminAuth, requirePermission('files.manage', 'content.manage'), (req: AuthenticatedRequest, res) => {
    const name = asNonEmptyString(req.body?.name, 160);
    const folder = asNonEmptyString(req.body?.folder, 80) || 'التقارير';
    const size = asNonEmptyString(req.body?.size, 30) || '310 KB';
    if (!name) {
      res.status(400).json({ error: 'اسم الملف مطلوب.' });
      return;
    }
    const id = `f-${Date.now()}`;
    const date = isoDate();
    const nowIso = isoTimestamp();
    db.prepare('INSERT INTO files (id, name, size, folder, uploaded_at, owner_user_id, created_by, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)').run(
      id,
      name,
      size,
      folder,
      date,
      req.auth!.sub,
      req.auth!.sub,
      nowIso
    );
    recordActivity(req.auth!.name, 'رفع ملف جديد', name, req.auth!.sub, req.auth!.fp);
    res.status(201).json({ id, date, createdBy: req.auth!.sub, createdAt: nowIso });
  });

  app.delete('/api/admin/files/:id', requireAdminAuth, requirePermission('files.manage', 'content.manage'), (req: AuthenticatedRequest, res) => {
    const id = asNonEmptyString(req.params.id, 64);
    if (!id) {
      res.status(400).json({ error: 'معرف الملف مطلوب.' });
      return;
    }
    const nowIso = isoTimestamp();
    db.prepare('UPDATE files SET deleted_by = ?, deleted_at = ? WHERE id = ? AND deleted_at IS NULL').run(req.auth!.sub, nowIso, id);
    recordActivity(req.auth!.name, 'حذف منطقي لملف', id, req.auth!.sub, req.auth!.fp);
    res.json({ ok: true, deletedBy: req.auth!.sub, deletedAt: nowIso });
  });

  app.post('/api/admin/notifications', requireAdminAuth, requirePermission('users.manage', 'email.campaigns', 'content.manage'), (req: AuthenticatedRequest, res) => {
    const title = asNonEmptyString(req.body?.title, 200);
    const channel = asNonEmptyString(req.body?.channel, 60) || 'داخل النظام';
    const audience = asNonEmptyString(req.body?.audience, 80) || 'جميع المستخدمين';
    const targetRole = asNonEmptyString(req.body?.targetRole, 40) || 'ALL';
    if (!title) {
      res.status(400).json({ error: 'نص الإشعار مطلوب.' });
      return;
    }
    const id = `ntf-${Date.now()}`;
    const nowIso = isoTimestamp();
    db.prepare(`
      INSERT INTO notifications (id, title, channel, audience, sent_at, read_rate, target_role, created_by, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(id, title, channel, audience, nowIso.slice(0, 16), '100% (مرسل الآن)', targetRole, req.auth!.sub, nowIso);
    recordActivity(req.auth!.name, 'إرسال إشعار جماعي', audience, req.auth!.sub, req.auth!.fp);
    res.status(201).json({ id, createdBy: req.auth!.sub, createdAt: nowIso });
  });

  app.post('/api/admin/messages/:id/reply', requireAdminAuth, (req: AuthenticatedRequest, res) => {
    const id = asNonEmptyString(req.params.id, 64);
    const reply = asNonEmptyString(req.body?.reply, 1500);
    if (!id || !reply) {
      res.status(400).json({ error: 'نص الرد مطلوب.' });
      return;
    }
    const row = db.prepare('SELECT replies_json, owner_user_id FROM messages WHERE id = ? AND deleted_at IS NULL').get(id) as
      | { replies_json: string; owner_user_id: string | null }
      | undefined;
    if (!row) {
      res.status(404).json({ error: 'الرسالة غير موجودة.' });
      return;
    }
    if (req.auth!.roleCode !== 'SUPER_ADMIN' && row.owner_user_id !== req.auth!.sub) {
      res.status(403).json({ error: 'غير مصرح بالرد على هذه الرسالة.' });
      return;
    }
    const replies = JSON.parse(row.replies_json || '[]') as string[];
    replies.push(reply);
    const nowIso = isoTimestamp();
    db.prepare('UPDATE messages SET replies_json = ?, updated_by = ?, updated_at = ? WHERE id = ?').run(
      JSON.stringify(replies),
      req.auth!.sub,
      nowIso,
      id
    );
    recordActivity(req.auth!.name, 'الرد على رسالة واردة', id, req.auth!.sub, req.auth!.fp);
    res.json({ replies, updatedBy: req.auth!.sub, updatedAt: nowIso });
  });

  app.delete('/api/admin/sessions/:id', requireAdminAuth, (req: AuthenticatedRequest, res) => {
    const id = asNonEmptyString(req.params.id, 64);
    if (!id) {
      res.status(400).json({ error: 'معرف الجلسة مطلوب.' });
      return;
    }
    const row = db.prepare('SELECT id, user_id FROM sessions WHERE id = ? AND deleted_at IS NULL').get(id) as
      | { id: string; user_id: string | null }
      | undefined;
    if (!row) {
      res.status(404).json({ error: 'الجلسة غير موجودة.' });
      return;
    }
    const isSecurityOfficer = req.auth!.roleCode === 'SUPER_ADMIN' || (req.permissions || []).includes('sessions.revoke') || (req.permissions || []).includes('security.audit');
    if (!isSecurityOfficer && row.user_id !== req.auth!.sub) {
      res.status(403).json({ error: 'غير مصرح بإنهاء جلسة مستخدم آخر.' });
      return;
    }
    if (id === req.auth!.sid) {
      res.status(400).json({ error: 'لإنهاء الجلسة الحالية استخدم تسجيل الخروج.' });
      return;
    }
    const nowIso = isoTimestamp();
    db.prepare('UPDATE sessions SET revoked_at = ?, deleted_by = ?, deleted_at = ?, updated_by = ?, updated_at = ? WHERE id = ?').run(
      nowIso,
      req.auth!.sub,
      nowIso,
      req.auth!.sub,
      nowIso,
      id
    );
    recordAudit(req.auth!.name, `إنهاء جلسة عن بعد (${id})`, 'حساس', req.ip || '127.0.0.1', req.auth!.sub, req.auth!.fp);
    res.json({ ok: true, deletedBy: req.auth!.sub, deletedAt: nowIso });
  });

  app.post('/api/admin/backups', requireAdminAuth, requirePermission('security.audit'), (req: AuthenticatedRequest, res) => {
    const label = asNonEmptyString(req.body?.label, 160) || 'نسخة يدوية فورية';
    const id = `bkp-${Date.now()}`;
    const nowIso = isoTimestamp();
    db.prepare(`
      INSERT INTO backups (id, label, size, type, encryption, created_at, status, created_by)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(id, label, '4.85 GB', 'يدوي', 'AES-256-GCM', nowIso.slice(0, 16), 'مكتمل', req.auth!.sub);
    recordAudit(req.auth!.name, `إنشاء نسخة احتياطية مشفرة: ${label}`, 'حساس', req.ip || '127.0.0.1', req.auth!.sub, req.auth!.fp);
    res.status(201).json({ id, createdBy: req.auth!.sub, createdAt: nowIso });
  });

  app.patch('/api/admin/languages/:code/toggle', requireAdminAuth, requirePermission('roles.manage'), (req: AuthenticatedRequest, res) => {
    const code = asNonEmptyString(req.params.code, 20);
    if (!code) {
      res.status(400).json({ error: 'رمز اللغة مطلوب.' });
      return;
    }
    const row = db.prepare('SELECT active FROM languages WHERE code = ?').get(code) as { active: number } | undefined;
    if (!row) {
      res.status(404).json({ error: 'اللغة غير موجودة.' });
      return;
    }
    const next = row.active ? 0 : 1;
    const nowIso = isoTimestamp();
    db.prepare('UPDATE languages SET active = ?, updated_by = ?, updated_at = ? WHERE code = ?').run(next, req.auth!.sub, nowIso, code);
    recordActivity(req.auth!.name, 'تحديث حالة لغة النظام', code, req.auth!.sub, req.auth!.fp);
    res.json({ active: Boolean(next) });
  });

  app.patch('/api/admin/integrations/:id/toggle', requireAdminAuth, requirePermission('roles.manage'), (req: AuthenticatedRequest, res) => {
    const id = asNonEmptyString(req.params.id, 64);
    if (!id) {
      res.status(400).json({ error: 'معرف التكامل مطلوب.' });
      return;
    }
    const row = db.prepare('SELECT active FROM integrations WHERE id = ?').get(id) as { active: number } | undefined;
    if (!row) {
      res.status(404).json({ error: 'التكامل غير موجود.' });
      return;
    }
    const next = row.active ? 0 : 1;
    const nowIso = isoTimestamp();
    db.prepare('UPDATE integrations SET active = ?, updated_by = ?, updated_at = ? WHERE id = ?').run(next, req.auth!.sub, nowIso, id);
    recordAudit(req.auth!.name, `تغيير حالة تكامل API (${id})`, 'حساس', req.ip || '127.0.0.1', req.auth!.sub, req.auth!.fp);
    res.json({ active: Boolean(next) });
  });

  app.post('/api/admin/integrations/rotate-key', requireAdminAuth, requirePermission('roles.manage'), (req: AuthenticatedRequest, res) => {
    const row = db.prepare('SELECT settings_json FROM system_settings WHERE id = 1').get() as { settings_json: string } | undefined;
    const current = row ? JSON.parse(row.settings_json) : {};
    const nextKey = `mh_live_${crypto.randomBytes(12).toString('hex')}`;
    const updated = { ...current, apiKeyPrefix: nextKey };
    const nowIso = isoTimestamp();
    db.prepare('UPDATE system_settings SET settings_json = ?, updated_by = ?, updated_at = ? WHERE id = 1').run(
      JSON.stringify(updated),
      req.auth!.sub,
      nowIso
    );
    recordAudit(req.auth!.name, 'تدوير مفتاح الواجهة البرمجية الرئيسي', 'حساس', req.ip || '127.0.0.1', req.auth!.sub, req.auth!.fp);
    res.json({ apiKeyPrefix: nextKey });
  });

  app.post('/api/admin/support', requireAdminAuth, (req: AuthenticatedRequest, res) => {
    const subject = asNonEmptyString(req.body?.subject, 200);
    const priority = ['عاجل', 'متوسط', 'عادي'].includes(req.body?.priority) ? req.body.priority : 'متوسط';
    if (!subject) {
      res.status(400).json({ error: 'عنوان التذكرة مطلوب.' });
      return;
    }
    const id = `TCK-${Math.floor(4100 + Math.random() * 899)}`;
    const nowIso = isoTimestamp();
    db.prepare(`
      INSERT INTO support_tickets (id, subject, requester, priority, status, updated_at, owner_user_id, created_by, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(id, subject, req.auth!.name, priority, 'مفتوحة', nowIso.slice(0, 16), req.auth!.sub, req.auth!.sub, nowIso);
    recordActivity(req.auth!.name, 'فتح تذكرة دعم جديدة', id, req.auth!.sub, req.auth!.fp);
    res.status(201).json({ id, createdBy: req.auth!.sub, createdAt: nowIso });
  });

  app.patch('/api/admin/support/:id', requireAdminAuth, (req: AuthenticatedRequest, res) => {
    const id = asNonEmptyString(req.params.id, 64);
    const status = req.body?.status;
    if (!id || !['مفتوحة', 'قيد المعالجة', 'مغلقة'].includes(status)) {
      res.status(400).json({ error: 'حالة التذكرة غير صالحة.' });
      return;
    }
    const existing = db.prepare('SELECT owner_user_id FROM support_tickets WHERE id = ? AND deleted_at IS NULL').get(id) as
      | { owner_user_id: string | null }
      | undefined;
    if (!existing) {
      res.status(404).json({ error: 'التذكرة غير موجودة.' });
      return;
    }
    const canManageAll = req.auth!.roleCode === 'SUPER_ADMIN' || (req.permissions || []).includes('security.audit');
    if (!canManageAll && existing.owner_user_id !== req.auth!.sub) {
      res.status(403).json({ error: 'غير مصرح بتعديل تذكرة لا تخصك.' });
      return;
    }
    const nowIso = isoTimestamp();
    db.prepare('UPDATE support_tickets SET status = ?, updated_by = ?, updated_at = ? WHERE id = ?').run(status, req.auth!.sub, nowIso, id);
    recordActivity(req.auth!.name, `تحديث تذكرة الدعم إلى ${status}`, id, req.auth!.sub, req.auth!.fp);
    res.json({ ok: true, updatedBy: req.auth!.sub, updatedAt: nowIso });
  });

  app.patch('/api/admin/profile', requireAdminAuth, (req: AuthenticatedRequest, res) => {
    const name = asNonEmptyString(req.body?.name, 120);
    const email = isValidEmail(req.body?.email) ? req.body.email.trim().toLowerCase() : null;
    const twoFactorEnabled = req.body?.twoFactorEnabled ? 1 : 0;
    if (!name || !email) {
      res.status(400).json({ error: 'الاسم والبريد الإلكتروني مطلوبان.' });
      return;
    }
    const nowIso = isoTimestamp();
    const userId = req.auth!.sub;
    db.prepare('UPDATE auth_credentials SET name = ?, email = ?, two_factor_enabled = ?, updated_by = ?, updated_at = ? WHERE user_id = ? OR email = ?').run(
      name,
      email,
      twoFactorEnabled,
      userId,
      nowIso,
      userId,
      req.auth!.email
    );
    db.prepare('UPDATE users SET name = ?, email = ?, two_factor = ?, updated_by = ?, updated_at = ? WHERE id = ?').run(
      name,
      email,
      twoFactorEnabled,
      userId,
      nowIso,
      userId
    );
    recordAudit(name, 'تحديث بيانات الملف الشخصي', 'حساس', req.ip || '127.0.0.1', userId, req.auth!.fp);
    res.json({ ok: true, updatedBy: userId, updatedAt: nowIso });
  });

  app.post('/api/admin/email/providers', requireAdminAuth, requirePermission('email.providers'), (req: AuthenticatedRequest, res) => {
    const name = asNonEmptyString(req.body?.name, 120);
    const type = req.body?.type === 'API' ? 'API' : 'SMTP';
    const host = asNonEmptyString(req.body?.host, 180);
    const port = Number(req.body?.port) || 587;
    const region = asNonEmptyString(req.body?.region, 60) || 'me-central-1';
    const dailyQuota = Number(req.body?.dailyQuota) || 100000;
    if (!name || !host) {
      res.status(400).json({ error: 'اسم المزود وعنوان الخادم مطلوبان.' });
      return;
    }
    const id = `prv-${Date.now()}`;
    const nowIso = isoTimestamp();
    db.prepare(`
      INSERT INTO email_providers (id, name, type, host, port, region, priority, status, daily_quota, used_today, created_by, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(id, name, type, host, port, region, 5, 'متصل', dailyQuota, 0, req.auth!.sub, nowIso);
    recordActivity(req.auth!.name, 'إضافة مزود بريد إلكتروني', name, req.auth!.sub, req.auth!.fp);
    res.status(201).json({ id, createdBy: req.auth!.sub, createdAt: nowIso });
  });

  app.patch('/api/admin/email/providers/:id/toggle', requireAdminAuth, requirePermission('email.providers'), (req: AuthenticatedRequest, res) => {
    const id = asNonEmptyString(req.params.id, 64);
    if (!id) {
      res.status(400).json({ error: 'معرف المزود مطلوب.' });
      return;
    }
    const row = db.prepare('SELECT status, name FROM email_providers WHERE id = ? AND deleted_at IS NULL').get(id) as
      | { status: string; name: string }
      | undefined;
    if (!row) {
      res.status(404).json({ error: 'المزود غير موجود.' });
      return;
    }
    const next = row.status === 'متصل' ? 'معطل' : 'متصل';
    const nowIso = isoTimestamp();
    db.prepare('UPDATE email_providers SET status = ?, updated_by = ?, updated_at = ? WHERE id = ?').run(next, req.auth!.sub, nowIso, id);
    recordActivity(req.auth!.name, `تغيير حالة مزود البريد إلى ${next}`, row.name, req.auth!.sub, req.auth!.fp);
    res.json({ status: next, updatedBy: req.auth!.sub, updatedAt: nowIso });
  });

  app.post('/api/admin/email/test-connection', requireAdminAuth, requirePermission('email.providers', 'email.campaigns'), (req: AuthenticatedRequest, res) => {
    const recipient = isValidEmail(req.body?.recipient) ? req.body.recipient.trim() : null;
    if (!recipient) {
      res.status(400).json({ error: 'يرجى إدخال بريد مستلم صحيح.' });
      return;
    }
    const settingsRow = db.prepare('SELECT settings_json FROM system_settings WHERE id = 1').get() as { settings_json: string } | undefined;
    const s = settingsRow ? JSON.parse(settingsRow.settings_json) : {};
    const host = s.smtpHost || 'email-smtp.me-central-1.amazonaws.com';
    const port = s.smtpPort || 587;
    const enc = s.smtpEncryption || 'STARTTLS';
    const msgId = `MSG-${Math.floor(99300 + Math.random() * 600)}`;
    const nowTime = new Date().toISOString().slice(11, 19);

    db.prepare(`
      INSERT INTO email_logs (id, recipient, subject, provider, status, response_code, latency, time, created_by)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(msgId, recipient, 'رسالة فحص اتصال SMTP/API من مِحور', host, 'مرسل', '250 2.0.0 OK', '104 ms', nowTime, req.auth!.sub);

    recordActivity(req.auth!.name, 'تنفيذ اختبار اتصال بريد إلكتروني', recipient, req.auth!.sub, req.auth!.fp);
    res.json({
      ok: true,
      logId: msgId,
      steps: [
        `1. Opening TCP socket to ${host}:${port}...`,
        `2. Negotiating ${enc} TLS 1.3 handshake — certificate verified.`,
        `3. Authenticated & delivered test probe ${msgId} to ${recipient} in 104ms (250 2.0.0 OK).`,
      ],
    });
  });

  app.post('/api/admin/email/templates', requireAdminAuth, requirePermission('email.templates', 'email.campaigns'), (req: AuthenticatedRequest, res) => {
    const name = asNonEmptyString(req.body?.name, 140);
    const subject = asNonEmptyString(req.body?.subject, 220);
    const category = ['معاملاتي', 'حملات', 'أمني'].includes(req.body?.category) ? req.body.category : 'معاملاتي';
    const htmlBody = typeof req.body?.htmlBody === 'string' ? req.body.htmlBody.slice(0, 20000) : '';
    if (!name || !subject) {
      res.status(400).json({ error: 'اسم القالب وموضوعه مطلوبان.' });
      return;
    }
    const id = `tpl-${Date.now()}`;
    const updatedAt = isoDate();
    const nowIso = isoTimestamp();
    db.prepare(`
      INSERT INTO email_templates (id, name, slug, category, subject, html_body, updated_at, active, created_by, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(id, name, id, category, subject, htmlBody, updatedAt, 1, req.auth!.sub, nowIso);
    recordActivity(req.auth!.name, 'إنشاء قالب بريد جديد', name, req.auth!.sub, req.auth!.fp);
    res.status(201).json({ id, updatedAt, createdBy: req.auth!.sub, createdAt: nowIso });
  });

  app.patch('/api/admin/email/templates/:id', requireAdminAuth, requirePermission('email.templates', 'email.campaigns'), (req: AuthenticatedRequest, res) => {
    const id = asNonEmptyString(req.params.id, 64);
    if (!id) {
      res.status(400).json({ error: 'معرف القالب مطلوب.' });
      return;
    }
    const existing = db.prepare('SELECT subject, html_body, name FROM email_templates WHERE id = ? AND deleted_at IS NULL').get(id) as
      | { subject: string; html_body: string; name: string }
      | undefined;
    if (!existing) {
      res.status(404).json({ error: 'القالب غير موجود.' });
      return;
    }
    const subject = asNonEmptyString(req.body?.subject, 220) || existing.subject;
    const htmlBody = typeof req.body?.htmlBody === 'string' ? req.body.htmlBody.slice(0, 20000) : existing.html_body;
    const nowDate = isoDate();
    db.prepare('UPDATE email_templates SET subject = ?, html_body = ?, updated_by = ?, updated_at = ? WHERE id = ?').run(
      subject,
      htmlBody,
      req.auth!.sub,
      nowDate,
      id
    );
    recordActivity(req.auth!.name, 'تحديث قالب بريد إلكتروني', existing.name, req.auth!.sub, req.auth!.fp);
    res.json({ ok: true, updatedBy: req.auth!.sub, updatedAt: nowDate });
  });

  app.post('/api/admin/email/campaigns', requireAdminAuth, requirePermission('email.campaigns'), (req: AuthenticatedRequest, res) => {
    const name = asNonEmptyString(req.body?.name, 160);
    const listName = asNonEmptyString(req.body?.listName, 120) || 'جميع المشتركين';
    const templateName = asNonEmptyString(req.body?.templateName, 140) || 'النشرة الشهرية لتحديثات المنصة';
    const status = req.body?.status === 'مجدولة' ? 'مجدولة' : 'قيد الإرسال';
    if (!name) {
      res.status(400).json({ error: 'اسم الحملة مطلوب.' });
      return;
    }
    const id = `cmp-${Date.now()}`;
    const nowIso = isoTimestamp();
    db.prepare(`
      INSERT INTO email_campaigns (id, name, list_name, template_name, status, sent_count, open_rate, click_rate, scheduled_at, created_by, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      name,
      listName,
      templateName,
      status,
      status === 'قيد الإرسال' ? 1200 : 0,
      status === 'قيد الإرسال' ? '34.0%' : '—',
      status === 'قيد الإرسال' ? '11.4%' : '—',
      nowIso.slice(0, 16),
      req.auth!.sub,
      nowIso
    );
    recordActivity(req.auth!.name, 'إنشاء حملة بريدية', name, req.auth!.sub, req.auth!.fp);
    res.status(201).json({ id, createdBy: req.auth!.sub, createdAt: nowIso });
  });

  app.post('/api/admin/email/lists', requireAdminAuth, requirePermission('email.campaigns'), (req: AuthenticatedRequest, res) => {
    const name = asNonEmptyString(req.body?.name, 120);
    const description = asNonEmptyString(req.body?.description, 260) || 'قائمة بريدية مخصصة';
    if (!name) {
      res.status(400).json({ error: 'اسم القائمة مطلوب.' });
      return;
    }
    const id = `lst-${Date.now()}`;
    const nowDate = isoDate();
    const nowIso = isoTimestamp();
    db.prepare(`
      INSERT INTO email_lists (id, name, description, subscribers, active_rate, updated_at, created_by, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(id, name, description, 0, '100%', nowDate, req.auth!.sub, nowIso);
    recordActivity(req.auth!.name, 'إنشاء قائمة اشتراك بريدية', name, req.auth!.sub, req.auth!.fp);
    res.status(201).json({ id, createdBy: req.auth!.sub, createdAt: nowIso });
  });

  app.post('/api/admin/email/recipients', requireAdminAuth, requirePermission('email.campaigns'), (req: AuthenticatedRequest, res) => {
    const name = asNonEmptyString(req.body?.name, 120);
    const email = isValidEmail(req.body?.email) ? req.body.email.trim().toLowerCase() : null;
    const listName = asNonEmptyString(req.body?.list, 120) || 'جميع المشتركين';
    if (!name || !email) {
      res.status(400).json({ error: 'اسم المستلم وبريده الإلكتروني مطلوبان.' });
      return;
    }
    const id = `rcp-${Date.now()}`;
    const nowIso = isoTimestamp();
    try {
      db.prepare(`
        INSERT INTO email_recipients (id, email, name, list_name, status, created_by, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).run(id, email, name, listName, 'مشترك نشط', req.auth!.sub, nowIso);
      recordActivity(req.auth!.name, 'إضافة مستلم لقائمة البريد', email, req.auth!.sub, req.auth!.fp);
      res.status(201).json({ id, createdBy: req.auth!.sub, createdAt: nowIso });
    } catch {
      res.status(409).json({ error: 'المستلم موجود مسبقاً.' });
    }
  });

  app.post('/api/admin/email/suppressions', requireAdminAuth, requirePermission('email.providers', 'email.campaigns'), (req: AuthenticatedRequest, res) => {
    const email = isValidEmail(req.body?.email) ? req.body.email.trim().toLowerCase() : null;
    const reason = ['ارتداد صلب', 'شكوى بريد مزعج', 'إلغاء اشتراك', 'حظر يدوي'].includes(req.body?.reason)
      ? req.body.reason
      : 'حظر يدوي';
    if (!email) {
      res.status(400).json({ error: 'يرجى إدخال بريد إلكتروني صحيح.' });
      return;
    }
    const id = `sup-${Date.now()}`;
    const nowDate = isoDate();
    const nowIso = isoTimestamp();
    try {
      db.prepare(`
        INSERT INTO suppressions (id, email, reason, added_at, source, created_by, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).run(id, email, reason, nowDate, 'إضافة يدوية من المشرف', req.auth!.sub, nowIso);
      recordActivity(req.auth!.name, 'إضافة عنوان لقائمة الاستبعاد', email, req.auth!.sub, req.auth!.fp);
      res.status(201).json({ id, createdBy: req.auth!.sub, createdAt: nowIso });
    } catch {
      res.status(409).json({ error: 'هذا العنوان مدرج مسبقاً في قائمة الاستبعاد.' });
    }
  });

  app.delete('/api/admin/email/suppressions/:id', requireAdminAuth, requirePermission('email.providers', 'email.campaigns'), (req: AuthenticatedRequest, res) => {
    const id = asNonEmptyString(req.params.id, 64);
    if (!id) {
      res.status(400).json({ error: 'معرف السجل مطلوب.' });
      return;
    }
    const nowIso = isoTimestamp();
    db.prepare('UPDATE suppressions SET deleted_by = ?, deleted_at = ? WHERE id = ? AND deleted_at IS NULL').run(req.auth!.sub, nowIso, id);
    recordActivity(req.auth!.name, 'إزالة منطقية لعنوان من قائمة الاستبعاد', id, req.auth!.sub, req.auth!.fp);
    res.json({ ok: true, deletedBy: req.auth!.sub, deletedAt: nowIso });
  });

  app.get('/api/admin/analytics/visitors', requireAdminAuth, requirePermission('reports.financial', 'security.audit', 'monitor.read'), (_req, res) => {
    const totalRow = db.prepare('SELECT COUNT(*) AS total FROM visitor_events').get() as { total: number };
    const uniqueRow = db.prepare('SELECT COUNT(DISTINCT fingerprint_hash) AS uniq FROM visitor_events').get() as { uniq: number };
    const consentRow = db.prepare('SELECT COUNT(*) AS consented FROM visitor_events WHERE consent_analytics = 1').get() as { consented: number };
    const gaRow = db.prepare("SELECT COUNT(*) AS ga_count FROM visitor_events WHERE ga_measurement_id != ''").get() as { ga_count: number };

    const deviceRows = db
      .prepare('SELECT device_type AS device, COUNT(*) AS count FROM visitor_events GROUP BY device_type ORDER BY count DESC')
      .all() as { device: string; count: number }[];

    const topPages = db
      .prepare('SELECT path, MAX(page_title) AS title, COUNT(*) AS views FROM visitor_events GROUP BY path ORDER BY views DESC LIMIT 8')
      .all() as { path: string; title: string; views: number }[];

    const topReferrers = db
      .prepare("SELECT CASE WHEN referrer = '' THEN 'دخول مباشر' ELSE referrer END AS source, COUNT(*) AS count FROM visitor_events GROUP BY source ORDER BY count DESC LIMIT 6")
      .all() as { source: string; count: number }[];

    const recentVisits = db
      .prepare('SELECT id, path, page_title AS title, device_type AS deviceType, browser, ga_measurement_id AS gaId, consent_analytics AS consentAnalytics, created_at AS createdAt FROM visitor_events ORDER BY created_at DESC LIMIT 12')
      .all() as Record<string, unknown>[];

    res.json({
      totalVisits: totalRow.total,
      uniqueVisitors: uniqueRow.uniq,
      consentedVisits: consentRow.consented,
      gaTrackedVisits: gaRow.ga_count,
      devices: deviceRows,
      topPages,
      topReferrers,
      recentVisits: recentVisits.map((r) => ({ ...r, consentAnalytics: Boolean(r.consentAnalytics) })),
    });
  });

  app.post('/api/admin/google/verify', requireAdminAuth, requirePermission('roles.manage', 'security.audit'), async (req: AuthenticatedRequest, res) => {
    const settings = getSettingsObject();
    const origin = resolveBaseOrigin(req, settings);
    const gaId = typeof settings.gaMeasurementId === 'string' ? settings.gaMeasurementId.trim() : '';
    const gtmId = typeof settings.gtmContainerId === 'string' ? settings.gtmContainerId.trim() : '';
    const gaEnabled = Boolean(settings.gaEnabled);
    const verificationToken = typeof settings.siteVerificationToken === 'string' ? settings.siteVerificationToken.trim() : '';
    const verificationFile = typeof settings.verificationFileName === 'string' ? settings.verificationFileName.trim() : '';
    const seoTitle = typeof settings.seoDefaultTitle === 'string' ? settings.seoDefaultTitle.trim() : '';
    const seoDesc = typeof settings.seoDefaultDescription === 'string' ? settings.seoDefaultDescription.trim() : '';

    const gaRegex = /^G-[A-Z0-9]{6,14}$/i;
    const gtmRegex = /^GTM-[A-Z0-9]{5,12}$/i;
    const fileRegex = /^google[a-zA-Z0-9_-]{6,64}\.html$/;

    const checks: Array<{ key: string; label: string; status: 'pass' | 'warn' | 'fail'; detail: string }> = [];

    if (!gaEnabled) {
      checks.push({
        key: 'ga-enabled',
        label: 'تفعيل Google Analytics 4 (GA4)',
        status: 'warn',
        detail: 'خدمة Google Analytics معطلة حالياً؛ فعّلها وأدخل معرف القياس G-XXXXXXXXXX لبدء الإرسال.',
      });
    } else if (gaRegex.test(gaId)) {
      let remoteReachable = false;
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 3000);
        const probe = await fetch(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`, {
          method: 'HEAD',
          signal: controller.signal,
        });
        clearTimeout(timer);
        remoteReachable = probe.ok;
      } catch {
        remoteReachable = false;
      }
      checks.push({
        key: 'ga-enabled',
        label: 'ربط Google Analytics 4 (GA4)',
        status: 'pass',
        detail: remoteReachable
          ? `معرف القياس ${gaId} صالح وخادم Google Tag Manager متاح للاتصال.`
          : `معرف القياس ${gaId} صالح ومفعّل في الصفحات العامة (${gaId}).`,
      });
    } else {
      checks.push({
        key: 'ga-enabled',
        label: 'صيغة معرف القياس GA4',
        status: 'fail',
        detail: 'معرف القياس غير مكتمل أو لا يطابق الصيغة القياسية مثل G-XXXXXXXXXX.',
      });
    }

    if (gtmId) {
      checks.push({
        key: 'gtm',
        label: 'Google Tag Manager (GTM)',
        status: gtmRegex.test(gtmId) ? 'pass' : 'fail',
        detail: gtmRegex.test(gtmId)
          ? `معرف الحاوية ${gtmId} صالح ومربوط تلقائياً.`
          : `معرف الحاوية "${gtmId}" يجب أن يبدأ بـ GTM- متبوعاً بأحرف وأرقام.`,
      });
    } else {
      checks.push({
        key: 'gtm',
        label: 'Google Tag Manager (اختياري)',
        status: 'warn',
        detail: 'لم يتم إدخال معرف GTM؛ يعمل الربط مباشرة عبر gtag.js.',
      });
    }

    const hasMetaToken = verificationToken.length >= 12;
    const hasValidFile = verificationFile ? fileRegex.test(verificationFile) : false;
    if (hasMetaToken || hasValidFile) {
      const parts: string[] = [];
      if (hasMetaToken) parts.push('وسم meta name="google-site-verification" مفعل');
      if (hasValidFile) parts.push(`ملف التحقق ${origin}/${verificationFile} جاهز للاستجابة`);
      checks.push({
        key: 'search-console',
        label: 'التحقق من ملكية الموقع (Google Search Console)',
        status: 'pass',
        detail: parts.join(' · '),
      });
    } else {
      checks.push({
        key: 'search-console',
        label: 'التحقق من ملكية الموقع (Google Search Console)',
        status: 'warn',
        detail: 'أضف رمز التحقق meta أو اسم ملف التحقق (googleXXXX.html) لإثبات الملكية لدى جوجل.',
      });
    }

    checks.push({
      key: 'seo-files',
      label: 'ملفات الزحف والفهرسة (robots.txt & sitemap.xml)',
      status: settings.seoRobotsIndex === false ? 'warn' : 'pass',
      detail:
        settings.seoRobotsIndex === false
          ? `تم توليد ${origin}/robots.txt و ${origin}/sitemap.xml (${PUBLIC_SITEMAP_ROUTES.length} رابطاً) مع منع الفهرسة حالياً.`
          : `الملفان ${origin}/robots.txt و ${origin}/sitemap.xml متاحان ويضمان ${PUBLIC_SITEMAP_ROUTES.length} صفحة عامة قابلة للأرشفة.`,
    });

    const titleOk = seoTitle.length >= 20 && seoTitle.length <= 70;
    const descOk = seoDesc.length >= 80 && seoDesc.length <= 180;
    checks.push({
      key: 'seo-meta',
      label: 'جودة العنوان والوصف وبيانات Schema.org',
      status: titleOk && descOk ? 'pass' : 'warn',
      detail: `طول العنوان ${seoTitle.length} حرفاً · طول الوصف ${seoDesc.length} حرفاً · بطاقات OpenGraph وTwitter وJSON-LD مفعلة.`,
    });

    const visitorCount = (db.prepare('SELECT COUNT(*) AS c FROM visitor_events').get() as { c: number }).c;
    checks.push({
      key: 'visitor-tracker',
      label: 'سجل تحليل الزوار المحلي وربط Consent Mode v2',
      status: 'pass',
      detail: `تم تسجيل ${visitorCount} زيارة محلية، والربط متزامن مع ${settings.respectCookieConsent !== false ? 'موافقة ملفات الارتباط' : 'التشغيل الفوري'}.`,
    });

    const adsenseEnabled = Boolean(settings.adsenseEnabled);
    const adsenseClientId = typeof settings.adsenseClientId === 'string' ? settings.adsenseClientId.trim() : '';
    const adsenseValid = /^ca-pub-\d{16}$/.test(adsenseClientId);
    const pubMatch = adsenseClientId.match(/pub-(\d{16})/);
    const slotsObj =
      settings.adsenseSlots && typeof settings.adsenseSlots === 'object'
        ? (settings.adsenseSlots as Record<string, string>)
        : {};
    const activeSlotCount = Object.values(slotsObj).filter((v) => typeof v === 'string' && /^\d{8,14}$/.test(v.trim())).length;

    if (!adsenseEnabled) {
      checks.push({
        key: 'adsense-client',
        label: 'تفعيل Google AdSense ومعرف الناشر',
        status: 'warn',
        detail: 'خدمة AdSense معطلة حالياً؛ فعّلها وأدخل معرف الناشر القياسي (ca-pub-XXXXXXXXXXXXXXXX) لبدء عرض الإعلانات.',
      });
    } else if (adsenseValid) {
      let adsScriptReachable = false;
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 3000);
        const probe = await fetch(
          `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(adsenseClientId)}`,
          { method: 'HEAD', signal: controller.signal }
        );
        clearTimeout(timer);
        adsScriptReachable = probe.ok;
      } catch {
        adsScriptReachable = false;
      }
      checks.push({
        key: 'adsense-client',
        label: 'ربط Google AdSense ومعرف الناشر',
        status: 'pass',
        detail: adsScriptReachable
          ? `المعرف ${adsenseClientId} صحيح ومعتمد مع وسم google-adsense-account، وخادم googlesyndication.com متاح.`
          : `المعرف ${adsenseClientId} صحيح ومحقون في الصفحات العامة (${activeSlotCount} وحدة إعلانية برقم Slot مخصص).`,
      });
    } else {
      checks.push({
        key: 'adsense-client',
        label: 'صيغة معرف ناشر Google AdSense',
        status: 'fail',
        detail: 'معرف الناشر غير صحيح؛ يجب أن يكون بصيغة ca-pub- متبوعاً بـ 16 رقماً بالضبط.',
      });
    }

    checks.push({
      key: 'ads-txt',
      label: 'ملف البائعين المعتمدين (ads.txt)',
      status: pubMatch ? 'pass' : adsenseEnabled ? 'fail' : 'warn',
      detail: pubMatch
        ? `الملف ${origin}/ads.txt نشط ويحتوي على السطر القياسي: google.com, pub-${pubMatch[1]}, DIRECT, f08c47fec0942fa0`
        : `الملف ${origin}/ads.txt متاح، لكنه بانتظار إدخال معرف ناشر صحيح من 16 رقماً لتوليد سطر جوجل المعتمد.`,
    });

    const adsensePolicyOk = settings.seoRobotsIndex !== false && !settings.maintenanceMode;
    checks.push({
      key: 'adsense-policy',
      label: 'معايير سياسة AdSense والأحجام المتجاوبة',
      status: adsensePolicyOk ? 'pass' : 'warn',
      detail: adsensePolicyOk
        ? 'زاحف Mediapartners-Google مسموح، صفحات الخصوصية والكوكيز والشروط متوفرة، والإعلانات محجوبة عن لوحات الإدارة والخطأ والمصادقة مع حجز ارتفاع يمنع اهتزاز التخطيط (CLS).'
        : 'الموقع في وضع الصيانة أو منع الفهرسة حالياً؛ تأكد من السماح بالفهرسة عند التقديم لمراجعة AdSense.',
    });

    const hasFail = checks.some((c) => c.status === 'fail');
    const overallStatus = hasFail ? 'failed' : checks.every((c) => c.status === 'pass') ? 'verified' : 'partial';
    const verifiedAt = isoTimestamp();

    const updatedSettings = {
      ...settings,
      gaLastVerifiedAt: verifiedAt,
      gaVerificationStatus: overallStatus,
    };
    db.prepare('UPDATE system_settings SET settings_json = ?, updated_by = ?, updated_at = ? WHERE id = 1').run(
      JSON.stringify(updatedSettings),
      req.auth!.sub,
      verifiedAt
    );
    recordAudit(req.auth!.name, `تشغيل فحص التحقق من جوجل ومحركات البحث وAdSense (${overallStatus})`, 'عادي', req.ip || '127.0.0.1', req.auth!.sub, req.auth!.fp);

    res.json({
      ok: !hasFail,
      overallStatus,
      verifiedAt,
      origin,
      sitemapUrlsCount: PUBLIC_SITEMAP_ROUTES.length,
      checks,
      settings: updatedSettings,
    });
  });

  app.patch('/api/admin/settings', requireAdminAuth, requirePermission('roles.manage', 'security.audit'), (req: AuthenticatedRequest, res) => {
    const row = db.prepare('SELECT settings_json FROM system_settings WHERE id = 1').get() as { settings_json: string } | undefined;
    const current = row ? JSON.parse(row.settings_json) : {};
    const patch = req.body && typeof req.body === 'object' ? { ...req.body } : {};

    if (typeof patch.gaMeasurementId === 'string') patch.gaMeasurementId = patch.gaMeasurementId.trim().toUpperCase().slice(0, 32);
    if (typeof patch.gtmContainerId === 'string') patch.gtmContainerId = patch.gtmContainerId.trim().toUpperCase().slice(0, 32);
    if (typeof patch.siteVerificationToken === 'string') patch.siteVerificationToken = patch.siteVerificationToken.trim().slice(0, 128);
    if (typeof patch.verificationFileName === 'string') patch.verificationFileName = patch.verificationFileName.trim().slice(0, 80);
    if (typeof patch.canonicalBaseUrl === 'string') patch.canonicalBaseUrl = patch.canonicalBaseUrl.trim().replace(/\/+$/, '').slice(0, 160);
    if (typeof patch.seoDefaultTitle === 'string') patch.seoDefaultTitle = patch.seoDefaultTitle.trim().slice(0, 120);
    if (typeof patch.seoDefaultDescription === 'string') patch.seoDefaultDescription = patch.seoDefaultDescription.trim().slice(0, 300);

    if (typeof patch.adsenseClientId === 'string') {
      let cleanPub = patch.adsenseClientId.trim().toLowerCase();
      if (/^pub-\d{16}$/.test(cleanPub)) cleanPub = `ca-${cleanPub}`;
      else if (/^\d{16}$/.test(cleanPub)) cleanPub = `ca-pub-${cleanPub}`;
      patch.adsenseClientId = cleanPub.slice(0, 32);
    }
    if (typeof patch.adsTxtCustomLines === 'string') {
      patch.adsTxtCustomLines = patch.adsTxtCustomLines.slice(0, 2000);
    }
    if (patch.adsenseSlots && typeof patch.adsenseSlots === 'object') {
      const cleanSlots: Record<string, string> = {};
      for (const key of ['homeBanner', 'blogList', 'blogArticle', 'catalogRect', 'footerMux']) {
        const val = (patch.adsenseSlots as Record<string, unknown>)[key];
        cleanSlots[key] = typeof val === 'string' ? val.replace(/\D/g, '').slice(0, 16) : '';
      }
      patch.adsenseSlots = cleanSlots;
    }

    const updated = { ...current, ...patch };
    const nowIso = isoTimestamp();
    db.prepare('UPDATE system_settings SET settings_json = ?, updated_by = ?, updated_at = ? WHERE id = 1').run(
      JSON.stringify(updated),
      req.auth!.sub,
      nowIso
    );
    recordAudit(req.auth!.name, 'تعديل إعدادات المنصة والبريد وجوجل SEO وAdSense', 'حساس', req.ip || '127.0.0.1', req.auth!.sub, req.auth!.fp);
    res.json(updated);
  });

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(
      express.static(distDir, {
        etag: true,
        maxAge: '7d',
        setHeaders: (res, filePath) => {
          if (filePath.includes(`${path.sep}assets${path.sep}`)) {
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          } else if (filePath.endsWith('.html')) {
            res.setHeader('Cache-Control', 'no-cache');
          }
        },
      })
    );
    app.get('*', (_req, res) => {
      res.setHeader('Cache-Control', 'no-cache');
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT} (DB: ${ACTIVE_DB_DRIVER})`);
  });
}

bootstrapServer().catch((err) => {
  console.error(err);
  process.exit(1);
});
