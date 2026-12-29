import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import type {
  AdminRole,
  AnalyticsSummary,
  AuditLog,
  BackupMeta,
  CmsState,
  ContactSubmission,
  StorageSummary,
  VersionSnapshot,
} from '../src/types/cms.ts';
import { createInitialAnalytics, createInitialCmsState } from './seedData.ts';

export interface StoredAdminUser {
  id: string;
  email: string;
  name: string;
  role: AdminRole;
  passwordHash: string;
  createdAt: string;
  lastLoginAt?: string;
}

export interface PersistedDatabase {
  schemaVersion: number;
  draft: CmsState;
  published: CmsState;
  hasUnpublishedChanges: boolean;
  lastPublishedAt: string;
  lastDraftSavedAt: string;
  history: VersionSnapshot[];
  users: StoredAdminUser[];
  auditLogs: AuditLog[];
  contacts: ContactSubmission[];
  analytics: AnalyticsSummary;
  backups: BackupMeta[];
}

export const DATA_DIR = path.resolve(process.env.DATA_DIR || path.join(process.cwd(), 'data'));
export const DB_FILE = path.join(DATA_DIR, 'mok-cms.json');
export const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');
export const IMAGES_DIR = path.join(UPLOADS_DIR, 'images');
export const VIDEOS_DIR = path.join(UPLOADS_DIR, 'videos');
export const APKS_DIR = path.join(UPLOADS_DIR, 'apks');
export const BACKUPS_DIR = path.join(DATA_DIR, 'backups');

function ensureDirectories() {
  for (const dir of [DATA_DIR, UPLOADS_DIR, IMAGES_DIR, VIDEOS_DIR, APKS_DIR, BACKUPS_DIR]) {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }
}

export function safeResolveWithin(baseDir: string, unsafeFilename: string): string | null {
  if (!unsafeFilename || typeof unsafeFilename !== 'string') return null;
  if (unsafeFilename.includes('\0') || unsafeFilename.includes('..')) return null;
  const cleaned = path.basename(unsafeFilename);
  if (cleaned !== unsafeFilename) return null;
  const resolvedBase = path.resolve(baseDir);
  const resolved = path.resolve(resolvedBase, cleaned);
  if (!resolved.startsWith(resolvedBase + path.sep)) return null;
  return resolved;
}

let cachedDb: PersistedDatabase | null = null;

export function getDb(): PersistedDatabase {
  ensureDirectories();
  if (cachedDb) return cachedDb;

  if (fs.existsSync(DB_FILE)) {
    try {
      const raw = fs.readFileSync(DB_FILE, 'utf8');
      const parsed = JSON.parse(raw) as PersistedDatabase;
      if (parsed && parsed.draft && parsed.published) {
        cachedDb = parsed;
        return cachedDb;
      }
    } catch (err) {
      console.error('Failed to read existing database file, initializing fresh store:', err);
    }
  }

  const initial = createInitialCmsState();
  const now = new Date().toISOString();
  cachedDb = {
    schemaVersion: 1,
    draft: structuredClone(initial),
    published: structuredClone(initial),
    hasUnpublishedChanges: false,
    lastPublishedAt: now,
    lastDraftSavedAt: now,
    history: [
      {
        id: `snap-${crypto.randomUUID().slice(0, 8)}`,
        label: 'Initial MOK baseline',
        author: 'system',
        createdAt: now,
        state: structuredClone(initial),
      },
    ],
    users: [],
    auditLogs: [],
    contacts: [],
    analytics: createInitialAnalytics(),
    backups: [],
  };
  saveDb();
  return cachedDb;
}

export function saveDb(): void {
  if (!cachedDb) return;
  ensureDirectories();
  const tempFile = `${DB_FILE}.tmp.${process.pid}.${Date.now()}`;
  fs.writeFileSync(tempFile, JSON.stringify(cachedDb, null, 2), 'utf8');
  fs.renameSync(tempFile, DB_FILE);
}

export function addAuditLog(actorEmail: string, action: string, entity: string, details: string): void {
  const db = getDb();
  db.auditLogs.unshift({
    id: `log-${crypto.randomUUID().slice(0, 10)}`,
    actorEmail,
    action,
    entity,
    details,
    createdAt: new Date().toISOString(),
  });
  if (db.auditLogs.length > 300) {
    db.auditLogs = db.auditLogs.slice(0, 300);
  }
}

export function recordVisit(pagePath: string): void {
  const db = getDb();
  const today = new Date().toISOString().slice(0, 10);
  db.analytics.totalVisits += 1;
  const safePath = (pagePath || '/').slice(0, 80);
  db.analytics.pageViews[safePath] = (db.analytics.pageViews[safePath] || 0) + 1;

  let point = db.analytics.daily.find((d) => d.date === today);
  if (!point) {
    point = { date: today, visits: 0, downloads: 0 };
    db.analytics.daily.push(point);
    if (db.analytics.daily.length > 30) {
      db.analytics.daily = db.analytics.daily.slice(-30);
    }
  }
  point.visits += 1;
  saveDb();
}

export function recordDownload(apkId: string): void {
  const db = getDb();
  const today = new Date().toISOString().slice(0, 10);
  db.analytics.totalDownloads += 1;

  let point = db.analytics.daily.find((d) => d.date === today);
  if (!point) {
    point = { date: today, visits: 0, downloads: 0 };
    db.analytics.daily.push(point);
    if (db.analytics.daily.length > 30) {
      db.analytics.daily = db.analytics.daily.slice(-30);
    }
  }
  point.downloads += 1;

  const pubApk = db.published.apks.find((a) => a.id === apkId);
  if (pubApk) pubApk.downloadCount += 1;
  const draftApk = db.draft.apks.find((a) => a.id === apkId);
  if (draftApk) draftApk.downloadCount += 1;

  saveDb();
}

function measureDir(dir: string): { bytes: number; count: number } {
  if (!fs.existsSync(dir)) return { bytes: 0, count: 0 };
  let bytes = 0;
  let count = 0;
  for (const entry of fs.readdirSync(dir)) {
    const full = path.join(dir, entry);
    try {
      const stat = fs.statSync(full);
      if (stat.isFile()) {
        bytes += stat.size;
        count += 1;
      }
    } catch {
      // ignore transient files
    }
  }
  return { bytes, count };
}

export function getStorageSummary(): StorageSummary {
  ensureDirectories();
  const images = measureDir(IMAGES_DIR);
  const videos = measureDir(VIDEOS_DIR);
  const apks = measureDir(APKS_DIR);
  const backups = measureDir(BACKUPS_DIR);
  return {
    imagesBytes: images.bytes,
    videosBytes: videos.bytes,
    apksBytes: apks.bytes,
    backupsBytes: backups.bytes,
    totalBytes: images.bytes + videos.bytes + apks.bytes + backups.bytes,
    fileCounts: {
      images: images.count,
      videos: videos.count,
      apks: apks.count,
      backups: backups.count,
    },
  };
}

export function formatBytes(bytes: number): string {
  if (bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const idx = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / Math.pow(1024, idx);
  return `${value.toFixed(idx === 0 ? 0 : 1)} ${units[idx]}`;
}

export function createBackupSnapshot(actorEmail: string, label?: string): BackupMeta {
  ensureDirectories();
  const db = getDb();
  const id = `bak-${crypto.randomUUID().slice(0, 10)}`;
  const filename = `${id}.json`;
  const target = safeResolveWithin(BACKUPS_DIR, filename);
  if (!target) {
    throw new Error('Invalid backup target path');
  }

  const payload = {
    exportedAt: new Date().toISOString(),
    schemaVersion: db.schemaVersion,
    draft: db.draft,
    published: db.published,
    history: db.history.slice(0, 20),
    analytics: db.analytics,
  };
  const json = JSON.stringify(payload, null, 2);
  fs.writeFileSync(target, json, 'utf8');
  const meta: BackupMeta = {
    id,
    filename,
    label: label?.trim() || `Backup ${new Date().toISOString().slice(0, 16).replace('T', ' ')}`,
    sizeBytes: Buffer.byteLength(json, 'utf8'),
    createdAt: new Date().toISOString(),
    createdBy: actorEmail,
  };
  db.backups.unshift(meta);
  if (db.backups.length > 30) {
    const removed = db.backups.splice(30);
    for (const r of removed) {
      const oldPath = safeResolveWithin(BACKUPS_DIR, r.filename);
      if (oldPath && fs.existsSync(oldPath)) {
        try {
          fs.unlinkSync(oldPath);
        } catch {
          // ignore
        }
      }
    }
  }
  addAuditLog(actorEmail, 'BACKUP_CREATE', 'backup', `Created backup "${meta.label}"`);
  saveDb();
  return meta;
}
