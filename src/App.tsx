import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import type { AdminRole, CmsState, Locale, ThemeConfig, VideoItem } from './types/cms';
import { api } from './lib/api';
import { applyDocumentTheme } from './lib/theme';
import { pageTransitionVariants } from './lib/motion';
import { MokMotionProvider } from './components/motion/MokMotion';
import { PublicShell } from './components/public/PublicShell';
import { HomeSections } from './components/public/HomeSections';
import {
  ArtistsPage,
  EducationPage,
  EventDetailPage,
  EventsPage,
  OrganizationDetailPage,
  OrganizationsPage,
} from './components/public/DirectoryPages';
import { NetworkModals, type ActiveModalType } from './components/public/NetworkModals';
import {
  AboutPage,
  ContactPage,
  CustomPageView,
  DownloadPage,
  FaqPage,
  LegalPage,
  NewsDetailPage,
  NewsListPage,
  NotFoundPage,
  VideosPage,
} from './components/public/PublicPages';
import { VideoPlayerModal } from './components/public/VideoPlayerModal';
import { GlobalSearchModal, type VisitorBookmarks } from './components/public/GlobalSearchModal';
import { SeoHead } from './components/shared/SeoHead';
import { FeedbackNotice } from './components/shared/UiPrimitives';
import { AdminAuthScreen } from './components/admin/AdminAuthScreen';
import { AdminDashboard } from './components/admin/AdminDashboard';

const MOKPRO_IVORY_THEME: ThemeConfig = {
  id: 'mokpro-ivory-gold',
  name: { fa: 'هویت رسمی عاجی، سرمه‌ای و طلایی', en: 'MOKPRO Ivory, Navy & Gold' },
  mode: 'light',
  colors: {
    primary: '#0F2042',
    secondary: '#152B52',
    accent: '#C59B27',
    background: '#FBFBFD',
    surface: '#FFFFFF',
    cardBg: '#FFFFFF',
    text: '#0B0F19',
    mutedText: '#4B5563',
    border: 'rgba(212, 175, 55, 0.28)',
    buttonBg: '#0F2042',
    buttonText: '#E5C158',
    buttonHover: '#152B52',
    navBg: 'rgba(255, 255, 255, 0.9)',
    navText: '#0F2042',
    footerBg: '#0F2042',
    footerText: '#F7F5EF',
    gradientStart: '#FFFFFF',
    gradientEnd: '#F7F5EF',
  },
  typography: {
    fontFa: 'Vazirmatn',
    fontEn: 'Plus Jakarta Sans',
    baseSize: 16,
    headingScale: 1,
  },
  layout: {
    radiusSm: 8,
    radiusMd: 10,
    radiusLg: 12,
    buttonShape: 'rounded',
    sectionSpacing: 88,
    shadowMode: 'subtle',
  },
};

const BOOKMARKS_KEY = 'mok_visitor_bookmarks';

function readBookmarks(): VisitorBookmarks {
  try {
    const raw = localStorage.getItem(BOOKMARKS_KEY);
    if (!raw) return { newsIds: [], videoIds: [] };
    const parsed = JSON.parse(raw) as VisitorBookmarks;
    return {
      newsIds: Array.isArray(parsed.newsIds) ? parsed.newsIds : [],
      videoIds: Array.isArray(parsed.videoIds) ? parsed.videoIds : [],
    };
  } catch {
    return { newsIds: [], videoIds: [] };
  }
}

export default function App() {
  const [currentPath, setCurrentPath] = useState(() => window.location.pathname || '/');
  const [locale, setLocale] = useState<Locale>('fa');
  const [publicState, setPublicState] = useState<CmsState | null>(null);
  const [previewDraft, setPreviewDraft] = useState<CmsState | null>(null);
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [adminUser, setAdminUser] = useState<{
    id: string;
    email: string;
    name: string;
    role: AdminRole;
    totpEnabled?: boolean;
  } | null>(null);
  const [activeVideo, setActiveVideo] = useState<VideoItem | null>(null);
  const [activeModal, setActiveModal] = useState<ActiveModalType>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [bookmarks, setBookmarks] = useState<VisitorBookmarks>(readBookmarks);
  const [loadError, setLoadError] = useState('');

  const toggleBookmarkNews = useCallback((id: string) => {
    setBookmarks((prev) => {
      const next: VisitorBookmarks = {
        ...prev,
        newsIds: prev.newsIds.includes(id)
          ? prev.newsIds.filter((x) => x !== id)
          : [...prev.newsIds, id],
      };
      try {
        localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const toggleBookmarkVideo = useCallback((id: string) => {
    setBookmarks((prev) => {
      const next: VisitorBookmarks = {
        ...prev,
        videoIds: prev.videoIds.includes(id)
          ? prev.videoIds.filter((x) => x !== id)
          : [...prev.videoIds, id],
      };
      try {
        localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const loadPublicSite = useCallback(async () => {
    try {
      const res = await api.getPublicSite();
      setPublicState(res.state);
      setLoadError('');
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Unable to load website');
    }
  }, []);

  useEffect(() => {
    loadPublicSite();
  }, [loadPublicSite]);

  useEffect(() => {
    const onPopState = () => {
      setCurrentPath(window.location.pathname || '/');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Ctrl+K / Cmd+K global search shortcut on public site
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (currentPath.startsWith('/admin') && !previewDraft) return;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [currentPath, previewDraft]);

  // Track real page visits on public pages
  useEffect(() => {
    if (currentPath.startsWith('/admin') || previewDraft) return;
    api.recordVisit(currentPath);
  }, [currentPath, previewDraft]);

  const navigate = useCallback((path: string) => {
    if (!path.startsWith('/')) return;
    window.history.pushState({}, '', path);
    setCurrentPath(path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const effectiveState = previewDraft || publicState;

  // Apply luminous MOKPRO Ivory, Navy & Gold theme on public routes + RTL/LTR document direction
  useEffect(() => {
    if (!effectiveState || !currentPath.startsWith('/admin')) {
      applyDocumentTheme(MOKPRO_IVORY_THEME, locale);
      return;
    }
    const theme =
      effectiveState.themes.find((th) => th.id === effectiveState.activeThemeId) ||
      effectiveState.themes[0];
    if (theme) {
      applyDocumentTheme(theme, locale);
    }
  }, [effectiveState, locale, currentPath]);

  // Admin Console Route (/admin)
  if (currentPath.startsWith('/admin') && !previewDraft) {
    if (!adminUser) {
      return (
        <MokMotionProvider>
          <AdminAuthScreen
            locale={locale}
            onToggleLocale={setLocale}
            onAuthenticated={(u) => setAdminUser(u)}
            onBackHome={() => navigate('/')}
          />
        </MokMotionProvider>
      );
    }

    return (
      <MokMotionProvider>
        <AdminDashboard
          user={adminUser}
          locale={locale}
          onToggleLocale={setLocale}
          onPreviewDraft={(draft, device = 'desktop') => {
            setPreviewDraft(draft);
            setPreviewDevice(device);
            setCurrentPath('/');
          }}
          onPublishedChange={loadPublicSite}
          onExitToPublic={() => {
            setPreviewDraft(null);
            setPreviewDevice('desktop');
            navigate('/');
          }}
          onLoggedOut={() => setAdminUser(null)}
          onPreviewVideo={(vid) => setActiveVideo(vid)}
        />
        <VideoPlayerModal
          video={activeVideo}
          locale={locale}
          onClose={() => setActiveVideo(null)}
        />
      </MokMotionProvider>
    );
  }

  if (loadError) {
    return (
      <div
        className="min-h-screen flex items-center justify-center p-6"
        style={{ backgroundColor: 'var(--color-bg)', color: 'var(--color-text)' }}
      >
        <div className="mok-card space-y-6 max-w-md w-full text-center p-8">
          <p className="mok-eyebrow">MOKPRO</p>
          <h1 className="mok-h3 mok-headline">
            {locale === 'fa' ? 'خطا در بارگذاری اطلاعات' : 'Unable to load website'}
          </h1>
          <FeedbackNotice tone="error" className="text-start">
            {loadError}
          </FeedbackNotice>
          <button
            type="button"
            onClick={loadPublicSite}
            className="mok-btn-primary px-6"
          >
            {locale === 'fa' ? 'تلاش مجدد' : 'Retry'}
          </button>
        </div>
      </div>
    );
  }

  if (!effectiveState) {
    return (
      <div
        className="min-h-screen flex flex-col"
        style={{ backgroundColor: 'var(--color-bg)', color: 'var(--color-text)' }}
        aria-busy="true"
        aria-live="polite"
      >
        <div
          className="h-16 border-b"
          style={{
            borderColor: 'var(--color-border)',
            backgroundColor: 'var(--color-surface)',
          }}
        >
          <div className="mok-container h-full flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div
                className="w-9 h-9 rounded-lg animate-pulse"
                style={{ backgroundColor: 'var(--color-surface-overlay)' }}
              />
              <div
                className="w-24 h-4 rounded animate-pulse"
                style={{ backgroundColor: 'var(--color-surface-overlay)' }}
              />
            </div>
            <div className="hidden lg:flex items-center gap-6">
              <div className="w-12 h-3 rounded animate-pulse" style={{ backgroundColor: 'var(--color-surface-overlay)' }} />
              <div className="w-16 h-3 rounded animate-pulse" style={{ backgroundColor: 'var(--color-surface-overlay)' }} />
              <div className="w-12 h-3 rounded animate-pulse" style={{ backgroundColor: 'var(--color-surface-overlay)' }} />
              <div className="w-16 h-3 rounded animate-pulse" style={{ backgroundColor: 'var(--color-surface-overlay)' }} />
            </div>
            <div
              className="w-28 h-11 rounded-lg animate-pulse"
              style={{ backgroundColor: 'var(--color-accent-soft)' }}
            />
          </div>
        </div>
        <div className="flex-1 mok-container mok-section flex flex-col items-center justify-center space-y-6">
          <div
            className="w-24 h-24 rounded-xl animate-pulse"
            style={{ backgroundColor: 'var(--color-surface-overlay)' }}
          />
          <div
            className="w-64 h-12 rounded-lg animate-pulse"
            style={{ backgroundColor: 'var(--color-surface-overlay)' }}
          />
          <div
            className="w-96 max-w-full h-5 rounded animate-pulse"
            style={{ backgroundColor: 'var(--color-surface-raised)' }}
          />
          <div className="flex gap-4 pt-2">
            <div
              className="w-36 h-11 rounded-lg animate-pulse"
              style={{ backgroundColor: 'var(--color-accent-soft)' }}
            />
            <div
              className="w-36 h-11 rounded-lg animate-pulse"
              style={{ backgroundColor: 'var(--color-surface-overlay)' }}
            />
          </div>
        </div>
      </div>
    );
  }

  const renderPage = () => {
    if (currentPath === '/') {
      return (
        <HomeSections
          state={effectiveState}
          locale={locale}
          onNavigate={navigate}
          onPlayVideo={(vid) => setActiveVideo(vid)}
          onOpenJoinModal={() => setActiveModal({ type: 'join' })}
          onOpenRegisterOrgModal={() => setActiveModal({ type: 'register_org' })}
          onOpenRegisterEventModal={(event) => setActiveModal({ type: 'register_event', event })}
          onOpenArtistModal={(artist) => setActiveModal({ type: 'artist_profile', artist })}
        />
      );
    }
    if (currentPath === '/organizations') {
      return (
        <OrganizationsPage
          locale={locale}
          onNavigate={navigate}
          onOpenRegisterOrg={() => setActiveModal({ type: 'register_org' })}
        />
      );
    }
    if (currentPath.startsWith('/organizations/')) {
      const slug = decodeURIComponent(currentPath.slice('/organizations/'.length));
      return (
        <OrganizationDetailPage
          slug={slug}
          locale={locale}
          onNavigate={navigate}
          onOpenRegisterOrg={() => setActiveModal({ type: 'register_org' })}
        />
      );
    }
    if (currentPath === '/events') {
      return (
        <EventsPage
          locale={locale}
          onNavigate={navigate}
          onOpenRegisterEvent={(event) => setActiveModal({ type: 'register_event', event })}
        />
      );
    }
    if (currentPath.startsWith('/events/')) {
      const slug = decodeURIComponent(currentPath.slice('/events/'.length));
      return (
        <EventDetailPage
          slug={slug}
          locale={locale}
          onNavigate={navigate}
          onOpenRegisterEvent={(event) => setActiveModal({ type: 'register_event', event })}
        />
      );
    }
    if (currentPath === '/education') {
      return <EducationPage locale={locale} onNavigate={navigate} />;
    }
    if (currentPath === '/artists') {
      return (
        <ArtistsPage
          locale={locale}
          onOpenArtistModal={(artist) => setActiveModal({ type: 'artist_profile', artist })}
          onOpenJoinModal={() => setActiveModal({ type: 'join' })}
        />
      );
    }
    if (currentPath === '/download') {
      return <DownloadPage state={effectiveState} locale={locale} onNavigate={navigate} />;
    }
    if (currentPath === '/about') {
      return <AboutPage state={effectiveState} locale={locale} onNavigate={navigate} />;
    }
    if (currentPath === '/videos') {
      return (
        <VideosPage
          state={effectiveState}
          locale={locale}
          onNavigate={navigate}
          onPlayVideo={(vid) => setActiveVideo(vid)}
        />
      );
    }
    if (currentPath === '/faq') {
      return <FaqPage state={effectiveState} locale={locale} onNavigate={navigate} />;
    }
    if (currentPath === '/news') {
      return <NewsListPage state={effectiveState} locale={locale} onNavigate={navigate} />;
    }
    if (currentPath.startsWith('/news/')) {
      const slug = decodeURIComponent(currentPath.slice('/news/'.length));
      return (
        <NewsDetailPage
          state={effectiveState}
          locale={locale}
          slug={slug}
          onNavigate={navigate}
          bookmarkedNewsIds={bookmarks.newsIds}
          onToggleBookmarkNews={toggleBookmarkNews}
        />
      );
    }
    if (currentPath === '/contact') {
      return <ContactPage state={effectiveState} locale={locale} onNavigate={navigate} />;
    }
    if (currentPath === '/terms') {
      return <LegalPage state={effectiveState} locale={locale} slug="terms" onNavigate={navigate} />;
    }
    if (currentPath === '/privacy') {
      return <LegalPage state={effectiveState} locale={locale} slug="privacy" onNavigate={navigate} />;
    }

    // Dynamic CMS Custom Pages (e.g., /organizations, /events, /education, /artists, /:slug)
    const normalizedSlug = decodeURIComponent(
      currentPath.replace(/^\/pages\//, '/').replace(/^\//, '').replace(/\/$/, '')
    );
    const dynamicPage = effectiveState.pages.find(
      (p) => p.slug === normalizedSlug && p.slug !== 'home' && p.published !== false
    );
    if (dynamicPage) {
      return (
        <CustomPageView
          state={effectiveState}
          locale={locale}
          page={dynamicPage}
          onNavigate={navigate}
        />
      );
    }

    return (
      <NotFoundPage
        locale={locale}
        onNavigate={navigate}
        onOpenSearch={() => setSearchOpen(true)}
      />
    );
  };

  const previewWidthClass =
    previewDraft && previewDevice === 'mobile'
      ? 'max-w-[390px] mx-auto border-x shadow-2xl'
      : previewDraft && previewDevice === 'tablet'
        ? 'max-w-[768px] mx-auto border-x shadow-2xl'
        : '';

  return (
    <MokMotionProvider>
      <div
        className={previewDraft && previewDevice !== 'desktop' ? 'min-h-screen' : ''}
        style={previewDraft && previewDevice !== 'desktop' ? { backgroundColor: 'var(--color-media-base)' } : undefined}
      >
        <SeoHead state={effectiveState} locale={locale} currentPath={currentPath} />
        {previewDraft && (
          <div
            className="px-4 py-2 text-xs flex items-center justify-center gap-2 border-b"
            style={{
              backgroundColor: 'var(--mok-footer-bg)',
              color: 'var(--mok-hero-text, #f8f7ff)',
              borderColor: 'var(--color-border)',
            }}
          >
            {(['desktop', 'tablet', 'mobile'] as const).map((dev) => (
              <button
                key={dev}
                type="button"
                onClick={() => setPreviewDevice(dev)}
                className="min-h-11 px-3 rounded-lg cursor-pointer capitalize transition-colors"
                style={
                  previewDevice === dev
                    ? {
                        backgroundColor: 'var(--color-primary)',
                        color: 'var(--color-primary-text)',
                        fontWeight: 700,
                      }
                    : { color: 'var(--color-hero-muted)' }
                }
              >
                {dev}
              </button>
            ))}
          </div>
        )}
        <div className={previewWidthClass} style={previewWidthClass ? { borderColor: 'var(--color-border)' } : undefined}>
          <PublicShell
            state={effectiveState}
            locale={locale}
            currentPath={currentPath}
            onNavigate={navigate}
            onToggleLocale={setLocale}
            onOpenSearch={() => setSearchOpen(true)}
            onOpenJoinModal={() => setActiveModal({ type: 'join' })}
            previewBanner={
              previewDraft
                ? {
                    onExitPreview: () => {
                      setPreviewDraft(null);
                      setPreviewDevice('desktop');
                      setCurrentPath('/admin');
                    },
                  }
                : undefined
            }
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={currentPath}
                variants={pageTransitionVariants}
                initial="initial"
                animate="animate"
                exit="exit"
              >
                {renderPage()}
              </motion.div>
            </AnimatePresence>
          </PublicShell>
        </div>
        <NetworkModals
          modal={activeModal}
          locale={locale}
          onClose={() => setActiveModal(null)}
          onSwitchModal={(next) => setActiveModal(next)}
        />
        <GlobalSearchModal
          open={searchOpen}
          state={effectiveState}
          locale={locale}
          bookmarks={bookmarks}
          onClose={() => setSearchOpen(false)}
          onNavigate={navigate}
          onPlayVideo={(vid) => setActiveVideo(vid)}
        />
        <VideoPlayerModal
          video={activeVideo}
          allVideos={effectiveState.videos}
          locale={locale}
          isBookmarked={activeVideo ? bookmarks.videoIds.includes(activeVideo.id) : false}
          onToggleBookmark={toggleBookmarkVideo}
          onSelectVideo={(rv) => setActiveVideo(rv)}
          onClose={() => setActiveVideo(null)}
        />
      </div>
    </MokMotionProvider>
  );
}
