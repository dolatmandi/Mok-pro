import { useCallback, useEffect, useState } from 'react';
import {
  BarChart3,
  DatabaseBackup,
  ExternalLink,
  Eye,
  FileText,
  Film,
  Globe,
  HelpCircle,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Megaphone,
  Menu,
  MenuSquare,
  Monitor,
  Newspaper,
  Palette,
  PanelBottom,
  Redo2,
  Rocket,
  Save,
  Search,
  Settings,
  Smartphone,
  Sparkles,
  Tablet,
  Undo2,
  Users,
  X,
} from 'lucide-react';
import type {
  AdminDashboardPayload,
  AdminRole,
  CmsState,
  Locale,
  VideoItem,
} from '../../types/cms';
import { api, setAuthToken } from '../../lib/api';
import { MokBrandMark } from '../shared/MokBrandMark';
import { AdminOverview, AdminAnalytics } from './AdminOverviewAnalytics';
import { ThemeManagerModule, VisualBuilderModule } from './AdminBuilderAndTheme';
import { ApkManagerModule, MediaLibraryModule, VideoManagerModule } from './AdminMediaVideoApk';
import {
  FaqManagerModule,
  FooterManagerModule,
  NavigationManagerModule,
  NewsManagerModule,
  PageManagerModule,
} from './AdminContentManagers';
import {
  ActivityLogsModule,
  BackupRestoreModule,
  SeoSettingsModule,
  UsersManagerModule,
  WebsiteSettingsModule,
} from './AdminSystemModules';
import { AdminAiAssistant } from './AdminAiAssistant';
import { AdminMarketingRedirects } from './AdminMarketingRedirects';

type PreviewDevice = 'desktop' | 'tablet' | 'mobile';

type AdminTab =
  | 'overview'
  | 'builder'
  | 'theme'
  | 'media'
  | 'videos'
  | 'apks'
  | 'pages'
  | 'news'
  | 'faq'
  | 'navigation'
  | 'footer'
  | 'marketing'
  | 'ai'
  | 'seo'
  | 'analytics'
  | 'users'
  | 'settings'
  | 'backups'
  | 'logs';

interface AdminDashboardProps {
  user: { id: string; email: string; name: string; role: AdminRole; totpEnabled?: boolean };
  locale: Locale;
  onToggleLocale: (next: Locale) => void;
  onPreviewDraft: (draft: CmsState, device?: PreviewDevice) => void;
  onPublishedChange: () => void;
  onExitToPublic: () => void;
  onLoggedOut: () => void;
  onPreviewVideo: (video: VideoItem) => void;
}

export function AdminDashboard({
  user,
  locale,
  onToggleLocale,
  onPreviewDraft,
  onPublishedChange,
  onExitToPublic,
  onLoggedOut,
  onPreviewVideo,
}: AdminDashboardProps) {
  const [payload, setPayload] = useState<AdminDashboardPayload | null>(null);
  const [localDraft, setLocalDraft] = useState<CmsState | null>(null);
  const [past, setPast] = useState<CmsState[]>([]);
  const [future, setFuture] = useState<CmsState[]>([]);
  const [dirtyLocal, setDirtyLocal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [toast, setToast] = useState<{ msg: string; isError?: boolean } | null>(null);

  const notify = useCallback((msg: string, isError = false) => {
    setToast({ msg, isError });
    setTimeout(() => setToast(null), 3600);
  }, []);

  const loadState = useCallback(async () => {
    try {
      const data = await api.getAdminState();
      setPayload(data);
      setLocalDraft(data.draft);
      setPast([]);
      setFuture([]);
      setDirtyLocal(false);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to load CMS state', true);
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    loadState();
  }, [loadState]);

  const handleUpdateDraft = useCallback((next: CmsState) => {
    setLocalDraft((prev) => {
      if (prev) {
        setPast((p) => [...p.slice(-29), prev]);
      }
      return next;
    });
    setFuture([]);
    setDirtyLocal(true);
  }, []);

  const handleUndo = useCallback(() => {
    setPast((p) => {
      if (p.length === 0) return p;
      const previous = p[p.length - 1];
      setLocalDraft((curr) => {
        if (curr) setFuture((f) => [curr, ...f.slice(0, 29)]);
        return previous;
      });
      setDirtyLocal(true);
      return p.slice(0, -1);
    });
  }, []);

  const handleRedo = useCallback(() => {
    setFuture((f) => {
      if (f.length === 0) return f;
      const next = f[0];
      setLocalDraft((curr) => {
        if (curr) setPast((p) => [...p.slice(-29), curr]);
        return next;
      });
      setDirtyLocal(true);
      return f.slice(1);
    });
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (!(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== 'z') return;
      e.preventDefault();
      if (e.shiftKey) handleRedo();
      else handleUndo();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleUndo, handleRedo]);

  const applyServerPayload = (data: AdminDashboardPayload) => {
    setPayload(data);
    setLocalDraft(data.draft);
    setPast([]);
    setFuture([]);
    setDirtyLocal(false);
  };

  const handleSaveDraft = async () => {
    if (!localDraft) return;
    setSaving(true);
    try {
      const data = await api.saveDraft(localDraft);
      applyServerPayload(data);
      notify(locale === 'fa' ? 'تغییرات پیش‌نویس ذخیره شد.' : 'Draft changes saved.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Save failed', true);
    } finally {
      setSaving(false);
    }
  };

  const handlePublish = async () => {
    if (!localDraft) return;
    setPublishing(true);
    try {
      if (dirtyLocal) {
        await api.saveDraft(localDraft, 'Auto-saved before publish');
      }
      const data = await api.publish();
      applyServerPayload(data);
      onPublishedChange();
      notify(
        locale === 'fa'
          ? 'تغییرات با موفقیت روی وب‌سایت عمومی منتشر شد.'
          : 'Changes published to the live public website.'
      );
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Publish failed', true);
    } finally {
      setPublishing(false);
    }
  };

  const handleUploadMedia = async (files: File[], folder: string) => {
    try {
      const data = await api.uploadMedia(files, folder);
      applyServerPayload(data);
      if (data.duplicates && data.duplicates.length > 0) {
        const names = data.duplicates.map((d) => d.originalName).join(', ');
        notify(
          locale === 'fa'
            ? `فایل آپلود شد (تکراری شناسایی شد: ${names}).`
            : `Uploaded (duplicate content detected: ${names}).`,
          true
        );
      } else {
        notify(locale === 'fa' ? 'فایل‌ها آپلود شدند.' : 'Media uploaded.');
      }
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Upload failed', true);
    }
  };

  const handleLogout = async () => {
    await api.logout().catch(() => undefined);
    setAuthToken(null);
    onLoggedOut();
  };

  const navItems: { id: AdminTab; fa: string; en: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'overview', fa: 'نمای کلی', en: 'Overview', icon: LayoutDashboard },
    { id: 'builder', fa: 'سازنده بصری', en: 'Visual Builder', icon: Layers },
    { id: 'theme', fa: 'مدیریت قالب', en: 'Theme Manager', icon: Palette },
    { id: 'media', fa: 'کتابخانه رسانه', en: 'Media Library', icon: ImageIcon },
    { id: 'videos', fa: 'مدیریت ویدیو', en: 'Video Manager', icon: Film },
    { id: 'apks', fa: 'مدیریت APK', en: 'APK Manager', icon: Smartphone },
    { id: 'pages', fa: 'متن و صفحات', en: 'Page Manager', icon: FileText },
    { id: 'news', fa: 'اخبار و اطلاعیه‌ها', en: 'News Manager', icon: Newspaper },
    { id: 'faq', fa: 'پرسش‌های متداول', en: 'FAQ Manager', icon: HelpCircle },
    { id: 'navigation', fa: 'منو و ناوبری', en: 'Navigation', icon: MenuSquare },
    { id: 'footer', fa: 'مدیریت فوتر', en: 'Footer Manager', icon: PanelBottom },
    { id: 'marketing', fa: 'بازاریابی و ریدایرکت', en: 'Marketing & Redirects', icon: Megaphone },
    { id: 'ai', fa: 'دستیار هوشمند (AI)', en: 'AI Assistant', icon: Sparkles },
    { id: 'seo', fa: 'تنظیمات سئو', en: 'SEO Settings', icon: Search },
    { id: 'analytics', fa: 'آمار و گزارش', en: 'Analytics', icon: BarChart3 },
    { id: 'users', fa: 'کاربران و مدیران', en: 'Users & Roles', icon: Users },
    { id: 'settings', fa: 'تنظیمات و پیام‌ها', en: 'Settings & Inbox', icon: Settings },
    { id: 'backups', fa: 'پشتیبان و بازیابی', en: 'Backup & Restore', icon: DatabaseBackup },
    { id: 'logs', fa: 'گزارش فعالیت‌ها', en: 'Activity Logs', icon: ListChecks },
  ];

  const isSuperAdmin = user.role === 'super_admin';
  const canEdit = user.role === 'super_admin' || user.role === 'editor';

  if (loading || !payload || !localDraft) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-300 text-sm">
        {locale === 'fa' ? 'در حال بارگذاری پنل مدیریت...' : 'Loading MOK CMS...'}
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Sidebar Desktop + Mobile Drawer */}
      <aside
        className={`fixed inset-y-0 start-0 z-40 w-64 bg-[#0B172A] text-slate-200 border-e border-white/10 flex flex-col transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : locale === 'fa' ? 'translate-x-full' : '-translate-x-full'
        }`}
      >
        <div className="h-16 px-5 border-b border-white/10 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2.5">
            <MokBrandMark size={26} />
            <span className="font-bold tracking-tight text-white">MOK CMS</span>
          </div>
          <button type="button" onClick={() => setSidebarOpen(false)} className="lg:hidden text-slate-400 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-0.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#C9A24B] text-[#0B172A] font-semibold'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{locale === 'fa' ? item.fa : item.en}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-white/10 space-y-2 text-xs shrink-0">
          <div className="px-2 py-1">
            <p className="font-medium text-white truncate">{user.name}</p>
            <p className="text-[11px] text-slate-400 truncate">{user.email} · {user.role}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 py-2 rounded-lg border border-white/15 text-slate-300 hover:bg-white/10 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>{locale === 'fa' ? 'خروج' : 'Sign Out'}</span>
          </button>
        </div>
      </aside>

      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-20 h-16 px-4 sm:px-6 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <p className="text-sm font-semibold truncate">
                {locale === 'fa'
                  ? navItems.find((i) => i.id === activeTab)?.fa
                  : navItems.find((i) => i.id === activeTab)?.en}
              </p>
              <p className="text-[11px] text-slate-500 truncate">
                {dirtyLocal || payload.hasUnpublishedChanges
                  ? locale === 'fa'
                    ? 'دارای تغییرات منتشرنشده'
                    : 'Unpublished draft changes'
                  : locale === 'fa'
                    ? 'همه تغییرات منتشر شده‌اند'
                    : 'All changes published'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {canEdit && (
              <div className="hidden md:inline-flex items-center rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden">
                <button
                  type="button"
                  disabled={past.length === 0}
                  onClick={handleUndo}
                  title={locale === 'fa' ? 'بازگردانی (Ctrl+Z)' : 'Undo (Ctrl+Z)'}
                  className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 cursor-pointer"
                >
                  <Undo2 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={future.length === 0}
                  onClick={handleRedo}
                  title={locale === 'fa' ? 'انجام دوباره (Ctrl+Shift+Z)' : 'Redo (Ctrl+Shift+Z)'}
                  className="p-2 border-s border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 cursor-pointer"
                >
                  <Redo2 className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
            <button
              type="button"
              onClick={() => onToggleLocale(locale === 'fa' ? 'en' : 'fa')}
              className="hidden sm:inline-flex items-center gap-1 px-2.5 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{locale === 'fa' ? 'EN' : 'فا'}</span>
            </button>
            <div className="hidden xl:inline-flex items-center rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden">
              <button
                type="button"
                onClick={() => onPreviewDraft(localDraft, 'desktop')}
                title={locale === 'fa' ? 'پیش‌نمایش دسکتاپ' : 'Preview Desktop'}
                className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <Monitor className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onPreviewDraft(localDraft, 'tablet')}
                title={locale === 'fa' ? 'پیش‌نمایش تبلت' : 'Preview Tablet'}
                className="p-2 border-s border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <Tablet className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onPreviewDraft(localDraft, 'mobile')}
                title={locale === 'fa' ? 'پیش‌نمایش موبایل' : 'Preview Mobile'}
                className="p-2 border-s border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <Smartphone className="w-3.5 h-3.5" />
              </button>
            </div>
            <button
              type="button"
              onClick={() => onPreviewDraft(localDraft, 'desktop')}
              className="xl:hidden inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 hover:border-[#B88E38] cursor-pointer whitespace-nowrap"
            >
              <Eye className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{locale === 'fa' ? 'پیش‌نمایش' : 'Preview'}</span>
            </button>
            {canEdit && (
              <>
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleSaveDraft}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer disabled:opacity-50 whitespace-nowrap"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{saving ? '...' : locale === 'fa' ? 'ذخیره پیش‌نویس' : 'Save Draft'}</span>
                </button>
                <button
                  type="button"
                  disabled={publishing}
                  onClick={handlePublish}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-[#B88E38] text-[#0B172A] hover:bg-[#C9A24B] cursor-pointer disabled:opacity-50 whitespace-nowrap"
                >
                  <Rocket className="w-3.5 h-3.5" />
                  <span>{publishing ? '...' : locale === 'fa' ? 'انتشار' : 'Publish'}</span>
                </button>
              </>
            )}
            <button
              type="button"
              onClick={onExitToPublic}
              title={locale === 'fa' ? 'مشاهده سایت عمومی' : 'Open Public Site'}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer"
            >
              <ExternalLink className="w-3.5 h-3.5" />
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {activeTab === 'overview' && (
            <AdminOverview payload={payload} locale={locale} onNavigateTab={(t) => setActiveTab(t as AdminTab)} />
          )}
          {activeTab === 'builder' && (
            <VisualBuilderModule draft={localDraft} locale={locale} onUpdateDraft={handleUpdateDraft} onUploadMedia={handleUploadMedia} />
          )}
          {activeTab === 'theme' && (
            <ThemeManagerModule draft={localDraft} locale={locale} onUpdateDraft={handleUpdateDraft} />
          )}
          {activeTab === 'media' && (
            <MediaLibraryModule draft={localDraft} locale={locale} onUpdateDraft={handleUpdateDraft} onPayload={applyServerPayload} onNotify={notify} />
          )}
          {activeTab === 'videos' && (
            <VideoManagerModule draft={localDraft} locale={locale} onUpdateDraft={handleUpdateDraft} onUploadMedia={handleUploadMedia} onPreviewVideo={onPreviewVideo} onNotify={notify} />
          )}
          {activeTab === 'apks' && (
            <ApkManagerModule draft={localDraft} locale={locale} onUpdateDraft={handleUpdateDraft} onPayload={applyServerPayload} onNotify={notify} canDelete={isSuperAdmin} />
          )}
          {activeTab === 'pages' && (
            <PageManagerModule draft={localDraft} locale={locale} onUpdateDraft={handleUpdateDraft} onUploadMedia={handleUploadMedia} />
          )}
          {activeTab === 'news' && (
            <NewsManagerModule draft={localDraft} locale={locale} onUpdateDraft={handleUpdateDraft} onUploadMedia={handleUploadMedia} />
          )}
          {activeTab === 'faq' && (
            <FaqManagerModule draft={localDraft} locale={locale} onUpdateDraft={handleUpdateDraft} />
          )}
          {activeTab === 'navigation' && (
            <NavigationManagerModule draft={localDraft} locale={locale} onUpdateDraft={handleUpdateDraft} />
          )}
          {activeTab === 'footer' && (
            <FooterManagerModule draft={localDraft} locale={locale} onUpdateDraft={handleUpdateDraft} onUploadMedia={handleUploadMedia} />
          )}
          {activeTab === 'marketing' && (
            <AdminMarketingRedirects payload={payload} draft={localDraft} locale={locale} onUpdateDraft={handleUpdateDraft} onPayload={applyServerPayload} onNotify={notify} />
          )}
          {activeTab === 'ai' && (
            <AdminAiAssistant payload={payload} draft={localDraft} locale={locale} onUpdateDraft={handleUpdateDraft} onNotify={notify} />
          )}
          {activeTab === 'seo' && (
            <SeoSettingsModule draft={localDraft} locale={locale} onUpdateDraft={handleUpdateDraft} onUploadMedia={handleUploadMedia} />
          )}
          {activeTab === 'analytics' && (
            <AdminAnalytics payload={payload} locale={locale} />
          )}
          {activeTab === 'users' && (
            <UsersManagerModule payload={payload} locale={locale} onPayload={applyServerPayload} onNotify={notify} isSuperAdmin={isSuperAdmin} currentUserId={user.id} />
          )}
          {activeTab === 'settings' && (
            <WebsiteSettingsModule payload={payload} draft={localDraft} locale={locale} onUpdateDraft={handleUpdateDraft} onUploadMedia={handleUploadMedia} onPayload={applyServerPayload} />
          )}
          {activeTab === 'backups' && (
            <BackupRestoreModule payload={payload} locale={locale} onPayload={applyServerPayload} onNotify={notify} isSuperAdmin={isSuperAdmin} />
          )}
          {activeTab === 'logs' && (
            <ActivityLogsModule payload={payload} locale={locale} />
          )}
        </main>
      </div>

      {toast && (
        <div
          className={`fixed bottom-5 end-5 z-50 px-4 py-3 rounded-lg shadow-xl text-xs font-medium border ${
            toast.isError
              ? 'bg-red-950 text-red-100 border-red-700'
              : 'bg-[#0B172A] text-white border-[#C9A24B]/50'
          }`}
        >
          {toast.msg}
        </div>
      )}
    </div>
  );
}
