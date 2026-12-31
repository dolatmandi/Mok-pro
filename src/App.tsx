import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import type {
  CmsState,
  CommunityFeedbackPublic,
  ThemeConfig,
  VideoItem,
} from './types/cms';
import { api, setAuthToken } from './lib/api';
import { applyDocumentTheme } from './lib/theme';
import { pageTransitionVariants } from './lib/motion';
import { MokMotionProvider } from './components/motion/MokMotion';
import { PublicShell } from './components/public/PublicShell';
import { HomeSections } from './components/public/HomeSections';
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
import { BrandLoadingScreen } from './components/shared/BrandLoadingScreen';
import { FeedbackNotice } from './components/shared/UiPrimitives';
import { AdminAuthScreen } from './components/admin/AdminAuthScreen';
import { AdminDashboard } from './components/admin/AdminDashboard';
import {
  InlineCmsProvider,
  useInlineCms,
  type InlineAdminUser,
} from './components/inline/InlineCmsContext';
import { InlineAdminBar } from './components/inline/InlineEditorUI';
import { InlineEditModal } from './components/inline/InlineEditModal';
import { InlineLoginModal } from './components/inline/InlineLoginModal';

const MOKPRO_IVORY_THEME: ThemeConfig = {
  id: 'mokpro-ivory-gold',
  name: { fa: 'هویت رسمی عاجی، سرمه‌ای و طلایی', en: 'MOKPRO Ivory, Navy & Gold' },
  mode: 'light',
  colors: {
    primary: '#0F2042',
    secondary: '#152B52',
    accent: '#C59B27',
    background: '#F8F5EC',
    surface: '#FFFFFF',
    cardBg: '#FFFFFF',
    text: '#0B1530',
    mutedText: '#4B5563',
    border: 'rgba(212, 175, 55, 0.28)',
    buttonBg: '#0F2042',
    buttonText: '#E5C158',
    buttonHover: '#152B52',
    navBg: 'rgba(255, 255, 255, 0.92)',
    navText: '#0F2042',
    footerBg: '#0B1530',
    footerText: '#F8F5EC',
    gradientStart: '#FFFFFF',
    gradientEnd: '#F8F5EC',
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
const PERSIAN_LOCALE = 'fa' as const;

const LEGACY_SECTION_REDIRECTS: Record<string, string> = {
  '/organizations': 'organizations',
  '/events': 'events',
  '/education': 'activities',
  '/artists': 'artists',
};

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

interface PublicFrameProps {
  effectiveState: CmsState;
  approvedFeedback: CommunityFeedbackPublic[];
  currentPath: string;
  navigate: (path: string) => void;
  setSearchOpen: (open: boolean) => void;
  setActiveVideo: (video: VideoItem | null) => void;
  bookmarks: VisitorBookmarks;
  toggleBookmarkNews: (id: string) => void;
  onOpenAdminDashboard: () => void;
  onExitDraftPreview?: () => void;
  loginOpen: boolean;
  onCloseLogin: () => void;
  onAuthenticated: (user: InlineAdminUser) => void;
}

function PublicFrame({
  effectiveState,
  approvedFeedback,
  currentPath,
  navigate,
  setSearchOpen,
  setActiveVideo,
  bookmarks,
  toggleBookmarkNews,
  onOpenAdminDashboard,
  onExitDraftPreview,
  loginOpen,
  onCloseLogin,
  onAuthenticated,
}: PublicFrameProps) {
  const { previewDevice, adminUser, canEdit } = useInlineCms();
  const isFramed = Boolean((adminUser && canEdit) || onExitDraftPreview) && previewDevice !== 'desktop';

  const frameClass =
    isFramed && previewDevice === 'mobile'
      ? 'max-w-[390px] mx-auto border-x shadow-2xl bg-[#F8F5EC]'
      : isFramed && previewDevice === 'tablet'
        ? 'max-w-[768px] mx-auto border-x shadow-2xl bg-[#F8F5EC]'
        : '';

  const renderPage = () => {
    if (currentPath === '/') {
      return (
        <HomeSections
          state={effectiveState}
          approvedFeedback={approvedFeedback}
          onNavigate={navigate}
          onPlayVideo={(vid) => setActiveVideo(vid)}
        />
      );
    }
    if (currentPath === '/download') {
      return <DownloadPage state={effectiveState} locale={PERSIAN_LOCALE} onNavigate={navigate} />;
    }
    if (currentPath === '/about') {
      return <AboutPage state={effectiveState} locale={PERSIAN_LOCALE} onNavigate={navigate} />;
    }
    if (currentPath === '/videos') {
      return (
        <VideosPage
          state={effectiveState}
          locale={PERSIAN_LOCALE}
          onNavigate={navigate}
          onPlayVideo={(vid) => setActiveVideo(vid)}
        />
      );
    }
    if (currentPath === '/faq') {
      return <FaqPage state={effectiveState} locale={PERSIAN_LOCALE} onNavigate={navigate} />;
    }
    if (currentPath === '/news') {
      return <NewsListPage state={effectiveState} locale={PERSIAN_LOCALE} onNavigate={navigate} />;
    }
    if (currentPath.startsWith('/news/')) {
      const slug = decodeURIComponent(currentPath.slice('/news/'.length));
      return (
        <NewsDetailPage
          state={effectiveState}
          locale={PERSIAN_LOCALE}
          slug={slug}
          onNavigate={navigate}
          bookmarkedNewsIds={bookmarks.newsIds}
          onToggleBookmarkNews={toggleBookmarkNews}
        />
      );
    }
    if (currentPath === '/contact') {
      return <ContactPage state={effectiveState} locale={PERSIAN_LOCALE} onNavigate={navigate} />;
    }
    if (currentPath === '/terms') {
      return <LegalPage state={effectiveState} locale={PERSIAN_LOCALE} slug="terms" onNavigate={navigate} />;
    }
    if (currentPath === '/privacy') {
      return <LegalPage state={effectiveState} locale={PERSIAN_LOCALE} slug="privacy" onNavigate={navigate} />;
    }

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
          locale={PERSIAN_LOCALE}
          page={dynamicPage}
          onNavigate={navigate}
        />
      );
    }

    return (
      <NotFoundPage
        locale={PERSIAN_LOCALE}
        onNavigate={navigate}
        onOpenSearch={() => setSearchOpen(true)}
      />
    );
  };

  return (
    <div className={isFramed ? 'min-h-screen bg-[#0B1530]/10' : ''}>
      <SeoHead state={effectiveState} currentPath={currentPath} />
      <InlineAdminBar onOpenDashboard={onOpenAdminDashboard} />
      {onExitDraftPreview && (
        <div className="bg-[#0F2042] text-[#E5C158] border-b border-[#D4AF37]/30 px-4 py-2 text-xs flex items-center justify-center gap-3">
          <span>پیش‌نمایش پیش‌نویس پنل مدیریت</span>
          <button
            type="button"
            onClick={onExitDraftPreview}
            className="h-7 px-3 rounded-md bg-[#D4AF37] text-[#0B1530] font-bold cursor-pointer hover:bg-[#E5C158]"
          >
            بازگشت به داشبورد
          </button>
        </div>
      )}
      <div className={frameClass} style={frameClass ? { borderColor: 'rgba(212,175,55,0.35)' } : undefined}>
        <PublicShell
          state={effectiveState}
          currentPath={currentPath}
          onNavigate={navigate}
          onOpenSearch={() => setSearchOpen(true)}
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
      <InlineEditModal state={effectiveState} />
      <InlineLoginModal
        open={loginOpen}
        logoUrl={effectiveState.settings.logoUrl}
        onClose={onCloseLogin}
        onAuthenticated={onAuthenticated}
        onOpenFullAdmin={onOpenAdminDashboard}
      />
    </div>
  );
}

export default function App() {
  const [currentPath, setCurrentPath] = useState(() => window.location.pathname || '/');
  const [publicState, setPublicState] = useState<CmsState | null>(null);
  const [workingState, setWorkingState] = useState<CmsState | null>(null);
  const [approvedFeedback, setApprovedFeedback] = useState<CommunityFeedbackPublic[]>([]);
  const [previewDraft, setPreviewDraft] = useState<CmsState | null>(null);
  const [adminUser, setAdminUser] = useState<InlineAdminUser | null>(null);
  const [loginOpen, setLoginOpen] = useState(false);
  const [activeVideo, setActiveVideo] = useState<VideoItem | null>(null);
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
      setWorkingState(res.state);
      setApprovedFeedback(res.approvedFeedback || []);
      setLoadError('');
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'خطا در بارگذاری وب‌سایت');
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

  const scrollToSection = useCallback((sectionId: string) => {
    window.setTimeout(() => {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 180);
  }, []);

  // Redirect retired directory subpaths cleanly to the corresponding homepage showcase section
  useEffect(() => {
    if (currentPath.startsWith('/organizations/')) {
      window.history.replaceState({}, '', '/#organizations');
      setCurrentPath('/');
      scrollToSection('organizations');
      return;
    }
    if (currentPath.startsWith('/events/')) {
      window.history.replaceState({}, '', '/#events');
      setCurrentPath('/');
      scrollToSection('events');
      return;
    }
    const targetSection = LEGACY_SECTION_REDIRECTS[currentPath];
    if (targetSection) {
      window.history.replaceState({}, '', `/#${targetSection}`);
      setCurrentPath('/');
      scrollToSection(targetSection);
    }
  }, [currentPath, scrollToSection]);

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

  const navigate = useCallback(
    (path: string) => {
      if (!path) return;
      if (path.startsWith('http://') || path.startsWith('https://')) {
        window.location.assign(path);
        return;
      }
      if (path.startsWith('/#')) {
        const targetId = path.slice(2);
        window.history.pushState({}, '', path);
        setCurrentPath('/');
        scrollToSection(targetId);
        return;
      }
      if (!path.startsWith('/')) return;
      window.history.pushState({}, '', path);
      setCurrentPath(path);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [scrollToSection]
  );

  const effectiveState = previewDraft || workingState || publicState;

  // Apply official Persian RTL MOKPRO Ivory, Navy & Gold theme consistently
  useEffect(() => {
    if (!effectiveState || !currentPath.startsWith('/admin')) {
      applyDocumentTheme(MOKPRO_IVORY_THEME, PERSIAN_LOCALE);
      return;
    }
    const theme =
      effectiveState.themes.find((th) => th.id === effectiveState.activeThemeId) ||
      effectiveState.themes[0];
    if (theme) {
      applyDocumentTheme(theme, PERSIAN_LOCALE);
    }
  }, [effectiveState, currentPath]);

  const handleLogout = useCallback(async () => {
    try {
      await api.logout();
    } catch {
      // ignore
    }
    setAuthToken(null);
    setAdminUser(null);
    setPreviewDraft(null);
    if (publicState) setWorkingState(publicState);
  }, [publicState]);

  // Admin Console Route (/admin)
  if (currentPath.startsWith('/admin') && !previewDraft) {
    if (!adminUser) {
      return (
        <MokMotionProvider>
          <AdminAuthScreen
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
          locale={PERSIAN_LOCALE}
          onPreviewDraft={(draft) => {
            setPreviewDraft(draft);
            setCurrentPath('/');
          }}
          onPublishedChange={loadPublicSite}
          onExitToPublic={() => {
            setPreviewDraft(null);
            navigate('/');
          }}
          onLoggedOut={() => setAdminUser(null)}
          onPreviewVideo={(vid) => setActiveVideo(vid)}
        />
        <VideoPlayerModal
          video={activeVideo}
          locale={PERSIAN_LOCALE}
          onClose={() => setActiveVideo(null)}
        />
      </MokMotionProvider>
    );
  }

  if (loadError) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-[#F8F5EC] text-[#0B1530]">
        <div className="mok-card space-y-6 max-w-md w-full text-center p-8 bg-white border border-[#D4AF37]/30 rounded-2xl shadow-sm">
          <p className="text-xs font-extrabold tracking-[0.2em] text-[#C59B27]" dir="ltr">
            MOKPRO
          </p>
          <h1 className="text-xl font-black text-[#0F2042]">خطا در بارگذاری اطلاعات</h1>
          <FeedbackNotice tone="error" className="text-start">
            {loadError}
          </FeedbackNotice>
          <button
            type="button"
            onClick={loadPublicSite}
            className="h-11 px-6 rounded-lg bg-[#0F2042] hover:bg-[#152B52] text-[#E5C158] font-bold text-sm cursor-pointer"
          >
            تلاش مجدد
          </button>
        </div>
      </div>
    );
  }

  if (!effectiveState) {
    return <BrandLoadingScreen />;
  }

  return (
    <MokMotionProvider>
      <InlineCmsProvider
        adminUser={adminUser}
        workingState={effectiveState}
        setWorkingState={(next) => {
          if (previewDraft) {
            setPreviewDraft(next);
          } else {
            setWorkingState(next);
          }
        }}
        onPublishedRefresh={loadPublicSite}
        onAdminLoginOpen={() => setLoginOpen(true)}
        onAdminLogout={handleLogout}
      >
        <PublicFrame
          effectiveState={effectiveState}
          approvedFeedback={approvedFeedback}
          currentPath={currentPath}
          navigate={navigate}
          setSearchOpen={setSearchOpen}
          setActiveVideo={setActiveVideo}
          bookmarks={bookmarks}
          toggleBookmarkNews={toggleBookmarkNews}
          onOpenAdminDashboard={() => {
            setPreviewDraft(null);
            navigate('/admin');
          }}
          onExitDraftPreview={
            previewDraft
              ? () => {
                  setPreviewDraft(null);
                  setCurrentPath('/admin');
                }
              : undefined
          }
          loginOpen={loginOpen}
          onCloseLogin={() => setLoginOpen(false)}
          onAuthenticated={(u) => setAdminUser(u)}
        />
        <GlobalSearchModal
          open={searchOpen}
          state={effectiveState}
          locale={PERSIAN_LOCALE}
          bookmarks={bookmarks}
          onClose={() => setSearchOpen(false)}
          onNavigate={navigate}
          onPlayVideo={(vid) => setActiveVideo(vid)}
        />
        <VideoPlayerModal
          video={activeVideo}
          allVideos={effectiveState.videos}
          locale={PERSIAN_LOCALE}
          isBookmarked={activeVideo ? bookmarks.videoIds.includes(activeVideo.id) : false}
          onToggleBookmark={toggleBookmarkVideo}
          onSelectVideo={(rv) => setActiveVideo(rv)}
          onClose={() => setActiveVideo(null)}
        />
      </InlineCmsProvider>
    </MokMotionProvider>
  );
}
