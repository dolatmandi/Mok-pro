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
  AUDIO_DIR,
  BACKUPS_DIR,
  DOCS_DIR,
  IMAGES_DIR,
  VIDEOS_DIR,
  addAuditLog,
  createBackupSnapshot,
  detectMagicBytes,
  formatBytes,
  getDb,
  getStorageSummary,
  isMediaUrlReferenced,
  recordDownload,
  recordVideoView,
  recordVisit,
  replaceMediaUrlReferences,
  safeResolveWithin,
  saveDb,
  stripUrlQuery,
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
import {
  buildOtpAuthUri,
  generateRecoveryCodes,
  generateTotpSecret,
  hashRecoveryCode,
  verifyTotpCode,
} from './server/totp.ts';
import { isAiConfigured, runCmsAssistant, type AiTaskType } from './server/ai.ts';
import type { CmsState, MediaItem } from './src/types/cms.ts';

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
const newsletterLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
});
const aiLimiter = rateLimit({
  windowMs: 60 * 1000,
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
  if (state.settings.altLogoUrl && !sanitizeSafeUrl(state.settings.altLogoUrl)) {
    return 'Invalid alternate logo URL scheme';
  }
  if (state.settings.contactInfo) {
    const ci = state.settings.contactInfo;
    if (ci.googleMapsUrl && !sanitizeSafeUrl(ci.googleMapsUrl)) return 'Invalid Google Maps URL';
    if (ci.telegramUrl && !sanitizeSafeUrl(ci.telegramUrl)) return 'Invalid Telegram URL';
    if (ci.instagramUrl && !sanitizeSafeUrl(ci.instagramUrl)) return 'Invalid Instagram URL';
    if (ci.youtubeUrl && !sanitizeSafeUrl(ci.youtubeUrl)) return 'Invalid YouTube URL';
    if (ci.whatsappNumber && /^(javascript|data|vbscript):/i.test(ci.whatsappNumber.trim())) {
      return 'Invalid WhatsApp link';
    }
  }
  if (!sanitizeSafeUrl(state.seo.ogImage)) return 'Invalid OG image URL scheme';
  if (!sanitizeSafeUrl(state.seo.faviconUrl)) return 'Invalid favicon URL scheme';
  if (!sanitizeSafeUrl(state.seo.canonicalUrl)) return 'Invalid canonical URL';
  if (state.footer.logoUrl && !sanitizeSafeUrl(state.footer.logoUrl)) return 'Invalid footer logo URL';
  if (state.footer.secondaryLogoUrl && !sanitizeSafeUrl(state.footer.secondaryLogoUrl)) {
    return 'Invalid footer secondary logo URL';
  }
  if (state.footer.bgImage && !sanitizeSafeUrl(state.footer.bgImage)) {
    return 'Invalid footer background image URL';
  }
  for (const grp of state.footer.linkGroups || []) {
    for (const lnk of grp.links || []) {
      if (!sanitizeSafeUrl(lnk.href)) return 'Invalid footer group link URL';
    }
  }
  for (const n of state.navigation) {
    if (!sanitizeSafeUrl(n.href)) return 'Invalid navigation link URL';
    for (const c of n.children || []) {
      if (!sanitizeSafeUrl(c.href)) return 'Invalid navigation dropdown link URL';
    }
  }
  for (const s of state.footer.socialLinks) {
    if (!sanitizeSafeUrl(s.url)) return 'Invalid social link URL';
  }
  for (const sec of state.homeSections) {
    if (sec.bgImage && !sanitizeSafeUrl(sec.bgImage)) return 'Invalid section background image URL';
    if (sec.foregroundImage && !sanitizeSafeUrl(sec.foregroundImage)) {
      return 'Invalid section foreground image URL';
    }
    if (sec.heroLogoUrl && !sanitizeSafeUrl(sec.heroLogoUrl)) return 'Invalid hero logo URL';
    if (sec.ctaUrl && !sanitizeSafeUrl(sec.ctaUrl)) return 'Invalid section CTA URL';
    if (sec.secondaryCtaUrl && !sanitizeSafeUrl(sec.secondaryCtaUrl)) {
      return 'Invalid section secondary CTA URL';
    }
    for (const q of sec.quickAccessItems || []) {
      if (!sanitizeSafeUrl(q.href)) return 'Invalid quick-access shortcut URL';
    }
    for (const it of sec.items || []) {
      if (it.href && !sanitizeSafeUrl(it.href)) return 'Invalid feature card link URL';
      if (it.imageUrl && !sanitizeSafeUrl(it.imageUrl)) return 'Invalid feature card image URL';
    }
  }
  for (const p of state.pages || []) {
    if (p.heroImage && !sanitizeSafeUrl(p.heroImage)) return 'Invalid page hero image URL';
    for (const b of p.blocks || []) {
      if (b.imageUrl && !sanitizeSafeUrl(b.imageUrl)) return 'Invalid page block image URL';
      if (b.linkUrl && !sanitizeSafeUrl(b.linkUrl)) return 'Invalid page block link URL';
    }
  }
  for (const n of state.news || []) {
    if (n.featuredImage && !sanitizeSafeUrl(n.featuredImage)) return 'Invalid news featured image URL';
    for (const b of n.blocks || []) {
      if (b.imageUrl && !sanitizeSafeUrl(b.imageUrl)) return 'Invalid news block image URL';
      if (b.linkUrl && !sanitizeSafeUrl(b.linkUrl)) return 'Invalid news block link URL';
    }
  }
  for (const v of state.videos) {
    if (!isAllowedEmbedUrl(v.embedUrl)) return 'Embed URL must be HTTPS from YouTube, Aparat, or Vimeo';
    if (!sanitizeSafeUrl(v.videoUrl)) return 'Invalid video URL';
    if (!sanitizeSafeUrl(v.thumbnailUrl)) return 'Invalid video thumbnail URL';
    if (v.subtitleUrl && !sanitizeSafeUrl(v.subtitleUrl)) return 'Invalid subtitle URL';
  }
  for (const r of state.redirects || []) {
    if (!r.fromPath.startsWith('/') || !sanitizeSafeUrl(r.toPath)) {
      return 'Redirect rules must start from a relative /path and target a safe URL';
    }
  }
  if (state.settings.appInstallUrl && !sanitizeSafeUrl(state.settings.appInstallUrl)) {
    return 'Invalid app install URL';
  }
  for (const a of state.announcements || []) {
    if (a.linkUrl && !sanitizeSafeUrl(a.linkUrl)) return 'Invalid announcement link URL';
  }
  const ecoLists = [
    state.exhibitions,
    state.groupPerformances,
    state.organizationCategories,
    state.projects,
    state.activities,
    state.musicHouses,
    state.musicClubs,
  ];
  for (const list of ecoLists) {
    for (const item of list || []) {
      if (item.imageUrl && !sanitizeSafeUrl(item.imageUrl)) return 'Invalid ecosystem image URL';
      if (item.videoUrl && !sanitizeSafeUrl(item.videoUrl)) return 'Invalid ecosystem video URL';
      if (item.linkUrl && !sanitizeSafeUrl(item.linkUrl)) return 'Invalid ecosystem link URL';
    }
  }
  for (const v of state.venues || []) {
    if (v.imageUrl && !sanitizeSafeUrl(v.imageUrl)) return 'Invalid venue image URL';
    if (v.linkUrl && !sanitizeSafeUrl(v.linkUrl)) return 'Invalid venue link URL';
  }
  for (const ev of state.events || []) {
    if (ev.coverImage && !sanitizeSafeUrl(ev.coverImage)) return 'Invalid event cover image URL';
    if (ev.videoUrl && !sanitizeSafeUrl(ev.videoUrl)) return 'Invalid event video URL';
  }
  for (const ar of state.artists || []) {
    if (ar.imageUrl && !sanitizeSafeUrl(ar.imageUrl)) return 'Invalid artist image URL';
    if (ar.instagramUrl && !sanitizeSafeUrl(ar.instagramUrl)) return 'Invalid artist Instagram URL';
    if (ar.telegramUrl && !sanitizeSafeUrl(ar.telegramUrl)) return 'Invalid artist Telegram URL';
    if (ar.portfolioUrl && !sanitizeSafeUrl(ar.portfolioUrl)) return 'Invalid artist portfolio URL';
    if (ar.videoUrl && !sanitizeSafeUrl(ar.videoUrl)) return 'Invalid artist video URL';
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
    newsletterSubscribers: db.newsletter,
    communityFeedback: db.communityFeedback || [],
    faqSubmissions: db.faqSubmissions || [],
    users: db.users.map((u) => ({
      id: u.id,
      email: u.email,
      name: u.name,
      role: u.role,
      totpEnabled: Boolean(u.totpEnabled),
      createdAt: u.createdAt,
      lastLoginAt: u.lastLoginAt,
    })),
    backups: db.backups,
    aiConfigured: isAiConfigured(),
  };
}

// Multer disk-streaming storage
const ALLOWED_IMAGE_EXT = new Set(['.jpg', '.jpeg', '.png', '.webp', '.svg']);
const ALLOWED_AUDIO_EXT = new Set(['.mp3', '.wav', '.ogg']);
const ALLOWED_DOC_EXT = new Set(['.pdf']);
const ALLOWED_MEDIA_EXT = new Set([...ALLOWED_IMAGE_EXT, ...ALLOWED_AUDIO_EXT, ...ALLOWED_DOC_EXT]);
const ALLOWED_VIDEO_EXT = new Set(['.mp4', '.webm']);
const ALLOWED_APK_EXT = new Set(['.apk']);

function getMediaDirAndType(ext: string): { dir: string; urlFolder: string; fileType: 'image' | 'audio' | 'document' } {
  const e = ext.toLowerCase();
  if (ALLOWED_AUDIO_EXT.has(e)) return { dir: AUDIO_DIR, urlFolder: 'audio', fileType: 'audio' };
  if (ALLOWED_DOC_EXT.has(e)) return { dir: DOCS_DIR, urlFolder: 'documents', fileType: 'document' };
  return { dir: IMAGES_DIR, urlFolder: 'images', fileType: 'image' };
}

const mediaStorage = multer.diskStorage({
  destination: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, getMediaDirAndType(ext).dir);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const safeExt = ALLOWED_MEDIA_EXT.has(ext) ? ext : '.bin';
    cb(null, `${crypto.randomUUID()}${safeExt}`);
  },
});

const uploadMedia = multer({
  storage: mediaStorage,
  limits: { fileSize: 25 * 1024 * 1024, files: 12 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!ALLOWED_MEDIA_EXT.has(ext)) {
      cb(new Error('Only JPG, JPEG, PNG, WebP, SVG, MP3, WAV, OGG, and PDF files are permitted'));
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
  const nowMs = Date.now();
  const isLiveSchedule = (scheduledAt?: string) => {
    if (!scheduledAt) return true;
    const t = Date.parse(scheduledAt);
    return Number.isNaN(t) || t <= nowMs;
  };
  // Filter drafts & future-scheduled items out of public response strictly
  publicState.news = publicState.news.filter(
    (n) => n.status === 'published' && isLiveSchedule(n.scheduledAt)
  );
  publicState.videos = publicState.videos.filter(
    (v) => v.status === 'published' && isLiveSchedule(v.scheduledAt)
  );
  publicState.faqs = publicState.faqs.filter((f) => f.status === 'published');
  publicState.apks = publicState.apks.filter((a) => a.status === 'published');
  publicState.pages = publicState.pages
    .filter((p) => p.published !== false)
    .sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
  publicState.homeSections = publicState.homeSections
    .filter((s) => !s.hidden)
    .sort((a, b) => a.order - b.order);
  publicState.navigation = publicState.navigation
    .filter((n) => !n.hidden)
    .sort((a, b) => a.order - b.order);

  // Filter draft/hidden v4 ecosystem collections strictly for public visitors
  publicState.announcements = (publicState.announcements || [])
    .filter((a) => a.status === 'published')
    .sort((a, b) => a.order - b.order);
  publicState.exhibitions = (publicState.exhibitions || []).filter((x) => !x.hidden).sort((a, b) => a.order - b.order);
  publicState.groupPerformances = (publicState.groupPerformances || []).filter((x) => !x.hidden).sort((a, b) => a.order - b.order);
  publicState.organizationCategories = (publicState.organizationCategories || []).filter((x) => !x.hidden).sort((a, b) => a.order - b.order);
  publicState.projects = (publicState.projects || []).filter((x) => !x.hidden).sort((a, b) => a.order - b.order);
  publicState.activities = (publicState.activities || []).filter((x) => !x.hidden).sort((a, b) => a.order - b.order);
  publicState.musicHouses = (publicState.musicHouses || []).filter((x) => !x.hidden).sort((a, b) => a.order - b.order);
  publicState.musicClubs = (publicState.musicClubs || []).filter((x) => !x.hidden).sort((a, b) => a.order - b.order);
  publicState.venues = (publicState.venues || []).filter((x) => !x.hidden).sort((a, b) => a.order - b.order);
  publicState.events = (publicState.events || [])
    .filter((e) => e.status === 'published' && !e.hidden)
    .sort((a, b) => a.order - b.order);
  publicState.artists = (publicState.artists || [])
    .filter((a) => a.status === 'published' && !a.hidden)
    .sort((a, b) => a.order - b.order);

  // Never expose submitted phone numbers to public visitors
  const approvedFeedback = (db.communityFeedback || [])
    .filter((f) => f.status === 'approved')
    .map((f) => ({
      id: f.id,
      name: f.name,
      message: f.message,
      createdAt: f.createdAt,
    }));

  res.setHeader('Cache-Control', 'no-store, max-age=0');
  res.json({
    state: publicState,
    approvedFeedback,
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

app.post('/api/public/video/:id/view', (req, res) => {
  const views = recordVideoView(String(req.params.id || '').slice(0, 80));
  res.json({ ok: true, views });
});

app.post('/api/public/newsletter', newsletterLimiter, (req, res) => {
  const schema = z.object({
    email: z.string().trim().email().max(160),
    locale: z.enum(['fa', 'en']).optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please enter a valid email address.' });
    return;
  }
  const db = getDb();
  if (db.published.settings.newsletterEnabled === false) {
    res.status(403).json({ error: 'Newsletter sign-ups are currently paused.' });
    return;
  }
  const normalized = parsed.data.email.toLowerCase();
  if (db.newsletter.some((s) => s.email.toLowerCase() === normalized)) {
    res.json({ ok: true, alreadySubscribed: true });
    return;
  }
  db.newsletter.unshift({
    id: `sub-${crypto.randomUUID().slice(0, 10)}`,
    email: normalized,
    locale: parsed.data.locale || 'fa',
    createdAt: new Date().toISOString(),
  });
  if (db.newsletter.length > 2000) db.newsletter = db.newsletter.slice(0, 2000);
  saveDb();
  res.json({ ok: true });
});

// Retired website-based membership / org registration / event pre-registration endpoints.
// Visitors are directed to install the official MOK application instead.
app.post('/api/public/network/join', (_req, res) => {
  res.status(410).json({ error: 'عضویت در شبکه از طریق اپلیکیشن MOK انجام می‌شود.' });
});

app.post('/api/public/organizations/register', (_req, res) => {
  res.status(410).json({ error: 'ثبت تشکل از طریق اپلیکیشن MOK انجام می‌شود.' });
});

app.post('/api/public/events/register', (_req, res) => {
  res.status(410).json({ error: 'پیش‌ثبت‌نام رویداد از طریق اپلیکیشن MOK انجام می‌شود.' });
});

// Public Community Feedback submission (phone number kept strictly private for admin review)
app.post('/api/public/feedback', contactLimiter, (req, res) => {
  const schema = z.object({
    name: z.string().trim().min(2).max(100),
    phone: z.string().trim().min(7).max(32),
    message: z.string().trim().min(5).max(1500),
    website: z.string().max(200).optional(), // Honeypot spam trap
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'لطفاً نام، شماره تماس معتبر و متن دیدگاه را به‌درستی وارد کنید.' });
    return;
  }
  if (parsed.data.website && parsed.data.website.trim().length > 0) {
    // Quietly discard automated bot submission
    res.json({ ok: true });
    return;
  }
  const db = getDb();
  if (!Array.isArray(db.communityFeedback)) db.communityFeedback = [];
  db.communityFeedback.unshift({
    id: `fb-${crypto.randomUUID().slice(0, 10)}`,
    name: parsed.data.name,
    phone: parsed.data.phone,
    message: parsed.data.message,
    status: 'pending',
    createdAt: new Date().toISOString(),
  });
  if (db.communityFeedback.length > 500) {
    db.communityFeedback = db.communityFeedback.slice(0, 500);
  }
  saveDb();
  res.json({ ok: true });
});

// Public FAQ Question submission (enters admin moderation queue)
app.post('/api/public/faq-submit', contactLimiter, (req, res) => {
  const schema = z.object({
    name: z.string().trim().min(2).max(100),
    contact: z.string().trim().min(4).max(160),
    question: z.string().trim().min(5).max(1000),
    website: z.string().max(200).optional(), // Honeypot spam trap
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'لطفاً نام، اطلاعات تماس و متن پرسش را کامل وارد کنید.' });
    return;
  }
  if (parsed.data.website && parsed.data.website.trim().length > 0) {
    res.json({ ok: true });
    return;
  }
  const db = getDb();
  if (!Array.isArray(db.faqSubmissions)) db.faqSubmissions = [];
  db.faqSubmissions.unshift({
    id: `faqq-${crypto.randomUUID().slice(0, 10)}`,
    name: parsed.data.name,
    contact: parsed.data.contact,
    question: parsed.data.question,
    status: 'pending',
    createdAt: new Date().toISOString(),
  });
  if (db.faqSubmissions.length > 500) {
    db.faqSubmissions = db.faqSubmissions.slice(0, 500);
  }
  saveDb();
  res.json({ ok: true });
});

// Stream media files (images, audio, documents & videos with Range support)
app.get('/api/media/file/:folder/:filename', (req, res) => {
  const { folder, filename } = req.params;
  const baseDir =
    folder === 'images'
      ? IMAGES_DIR
      : folder === 'videos'
        ? VIDEOS_DIR
        : folder === 'audio'
          ? AUDIO_DIR
          : folder === 'documents'
            ? DOCS_DIR
            : null;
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
  res.setHeader('X-Content-Type-Options', 'nosniff');
  if (folder === 'images' && ext === '.svg') {
    res.setHeader('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'");
  }
  if (folder === 'documents') {
    res.setHeader('Content-Disposition', `attachment; filename="${path.basename(resolved)}"`);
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
  res.setHeader('Cache-Control', 'public, max-age=3600, must-revalidate');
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
  const base = (db.published.seo.canonicalUrl || 'https://mokpro.ir').replace(/\/$/, '');
  const staticPaths = ['', '/download', '/about', '/videos', '/faq', '/news', '/contact', '/terms', '/privacy'];
  const staticSet = new Set(staticPaths);
  const customPagePaths = (db.published.pages || [])
    .filter((p) => p.published !== false && p.slug && p.slug !== 'home' && !staticSet.has(`/${p.slug}`))
    .map((p) => `/${encodeURIComponent(p.slug)}`);
  const nowMs = Date.now();
  const newsPaths = db.published.news
    .filter((n) => n.status === 'published' && (!n.scheduledAt || Date.parse(n.scheduledAt) <= nowMs))
    .map((n) => `/news/${encodeURIComponent(n.slug)}`);
  const urls = [...staticPaths, ...customPagePaths, ...newsPaths]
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
    totpCode: z.string().trim().max(32).optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid credentials payload' });
    return;
  }

  // Env ADMIN_PASSCODE override check
  if (verifyEnvPasscode(parsed.data.password)) {
    clearFailedLogin(ip);
    const email = (parsed.data.email || process.env.ADMIN_EMAIL || 'admin@mokpro.ir').toLowerCase();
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
      user: { id: 'env-admin', email, name: 'MOK Owner', role: 'super_admin', totpEnabled: false },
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

  // Verify TOTP 2FA if enabled for this account
  if (user.totpEnabled && user.totpSecret) {
    const code = parsed.data.totpCode?.trim() || '';
    if (!code) {
      res.status(401).json({
        error: 'Enter the 6-digit authenticator code (or a recovery code) to complete sign-in.',
        requiresTotp: true,
      });
      return;
    }
    const validTotp = verifyTotpCode(user.totpSecret, code);
    let usedRecovery = false;
    if (!validTotp && Array.isArray(user.totpRecoveryHashes) && user.totpRecoveryHashes.length > 0) {
      const codeHash = hashRecoveryCode(code);
      const matchIdx = user.totpRecoveryHashes.findIndex((h) => h === codeHash);
      if (matchIdx !== -1) {
        user.totpRecoveryHashes.splice(matchIdx, 1);
        usedRecovery = true;
      }
    }
    if (!validTotp && !usedRecovery) {
      recordFailedLogin(ip);
      res.status(401).json({
        error: 'Invalid verification code.',
        requiresTotp: true,
      });
      return;
    }
    if (usedRecovery) {
      addAuditLog(user.email, 'LOGIN_RECOVERY_CODE', 'auth', 'Signed in using a single-use recovery code');
    }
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
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      totpEnabled: Boolean(user.totpEnabled),
    },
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
  const db = getDb();
  const user =
    req.adminUser && req.adminUser.userId !== 'env-admin'
      ? db.users.find((u) => u.id === req.adminUser!.userId)
      : undefined;
  res.json({
    user: req.adminUser
      ? { ...req.adminUser, totpEnabled: Boolean(user?.totpEnabled) }
      : undefined,
  });
});

// TOTP 2FA Management
app.post('/api/auth/totp/setup', requireAuth, (req: AuthedRequest, res) => {
  if (req.adminUser!.userId === 'env-admin') {
    res.status(400).json({ error: 'Create a standard admin account to enroll TOTP 2FA.' });
    return;
  }
  const db = getDb();
  const user = db.users.find((u) => u.id === req.adminUser!.userId);
  if (!user) {
    res.status(404).json({ error: 'Account not found' });
    return;
  }
  const secret = generateTotpSecret();
  user.totpSecret = secret;
  user.totpEnabled = false;
  saveDb();
  res.json({ secret, otpAuthUri: buildOtpAuthUri(secret, user.email, 'MOKPRO CMS') });
});

app.post('/api/auth/totp/enable', requireAuth, (req: AuthedRequest, res) => {
  const code = String(req.body?.code || '').trim();
  const db = getDb();
  const user = db.users.find((u) => u.id === req.adminUser!.userId);
  if (!user || !user.totpSecret) {
    res.status(400).json({ error: 'Start 2FA setup before verifying.' });
    return;
  }
  if (!verifyTotpCode(user.totpSecret, code)) {
    res.status(400).json({ error: 'Invalid 6-digit authenticator code.' });
    return;
  }
  const recoveryCodes = generateRecoveryCodes(6);
  user.totpEnabled = true;
  user.totpRecoveryHashes = recoveryCodes.map(hashRecoveryCode);
  addAuditLog(user.email, 'TOTP_ENABLED', 'security', 'Enabled TOTP two-factor authentication');
  saveDb();
  res.json({ ok: true, recoveryCodes });
});

app.post('/api/auth/totp/disable', requireAuth, (req: AuthedRequest, res) => {
  const code = String(req.body?.code || '').trim();
  const db = getDb();
  const user = db.users.find((u) => u.id === req.adminUser!.userId);
  if (!user || !user.totpEnabled || !user.totpSecret) {
    res.status(400).json({ error: 'Two-factor authentication is not enabled.' });
    return;
  }
  const validTotp = verifyTotpCode(user.totpSecret, code);
  const hash = hashRecoveryCode(code);
  const validRecovery = (user.totpRecoveryHashes || []).includes(hash);
  if (!validTotp && !validRecovery) {
    res.status(400).json({ error: 'Enter a valid authenticator or recovery code to disable 2FA.' });
    return;
  }
  user.totpEnabled = false;
  user.totpSecret = undefined;
  user.totpRecoveryHashes = [];
  addAuditLog(user.email, 'TOTP_DISABLED', 'security', 'Disabled TOTP two-factor authentication');
  saveDb();
  res.json({ ok: true });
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

// Atomic Inline CMS Save & Publish (used directly from public-facing inline editing mode)
app.post('/api/admin/inline/publish', requireAuth, requireRole(['super_admin', 'editor']), (req: AuthedRequest, res) => {
  const { draft, label } = req.body as { draft?: CmsState; label?: string };
  if (!draft || typeof draft !== 'object' || !draft.settings || !draft.themes || !draft.homeSections) {
    res.status(400).json({ error: 'Invalid inline CMS payload' });
    return;
  }
  const urlError = validateCmsUrls(draft);
  if (urlError) {
    res.status(400).json({ error: urlError });
    return;
  }
  const db = getDb();
  // Preserve server-side APK file bindings & download counters
  for (const incoming of draft.apks || []) {
    const existing = db.draft.apks.find((a) => a.id === incoming.id);
    if (existing) {
      incoming.downloadCount = existing.downloadCount;
      incoming.filename = existing.filename;
      incoming.hasFile = existing.hasFile;
      incoming.sha256 = existing.sha256;
      incoming.downloadUrl = existing.downloadUrl;
    }
  }
  const now = new Date().toISOString();
  db.history.unshift({
    id: `snap-${crypto.randomUUID().slice(0, 8)}`,
    label: (typeof label === 'string' && label.trim().slice(0, 120)) || `ویرایش مستقیم ${now.slice(0, 16).replace('T', ' ')}`,
    author: req.adminUser!.email,
    createdAt: now,
    state: structuredClone(draft),
  });
  if (db.history.length > 25) db.history = db.history.slice(0, 25);

  db.draft = structuredClone(draft);
  db.published = structuredClone(draft);
  db.hasUnpublishedChanges = false;
  db.lastDraftSavedAt = now;
  db.lastPublishedAt = now;
  addAuditLog(
    req.adminUser!.email,
    'INLINE_PUBLISH',
    'cms',
    typeof label === 'string' && label.trim() ? label.trim().slice(0, 120) : 'Inline live publish'
  );
  saveDb();
  res.json(makeAdminPayload());
});

// Community Feedback Moderation (server-side authorized)
app.patch('/api/admin/feedback/:id', requireAuth, requireRole(['super_admin', 'editor']), (req: AuthedRequest, res) => {
  const schema = z.object({
    status: z.enum(['pending', 'approved', 'rejected']).optional(),
    name: z.string().trim().min(2).max(100).optional(),
    message: z.string().trim().min(2).max(1500).optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid feedback update payload' });
    return;
  }
  const db = getDb();
  const item = (db.communityFeedback || []).find((f) => f.id === req.params.id);
  if (!item) {
    res.status(404).json({ error: 'Feedback entry not found' });
    return;
  }
  if (parsed.data.status) item.status = parsed.data.status;
  if (parsed.data.name) item.name = parsed.data.name;
  if (parsed.data.message) item.message = parsed.data.message;
  item.reviewedAt = new Date().toISOString();
  addAuditLog(req.adminUser!.email, 'FEEDBACK_MODERATE', 'feedback', `${item.status}: ${item.name}`);
  saveDb();
  res.json(makeAdminPayload());
});

app.delete('/api/admin/feedback/:id', requireAuth, requireRole(['super_admin', 'editor']), (req: AuthedRequest, res) => {
  const db = getDb();
  db.communityFeedback = (db.communityFeedback || []).filter((f) => f.id !== req.params.id);
  addAuditLog(req.adminUser!.email, 'FEEDBACK_DELETE', 'feedback', `Removed feedback ${req.params.id}`);
  saveDb();
  res.json(makeAdminPayload());
});

// FAQ Submissions Moderation (approving adds directly into published FAQs)
app.patch('/api/admin/faq-submissions/:id', requireAuth, requireRole(['super_admin', 'editor']), (req: AuthedRequest, res) => {
  const schema = z.object({
    status: z.enum(['pending', 'approved', 'rejected']),
    question: z.string().trim().min(3).max(500).optional(),
    answer: z.string().trim().max(2000).optional(),
    category: z.string().trim().max(80).optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid FAQ moderation payload' });
    return;
  }
  const db = getDb();
  const sub = (db.faqSubmissions || []).find((f) => f.id === req.params.id);
  if (!sub) {
    res.status(404).json({ error: 'FAQ submission not found' });
    return;
  }
  const prevStatus = sub.status;
  sub.status = parsed.data.status;
  if (parsed.data.question) sub.question = parsed.data.question;
  if (parsed.data.answer !== undefined) sub.answer = parsed.data.answer;
  if (parsed.data.category) sub.category = parsed.data.category;
  sub.reviewedAt = new Date().toISOString();

  if (parsed.data.status === 'approved' && parsed.data.answer && parsed.data.answer.trim().length > 0 && prevStatus !== 'approved') {
    const newFaq = {
      id: `faq-user-${crypto.randomUUID().slice(0, 8)}`,
      question: { fa: sub.question, en: sub.question },
      answer: { fa: parsed.data.answer.trim(), en: parsed.data.answer.trim() },
      category: { fa: parsed.data.category || 'پرسش کاربران', en: parsed.data.category || 'پرسش کاربران' },
      order: Math.max(0, ...db.published.faqs.map((x) => x.order)) + 1,
      status: 'published' as const,
    };
    db.draft.faqs.push(structuredClone(newFaq));
    db.published.faqs.push(structuredClone(newFaq));
    db.lastPublishedAt = new Date().toISOString();
  }
  addAuditLog(req.adminUser!.email, 'FAQ_MODERATE', 'faq', `${sub.status}: ${sub.question.slice(0, 60)}`);
  saveDb();
  res.json(makeAdminPayload());
});

app.delete('/api/admin/faq-submissions/:id', requireAuth, requireRole(['super_admin', 'editor']), (req: AuthedRequest, res) => {
  const db = getDb();
  db.faqSubmissions = (db.faqSubmissions || []).filter((f) => f.id !== req.params.id);
  addAuditLog(req.adminUser!.email, 'FAQ_SUB_DELETE', 'faq', `Removed FAQ submission ${req.params.id}`);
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

// AI Assistant (proposal-only, never auto-publishes)
app.post(
  '/api/admin/ai/assist',
  requireAuth,
  requireRole(['super_admin', 'editor']),
  aiLimiter,
  async (req: AuthedRequest, res) => {
    const schema = z.object({
      task: z.enum([
        'generate_copy',
        'rewrite',
        'headlines',
        'seo_meta',
        'faq_suggestions',
        'draft_news',
        'alt_text',
        'translate',
        'homepage_audit',
        'explain_cms',
      ]),
      prompt: z.string().trim().min(2).max(2500),
      context: z.string().max(2500).optional(),
      locale: z.enum(['fa', 'en']).optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Provide a valid AI task and prompt.' });
      return;
    }
    try {
      const result = await runCmsAssistant({
        task: parsed.data.task as AiTaskType,
        prompt: parsed.data.prompt,
        context: parsed.data.context,
        locale: parsed.data.locale || 'fa',
      });
      addAuditLog(req.adminUser!.email, 'AI_ASSIST', 'ai', `Requested proposal for "${parsed.data.task}"`);
      saveDb();
      res.json({ result });
    } catch (err) {
      const e = err as Error & { statusCode?: number };
      res.status(e.statusCode || 502).json({
        error: e.message || 'Unable to reach AI assistant service.',
      });
    }
  }
);

// Media Library Upload (images, audio, PDF documents with magic-byte + SHA-256 check)
app.post(
  '/api/admin/media',
  requireAuth,
  requireRole(['super_admin', 'editor']),
  uploadMedia.array('files', 12),
  async (req: AuthedRequest, res) => {
    const files = (req.files as Express.Multer.File[]) || [];
    if (files.length === 0) {
      res.status(400).json({ error: 'No media files received' });
      return;
    }
    const allowedFolders = ['general', 'hero', 'app', 'videos', 'news', 'branding', 'documents', 'audio'];
    const requestedFolder = allowedFolders.includes(req.body.folder)
      ? (req.body.folder as MediaItem['folder'])
      : 'general';

    const db = getDb();
    const added: MediaItem[] = [];
    const duplicates: { originalName: string; duplicateOf: string }[] = [];

    for (const f of files) {
      const ext = path.extname(f.filename).toLowerCase();
      if (!detectMagicBytes(f.path, ext) || (ext === '.svg' && scanSvgForDanger(f.path))) {
        try {
          fs.unlinkSync(f.path);
        } catch {
          // ignore
        }
        continue;
      }
      const sha256 = await computeFileSha256(f.path);
      const existingDup = db.draft.media.find((m) => m.sha256 && m.sha256 === sha256);
      if (existingDup) {
        duplicates.push({
          originalName: path.basename(f.originalname).slice(0, 120),
          duplicateOf: existingDup.originalName,
        });
      }
      const info = getMediaDirAndType(ext);
      const folder: MediaItem['folder'] =
        info.fileType === 'audio'
          ? 'audio'
          : info.fileType === 'document'
            ? 'documents'
            : requestedFolder;
      const nowIso = new Date().toISOString();
      const item: MediaItem = {
        id: `media-${crypto.randomUUID().slice(0, 10)}`,
        filename: f.filename,
        originalName: path.basename(f.originalname).slice(0, 120),
        mimeType: f.mimetype,
        fileType: info.fileType,
        size: f.size,
        sha256,
        folder,
        url: `/api/media/file/${info.urlFolder}/${f.filename}?v=${Date.now()}`,
        alt: { fa: path.parse(f.originalname).name, en: path.parse(f.originalname).name },
        description: { fa: '', en: '' },
        caption: { fa: '', en: '' },
        version: 1,
        updatedAt: nowIso,
        createdAt: nowIso,
      };
      db.draft.media.unshift(item);
      added.push(item);
    }
    if (added.length === 0) {
      res.status(400).json({ error: 'Uploaded files failed content signature or safety validation.' });
      return;
    }
    db.hasUnpublishedChanges = true;
    db.lastDraftSavedAt = new Date().toISOString();
    addAuditLog(req.adminUser!.email, 'MEDIA_UPLOAD', 'media', `Uploaded ${added.length} asset(s)`);
    saveDb();
    res.json({ added, duplicates, ...makeAdminPayload() });
  }
);

// Direct single-image upload & optional global URL replacement (used by ImageReplaceControl)
app.post(
  '/api/admin/media/direct-upload-replace',
  requireAuth,
  requireRole(['super_admin', 'editor']),
  uploadMedia.single('file'),
  async (req: AuthedRequest, res) => {
    const file = req.file;
    if (!file) {
      res.status(400).json({ error: 'No image file received' });
      return;
    }
    const ext = path.extname(file.filename).toLowerCase();
    try {
      if (!ALLOWED_IMAGE_EXT.has(ext)) {
        throw new Error('Only JPG, JPEG, PNG, WebP, and SVG image files are allowed');
      }
      if (!detectMagicBytes(file.path, ext) || (ext === '.svg' && scanSvgForDanger(file.path))) {
        throw new Error('Uploaded image failed content signature or safety validation');
      }
      const allowedFolders = ['general', 'hero', 'app', 'videos', 'news', 'branding', 'documents', 'audio'];
      const requestedFolder = allowedFolders.includes(String(req.body?.folder || ''))
        ? (String(req.body.folder) as MediaItem['folder'])
        : 'general';
      const oldUrl = typeof req.body?.oldUrl === 'string' ? req.body.oldUrl.trim() : '';
      const syncPublished = String(req.body?.syncPublished ?? 'true') !== 'false';
      const altFa = typeof req.body?.altFa === 'string' ? req.body.altFa.trim().slice(0, 180) : '';
      const altEn = typeof req.body?.altEn === 'string' ? req.body.altEn.trim().slice(0, 180) : '';

      const sha256 = await computeFileSha256(file.path);
      const info = getMediaDirAndType(ext);
      const versionStamp = Date.now();
      const nowIso = new Date().toISOString();
      const newUrl = `/api/media/file/${info.urlFolder}/${file.filename}?v=${versionStamp}`;
      const baseName = path.parse(file.originalname).name;

      const db = getDb();
      const item: MediaItem = {
        id: `media-${crypto.randomUUID().slice(0, 10)}`,
        filename: file.filename,
        originalName: path.basename(file.originalname).slice(0, 120),
        mimeType: file.mimetype,
        fileType: 'image',
        size: file.size,
        sha256,
        folder: requestedFolder,
        url: newUrl,
        alt: { fa: altFa || baseName, en: altEn || baseName },
        description: { fa: '', en: '' },
        caption: { fa: '', en: '' },
        version: 1,
        updatedAt: nowIso,
        createdAt: nowIso,
      };
      db.draft.media.unshift(item);

      let replacedCount = 0;
      if (oldUrl && req.body?.replaceAllRefs === 'true') {
        replacedCount += replaceMediaUrlReferences(db.draft, oldUrl, newUrl);
        if (syncPublished) {
          replacedCount += replaceMediaUrlReferences(db.published, oldUrl, newUrl);
        }
      }
      if (syncPublished) {
        db.published.media.unshift(structuredClone(item));
      }

      db.lastDraftSavedAt = nowIso;
      if (!syncPublished) db.hasUnpublishedChanges = true;
      addAuditLog(
        req.adminUser!.email,
        'IMAGE_DIRECT_UPLOAD',
        'media',
        `Uploaded image "${item.originalName}" (${formatBytes(item.size)})${syncPublished ? ' [synced live]' : ''}`
      );
      saveDb();

      res.json({
        item,
        url: newUrl,
        oldUrl,
        replacedCount,
        syncedPublished: syncPublished,
        ...makeAdminPayload(),
      });
    } catch (err) {
      if (fs.existsSync(file.path)) {
        try {
          fs.unlinkSync(file.path);
        } catch {
          // ignore
        }
      }
      const message = err instanceof Error ? err.message : 'Failed to process uploaded image';
      res.status(400).json({ error: message });
    }
  }
);

app.post(
  '/api/admin/media/:id/replace',
  requireAuth,
  requireRole(['super_admin', 'editor']),
  uploadMedia.single('file'),
  async (req: AuthedRequest, res) => {
    const file = req.file;
    if (!file) {
      res.status(400).json({ error: 'No replacement file received' });
      return;
    }
    const ext = path.extname(file.filename).toLowerCase();
    try {
      if (!detectMagicBytes(file.path, ext) || (ext === '.svg' && scanSvgForDanger(file.path))) {
        throw new Error('Replacement file failed content signature or safety validation');
      }
      const db = getDb();
      const target = db.draft.media.find((m) => m.id === req.params.id);
      if (!target) {
        if (fs.existsSync(file.path)) fs.unlinkSync(file.path);
        res.status(404).json({ error: 'Media item not found' });
        return;
      }

      const syncPublished = String(req.body?.syncPublished ?? 'true') !== 'false';
      const oldUrl = target.url;
      const oldFilename = target.filename;
      const targetWasBuiltIn = Boolean(target.isBuiltIn);
      const sha256 = await computeFileSha256(file.path);
      const info = getMediaDirAndType(ext);
      const versionStamp = Date.now();
      const nowIso = new Date().toISOString();
      const newUrl = `/api/media/file/${info.urlFolder}/${file.filename}?v=${versionStamp}`;

      // Update draft media metadata first (do NOT delete old file before saveDb commits)
      target.filename = file.filename;
      target.originalName = path.basename(file.originalname).slice(0, 120);
      target.mimeType = file.mimetype;
      target.fileType = info.fileType;
      target.size = file.size;
      target.sha256 = sha256;
      target.url = newUrl;
      target.isBuiltIn = false;
      target.version = (target.version || 1) + 1;
      target.updatedAt = nowIso;

      // Update EVERY reference to the old URL across draft (and optionally published)
      let replacedCount = replaceMediaUrlReferences(db.draft, oldUrl, newUrl);
      if (syncPublished) {
        replacedCount += replaceMediaUrlReferences(db.published, oldUrl, newUrl);
        const pubTargetIdx = db.published.media.findIndex((m) => m.id === target.id);
        if (pubTargetIdx >= 0) {
          db.published.media[pubTargetIdx] = structuredClone(target);
        } else {
          db.published.media.unshift(structuredClone(target));
        }
      }

      if (!syncPublished) db.hasUnpublishedChanges = true;
      db.lastDraftSavedAt = nowIso;
      addAuditLog(
        req.adminUser!.email,
        'MEDIA_REPLACE',
        'media',
        `Replaced "${target.originalName}" (v${target.version}, ${replacedCount} reference(s) updated${syncPublished ? ', synced live' : ''})`
      );

      // Commit database atomically BEFORE cleaning up the old file on disk
      saveDb();

      // Safe cleanup: unlink old file ONLY if not built-in and no longer referenced anywhere
      if (
        !targetWasBuiltIn &&
        oldFilename &&
        oldFilename !== file.filename &&
        stripUrlQuery(oldUrl).startsWith('/api/media/file/') &&
        !isMediaUrlReferenced(db.draft, oldUrl) &&
        !isMediaUrlReferenced(db.published, oldUrl)
      ) {
        const oldExt = path.extname(oldFilename).toLowerCase();
        const oldPath = safeResolveWithin(getMediaDirAndType(oldExt).dir, oldFilename);
        if (oldPath && fs.existsSync(oldPath)) {
          try {
            fs.unlinkSync(oldPath);
          } catch {
            // ignore cleanup failures after DB commit
          }
        }
      }

      res.json({
        replaced: target,
        oldUrl,
        newUrl,
        replacedCount,
        syncedPublished: syncPublished,
        ...makeAdminPayload(),
      });
    } catch (err) {
      if (fs.existsSync(file.path)) {
        try {
          fs.unlinkSync(file.path);
        } catch {
          // ignore
        }
      }
      const message = err instanceof Error ? err.message : 'Failed to replace media file';
      res.status(400).json({ error: message });
    }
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
  const stillReferencedLive = isMediaUrlReferenced(db.published, removed.url);
  const stillReferencedInDraft = isMediaUrlReferenced(db.draft, removed.url);
  let keptFileForLiveSite = false;

  if (!removed.isBuiltIn && removed.filename) {
    if (stillReferencedLive || stillReferencedInDraft) {
      keptFileForLiveSite = true;
    } else {
      const ext = path.extname(removed.filename).toLowerCase();
      const filePath = safeResolveWithin(getMediaDirAndType(ext).dir, removed.filename);
      if (filePath && fs.existsSync(filePath)) {
        try {
          fs.unlinkSync(filePath);
        } catch {
          // ignore
        }
      }
    }
  }
  db.hasUnpublishedChanges = true;
  addAuditLog(
    req.adminUser!.email,
    'MEDIA_DELETE',
    'media',
    `Deleted "${removed.originalName}"${keptFileForLiveSite ? ' (file retained until live references are removed/published)' : ''}`
  );
  saveDb();
  res.json({ keptFileForLiveSite, ...makeAdminPayload() });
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
    const ext = path.extname(file.filename).toLowerCase();
    if (!detectMagicBytes(file.path, ext)) {
      try {
        fs.unlinkSync(file.path);
      } catch {
        // ignore
      }
      res.status(400).json({ error: 'Uploaded video file failed format signature verification.' });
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

// APK Upload (streamed to disk + magic-byte ZIP signature check + SHA-256)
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
    if (!detectMagicBytes(file.path, '.apk')) {
      try {
        fs.unlinkSync(file.path);
      } catch {
        // ignore
      }
      res.status(400).json({ error: 'File is not a valid Android APK archive (missing ZIP signature).' });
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

// Newsletter Subscribers
app.delete('/api/admin/newsletter/:id', requireAuth, requireRole(['super_admin', 'editor']), (req: AuthedRequest, res) => {
  const db = getDb();
  db.newsletter = db.newsletter.filter((s) => s.id !== req.params.id);
  addAuditLog(req.adminUser!.email, 'SUBSCRIBER_DELETE', 'newsletter', `Removed subscriber ${req.params.id}`);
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

// 301/302 Redirect Manager middleware (never intercepts /api or /admin)
app.use((req, res, next) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') return next();
  if (req.path.startsWith('/api/') || req.path.startsWith('/admin')) return next();
  const db = getDb();
  const rules = db.published.redirects || [];
  if (rules.length === 0) return next();
  const match = rules.find(
    (r) => r.enabled && r.fromPath && r.toPath && r.fromPath === req.path && r.fromPath !== r.toPath
  );
  if (match && sanitizeSafeUrl(match.toPath)) {
    res.redirect(match.statusCode === 302 ? 302 : 301, match.toPath);
    return;
  }
  next();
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
