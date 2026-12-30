import { useCallback, useEffect, useState } from 'react';
import type { AdminRole, CmsState, Locale, VideoItem } from './types/cms';
import { api } from './lib/api';
import { applyDocumentTheme } from './lib/theme';
import { PublicShell } from './components/public/PublicShell';
import { HomeSections } from './components/public/HomeSections';
import {
  AboutPage,
  ContactPage,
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
import { AdminAuthScreen } from './components/admin/AdminAuthScreen';
import { AdminDashboard } from './components/admin/AdminDashboard';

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

  // Apply dynamic theme CSS variables + RTL/LTR document direction
  useEffect(() => {
    if (!effectiveState) {
      document.documentElement.lang = locale;
      document.documentElement.dir = locale === 'fa' ? 'rtl' : 'ltr';
      return;
    }
    const theme =
      effectiveState.themes.find((th) => th.id === effectiveState.activeThemeId) ||
      effectiveState.themes[0];
    if (theme) {
      applyDocumentTheme(theme, locale);
    }
  }, [effectiveState, locale]);

  // Admin Console Route (/admin)
  if (currentPath.startsWith('/admin') && !previewDraft) {
    if (!adminUser) {
      return (
        <AdminAuthScreen
          locale={locale}
          onToggleLocale={setLocale}
          onAuthenticated={(u) => setAdminUser(u)}
          onBackHome={() => navigate('/')}
        />
      );
    }

    return (
      <>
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
      </>
    );
  }

  if (loadError) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 text-center bg-[#0B172A] text-white">
        <div className="space-y-4 max-w-md">
          <h1 className="text-xl font-bold">MOK</h1>
          <p className="text-sm opacity-80">{loadError}</p>
          <button
            type="button"
            onClick={loadPublicSite}
            className="px-5 py-2.5 rounded-lg bg-[#C9A24B] text-[#0B172A] text-sm font-semibold cursor-pointer"
          >
            {locale === 'fa' ? 'تلاش مجدد' : 'Retry'}
          </button>
        </div>
      </div>
    );
  }

  if (!effectiveState) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F7F8FA] text-[#0B172A] text-sm">
        {locale === 'fa' ? 'در حال بارگذاری...' : 'Loading MOK...'}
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
    <div className={previewDraft && previewDevice !== 'desktop' ? 'bg-slate-900 min-h-screen' : ''}>
      <SeoHead state={effectiveState} locale={locale} currentPath={currentPath} />
      {previewDraft && (
        <div
          className="px-4 py-1.5 text-xs flex items-center justify-center gap-2 border-b bg-[#091221] text-slate-200"
          style={{ borderColor: 'rgba(201,162,75,0.28)' }}
        >
          {(['desktop', 'tablet', 'mobile'] as const).map((dev) => (
            <button
              key={dev}
              type="button"
              onClick={() => setPreviewDevice(dev)}
              className={`px-2.5 py-1 rounded cursor-pointer capitalize ${
                previewDevice === dev ? 'bg-[#C9A24B] text-[#0B172A] font-semibold' : 'opacity-70 hover:opacity-100'
              }`}
            >
              {dev}
            </button>
          ))}
        </div>
      )}
      <div className={previewWidthClass} style={previewWidthClass ? { borderColor: '#334155' } : undefined}>
        <PublicShell
          state={effectiveState}
          locale={locale}
          currentPath={currentPath}
          onNavigate={navigate}
          onToggleLocale={setLocale}
          onOpenSearch={() => setSearchOpen(true)}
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
          {renderPage()}
        </PublicShell>
      </div>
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
  );
}
