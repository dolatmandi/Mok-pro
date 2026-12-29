import crypto from 'crypto';
import type { Request, Response, NextFunction } from 'express';
import type { AdminRole } from '../src/types/cms.ts';
import { getDb, saveDb } from './store.ts';

const EPHEMERAL_SECRET = crypto.randomBytes(32).toString('hex');

function getSessionSecret(): string {
  const configured = process.env.SESSION_SECRET?.trim();
  return configured && configured.length >= 16 ? configured : EPHEMERAL_SECRET;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `scrypt$${salt}$${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  if (!storedHash || !password) return false;
  const parts = storedHash.split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const [, salt, hexDigest] = parts;
  if (!salt || !hexDigest) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(hexDigest, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

export interface SessionPayload {
  userId: string;
  email: string;
  name: string;
  role: AdminRole;
  exp: number;
}

export function signSessionToken(payload: Omit<SessionPayload, 'exp'>): string {
  const full: SessionPayload = {
    ...payload,
    exp: Date.now() + 1000 * 60 * 60 * 12, // 12 hours
  };
  const body = Buffer.from(JSON.stringify(full), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(body)
    .digest('base64url');
  return `${body}.${sig}`;
}

export function verifySessionToken(token: string): SessionPayload | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [body, sig] = parts;
  if (!body || !sig) return null;

  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(body)
    .digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as SessionPayload;
    if (!parsed || typeof parsed.exp !== 'number' || parsed.exp < Date.now()) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function getAuthStatus() {
  const db = getDb();
  const envPasscodeSet = Boolean(process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim().length > 0);
  const hasUsers = db.users.length > 0;
  return {
    setupRequired: !envPasscodeSet && !hasUsers,
    envPasscodeActive: envPasscodeSet,
    defaultEmailHint: envPasscodeSet ? (process.env.ADMIN_EMAIL || 'admin@mokplus.ir') : '',
  };
}

// Per-IP brute force tracking
const failedAttempts = new Map<string, { count: number; lockedUntil: number }>();

export function checkLoginLockout(ip: string): boolean {
  const entry = failedAttempts.get(ip);
  if (!entry) return false;
  if (entry.lockedUntil > Date.now()) return true;
  if (entry.lockedUntil > 0 && entry.lockedUntil <= Date.now()) {
    failedAttempts.delete(ip);
  }
  return false;
}

export function recordFailedLogin(ip: string): void {
  const entry = failedAttempts.get(ip) || { count: 0, lockedUntil: 0 };
  entry.count += 1;
  if (entry.count >= 6) {
    entry.lockedUntil = Date.now() + 1000 * 60 * 5; // 5-minute cooldown
  }
  failedAttempts.set(ip, entry);
}

export function clearFailedLogin(ip: string): void {
  failedAttempts.delete(ip);
}

export interface AuthedRequest extends Request {
  adminUser?: SessionPayload;
}

export function requireAuth(req: AuthedRequest, res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }
  const token = header.slice('Bearer '.length).trim();
  const payload = verifySessionToken(token);
  if (!payload) {
    res.status(401).json({ error: 'Invalid or expired session' });
    return;
  }

  // Verify user still exists unless signed in via env passcode override
  if (payload.userId !== 'env-admin') {
    const db = getDb();
    const user = db.users.find((u) => u.id === payload.userId);
    if (!user) {
      res.status(401).json({ error: 'Account no longer active' });
      return;
    }
    payload.role = user.role;
  }

  req.adminUser = payload;
  next();
}

export function requireRole(allowed: AdminRole[]) {
  return (req: AuthedRequest, res: Response, next: NextFunction): void => {
    if (!req.adminUser) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }
    if (!allowed.includes(req.adminUser.role)) {
      res.status(403).json({ error: 'Insufficient permissions for this action' });
      return;
    }
    next();
  };
}

export function verifyEnvPasscode(candidate: string): boolean {
  const envCode = process.env.ADMIN_PASSCODE?.trim();
  if (!envCode || !candidate) return false;
  const a = Buffer.from(candidate);
  const b = Buffer.from(envCode);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function touchUserLogin(userId: string): void {
  if (userId === 'env-admin') return;
  const db = getDb();
  const user = db.users.find((u) => u.id === userId);
  if (user) {
    user.lastLoginAt = new Date().toISOString();
    saveDb();
  }
}
