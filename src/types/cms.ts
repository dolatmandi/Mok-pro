export type Locale = 'fa' | 'en';

export interface LocalizedText {
  fa: string;
  en: string;
}

export type PublishStatus = 'draft' | 'published';

export type RichBlockType =
  | 'heading2'
  | 'heading3'
  | 'paragraph'
  | 'bullet_list'
  | 'numbered_list'
  | 'image'
  | 'quote'
  | 'divider';

export interface RichBlock {
  id: string;
  type: RichBlockType;
  text?: LocalizedText;
  items?: LocalizedText[];
  bold?: boolean;
  italic?: boolean;
  align?: 'start' | 'center' | 'end';
  color?: string;
  linkUrl?: string;
  linkLabel?: LocalizedText;
  imageUrl?: string;
  imageAlt?: LocalizedText;
  spacing?: 'compact' | 'normal' | 'relaxed';
}

export interface ThemeConfig {
  id: string;
  name: LocalizedText;
  mode: 'light' | 'dark' | 'custom';
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    surface: string;
    cardBg: string;
    text: string;
    mutedText: string;
    border: string;
    buttonBg: string;
    buttonText: string;
    buttonHover: string;
    navBg: string;
    navText: string;
    footerBg: string;
    footerText: string;
    gradientStart: string;
    gradientEnd: string;
  };
  typography: {
    fontFa: string;
    fontEn: string;
    baseSize: number;
    headingScale: number;
  };
  layout: {
    radiusSm: number;
    radiusMd: number;
    radiusLg: number;
    buttonShape: 'sharp' | 'rounded' | 'soft';
    sectionSpacing: number;
    shadowMode: 'none' | 'subtle' | 'elevated';
  };
}

export type SectionType =
  | 'hero'
  | 'features'
  | 'showcase'
  | 'video'
  | 'news'
  | 'faq'
  | 'about'
  | 'download_cta'
  | 'text_block'
  | 'contact';

export interface FeatureCardData {
  id: string;
  title: LocalizedText;
  description: LocalizedText;
  meta?: LocalizedText;
  href?: string;
  imageUrl?: string;
}

export type QuickAccessIconName =
  | 'users'
  | 'calendar'
  | 'graduation'
  | 'video'
  | 'award'
  | 'music'
  | 'book'
  | 'download'
  | 'sparkles'
  | 'compass';

export interface QuickAccessItem {
  id: string;
  label: LocalizedText;
  href: string;
  icon: QuickAccessIconName;
  hidden?: boolean;
}

export interface PageSection {
  id: string;
  type: SectionType;
  title: LocalizedText;
  subtitle: LocalizedText;
  body?: LocalizedText;
  heroEnglishSubtitle?: string;
  heroSlogan?: LocalizedText;
  heroLogoUrl?: string;
  quickAccessItems?: QuickAccessItem[];
  ctaLabel?: LocalizedText;
  ctaUrl?: string;
  secondaryCtaLabel?: LocalizedText;
  secondaryCtaUrl?: string;
  layout: 'split' | 'centered' | 'grid' | 'bento' | 'wide';
  align: 'start' | 'center' | 'end';
  bgColor: string;
  textColor: string;
  bgImage?: string;
  bgVideoUrl?: string;
  foregroundImage?: string;
  imagePosition?: string;
  imageAspect?: string;
  paddingY: number;
  hidden: boolean;
  order: number;
  decorativeAccent: boolean;
  items?: FeatureCardData[];
}

export interface SectionTemplate {
  id: string;
  name: LocalizedText;
  section: PageSection;
  createdAt: string;
}

export interface RedirectRule {
  id: string;
  fromPath: string;
  toPath: string;
  statusCode: 301 | 302;
  enabled: boolean;
}

export interface AnnouncementBanner {
  enabled: boolean;
  text: LocalizedText;
  ctaLabel: LocalizedText;
  ctaUrl: string;
  bgColor: string;
  textColor: string;
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  locale: Locale;
  createdAt: string;
}

export interface NavItem {
  id: string;
  label: LocalizedText;
  href: string;
  isExternal: boolean;
  hidden: boolean;
  order: number;
  children?: {
    id: string;
    label: LocalizedText;
    href: string;
    isExternal: boolean;
  }[];
}

export interface SocialLink {
  id: string;
  platform: string;
  label: string;
  url: string;
}

export interface FooterLinkGroup {
  id: string;
  title: LocalizedText;
  links: {
    id: string;
    label: LocalizedText;
    href: string;
    isExternal?: boolean;
  }[];
}

export interface ContactInfo {
  primaryPhone: string;
  secondaryPhone: string;
  supportPhone: string;
  whatsappNumber: string;
  primaryEmail: string;
  supportEmail: string;
  address: LocalizedText;
  postalCode: string;
  cityProvince: LocalizedText;
  googleMapsUrl: string;
  telegramUrl: string;
  instagramUrl: string;
  youtubeUrl: string;
}

export interface FooterConfig {
  logoUrl: string;
  secondaryLogoUrl?: string;
  bgImage?: string;
  brandTitle: string;
  description: LocalizedText;
  copyright: LocalizedText;
  contactEmail: string;
  contactPhone: string;
  contactAddress: LocalizedText;
  bgColor: string;
  textColor: string;
  socialLinks: SocialLink[];
  linkGroups?: FooterLinkGroup[];
}

export interface StaticPage {
  slug: string;
  title: LocalizedText;
  subtitle: LocalizedText;
  metaDescription: LocalizedText;
  seoTitle?: LocalizedText;
  keywords?: LocalizedText;
  heroImage?: string;
  imagePosition?: string;
  layout?: 'default' | 'wide' | 'split';
  published?: boolean;
  isCustom?: boolean;
  order?: number;
  blocks: RichBlock[];
  updatedAt: string;
}

export interface MediaItem {
  id: string;
  filename: string;
  originalName: string;
  mimeType: string;
  fileType?: 'image' | 'audio' | 'document';
  size: number;
  sha256?: string;
  folder: 'general' | 'hero' | 'app' | 'videos' | 'news' | 'branding' | 'documents' | 'audio';
  url: string;
  alt: LocalizedText;
  caption?: LocalizedText;
  description: LocalizedText;
  aspectRatio?: string;
  objectPosition?: string;
  version?: number;
  updatedAt?: string;
  createdAt: string;
  isBuiltIn?: boolean;
}

export interface VideoItem {
  id: string;
  title: LocalizedText;
  description: LocalizedText;
  category: LocalizedText;
  tags: string[];
  collection: string;
  thumbnailUrl: string;
  sourceType: 'upload' | 'embed';
  videoUrl: string;
  embedUrl: string;
  subtitleUrl?: string;
  featured?: boolean;
  viewCount?: number;
  duration: string;
  publishedAt: string;
  scheduledAt?: string;
  status: PublishStatus;
  order: number;
}

export interface NewsItem {
  id: string;
  slug: string;
  title: LocalizedText;
  excerpt: LocalizedText;
  category: LocalizedText;
  featuredImage: string;
  author: string;
  publishedAt: string;
  scheduledAt?: string;
  status: PublishStatus;
  blocks: RichBlock[];
}

export interface FaqItem {
  id: string;
  question: LocalizedText;
  answer: LocalizedText;
  category: LocalizedText;
  order: number;
  status: PublishStatus;
}

export interface ApkRelease {
  id: string;
  version: string;
  versionCode: number;
  minAndroid: string;
  fileSize: string;
  fileSizeBytes: number;
  releaseNotes: LocalizedText;
  filename: string;
  originalName: string;
  downloadUrl: string;
  sha256: string;
  releaseDate: string;
  status: PublishStatus;
  isRecommended: boolean;
  downloadCount: number;
  hasFile: boolean;
}

export interface SeoSettings {
  siteTitle: LocalizedText;
  metaDescription: LocalizedText;
  keywords: LocalizedText;
  ogImage: string;
  faviconUrl: string;
  canonicalUrl: string;
  robotsTxt: string;
  sitemapEnabled: boolean;
  noIndex?: boolean;
}

export interface OfficialAnnouncement {
  id: string;
  title: string;
  description: string;
  date: string;
  linkUrl?: string;
  linkLabel?: string;
  priority: 'normal' | 'important' | 'pinned';
  dismissible: boolean;
  status: PublishStatus;
  order: number;
}

export interface EcosystemCardItem {
  id: string;
  title: string;
  category?: string;
  shortDescription: string;
  fullDescription?: string;
  imageUrl?: string;
  videoUrl?: string;
  linkUrl?: string;
  iconKey?: string;
  hidden?: boolean;
  order: number;
}

export interface VenueItem {
  id: string;
  name: string;
  city: string;
  address?: string;
  capacity?: string;
  description: string;
  imageUrl?: string;
  linkUrl?: string;
  hidden?: boolean;
  order: number;
}

export type CalendarHighlightCategory =
  | 'event'
  | 'concert'
  | 'workshop'
  | 'exhibition'
  | 'announcement';

export interface CalendarEventItem {
  id: string;
  title: string;
  dateIso: string; // YYYY-MM-DD (converted automatically to Jalali in UI)
  startTime: string;
  endTime?: string;
  location: string;
  category: CalendarHighlightCategory;
  shortDescription: string;
  fullDescription: string;
  coverImage?: string;
  videoUrl?: string;
  status: PublishStatus;
  hidden?: boolean;
  order: number;
}

export interface CalendarDayHighlight {
  id: string;
  dateIso: string; // YYYY-MM-DD
  label: string;
  category: CalendarHighlightCategory;
  color: string;
  note?: string;
}

export interface ArtistProfileItem {
  id: string;
  name: string;
  specialty: string;
  instrument: string;
  bio: string;
  imageUrl?: string;
  instagramUrl?: string;
  telegramUrl?: string;
  portfolioUrl?: string;
  videoUrl?: string;
  status: PublishStatus;
  hidden?: boolean;
  order: number;
}

export interface CommunityFeedbackItem {
  id: string;
  name: string;
  phone: string; // Strictly admin-only — NEVER exposed to public API
  message: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
  reviewedAt?: string;
}

export interface CommunityFeedbackPublic {
  id: string;
  name: string;
  message: string;
  createdAt: string;
}

export interface FaqSubmissionItem {
  id: string;
  name: string;
  contact: string; // Strictly admin-only — NEVER exposed to public API
  question: string;
  status: 'pending' | 'approved' | 'rejected';
  answer?: string;
  category?: string;
  createdAt: string;
  reviewedAt?: string;
}

export interface SiteSettings {
  siteName: string;
  tagline: LocalizedText;
  shortDescription?: LocalizedText;
  fullDescription?: LocalizedText;
  domain: string;
  defaultLang: Locale;
  logoUrl: string;
  altLogoUrl?: string;
  appInstallUrl?: string;
  allowPreviousApks: boolean;
  maintenanceMode: boolean;
  analyticsId: string;
  contactFormEnabled: boolean;
  newsletterEnabled?: boolean;
  appPackageName: string;
  supportEmail: string;
  supportHours: LocalizedText;
  contactInfo?: ContactInfo;
  announcementBanner?: AnnouncementBanner;
}

export interface SectionHeaderMeta {
  title: string;
  subtitle: string;
  ctaLabel?: string;
  ctaUrl?: string;
  hidden?: boolean;
}

export interface CmsState {
  settings: SiteSettings;
  seo: SeoSettings;
  activeThemeId: string;
  themes: ThemeConfig[];
  navigation: NavItem[];
  footer: FooterConfig;
  homeSections: PageSection[];
  sectionTemplates?: SectionTemplate[];
  redirects?: RedirectRule[];
  pages: StaticPage[];
  media: MediaItem[];
  videos: VideoItem[];
  news: NewsItem[];
  faqs: FaqItem[];
  apks: ApkRelease[];
  // MOKPRO Ecosystem v4 CMS collections
  sectionMeta?: Record<string, SectionHeaderMeta>;
  sectionOrder?: string[];
  announcements?: OfficialAnnouncement[];
  exhibitions?: EcosystemCardItem[];
  groupPerformances?: EcosystemCardItem[];
  organizationCategories?: EcosystemCardItem[];
  projects?: EcosystemCardItem[];
  activities?: EcosystemCardItem[];
  musicHouses?: EcosystemCardItem[];
  musicClubs?: EcosystemCardItem[];
  venues?: VenueItem[];
  events?: CalendarEventItem[];
  calendarHighlights?: CalendarDayHighlight[];
  artists?: ArtistProfileItem[];
}

export interface VersionSnapshot {
  id: string;
  label: string;
  author: string;
  createdAt: string;
  state: CmsState;
}

export type AdminRole = 'super_admin' | 'editor' | 'viewer';

export interface AdminUserPublic {
  id: string;
  email: string;
  name: string;
  role: AdminRole;
  totpEnabled?: boolean;
  createdAt: string;
  lastLoginAt?: string;
}

export interface AuditLog {
  id: string;
  actorEmail: string;
  action: string;
  entity: string;
  details: string;
  createdAt: string;
}

export interface ContactSubmission {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
  read: boolean;
}

export interface DailyAnalyticsPoint {
  date: string;
  visits: number;
  downloads: number;
}

export interface AnalyticsSummary {
  totalVisits: number;
  totalDownloads: number;
  daily: DailyAnalyticsPoint[];
  pageViews: Record<string, number>;
}

export type AiTaskType =
  | 'generate_copy'
  | 'rewrite'
  | 'headlines'
  | 'seo_meta'
  | 'faq_suggestions'
  | 'draft_news'
  | 'alt_text'
  | 'translate'
  | 'homepage_audit'
  | 'explain_cms';

export interface StorageSummary {
  imagesBytes: number;
  videosBytes: number;
  audioBytes?: number;
  documentsBytes?: number;
  apksBytes: number;
  backupsBytes: number;
  totalBytes: number;
  fileCounts: {
    images: number;
    videos: number;
    audio?: number;
    documents?: number;
    apks: number;
    backups: number;
  };
}

export interface BackupMeta {
  id: string;
  filename: string;
  label: string;
  sizeBytes: number;
  createdAt: string;
  createdBy: string;
}

export interface AdminDashboardPayload {
  draft: CmsState;
  published: CmsState;
  hasUnpublishedChanges: boolean;
  lastPublishedAt: string;
  lastDraftSavedAt: string;
  history: { id: string; label: string; author: string; createdAt: string }[];
  auditLogs: AuditLog[];
  analytics: AnalyticsSummary;
  storage: StorageSummary;
  contacts: ContactSubmission[];
  newsletterSubscribers: NewsletterSubscriber[];
  communityFeedback: CommunityFeedbackItem[];
  faqSubmissions: FaqSubmissionItem[];
  users: AdminUserPublic[];
  backups: BackupMeta[];
  aiConfigured: boolean;
}

export interface PublicSitePayload {
  state: CmsState;
  approvedFeedback: CommunityFeedbackPublic[];
  lastPublishedAt: string;
  analytics: {
    totalVisits: number;
    totalDownloads: number;
  };
}
