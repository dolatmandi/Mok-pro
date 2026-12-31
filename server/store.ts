import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import type {
  AdminRole,
  AnalyticsSummary,
  AuditLog,
  BackupMeta,
  CmsState,
  CommunityFeedbackItem,
  ContactSubmission,
  FaqSubmissionItem,
  NewsletterSubscriber,
  StorageSummary,
  VersionSnapshot,
} from '../src/types/cms.ts';
import {
  DEFAULT_CONTACT_INFO,
  DEFAULT_QUICK_ACCESS_ITEMS,
  DEFAULT_THEMES,
  HERO_ARTWORK_URL,
  OFFICIAL_LOGO_URL,
  createInitialAnalytics,
  createInitialCmsState,
} from './seedData.ts';
import {
  DEFAULT_ACTIVITIES,
  DEFAULT_ANNOUNCEMENTS,
  DEFAULT_ARTISTS,
  DEFAULT_CALENDAR_HIGHLIGHTS,
  DEFAULT_EVENTS,
  DEFAULT_EXHIBITIONS,
  DEFAULT_FAQS_V4,
  DEFAULT_GROUP_PERFORMANCES,
  DEFAULT_HOME_SECTION_ORDER,
  DEFAULT_MUSIC_CLUBS,
  DEFAULT_MUSIC_HOUSES,
  DEFAULT_ORGANIZATION_CATEGORIES,
  DEFAULT_PERSIAN_NAV,
  DEFAULT_PROJECTS,
  DEFAULT_SECTION_META,
  DEFAULT_VENUES,
  NEW_OFFICIAL_LOGO_URL,
  NEW_OG_IMAGE_URL,
} from './seedEcosystem.ts';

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
  communityFeedback: CommunityFeedbackItem[];
  faqSubmissions: FaqSubmissionItem[];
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

const CURRENT_SCHEMA_VERSION = 4;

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

export function stripUrlQuery(url: string | undefined): string {
  if (!url) return '';
  const idx = url.indexOf('?');
  return idx >= 0 ? url.slice(0, idx) : url;
}

/**
 * Replaces every occurrence of oldUrl (matching with or without ?v= cache-bust query)
 * inside a CmsState object and returns the count of updated fields.
 */
export function replaceMediaUrlReferences(
  state: CmsState,
  oldUrl: string,
  newUrl: string
): number {
  const targetBase = stripUrlQuery(oldUrl);
  if (!targetBase) return 0;
  let count = 0;

  const swap = (val: string | undefined): string => {
    if (!val) return val || '';
    if (stripUrlQuery(val) === targetBase) {
      count += 1;
      return newUrl;
    }
    return val;
  };

  state.settings.logoUrl = swap(state.settings.logoUrl);
  if (state.settings.altLogoUrl !== undefined) {
    state.settings.altLogoUrl = swap(state.settings.altLogoUrl);
  }
  state.seo.ogImage = swap(state.seo.ogImage);
  state.seo.faviconUrl = swap(state.seo.faviconUrl);
  state.footer.logoUrl = swap(state.footer.logoUrl);
  if (state.footer.secondaryLogoUrl !== undefined) {
    state.footer.secondaryLogoUrl = swap(state.footer.secondaryLogoUrl);
  }
  if (state.footer.bgImage !== undefined) {
    state.footer.bgImage = swap(state.footer.bgImage);
  }

  for (const sec of state.homeSections) {
    if (sec.bgImage !== undefined) sec.bgImage = swap(sec.bgImage);
    if (sec.foregroundImage !== undefined) sec.foregroundImage = swap(sec.foregroundImage);
    if (sec.heroLogoUrl !== undefined) sec.heroLogoUrl = swap(sec.heroLogoUrl);
    if (sec.items) {
      for (const item of sec.items) {
        if (item.imageUrl !== undefined) item.imageUrl = swap(item.imageUrl);
      }
    }
  }

  for (const page of state.pages) {
    if (page.heroImage !== undefined) page.heroImage = swap(page.heroImage);
    for (const blk of page.blocks) {
      if (blk.imageUrl !== undefined) blk.imageUrl = swap(blk.imageUrl);
    }
  }

  for (const article of state.news) {
    article.featuredImage = swap(article.featuredImage);
    for (const blk of article.blocks) {
      if (blk.imageUrl !== undefined) blk.imageUrl = swap(blk.imageUrl);
    }
  }

  for (const video of state.videos) {
    video.thumbnailUrl = swap(video.thumbnailUrl);
  }

  return count;
}

/**
 * Checks whether a media URL (ignoring ?v= query) is referenced anywhere in a CmsState.
 */
export function isMediaUrlReferenced(state: CmsState, url: string): boolean {
  const targetBase = stripUrlQuery(url);
  if (!targetBase) return false;
  const eq = (val?: string) => Boolean(val && stripUrlQuery(val) === targetBase);

  if (
    eq(state.settings.logoUrl) ||
    eq(state.settings.altLogoUrl) ||
    eq(state.seo.ogImage) ||
    eq(state.seo.faviconUrl) ||
    eq(state.footer.logoUrl) ||
    eq(state.footer.secondaryLogoUrl) ||
    eq(state.footer.bgImage)
  ) {
    return true;
  }
  for (const sec of state.homeSections) {
    if (eq(sec.bgImage) || eq(sec.foregroundImage) || eq(sec.heroLogoUrl)) return true;
    if (sec.items?.some((it) => eq(it.imageUrl))) return true;
  }
  for (const p of state.pages) {
    if (eq(p.heroImage) || p.blocks.some((b) => eq(b.imageUrl))) return true;
  }
  for (const n of state.news) {
    if (eq(n.featuredImage) || n.blocks.some((b) => eq(b.imageUrl))) return true;
  }
  for (const v of state.videos) {
    if (eq(v.thumbnailUrl)) return true;
  }
  return false;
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
  if (!state.settings.contactInfo) {
    state.settings.contactInfo = {
      ...structuredClone(DEFAULT_CONTACT_INFO),
      primaryPhone: state.footer.contactPhone || DEFAULT_CONTACT_INFO.primaryPhone,
      primaryEmail: state.footer.contactEmail || DEFAULT_CONTACT_INFO.primaryEmail,
      supportEmail: state.settings.supportEmail || state.footer.contactEmail || DEFAULT_CONTACT_INFO.supportEmail,
      address: state.footer.contactAddress?.fa || state.footer.contactAddress?.en
        ? structuredClone(state.footer.contactAddress)
        : structuredClone(DEFAULT_CONTACT_INFO.address),
    };
  }
  if (!state.settings.shortDescription) {
    state.settings.shortDescription = {
      fa: 'شبکه جامع تشکل‌های موسیقی استان کرمانشاه — مرجع رسمی رویدادها، آموزش، رسانه و حمایت از هنرمندان.',
      en: 'Official digital platform connecting Music Organizations of Kermanshah, events, education, media, and artist support.',
    };
  }
  if (!state.settings.fullDescription) {
    state.settings.fullDescription = {
      fa: 'MOKPRO (Music Organizations of Kermanshah) پلتفرم رسمی گردهمایی انجمن‌ها، گروه‌ها، آموزشگاه‌ها و کنشگران موسیقی کرمانشاه است.',
      en: 'MOKPRO (Music Organizations of Kermanshah) brings together associations, ensembles, academies, and artists across Kermanshah.',
    };
  }
  if (!state.settings.announcementBanner) {
    state.settings.announcementBanner = {
      enabled: false,
      text: {
        fa: 'نسخه جدید اپلیکیشن اندروید MOKPRO هم‌اکنون آماده دریافت مستقیم از سرور رسمی است.',
        en: 'A new official MOKPRO Android release is now available for direct download.',
      },
      ctaLabel: { fa: 'مشاهده نسخه جدید', en: 'View Release' },
      ctaUrl: '/download',
      bgColor: '#7138F5',
      textColor: '#F8F7FF',
    };
  }
  if (typeof state.seo.noIndex !== 'boolean') {
    state.seo.noIndex = false;
  }
  for (const p of state.pages) {
    if (typeof p.published !== 'boolean') p.published = true;
  }
}

/**
 * Idempotent v2 -> v3 upgrade so existing deployments receive the MOKPRO identity,
 * official logo assets, dark midnight-navy theme, 5 quick-access shortcuts, and
 * core organization pages while preserving all admin accounts & uploaded assets.
 */
function migrateToMokproV3(state: CmsState) {
  const initial = createInitialCmsState();

  // Add new MOKPRO themes if missing and activate MOKPRO Midnight
  const existingThemeIds = new Set(state.themes.map((th) => th.id));
  const missingThemes = DEFAULT_THEMES.filter((th) => !existingThemeIds.has(th.id));
  if (missingThemes.length > 0) {
    state.themes = [...missingThemes, ...state.themes];
  }
  if (state.activeThemeId === 'mok-default' || !state.themes.some((th) => th.id === state.activeThemeId)) {
    state.activeThemeId = 'mokpro-midnight';
  }

  // Upgrade default branding & official assets only if still using old empty defaults
  if (!state.settings.siteName || state.settings.siteName === 'MOK') {
    state.settings.siteName = 'MOKPRO';
  }
  if (!state.settings.logoUrl) {
    state.settings.logoUrl = OFFICIAL_LOGO_URL;
  }
  if (!state.settings.altLogoUrl) {
    state.settings.altLogoUrl = HERO_ARTWORK_URL;
  }
  state.settings.tagline = initial.settings.tagline;
  if (!state.seo.faviconUrl) state.seo.faviconUrl = OFFICIAL_LOGO_URL;
  if (state.seo.ogImage === '/src/assets/images/hero_mok_platform_1798562737819.jpg') {
    state.seo.ogImage = HERO_ARTWORK_URL;
  }
  state.seo.siteTitle = initial.seo.siteTitle;
  state.seo.metaDescription = initial.seo.metaDescription;
  state.seo.keywords = initial.seo.keywords;

  // Upgrade footer to MOKPRO dark midnight styling + official logo + linkGroups
  if (!state.footer.logoUrl) state.footer.logoUrl = OFFICIAL_LOGO_URL;
  if (state.footer.brandTitle === 'MOK' || !state.footer.brandTitle) {
    state.footer.brandTitle = 'MOKPRO';
  }
  if (state.footer.bgColor === '#091221' || !state.footer.bgColor) {
    state.footer.bgColor = '#040716';
    state.footer.textColor = '#E2E0F5';
  }
  if (!state.footer.linkGroups || state.footer.linkGroups.length === 0) {
    state.footer.linkGroups = structuredClone(initial.footer.linkGroups);
  }
  if (!state.settings.contactInfo) {
    state.settings.contactInfo = structuredClone(DEFAULT_CONTACT_INFO);
  }
  state.footer.description = initial.footer.description;
  state.footer.copyright = initial.footer.copyright;

  // Upgrade hero section to MOKPRO cinematic direction with 5 quick-access shortcuts
  const hero = state.homeSections.find((s) => s.type === 'hero');
  if (hero) {
    hero.title = initial.homeSections[0].title;
    hero.heroEnglishSubtitle = 'MUSIC ORGANIZATIONS OF KERMANSHAH';
    hero.heroSlogan = initial.homeSections[0].heroSlogan;
    hero.heroLogoUrl = hero.heroLogoUrl || OFFICIAL_LOGO_URL;
    hero.bgImage = hero.bgImage && hero.bgImage.startsWith('/api/media/') ? hero.bgImage : HERO_ARTWORK_URL;
    hero.foregroundImage =
      hero.foregroundImage && hero.foregroundImage.startsWith('/api/media/')
        ? hero.foregroundImage
        : OFFICIAL_LOGO_URL;
    hero.bgColor = '#05091B';
    hero.textColor = '#F8F7FF';
    hero.layout = 'centered';
    hero.align = 'center';
    hero.paddingY = 64;
    hero.subtitle = initial.homeSections[0].subtitle;
    hero.ctaLabel = initial.homeSections[0].ctaLabel;
    hero.secondaryCtaLabel = initial.homeSections[0].secondaryCtaLabel;
    hero.secondaryCtaUrl = '/events';
    if (!hero.quickAccessItems || hero.quickAccessItems.length === 0) {
      hero.quickAccessItems = structuredClone(DEFAULT_QUICK_ACCESS_ITEMS);
    }
  }

  // Upgrade showcase & news section backgrounds so dark sections blend smoothly
  const showcase = state.homeSections.find((s) => s.type === 'showcase');
  if (showcase && !showcase.bgColor) {
    showcase.bgColor = '#0B1230';
    showcase.textColor = '#F8F7FF';
  }
  const newsSec = state.homeSections.find((s) => s.type === 'news');
  if (newsSec && !newsSec.bgColor) {
    newsSec.bgColor = '#0B1230';
    newsSec.textColor = '#F8F7FF';
  }
  const ctaSec = state.homeSections.find((s) => s.type === 'download_cta');
  if (ctaSec && ctaSec.bgColor === '#0B172A') {
    ctaSec.bgColor = '';
    ctaSec.textColor = '#F8F7FF';
  }
  const featSec = state.homeSections.find((s) => s.type === 'features');
  if (featSec && featSec.id === 'sec-features') {
    featSec.title = initial.homeSections[1].title;
    featSec.subtitle = initial.homeSections[1].subtitle;
    featSec.items = structuredClone(initial.homeSections[1].items);
  }

  // Ensure navigation includes the 5 key MOKPRO destinations
  state.navigation = structuredClone(initial.navigation);

  // Add official logo & hero artwork to Media Library if absent
  const existingMediaIds = new Set(state.media.map((m) => m.id));
  const coreMedia = initial.media.filter((m) => !existingMediaIds.has(m.id));
  if (coreMedia.length > 0) {
    state.media = [...coreMedia, ...state.media];
  }

  // Add core MOKPRO pages (/organizations, /events, /education, /artists) if absent
  const existingSlugs = new Set(state.pages.map((p) => p.slug));
  const missingPages = initial.pages.filter((p) => !existingSlugs.has(p.slug));
  if (missingPages.length > 0) {
    state.pages = [...missingPages, ...state.pages];
  }

  ensureCmsDefaults(state);
}

/**
 * Idempotent v3 -> v4 upgrade:
 * - Applies official MOKPRO brand logo & OG assets (preserving admin-uploaded /api/media/ logos)
 * - Switches default language & navigation to Persian-only RTL
 * - Seeds all MOKPRO ecosystem collections (exhibitions, 11 groups, 5 org categories,
 *   3 projects, 11 activities, 11 music houses, 6 clubs, 10 initial FAQs, announcements)
 * - Activates the luminous Ivory / Navy / Gold theme as default
 * - Preserves all existing admin users, APKs, videos, news, analytics, contacts & newsletter
 */
function ensureEcosystemDefaults(state: CmsState) {
  if (!state.settings.appInstallUrl) state.settings.appInstallUrl = '/download';
  state.settings.defaultLang = 'fa';
  if (!state.sectionOrder || state.sectionOrder.length === 0) {
    state.sectionOrder = [...DEFAULT_HOME_SECTION_ORDER];
  }
  if (!state.sectionMeta) {
    state.sectionMeta = structuredClone(DEFAULT_SECTION_META);
  } else {
    for (const [k, v] of Object.entries(DEFAULT_SECTION_META)) {
      if (!state.sectionMeta[k]) state.sectionMeta[k] = structuredClone(v);
    }
  }
  if (!Array.isArray(state.announcements)) {
    state.announcements = structuredClone(DEFAULT_ANNOUNCEMENTS);
  }
  if (!Array.isArray(state.exhibitions)) {
    state.exhibitions = structuredClone(DEFAULT_EXHIBITIONS);
  }
  if (!Array.isArray(state.groupPerformances)) {
    state.groupPerformances = structuredClone(DEFAULT_GROUP_PERFORMANCES);
  }
  if (!Array.isArray(state.organizationCategories)) {
    state.organizationCategories = structuredClone(DEFAULT_ORGANIZATION_CATEGORIES);
  }
  if (!Array.isArray(state.projects)) {
    state.projects = structuredClone(DEFAULT_PROJECTS);
  }
  if (!Array.isArray(state.activities)) {
    state.activities = structuredClone(DEFAULT_ACTIVITIES);
  }
  if (!Array.isArray(state.musicHouses)) {
    state.musicHouses = structuredClone(DEFAULT_MUSIC_HOUSES);
  }
  if (!Array.isArray(state.musicClubs)) {
    state.musicClubs = structuredClone(DEFAULT_MUSIC_CLUBS);
  }
  if (!Array.isArray(state.venues)) {
    state.venues = structuredClone(DEFAULT_VENUES);
  }
  if (!Array.isArray(state.events)) {
    state.events = structuredClone(DEFAULT_EVENTS);
  }
  if (!Array.isArray(state.calendarHighlights)) {
    state.calendarHighlights = structuredClone(DEFAULT_CALENDAR_HIGHLIGHTS);
  }
  if (!Array.isArray(state.artists)) {
    state.artists = structuredClone(DEFAULT_ARTISTS);
  }
}

function migrateToMokproV4(state: CmsState) {
  // Ensure ivory/navy/gold theme exists & becomes active
  const existingThemeIds = new Set(state.themes.map((th) => th.id));
  const missingThemes = DEFAULT_THEMES.filter((th) => !existingThemeIds.has(th.id));
  if (missingThemes.length > 0) {
    state.themes = [...missingThemes, ...state.themes];
  }
  state.activeThemeId = 'mokpro-ivory-gold';

  // Official brand logo update (preserve custom admin-uploaded /api/media/ logos)
  const isUploadedLogo = (u?: string) => Boolean(u && u.startsWith('/api/media/'));
  if (!isUploadedLogo(state.settings.logoUrl)) {
    state.settings.logoUrl = NEW_OFFICIAL_LOGO_URL;
  }
  if (!isUploadedLogo(state.footer.logoUrl)) {
    state.footer.logoUrl = NEW_OFFICIAL_LOGO_URL;
  }
  if (!isUploadedLogo(state.seo.faviconUrl)) {
    state.seo.faviconUrl = '/favicon-48x48.png';
  }
  if (!isUploadedLogo(state.seo.ogImage)) {
    state.seo.ogImage = NEW_OG_IMAGE_URL;
  }
  state.seo.canonicalUrl = 'https://mokpro.ir';
  state.seo.siteTitle = {
    fa: 'MOKPRO — درگاه رسمی اپلیکیشن MOK و جامعه موسیقی کرمانشاه',
    en: 'MOKPRO — درگاه رسمی اپلیکیشن MOK و جامعه موسیقی کرمانشاه',
  };
  state.seo.metaDescription = {
    fa: 'معرفی اپلیکیشن MOK، تشکل‌ها، گروه‌نوازی‌ها، نمایشگاه‌ها، رویدادها، تقویم شمسی، خانه‌های ساز و کلوب‌های جامعه موسیقی استان کرمانشاه.',
    en: 'معرفی اپلیکیشن MOK، تشکل‌ها، گروه‌نوازی‌ها، نمایشگاه‌ها، رویدادها، تقویم شمسی، خانه‌های ساز و کلوب‌های جامعه موسیقی استان کرمانشاه.',
  };

  // Persian-only navigation & footer copyright
  state.navigation = structuredClone(DEFAULT_PERSIAN_NAV);
  state.footer.bgColor = '#0B1530';
  state.footer.textColor = '#F8F5EC';
  state.footer.copyright = {
    fa: '© ۱۴۰۵ MOKPRO — تمامی حقوق این پلتفرم متعلق به موک پرو (موسیقی استان کرمانشاه) است.',
    en: '© 2026 MOKPRO — تمامی حقوق این پلتفرم متعلق به موک پرو است.',
  };

  // Replace old short 4-item FAQ with the 10 required Persian FAQs if still on legacy ids
  const hasLegacyFaqsOnly = state.faqs.every((f) => !f.id.startsWith('faq-v4-'));
  if (hasLegacyFaqsOnly) {
    state.faqs = structuredClone(DEFAULT_FAQS_V4);
  }

  // Upgrade hero branding image to new official logo
  const hero = state.homeSections.find((s) => s.type === 'hero');
  if (hero && !isUploadedLogo(hero.heroLogoUrl)) {
    hero.heroLogoUrl = NEW_OFFICIAL_LOGO_URL;
  }

  ensureCmsDefaults(state);
  ensureEcosystemDefaults(state);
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
        if (!Array.isArray(parsed.communityFeedback)) parsed.communityFeedback = [];
        if (!Array.isArray(parsed.faqSubmissions)) parsed.faqSubmissions = [];
        ensureCmsDefaults(parsed.draft);
        ensureCmsDefaults(parsed.published);
        ensureEcosystemDefaults(parsed.draft);
        ensureEcosystemDefaults(parsed.published);
        if ((parsed.schemaVersion || 1) < CURRENT_SCHEMA_VERSION) {
          if ((parsed.schemaVersion || 1) < 3) {
            migrateToMokproV3(parsed.draft);
            migrateToMokproV3(parsed.published);
          }
          migrateToMokproV4(parsed.draft);
          migrateToMokproV4(parsed.published);
          parsed.schemaVersion = CURRENT_SCHEMA_VERSION;
          parsed.hasUnpublishedChanges = false;
          cachedDb = parsed;
          saveDb();
          return cachedDb;
        }
        cachedDb = parsed;
        return cachedDb;
      }
    } catch (err) {
      console.error('Failed to read existing database file, initializing fresh store:', err);
    }
  }

  const initial = createInitialCmsState();
  migrateToMokproV4(initial);
  const now = new Date().toISOString();
  cachedDb = {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    draft: structuredClone(initial),
    published: structuredClone(initial),
    hasUnpublishedChanges: false,
    lastPublishedAt: now,
    lastDraftSavedAt: now,
    history: [
      {
        id: `snap-${crypto.randomUUID().slice(0, 8)}`,
        label: 'نسخه پایه MOKPRO v4',
        author: 'system',
        createdAt: now,
        state: structuredClone(initial),
      },
    ],
    users: [],
    auditLogs: [],
    contacts: [],
    newsletter: [],
    communityFeedback: [],
    faqSubmissions: [],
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
