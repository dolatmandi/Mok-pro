import express from 'express';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import helmet from 'helmet';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import multer from 'multer';
import { z } from 'zod';
import { createServer as createViteServer } from 'vite';
import 'dotenv/config';
import {
  APKS_DIR,
  BACKUPS_DIR,
  IMAGES_DIR,
  VIDEOS_DIR,
  addAuditLog,
  createBackupSnapshot,
  formatBytes,
  getDb,
  getStorageSummary,
  recordDownload,
  recordVisit,
  safeResolveWithin,
  saveDb,
} from './server/store.ts';
import {
  checkLoginLockout,
  clearFailedLogin,
  getAuthStatus,
  hashPassword,
  recordFailedLogin,
  requireAuth,
  requireRole,
  signSessionToken,
  touchUserLogin,
  verifyEnvPasscode,
  verifyPassword,
  type AuthedRequest,
} from './server/auth.ts';
import type { CmsState } from './src/types/cms.ts';

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

// Initialize store directories eagerly (no external DB probes)
getDb();

const app = express();
app.set('trust proxy', 1);

app.use(
  helmet({
    contentSecurityPolicy: false, // Allows iframe preview & Vite inline dev scripts cleanly
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    frameguard: false,
  })
);
app.use(compression());
app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));

// Rate limiting
const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 240,
  standardHeaders: true,
  legacyHeaders: false,
});
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
});
const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
});

app.use('/api/', apiLimiter);

// Helpers
function sanitizeSafeUrl(value: string): boolean {
  if (!value) return true;
  if (value.startsWith('/')) return true;
  try {
    const u = new URL(value);
    return u.protocol === 'https:' || u.protocol === 'http:';
  } catch {
    return false;
  }
}

function isAllowedEmbedUrl(value: string): boolean {
  if (!value) return true;
  try {
    const u = new URL(value);
    if (u.protocol !== 'https:') return false;
    const host = u.hostname.toLowerCase();
    return (
      host === 'youtube.com' ||
      host === 'www.youtube.com' ||
      host === 'youtube-nocookie.com' ||
      host === 'www.youtube-nocookie.com' ||
      host === 'youtu.be' ||
      host === 'aparat.com' ||
      host === 'www.aparat.com' ||
      host === 'vimeo.com' ||
      host === 'player.vimeo.com'
    );
  } catch {
    return false;
  }
}

function validateCmsUrls(state: CmsState): string | null {
  if (!sanitizeSafeUrl(state.settings.logoUrl)) return 'Invalid logo URL scheme';
  if (!sanitizeSafeUrl(state.seo.ogImage)) return 'Invalid OG image URL scheme';
  if (!sanitizeSafeUrl(state.seo.faviconUrl)) return 'Invalid favicon URL scheme';
  if (!sanitizeSafeUrl(state.seo.canonicalUrl)) return 'Invalid canonical URL';
  for (const n of state.navigation) {
    if (!sanitizeSafeUrl(n.href)) return 'Invalid navigation link URL';
    for (const c of n.children || []) {
      if (!sanitizeSafeUrl(c.href)) return 'Invalid navigation dropdown link URL';
    }
  }
  for (const s of state.footer.socialLinks) {
    if (!sanitizeSafeUrl(s.url)) return 'Invalid social link URL';
  }
  for (const v of state.videos) {
    if (!isAllowedEmbedUrl(v.embedUrl)) return 'Embed URL must be HTTPS from YouTube, Aparat, or Vimeo';
    if (!sanitizeSafeUrl(v.videoUrl)) return 'Invalid video URL';
    if (!sanitizeSafeUrl(v.thumbnailUrl)) return 'Invalid video thumbnail URL';
  }
  return null;
}

function scanSvgForDanger(filePath: string): boolean {
  const content = fs.readFileSync(filePath, 'utf8');
  return /<script|javascript:|onload\s*=|onerror\s*=|onclick\s*=|onmouseover\s*=|<foreignObject/i.test(content);
}

function computeFileSha256(filePath: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const hash = crypto.createHash('sha256');
    const stream = fs.createReadStream(filePath);
    stream.on('data', (chunk) => hash.update(chunk));
    stream.on('end', () => resolve(hash.digest('hex')));
    stream.on('error', reject);
  });
}

function makeAdminPayload() {
  const db = getDb();
  return {
    draft: db.draft,
    published: db.published,
    hasUnpublishedChanges: db.hasUnpublishedChanges,
    lastPublishedAt: db.lastPublishedAt,
    lastDraftSavedAt: db.lastDraftSavedAt,
    history: db.history.map((h) => ({
      id: h.id,
      label: h.label,
      author: h.author,
      createdAt: h.createdAt,
    })),
    auditLogs: db.auditLogs,
    analytics: db.analytics,
    storage: getStorageSummary(),
    contacts: db.contacts,
    users: db.users.map((u) => ({
      id: u.id,
      email: u.email,
      name: u.name,
      role: u.role,
      createdAt: u.createdAt,
      lastLoginAt: u.lastLoginAt,
    })),
    backups: db.backups,
  };
}

// Multer disk-streaming storage
const ALLOWED_IMAGE_EXT = new Set(['.jpg', '.jpeg', '.png', '.webp', '.svg']);
const ALLOWED_VIDEO_EXT = new Set(['.mp4', '.webm']);
const ALLOWED_APK_EXT = new Set(['.apk']);

const imageStorage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, IMAGES_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const safeExt = ALLOWED_IMAGE_EXT.has(ext) ? ext : '.bin';
    cb(null, `${crypto.randomUUID()}${safeExt}`);
  },
});

const uploadImages = multer({
  storage: imageStorage,
  limits: { fileSize: 12 * 1024 * 1024, files: 12 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!ALLOWED_IMAGE_EXT.has(ext)) {
      cb(new Error('Only JPG, JPEG, PNG, WebP, and SVG images are permitted'));
      return;
    }
    cb(null, true);
  },
});

const videoStorage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, VIDEOS_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const safeExt = ALLOWED_VIDEO_EXT.has(ext) ? ext : '.mp4';
    cb(null, `${crypto.randomUUID()}${safeExt}`);
  },
});

const uploadVideo = multer({
  storage: videoStorage,
  limits: { fileSize: 250 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!ALLOWED_VIDEO_EXT.has(ext)) {
      cb(new Error('Only MP4 and WebM video formats are permitted'));
      return;
    }
    cb(null, true);
  },
});

const apkStorage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, APKS_DIR),
  filename: (_req, _file, cb) => {
    cb(null, `mok-${crypto.randomUUID()}.apk`);
  },
});

const uploadApk = multer({
  storage: apkStorage,
  limits: { fileSize: 250 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!ALLOWED_APK_EXT.has(ext)) {
      cb(new Error('Only .apk Android package files are permitted'));
      return;
    }
    cb(null, true);
  },
});

// ========================
// PUBLIC ROUTES
// ========================

app.get('/api/public/site', (_req, res) => {
  const db = getDb();
  const publicState: CmsState = structuredClone(db.published);
  // Filter drafts out of public response strictly
  publicState.news = publicState.news.filter((n) => n.status === 'published');
  publicState.videos = publicState.videos.filter((v) => v.status === 'published');
  publicState.faqs = publicState.faqs.filter((f) => f.status === 'published');
  publicState.apks = publicState.apks.filter((a) => a.status === 'published');
  publicState.homeSections = publicState.homeSections
    .filter((s) => !s.hidden)
    .sort((a, b) => a.order - b.order);
  publicState.navigation = publicState.navigation
    .filter((n) => !n.hidden)
    .sort((a, b) => a.order - b.order);

  res.json({
    state: publicState,
    lastPublishedAt: db.lastPublishedAt,
    analytics: {
      totalVisits: db.analytics.totalVisits,
      totalDownloads: db.analytics.totalDownloads,
    },
  });
});

app.get('/api/public/apks', (_req, res) => {
  const db = getDb();
  const apks = db.published.apks.filter((a) => a.status === 'published');
  res.json({ apks, allowPreviousApks: db.published.settings.allowPreviousApks });
});

app.post('/api/public/visit', (req, res) => {
  const schema = z.object({ path: z.string().max(120).optional() });
  const parsed = schema.safeParse(req.body);
  recordVisit(parsed.success && parsed.data.path ? parsed.data.path : '/');
  res.json({ ok: true });
});

app.post('/api/public/contact', contactLimiter, (req, res) => {
  const schema = z.object({
    name: z.string().trim().min(2).max(100),
    email: z.string().trim().email().max(160),
    subject: z.string().trim().min(2).max(160),
    message: z.string().trim().min(5).max(3000),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please complete all required contact fields accurately.' });
    return;
  }
  const db = getDb();
  if (!db.published.settings.contactFormEnabled) {
    res.status(403).json({ error: 'Contact form is currently disabled.' });
    return;
  }
  db.contacts.unshift({
    id: `msg-${crypto.randomUUID().slice(0, 10)}`,
    name: parsed.data.name,
    email: parsed.data.email,
    subject: parsed.data.subject,
    message: parsed.data.message,
    createdAt: new Date().toISOString(),
    read: false,
  });
  if (db.contacts.length > 500) db.contacts = db.contacts.slice(0, 500);
  saveDb();
  res.json({ ok: true });
});

// Stream media files (images & videos with Range support)
app.get('/api/media/file/:folder/:filename', (req, res) => {
  const { folder, filename } = req.params;
  const baseDir = folder === 'images' ? IMAGES_DIR : folder === 'videos' ? VIDEOS_DIR : null;
  if (!baseDir) {
    res.status(404).end();
    return;
  }
  const resolved = safeResolveWithin(baseDir, filename);
  if (!resolved || !fs.existsSync(resolved)) {
    res.status(404).end();
    return;
  }
  const ext = path.extname(resolved).toLowerCase();
  if (folder === 'images' && ext === '.svg') {
    res.setHeader('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'");
    res.setHeader('X-Content-Type-Options', 'nosniff');
  }
  if (folder === 'videos') {
    const stat = fs.statSync(resolved);
    const total = stat.size;
    const contentType = ext === '.webm' ? 'video/webm' : 'video/mp4';
    const range = req.headers.range;
    res.setHeader('Accept-Ranges', 'bytes');
    if (range) {
      const match = /^bytes=(\d*)-(\d*)$/.exec(range);
      if (!match) {
        res.status(416).end();
        return;
      }
      const start = match[1] ? Number.parseInt(match[1], 10) : 0;
      const end = match[2] ? Math.min(Number.parseInt(match[2], 10), total - 1) : total - 1;
      if (Number.isNaN(start) || Number.isNaN(end) || start > end || start >= total) {
        res.status(416).setHeader('Content-Range', `bytes */${total}`).end();
        return;
      }
      res.writeHead(206, {
        'Content-Range': `bytes ${start}-${end}/${total}`,
        'Content-Length': end - start + 1,
        'Content-Type': contentType,
      });
      fs.createReadStream(resolved, { start, end }).pipe(res);
      return;
    }
    res.writeHead(200, {
      'Content-Length': total,
      'Content-Type': contentType,
    });
    fs.createReadStream(resolved).pipe(res);
    return;
  }
  res.setHeader('Cache-Control', 'public, max-age=604800');
  res.sendFile(resolved);
});

// Stream APK download
function handleApkDownload(res: express.Response, apkId?: string) {
  const db = getDb();
  const publishedApks = db.published.apks.filter((a) => a.status === 'published');
  const apk = apkId
    ? publishedApks.find((a) => a.id === apkId)
    : publishedApks.find((a) => a.isRecommended) || publishedApks[0];

  if (!apk || !apk.hasFile || !apk.filename) {
    res.status(404).json({
      error: 'No APK binary has been uploaded for this release yet. Upload a signed .apk file in the Admin APK Manager.',
    });
    return;
  }
  const resolved = safeResolveWithin(APKS_DIR, apk.filename);
  if (!resolved || !fs.existsSync(resolved)) {
    res.status(404).json({ error: 'APK file not found on server storage.' });
    return;
  }

  recordDownload(apk.id);
  const safeVersion = apk.version.replace(/[^a-zA-Z0-9._-]/g, '');
  const downloadName = `MOK-v${safeVersion || 'release'}.apk`;
  const stat = fs.statSync(resolved);
  res.setHeader('Content-Type', 'application/vnd.android.package-archive');
  res.setHeader('Content-Disposition', `attachment; filename="${downloadName}"`);
  res.setHeader('Content-Length', stat.size);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  fs.createReadStream(resolved).pipe(res);
}

app.get('/api/apk/latest/download', (_req, res) => handleApkDownload(res));
app.get('/api/apk/:id/download', (req, res) => handleApkDownload(res, req.params.id));

// Dynamic SEO files
app.get('/robots.txt', (_req, res) => {
  const db = getDb();
  res.type('text/plain').send(db.published.seo.robotsTxt || 'User-agent: *\nAllow: /\n');
});

app.get('/sitemap.xml', (_req, res) => {
  const db = getDb();
  if (!db.published.seo.sitemapEnabled) {
    res.status(404).end();
    return;
  }
  const base = (db.published.seo.canonicalUrl || 'https://mokplus.ir').replace(/\/$/, '');
  const staticPaths = ['', '/download', '/about', '/videos', '/faq', '/news', '/contact', '/terms', '/privacy'];
  const newsPaths = db.published.news
    .filter((n) => n.status === 'published')
    .map((n) => `/news/${encodeURIComponent(n.slug)}`);
  const urls = [...staticPaths, ...newsPaths]
    .map((p) => `  <url><loc>${base}${p}</loc></url>`)
    .join('\n');
  res.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`);
});

// ========================
// AUTH ROUTES
// ========================

app.get('/api/auth/status', (_req, res) => {
  res.json(getAuthStatus());
});

app.post('/api/auth/setup', authLimiter, (req, res) => {
  const status = getAuthStatus();
  if (!status.setupRequired) {
    res.status(403).json({ error: 'Initial administrator setup has already been completed.' });
    return;
  }
  const schema = z.object({
    name: z.string().trim().min(2).max(80),
    email: z.string().trim().email().max(160),
    password: z.string().min(8).max(128),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Enter a valid name, email, and password (minimum 8 characters).' });
    return;
  }
  const db = getDb();
  const user = {
    id: `usr-${crypto.randomUUID().slice(0, 10)}`,
    email: parsed.data.email.toLowerCase(),
    name: parsed.data.name,
    role: 'super_admin' as const,
    passwordHash: hashPassword(parsed.data.password),
    createdAt: new Date().toISOString(),
    lastLoginAt: new Date().toISOString(),
  };
  db.users.push(user);
  addAuditLog(user.email, 'ADMIN_SETUP', 'auth', 'Initial super administrator account claimed');
  saveDb();

  const token = signSessionToken({
    userId: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
  });
  res.json({
    token,
    user: { id: user.id, email: user.email, name: user.name, role: user.role },
  });
});

app.post('/api/auth/login', authLimiter, (req, res) => {
  const ip = req.ip || 'unknown';
  if (checkLoginLockout(ip)) {
    res.status(429).json({ error: 'Too many failed attempts. Please wait 5 minutes and try again.' });
    return;
  }
  const schema = z.object({
    email: z.string().trim().email().max(160).optional(),
    password: z.string().min(1).max(128),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid credentials payload' });
    return;
  }

  // Env ADMIN_PASSCODE override check
  if (verifyEnvPasscode(parsed.data.password)) {
    clearFailedLogin(ip);
    const email = (parsed.data.email || process.env.ADMIN_EMAIL || 'admin@mokplus.ir').toLowerCase();
    addAuditLog(email, 'LOGIN', 'auth', 'Signed in via environment passcode');
    saveDb();
    const token = signSessionToken({
      userId: 'env-admin',
      email,
      name: 'MOK Owner',
      role: 'super_admin',
    });
    res.json({
      token,
      user: { id: 'env-admin', email, name: 'MOK Owner', role: 'super_admin' },
    });
    return;
  }

  const email = parsed.data.email?.toLowerCase();
  if (!email) {
    recordFailedLogin(ip);
    res.status(401).json({ error: 'Invalid email or password' });
    return;
  }
  const db = getDb();
  const user = db.users.find((u) => u.email.toLowerCase() === email);
  if (!user || !verifyPassword(parsed.data.password, user.passwordHash)) {
    recordFailedLogin(ip);
    res.status(401).json({ error: 'Invalid email or password' });
    return;
  }

  clearFailedLogin(ip);
  touchUserLogin(user.id);
  addAuditLog(user.email, 'LOGIN', 'auth', 'Administrator signed in');
  saveDb();

  const token = signSessionToken({
    userId: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
  });
  res.json({
    token,
    user: { id: user.id, email: user.email, name: user.name, role: user.role },
  });
});

app.post('/api/auth/logout', requireAuth, (req: AuthedRequest, res) => {
  if (req.adminUser) {
    addAuditLog(req.adminUser.email, 'LOGOUT', 'auth', 'Signed out');
    saveDb();
  }
  res.json({ ok: true });
});

app.get('/api/auth/me', requireAuth, (req: AuthedRequest, res) => {
  res.json({ user: req.adminUser });
});

// ========================
// ADMIN CMS ROUTES
// ========================

app.get('/api/admin/state', requireAuth, (_req, res) => {
  res.json(makeAdminPayload());
});

app.put('/api/admin/draft', requireAuth, requireRole(['super_admin', 'editor']), (req: AuthedRequest, res) => {
  const { draft, note } = req.body as { draft?: CmsState; note?: string };
  if (!draft || typeof draft !== 'object' || !draft.settings || !draft.themes || !draft.homeSections) {
    res.status(400).json({ error: 'Invalid CMS draft payload' });
    return;
  }
  const urlError = validateCmsUrls(draft);
  if (urlError) {
    res.status(400).json({ error: urlError });
    return;
  }
  const db = getDb();
  // Preserve real server-side download counts & file bindings on existing APKs
  for (const incoming of draft.apks) {
    const existing = db.draft.apks.find((a) => a.id === incoming.id);
    if (existing) {
      incoming.downloadCount = existing.downloadCount;
      incoming.filename = existing.filename;
      incoming.hasFile = existing.hasFile;
      incoming.sha256 = existing.sha256;
      incoming.downloadUrl = existing.downloadUrl;
    }
  }
  db.draft = draft;
  db.hasUnpublishedChanges = true;
  db.lastDraftSavedAt = new Date().toISOString();
  addAuditLog(req.adminUser!.email, 'DRAFT_SAVE', 'cms', note || 'Saved website draft changes');
  saveDb();
  res.json(makeAdminPayload());
});

app.post('/api/admin/publish', requireAuth, requireRole(['super_admin', 'editor']), (req: AuthedRequest, res) => {
  const schema = z.object({ label: z.string().trim().max(120).optional() });
  const parsed = schema.safeParse(req.body || {});
  const db = getDb();

  // Save current published state into version history for rollback
  const now = new Date().toISOString();
  db.history.unshift({
    id: `snap-${crypto.randomUUID().slice(0, 8)}`,
    label: parsed.success && parsed.data.label ? parsed.data.label : `Published ${now.slice(0, 16).replace('T', ' ')}`,
    author: req.adminUser!.email,
    createdAt: now,
    state: structuredClone(db.draft),
  });
  if (db.history.length > 25) db.history = db.history.slice(0, 25);

  db.published = structuredClone(db.draft);
  db.hasUnpublishedChanges = false;
  db.lastPublishedAt = now;
  addAuditLog(req.adminUser!.email, 'PUBLISH', 'cms', parsed.success && parsed.data.label ? parsed.data.label : 'Published live site');
  saveDb();
  res.json(makeAdminPayload());
});

app.post('/api/admin/rollback/:snapshotId', requireAuth, requireRole(['super_admin']), (req: AuthedRequest, res) => {
  const db = getDb();
  const snap = db.history.find((h) => h.id === req.params.snapshotId);
  if (!snap) {
    res.status(404).json({ error: 'Version snapshot not found' });
    return;
  }
  db.draft = structuredClone(snap.state);
  db.published = structuredClone(snap.state);
  db.hasUnpublishedChanges = false;
  db.lastPublishedAt = new Date().toISOString();
  addAuditLog(req.adminUser!.email, 'ROLLBACK', 'cms', `Rolled back to "${snap.label}"`);
  saveDb();
  res.json(makeAdminPayload());
});

// Media Library Upload (multiple images)
app.post(
  '/api/admin/media',
  requireAuth,
  requireRole(['super_admin', 'editor']),
  uploadImages.array('files', 12),
  (req: AuthedRequest, res) => {
    const files = (req.files as Express.Multer.File[]) || [];
    if (files.length === 0) {
      res.status(400).json({ error: 'No image files received' });
      return;
    }
    const folder = (['general', 'hero', 'app', 'videos', 'news', 'branding'].includes(req.body.folder)
      ? req.body.folder
      : 'general') as 'general' | 'hero' | 'app' | 'videos' | 'news' | 'branding';

    const db = getDb();
    const added = [];
    for (const f of files) {
      const ext = path.extname(f.filename).toLowerCase();
      if (ext === '.svg' && scanSvgForDanger(f.path)) {
        try {
          fs.unlinkSync(f.path);
        } catch {
          // ignore
        }
        continue;
      }
      const item = {
        id: `media-${crypto.randomUUID().slice(0, 10)}`,
        filename: f.filename,
        originalName: path.basename(f.originalname).slice(0, 120),
        mimeType: f.mimetype,
        size: f.size,
        folder,
        url: `/api/media/file/images/${f.filename}`,
        alt: { fa: path.parse(f.originalname).name, en: path.parse(f.originalname).name },
        description: { fa: '', en: '' },
        createdAt: new Date().toISOString(),
      };
      db.draft.media.unshift(item);
      added.push(item);
    }
    if (added.length === 0) {
      res.status(400).json({ error: 'Uploaded SVG files failed safety validation' });
      return;
    }
    db.hasUnpublishedChanges = true;
    db.lastDraftSavedAt = new Date().toISOString();
    addAuditLog(req.adminUser!.email, 'MEDIA_UPLOAD', 'media', `Uploaded ${added.length} image(s) to ${folder}`);
    saveDb();
    res.json({ added, ...makeAdminPayload() });
  }
);

app.post(
  '/api/admin/media/:id/replace',
  requireAuth,
  requireRole(['super_admin', 'editor']),
  uploadImages.single('file'),
  (req: AuthedRequest, res) => {
    const file = req.file;
    if (!file) {
      res.status(400).json({ error: 'No replacement image received' });
      return;
    }
    const ext = path.extname(file.filename).toLowerCase();
    if (ext === '.svg' && scanSvgForDanger(file.path)) {
      fs.unlinkSync(file.path);
      res.status(400).json({ error: 'SVG failed safety validation' });
      return;
    }
    const db = getDb();
    const target = db.draft.media.find((m) => m.id === req.params.id);
    if (!target) {
      fs.unlinkSync(file.path);
      res.status(404).json({ error: 'Media item not found' });
      return;
    }
    if (!target.isBuiltIn && target.filename) {
      const oldPath = safeResolveWithin(IMAGES_DIR, target.filename);
      if (oldPath && fs.existsSync(oldPath)) {
        try {
          fs.unlinkSync(oldPath);
        } catch {
          // ignore
        }
      }
    }
    target.filename = file.filename;
    target.originalName = path.basename(file.originalname).slice(0, 120);
    target.mimeType = file.mimetype;
    target.size = file.size;
    target.url = `/api/media/file/images/${file.filename}`;
    target.isBuiltIn = false;
    db.hasUnpublishedChanges = true;
    db.lastDraftSavedAt = new Date().toISOString();
    addAuditLog(req.adminUser!.email, 'MEDIA_REPLACE', 'media', `Replaced image "${target.originalName}"`);
    saveDb();
    res.json(makeAdminPayload());
  }
);

app.delete('/api/admin/media/:id', requireAuth, requireRole(['super_admin', 'editor']), (req: AuthedRequest, res) => {
  const db = getDb();
  const idx = db.draft.media.findIndex((m) => m.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Media item not found' });
    return;
  }
  const [removed] = db.draft.media.splice(idx, 1);
  if (!removed.isBuiltIn && removed.filename) {
    const filePath = safeResolveWithin(IMAGES_DIR, removed.filename);
    if (filePath && fs.existsSync(filePath)) {
      try {
        fs.unlinkSync(filePath);
      } catch {
        // ignore
      }
    }
  }
  db.hasUnpublishedChanges = true;
  addAuditLog(req.adminUser!.email, 'MEDIA_DELETE', 'media', `Deleted "${removed.originalName}"`);
  saveDb();
  res.json(makeAdminPayload());
});

// Video Upload (streamed to disk)
app.post(
  '/api/admin/videos/upload',
  requireAuth,
  requireRole(['super_admin', 'editor']),
  uploadVideo.single('file'),
  (req: AuthedRequest, res) => {
    const file = req.file;
    if (!file) {
      res.status(400).json({ error: 'No video file received' });
      return;
    }
    const videoUrl = `/api/media/file/videos/${file.filename}`;
    addAuditLog(req.adminUser!.email, 'VIDEO_UPLOAD', 'video', `Uploaded video "${path.basename(file.originalname)}" (${formatBytes(file.size)})`);
    saveDb();
    res.json({
      videoUrl,
      filename: file.filename,
      size: file.size,
      originalName: path.basename(file.originalname),
    });
  }
);

// APK Upload (streamed to disk + SHA-256)
app.post(
  '/api/admin/apks/upload',
  requireAuth,
  requireRole(['super_admin', 'editor']),
  uploadApk.single('file'),
  async (req: AuthedRequest, res) => {
    const file = req.file;
    if (!file) {
      res.status(400).json({ error: 'No .apk file received' });
      return;
    }
    const version = String(req.body.version || '1.0.0').trim().slice(0, 40);
    const versionCode = Math.max(1, Number.parseInt(String(req.body.versionCode || '1'), 10) || 1);
    const minAndroid = String(req.body.minAndroid || 'Android 8.0+').trim().slice(0, 40);
    const notesFa = String(req.body.notesFa || '').trim().slice(0, 3000);
    const notesEn = String(req.body.notesEn || '').trim().slice(0, 3000);
    const status = req.body.status === 'published' ? 'published' : 'draft';
    const setRecommended = req.body.isRecommended === 'true' || req.body.isRecommended === true;
    const replaceId = req.body.replaceId ? String(req.body.replaceId) : '';

    try {
      const sha256 = await computeFileSha256(file.path);
      const db = getDb();

      if (replaceId) {
        const existing = db.draft.apks.find((a) => a.id === replaceId);
        if (!existing) {
          fs.unlinkSync(file.path);
          res.status(404).json({ error: 'Target APK version not found' });
          return;
        }
        if (existing.filename) {
          const oldPath = safeResolveWithin(APKS_DIR, existing.filename);
          if (oldPath && fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
        }
        existing.filename = file.filename;
        existing.originalName = path.basename(file.originalname).slice(0, 120);
        existing.fileSizeBytes = file.size;
        existing.fileSize = formatBytes(file.size);
        existing.sha256 = sha256;
        existing.hasFile = true;
        existing.downloadUrl = `/api/apk/${existing.id}/download`;
        existing.releaseDate = new Date().toISOString().slice(0, 10);
        if (version) existing.version = version;
        if (notesFa) existing.releaseNotes.fa = notesFa;
        if (notesEn) existing.releaseNotes.en = notesEn;
        db.hasUnpublishedChanges = true;
        addAuditLog(req.adminUser!.email, 'APK_REPLACE', 'apk', `Replaced APK binary for v${existing.version} (${existing.fileSize})`);
        saveDb();
        res.json(makeAdminPayload());
        return;
      }

      const id = `apk-${crypto.randomUUID().slice(0, 10)}`;
      if (setRecommended) {
        for (const a of db.draft.apks) a.isRecommended = false;
      }
      const record = {
        id,
        version,
        versionCode,
        minAndroid,
        fileSize: formatBytes(file.size),
        fileSizeBytes: file.size,
        releaseNotes: { fa: notesFa || `نسخه ${version}`, en: notesEn || `Version ${version}` },
        filename: file.filename,
        originalName: path.basename(file.originalname).slice(0, 120),
        downloadUrl: `/api/apk/${id}/download`,
        sha256,
        releaseDate: new Date().toISOString().slice(0, 10),
        status: status as 'draft' | 'published',
        isRecommended: setRecommended || db.draft.apks.length === 0,
        downloadCount: 0,
        hasFile: true,
      };
      db.draft.apks.unshift(record);
      db.hasUnpublishedChanges = true;
      db.lastDraftSavedAt = new Date().toISOString();
      addAuditLog(req.adminUser!.email, 'APK_UPLOAD', 'apk', `Uploaded APK v${version} (${record.fileSize})`);
      saveDb();
      res.json(makeAdminPayload());
    } catch (err) {
      console.error('APK processing error:', err);
      if (fs.existsSync(file.path)) fs.unlinkSync(file.path);
      res.status(500).json({ error: 'Failed to process uploaded APK file' });
    }
  }
);

app.delete('/api/admin/apks/:id', requireAuth, requireRole(['super_admin']), (req: AuthedRequest, res) => {
  const db = getDb();
  const idx = db.draft.apks.findIndex((a) => a.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'APK record not found' });
    return;
  }
  const [removed] = db.draft.apks.splice(idx, 1);
  if (removed.filename) {
    const filePath = safeResolveWithin(APKS_DIR, removed.filename);
    if (filePath && fs.existsSync(filePath)) {
      try {
        fs.unlinkSync(filePath);
      } catch {
        // ignore
      }
    }
  }
  db.hasUnpublishedChanges = true;
  addAuditLog(req.adminUser!.email, 'APK_DELETE', 'apk', `Deleted APK v${removed.version}`);
  saveDb();
  res.json(makeAdminPayload());
});

// Admin Users Management
app.post('/api/admin/users', requireAuth, requireRole(['super_admin']), (req: AuthedRequest, res) => {
  const schema = z.object({
    name: z.string().trim().min(2).max(80),
    email: z.string().trim().email().max(160),
    password: z.string().min(8).max(128),
    role: z.enum(['super_admin', 'editor', 'viewer']),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Provide a valid name, email, role, and password (8+ chars).' });
    return;
  }
  const db = getDb();
  const email = parsed.data.email.toLowerCase();
  if (db.users.some((u) => u.email.toLowerCase() === email)) {
    res.status(409).json({ error: 'An administrator with that email already exists.' });
    return;
  }
  db.users.push({
    id: `usr-${crypto.randomUUID().slice(0, 10)}`,
    email,
    name: parsed.data.name,
    role: parsed.data.role,
    passwordHash: hashPassword(parsed.data.password),
    createdAt: new Date().toISOString(),
  });
  addAuditLog(req.adminUser!.email, 'USER_CREATE', 'users', `Added ${parsed.data.role}: ${email}`);
  saveDb();
  res.json(makeAdminPayload());
});

app.delete('/api/admin/users/:id', requireAuth, requireRole(['super_admin']), (req: AuthedRequest, res) => {
  const db = getDb();
  const target = db.users.find((u) => u.id === req.params.id);
  if (!target) {
    res.status(404).json({ error: 'User not found' });
    return;
  }
  const superCount = db.users.filter((u) => u.role === 'super_admin').length;
  if (target.role === 'super_admin' && superCount <= 1) {
    res.status(400).json({ error: 'Cannot delete the last super administrator account.' });
    return;
  }
  db.users = db.users.filter((u) => u.id !== target.id);
  addAuditLog(req.adminUser!.email, 'USER_DELETE', 'users', `Removed account ${target.email}`);
  saveDb();
  res.json(makeAdminPayload());
});

// Contacts Inbox
app.patch('/api/admin/contacts/:id', requireAuth, requireRole(['super_admin', 'editor']), (req, res) => {
  const db = getDb();
  const msg = db.contacts.find((c) => c.id === req.params.id);
  if (!msg) {
    res.status(404).json({ error: 'Message not found' });
    return;
  }
  msg.read = Boolean(req.body.read);
  saveDb();
  res.json(makeAdminPayload());
});

app.delete('/api/admin/contacts/:id', requireAuth, requireRole(['super_admin', 'editor']), (req, res) => {
  const db = getDb();
  db.contacts = db.contacts.filter((c) => c.id !== req.params.id);
  saveDb();
  res.json(makeAdminPayload());
});

// Backup & Restore
app.post('/api/admin/backups', requireAuth, requireRole(['super_admin']), (req: AuthedRequest, res) => {
  const label = typeof req.body?.label === 'string' ? req.body.label.slice(0, 100) : undefined;
  createBackupSnapshot(req.adminUser!.email, label);
  res.json(makeAdminPayload());
});

app.get('/api/admin/backups/:id/download', requireAuth, requireRole(['super_admin']), (req, res) => {
  const db = getDb();
  const meta = db.backups.find((b) => b.id === req.params.id);
  if (!meta) {
    res.status(404).json({ error: 'Backup not found' });
    return;
  }
  const resolved = safeResolveWithin(BACKUPS_DIR, meta.filename);
  if (!resolved || !fs.existsSync(resolved)) {
    res.status(404).json({ error: 'Backup file missing on disk' });
    return;
  }
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Content-Disposition', `attachment; filename="mok-backup-${meta.id}.json"`);
  fs.createReadStream(resolved).pipe(res);
});

app.post('/api/admin/backups/:id/restore', requireAuth, requireRole(['super_admin']), (req: AuthedRequest, res) => {
  const db = getDb();
  const meta = db.backups.find((b) => b.id === req.params.id);
  if (!meta) {
    res.status(404).json({ error: 'Backup not found' });
    return;
  }
  const resolved = safeResolveWithin(BACKUPS_DIR, meta.filename);
  if (!resolved || !fs.existsSync(resolved)) {
    res.status(404).json({ error: 'Backup file missing on disk' });
    return;
  }
  try {
    const raw = JSON.parse(fs.readFileSync(resolved, 'utf8'));
    if (!raw.draft || !raw.published) {
      res.status(400).json({ error: 'Backup archive is invalid or corrupted' });
      return;
    }
    db.draft = raw.draft;
    db.published = raw.published;
    if (Array.isArray(raw.history)) db.history = raw.history;
    if (raw.analytics) db.analytics = raw.analytics;
    db.hasUnpublishedChanges = false;
    db.lastPublishedAt = new Date().toISOString();
    addAuditLog(req.adminUser!.email, 'BACKUP_RESTORE', 'backup', `Restored backup "${meta.label}"`);
    saveDb();
    res.json(makeAdminPayload());
  } catch {
    res.status(500).json({ error: 'Failed to restore backup snapshot' });
  }
});

// Upload error handler
app.use((err: Error, _req: express.Request, res: express.Response, next: express.NextFunction) => {
  if (err instanceof multer.MulterError || err?.message) {
    if (res.headersSent) {
      next(err);
      return;
    }
    res.status(400).json({ error: err.message || 'File upload failed' });
    return;
  }
  next(err);
});

// ========================
// FRONTEND (VITE / DIST)
// ========================

async function startServer() {
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`MOK website & CMS listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
