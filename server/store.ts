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
  NewsletterSubscriber,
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
  totpSecret?: string;
  totpEnabled?: boolean;
  totpRecoveryHashes?: string[];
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
  newsletter: NewsletterSubscriber[];
  analytics: AnalyticsSummary;
  backups: BackupMeta[];
}

export const DATA_DIR = path.resolve(process.env.DATA_DIR || path.join(process.cwd(), 'data'));
export const DB_FILE = path.join(DATA_DIR, 'mok-cms.json');
export const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');
export const IMAGES_DIR = path.join(UPLOADS_DIR, 'images');
export const VIDEOS_DIR = path.join(UPLOADS_DIR, 'videos');
export const AUDIO_DIR = path.join(UPLOADS_DIR, 'audio');
export const DOCS_DIR = path.join(UPLOADS_DIR, 'documents');
export const APKS_DIR = path.join(UPLOADS_DIR, 'apks');
export const BACKUPS_DIR = path.join(DATA_DIR, 'backups');

function ensureDirectories() {
  for (const dir of [
    DATA_DIR,
    UPLOADS_DIR,
    IMAGES_DIR,
    VIDEOS_DIR,
    AUDIO_DIR,
    DOCS_DIR,
    APKS_DIR,
    BACKUPS_DIR,
  ]) {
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

export function detectMagicBytes(filePath: string, ext: string): boolean {
  let fd: number | null = null;
  try {
    fd = fs.openSync(filePath, 'r');
    const buf = Buffer.alloc(16);
    const bytesRead = fs.readSync(fd, buf, 0, 16, 0);
    if (bytesRead < 4) return false;
    const e = ext.toLowerCase();
    if (e === '.png') {
      return buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
    }
    if (e === '.jpg' || e === '.jpeg') {
      return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
    }
    if (e === '.webp') {
      return (
        bytesRead >= 12 &&
        buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
        buf.subarray(8, 12).toString('ascii') === 'WEBP'
      );
    }
    if (e === '.svg') {
      const head = fs.readFileSync(filePath, 'utf8').slice(0, 512).trimStart().toLowerCase();
      return head.startsWith('<svg') || head.startsWith('<?xml');
    }
    if (e === '.pdf') {
      return buf.subarray(0, 4).toString('ascii') === '%PDF';
    }
    if (e === '.mp3') {
      const isId3 = buf.subarray(0, 3).toString('ascii') === 'ID3';
      const isFrameSync = buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0;
      return isId3 || isFrameSync;
    }
    if (e === '.wav') {
      return (
        bytesRead >= 12 &&
        buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
        buf.subarray(8, 12).toString('ascii') === 'WAVE'
      );
    }
    if (e === '.ogg') {
      return buf.subarray(0, 4).toString('ascii') === 'OggS';
    }
    if (e === '.mp4') {
      return bytesRead >= 8 && buf.subarray(4, 8).toString('ascii') === 'ftyp';
    }
    if (e === '.webm') {
      return buf[0] === 0x1a && buf[1] === 0x45 && buf[2] === 0xdf && buf[3] === 0xa3;
    }
    if (e === '.apk') {
      // Android APK is a ZIP archive starting with PK\x03\x04
      return buf[0] === 0x50 && buf[1] === 0x4b && buf[2] === 0x03 && buf[3] === 0x04;
    }
    return false;
  } catch {
    return false;
  } finally {
    if (fd !== null) {
      try {
        fs.closeSync(fd);
      } catch {
        // ignore
      }
    }
  }
}

let cachedDb: PersistedDatabase | null = null;

function ensureCmsDefaults(state: CmsState) {
  if (!Array.isArray(state.sectionTemplates)) state.sectionTemplates = [];
  if (!Array.isArray(state.redirects)) state.redirects = [];
  if (typeof state.settings.newsletterEnabled !== 'boolean') {
    state.settings.newsletterEnabled = true;
  }
  if (!state.settings.announcementBanner) {
    state.settings.announcementBanner = {
      enabled: false,
      text: {
        fa: 'نسخه جدید اپلیکیشن اندروید MOK هم‌اکنون آماده دریافت مستقیم از سرور رسمی است.',
        en: 'A new official MOK Android release is now available for direct download.',
      },
      ctaLabel: { fa: 'مشاهده نسخه جدید', en: 'View Release' },
      ctaUrl: '/download',
      bgColor: '#B88E38',
      textColor: '#0B172A',
    };
  }
  if (typeof state.seo.noIndex !== 'boolean') {
    state.seo.noIndex = false;
  }
}

export function getDb(): PersistedDatabase {
  ensureDirectories();
  if (cachedDb) return cachedDb;

  if (fs.existsSync(DB_FILE)) {
    try {
      const raw = fs.readFileSync(DB_FILE, 'utf8');
      const parsed = JSON.parse(raw) as PersistedDatabase;
      if (parsed && parsed.draft && parsed.published) {
        if (!Array.isArray(parsed.newsletter)) parsed.newsletter = [];
        ensureCmsDefaults(parsed.draft);
        ensureCmsDefaults(parsed.published);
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
    schemaVersion: 2,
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
    newsletter: [],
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

export function recordVideoView(videoId: string): number {
  const db = getDb();
  let views = 0;
  const pubVid = db.published.videos.find((v) => v.id === videoId);
  if (pubVid) {
    pubVid.viewCount = (pubVid.viewCount || 0) + 1;
    views = pubVid.viewCount;
  }
  const draftVid = db.draft.videos.find((v) => v.id === videoId);
  if (draftVid) {
    draftVid.viewCount = (draftVid.viewCount || 0) + 1;
    if (!views) views = draftVid.viewCount;
  }
  saveDb();
  return views;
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
  const audio = measureDir(AUDIO_DIR);
  const documents = measureDir(DOCS_DIR);
  const apks = measureDir(APKS_DIR);
  const backups = measureDir(BACKUPS_DIR);
  return {
    imagesBytes: images.bytes,
    videosBytes: videos.bytes,
    audioBytes: audio.bytes,
    documentsBytes: documents.bytes,
    apksBytes: apks.bytes,
    backupsBytes: backups.bytes,
    totalBytes:
      images.bytes + videos.bytes + audio.bytes + documents.bytes + apks.bytes + backups.bytes,
    fileCounts: {
      images: images.count,
      videos: videos.count,
      audio: audio.count,
      documents: documents.count,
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
