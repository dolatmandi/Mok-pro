import { useCallback, useEffect, useState } from 'react';
import type { AdminRole, CmsState, Locale, VideoItem } from './types/cms';
import { api } from './lib/api';
import { applyDocumentTheme } from './lib/theme';
import { t } from './lib/utils';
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
  VideosPage,
} from './components/public/PublicPages';
import { VideoPlayerModal } from './components/public/VideoPlayerModal';
import { AdminAuthScreen } from './components/admin/AdminAuthScreen';
import { AdminDashboard } from './components/admin/AdminDashboard';

export default function App() {
  const [currentPath, setCurrentPath] = useState(() => window.location.pathname || '/');
  const [locale, setLocale] = useState<Locale>('fa');
  const [publicState, setPublicState] = useState<CmsState | null>(null);
  const [previewDraft, setPreviewDraft] = useState<CmsState | null>(null);
  const [adminUser, setAdminUser] = useState<{
    id: string;
    email: string;
    name: string;
    role: AdminRole;
  } | null>(null);
  const [activeVideo, setActiveVideo] = useState<VideoItem | null>(null);
  const [loadError, setLoadError] = useState('');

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
    const title = t(effectiveState.seo.siteTitle, locale, 'MOK — Music Of Knowledge');
    document.title = title;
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
      <HomeSections
        state={effectiveState}
        locale={locale}
        onNavigate={navigate}
        onPlayVideo={(vid) => setActiveVideo(vid)}
      />
    );
  };

  return (
    <>
      <PublicShell
        state={effectiveState}
        locale={locale}
        currentPath={currentPath}
        onNavigate={navigate}
        onToggleLocale={setLocale}
        previewBanner={
          previewDraft
            ? {
                onExitPreview: () => {
                  setPreviewDraft(null);
                  setCurrentPath('/admin');
                },
              }
            : undefined
        }
      >
        {renderPage()}
      </PublicShell>
      <VideoPlayerModal
        video={activeVideo}
        locale={locale}
        onClose={() => setActiveVideo(null)}
      />
    </>
  );
}
