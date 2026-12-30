import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BarChart3,
  Building2,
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
  Phone,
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
import { MOK_EASE, toastVariants } from '../../lib/motion';
import { MorphIndicator, SpringButton } from '../motion/MokMotion';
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
  BrandIdentityModule,
  ContactSettingsModule,
  SeoSettingsModule,
  UsersManagerModule,
  WebsiteSettingsModule,
} from './AdminSystemModules';
import { AdminAiAssistant } from './AdminAiAssistant';
import { AdminMarketingRedirects } from './AdminMarketingRedirects';
import type { DirectImageReplaceResult } from './ImageReplaceControl';

type PreviewDevice = 'desktop' | 'tablet' | 'mobile';

type AdminTab =
  | 'overview'
  | 'brand'
  | 'contact'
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

  const swapUrlRefsInValue = (node: unknown, oldBase: string, newUrl: string): unknown => {
    if (typeof node === 'string') {
      const stripped = node.split('?')[0].split('#')[0];
      return stripped === oldBase ? newUrl : node;
    }
    if (Array.isArray(node)) {
      return node.map((item) => swapUrlRefsInValue(item, oldBase, newUrl));
    }
    if (node && typeof node === 'object') {
      const out: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(node)) {
        out[k] = swapUrlRefsInValue(v, oldBase, newUrl);
      }
      return out;
    }
    return node;
  };

  // CRITICAL: Preserve unsaved localDraft edits when uploading media files!
  const handleUploadMedia = async (files: File[], folder: string) => {
    try {
      const data = await api.uploadMedia(files, folder);
      setPayload(data);
      setLocalDraft((prev) => (prev ? { ...prev, media: data.draft.media } : data.draft));
      if (data.duplicates && data.duplicates.length > 0) {
        const names = data.duplicates.map((d) => d.originalName).join(', ');
        notify(
          locale === 'fa'
            ? `فایل آپلود شد (تکراری شناسایی شد: ${names}).`
            : `Uploaded (duplicate content detected: ${names}).`,
          true
        );
      } else {
        notify(locale === 'fa' ? 'فایل‌ها با موفقیت آپلود شدند.' : 'Media uploaded.');
      }
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Upload failed', true);
    }
  };

  // Merge server-confirmed direct image replacement into payload + localDraft without wiping unsaved edits
  const handleServerMediaUploaded = useCallback(
    (res: DirectImageReplaceResult) => {
      setPayload(res);
      setLocalDraft((prev) => {
        if (!prev) return res.draft;
        let next: CmsState = { ...prev, media: res.draft.media };
        if (res.oldUrl && res.replacedCount > 0) {
          const oldBase = res.oldUrl.split('?')[0].split('#')[0];
          if (oldBase && oldBase !== res.url.split('?')[0].split('#')[0]) {
            next = swapUrlRefsInValue(next, oldBase, res.url) as CmsState;
          }
        }
        return next;
      });
      if (res.syncedPublished) {
        onPublishedChange();
      }
      notify(
        locale === 'fa'
          ? res.syncedPublished
            ? 'تصویر جایگزین و در سایت زنده همگام‌سازی شد.'
            : 'تصویر در پیش‌نویس جایگزین شد.'
          : res.syncedPublished
            ? 'Image replaced and synced to the live site.'
            : 'Image replaced in draft.'
      );
    },
    [locale, notify, onPublishedChange]
  );

  const handleLogout = async () => {
    await api.logout().catch(() => undefined);
    setAuthToken(null);
    onLoggedOut();
  };

  const navGroups: {
    labelFa: string;
    labelEn: string;
    items: { id: AdminTab; fa: string; en: string; icon: React.ComponentType<{ className?: string }> }[];
  }[] = [
    {
      labelFa: 'طراحی و برند',
      labelEn: 'Workspace & Brand',
      items: [
        { id: 'overview', fa: 'نمای کلی', en: 'Overview', icon: LayoutDashboard },
        { id: 'brand', fa: 'هویت برند و لوگو', en: 'Brand Identity', icon: Building2 },
        { id: 'contact', fa: 'اطلاعات تماس', en: 'Contact Info', icon: Phone },
        { id: 'builder', fa: 'سازنده بصری', en: 'Visual Builder', icon: Layers },
        { id: 'theme', fa: 'مدیریت قالب', en: 'Theme Manager', icon: Palette },
      ],
    },
    {
      labelFa: 'محتوا و رسانه',
      labelEn: 'Content & Media',
      items: [
        { id: 'media', fa: 'کتابخانه رسانه', en: 'Media Library', icon: ImageIcon },
        { id: 'videos', fa: 'مدیریت ویدیو', en: 'Video Manager', icon: Film },
        { id: 'apks', fa: 'مدیریت APK', en: 'APK Manager', icon: Smartphone },
        { id: 'pages', fa: 'متن و صفحات', en: 'Page Manager', icon: FileText },
        { id: 'news', fa: 'اخبار و اطلاعیه‌ها', en: 'News Manager', icon: Newspaper },
        { id: 'faq', fa: 'پرسش‌های متداول', en: 'FAQ Manager', icon: HelpCircle },
        { id: 'navigation', fa: 'منو و ناوبری', en: 'Navigation', icon: MenuSquare },
        { id: 'footer', fa: 'مدیریت فوتر', en: 'Footer Manager', icon: PanelBottom },
      ],
    },
    {
      labelFa: 'رشد و ابزارها',
      labelEn: 'Growth & Tools',
      items: [
        { id: 'marketing', fa: 'بازاریابی و ریدایرکت', en: 'Marketing & Redirects', icon: Megaphone },
        { id: 'ai', fa: 'دستیار هوشمند (AI)', en: 'AI Assistant', icon: Sparkles },
        { id: 'seo', fa: 'تنظیمات سئو', en: 'SEO Settings', icon: Search },
        { id: 'analytics', fa: 'آمار و گزارش', en: 'Analytics', icon: BarChart3 },
      ],
    },
    {
      labelFa: 'سیستم و امنیت',
      labelEn: 'System',
      items: [
        { id: 'users', fa: 'کاربران و مدیران', en: 'Users & Roles', icon: Users },
        { id: 'settings', fa: 'تنظیمات و پیام‌ها', en: 'Settings & Inbox', icon: Settings },
        { id: 'backups', fa: 'پشتیبان و بازیابی', en: 'Backup & Restore', icon: DatabaseBackup },
        { id: 'logs', fa: 'گزارش فعالیت‌ها', en: 'Activity Logs', icon: ListChecks },
      ],
    },
  ];

  const navItems = navGroups.flatMap((g) => g.items);

  const isSuperAdmin = user.role === 'super_admin';
  const canEdit = user.role === 'super_admin' || user.role === 'editor';

  if (loading || !payload || !localDraft) {
    return (
      <div className="min-h-screen flex bg-[#05091B]" aria-busy="true">
        <div className="hidden lg:block w-64 bg-[#040716] border-e border-[#BCA4FF]/12 p-4 space-y-3">
          <div className="h-9 rounded-lg bg-white/10 animate-pulse" />
          <div className="space-y-2 pt-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-8 rounded-lg bg-white/5 animate-pulse" />
            ))}
          </div>
        </div>
        <div className="flex-1 p-6 space-y-6">
          <div className="h-10 w-56 rounded-lg bg-[#0B1230] animate-pulse" />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="h-24 rounded-xl bg-[#0B1230] animate-pulse" />
            <div className="h-24 rounded-xl bg-[#0B1230] animate-pulse" />
            <div className="h-24 rounded-xl bg-[#0B1230] animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-[#05091B] text-slate-900 dark:text-[#F8F7FF]">
      {/* Sidebar Desktop + Mobile Drawer */}
      <aside
        className={`fixed inset-y-0 start-0 z-40 w-64 bg-[#040716] text-[#E2E0F5] border-e border-[#BCA4FF]/14 flex flex-col transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : locale === 'fa' ? 'translate-x-full' : '-translate-x-full'
        }`}
      >
        <div className="h-16 px-5 border-b border-[#BCA4FF]/14 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2.5">
            <MokBrandMark size={30} logoUrl={localDraft.settings.logoUrl} className="rounded-lg" />
            <span className="font-bold tracking-tight text-[#F8F7FF]">MOKPRO CMS</span>
          </div>
          <button type="button" onClick={() => setSidebarOpen(false)} className="lg:hidden text-[#AAAAC4] cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav
          aria-label={locale === 'fa' ? 'منوی مدیریت' : 'Admin navigation'}
          className="flex-1 overflow-y-auto px-3 py-4 space-y-5"
        >
          {navGroups.map((group) => (
            <div key={group.labelEn} className="space-y-1">
              <p className="px-3 text-[11px] font-semibold text-[#AAAAC4]/75 mb-1.5">
                {locale === 'fa' ? group.labelFa : group.labelEn}
              </p>
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-current={active ? 'page' : undefined}
                    onClick={() => {
                      setActiveTab(item.id);
                      setSidebarOpen(false);
                    }}
                    className={`relative w-full flex items-center gap-3 px-3 min-h-[38px] rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? 'text-white font-semibold'
                        : 'text-[#AAAAC4] hover:bg-white/8 hover:text-[#F8F7FF]'
                    }`}
                  >
                    {active && (
                      <MorphIndicator
                        layoutId="admin-active-nav"
                        className="absolute inset-0 rounded-lg bg-[#7138F5] shadow-sm"
                      />
                    )}
                    <Icon className="relative z-10 w-4 h-4 shrink-0" />
                    <span className="relative z-10 truncate">{locale === 'fa' ? item.fa : item.en}</span>
                  </button>
                );
              })}
            </div>
          ))}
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

      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            key="admin-sidebar-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: MOK_EASE.out }}
            className="fixed inset-0 z-30 bg-black/50 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Main Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-20 h-16 px-4 sm:px-6 bg-white/95 dark:bg-[#0B1230]/92 backdrop-blur-sm border-b border-slate-200 dark:border-[#BCA4FF]/14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              aria-label={locale === 'fa' ? 'باز کردن منو' : 'Open sidebar'}
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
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
              <div className="hidden md:inline-flex items-center h-9 rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden">
                <button
                  type="button"
                  disabled={past.length === 0}
                  onClick={handleUndo}
                  aria-label={locale === 'fa' ? 'بازگردانی' : 'Undo'}
                  title={locale === 'fa' ? 'بازگردانی (Ctrl+Z)' : 'Undo (Ctrl+Z)'}
                  className="w-9 h-full inline-flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors disabled:opacity-30 cursor-pointer"
                >
                  <Undo2 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={future.length === 0}
                  onClick={handleRedo}
                  aria-label={locale === 'fa' ? 'انجام دوباره' : 'Redo'}
                  title={locale === 'fa' ? 'انجام دوباره (Ctrl+Shift+Z)' : 'Redo (Ctrl+Shift+Z)'}
                  className="w-9 h-full inline-flex items-center justify-center border-s border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors disabled:opacity-30 cursor-pointer"
                >
                  <Redo2 className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
            <button
              type="button"
              onClick={() => onToggleLocale(locale === 'fa' ? 'en' : 'fa')}
              aria-label={locale === 'fa' ? 'Switch to English' : 'تغییر زبان به فارسی'}
              className="hidden sm:inline-flex items-center gap-1.5 h-9 px-2.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{locale === 'fa' ? 'EN' : 'فا'}</span>
            </button>
            <div className="hidden xl:inline-flex items-center h-9 rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden">
              <button
                type="button"
                onClick={() => onPreviewDraft(localDraft, 'desktop')}
                aria-label={locale === 'fa' ? 'پیش‌نمایش دسکتاپ' : 'Preview Desktop'}
                title={locale === 'fa' ? 'پیش‌نمایش دسکتاپ' : 'Preview Desktop'}
                className="w-9 h-full inline-flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <Monitor className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onPreviewDraft(localDraft, 'tablet')}
                aria-label={locale === 'fa' ? 'پیش‌نمایش تبلت' : 'Preview Tablet'}
                title={locale === 'fa' ? 'پیش‌نمایش تبلت' : 'Preview Tablet'}
                className="w-9 h-full inline-flex items-center justify-center border-s border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <Tablet className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onPreviewDraft(localDraft, 'mobile')}
                aria-label={locale === 'fa' ? 'پیش‌نمایش موبایل' : 'Preview Mobile'}
                title={locale === 'fa' ? 'پیش‌نمایش موبایل' : 'Preview Mobile'}
                className="w-9 h-full inline-flex items-center justify-center border-s border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <Smartphone className="w-3.5 h-3.5" />
              </button>
            </div>
            <button
              type="button"
              onClick={() => onPreviewDraft(localDraft, 'desktop')}
              className="xl:hidden inline-flex items-center gap-1.5 h-9 px-3 text-xs font-medium rounded-lg border border-slate-200 dark:border-[#BCA4FF]/25 hover:border-[#7138F5] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Eye className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{locale === 'fa' ? 'پیش‌نمایش' : 'Preview'}</span>
            </button>
            {canEdit && (
              <>
                <SpringButton
                  data-motion-spring="true"
                  disabled={saving}
                  onClick={handleSaveDraft}
                  className="inline-flex items-center gap-1.5 h-9 px-3 text-xs font-medium rounded-lg border border-slate-200 dark:border-[#BCA4FF]/25 hover:bg-white/8 transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{saving ? '...' : locale === 'fa' ? 'ذخیره پیش‌نویس' : 'Save Draft'}</span>
                </SpringButton>
                <SpringButton
                  data-motion-spring="true"
                  disabled={publishing}
                  onClick={handlePublish}
                  className="inline-flex items-center gap-1.5 h-9 px-4 text-xs font-semibold rounded-lg bg-[#7138F5] text-white hover:bg-[#963BFF] cursor-pointer disabled:opacity-50 whitespace-nowrap"
                >
                  <Rocket className="w-3.5 h-3.5" />
                  <span>{publishing ? '...' : locale === 'fa' ? 'انتشار' : 'Publish'}</span>
                </SpringButton>
              </>
            )}
            <button
              type="button"
              onClick={onExitToPublic}
              aria-label={locale === 'fa' ? 'مشاهده سایت عمومی' : 'Open Public Site'}
              title={locale === 'fa' ? 'مشاهده سایت عمومی' : 'Open Public Site'}
              className="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <ExternalLink className="w-3.5 h-3.5" />
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0, transition: { duration: 0.2, ease: MOK_EASE.out } }}
              exit={{ opacity: 0, transition: { duration: 0.1 } }}
            >
          {activeTab === 'overview' && (
            <AdminOverview payload={payload} locale={locale} onNavigateTab={(t) => setActiveTab(t as AdminTab)} />
          )}
          {activeTab === 'brand' && (
            <BrandIdentityModule draft={localDraft} locale={locale} onUpdateDraft={handleUpdateDraft} onUploadMedia={handleUploadMedia} onServerMediaUploaded={handleServerMediaUploaded} />
          )}
          {activeTab === 'contact' && (
            <ContactSettingsModule draft={localDraft} locale={locale} onUpdateDraft={handleUpdateDraft} />
          )}
          {activeTab === 'builder' && (
            <VisualBuilderModule draft={localDraft} locale={locale} onUpdateDraft={handleUpdateDraft} onUploadMedia={handleUploadMedia} onServerMediaUploaded={handleServerMediaUploaded} />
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
            <PageManagerModule draft={localDraft} locale={locale} onUpdateDraft={handleUpdateDraft} onUploadMedia={handleUploadMedia} onServerMediaUploaded={handleServerMediaUploaded} />
          )}
          {activeTab === 'news' && (
            <NewsManagerModule draft={localDraft} locale={locale} onUpdateDraft={handleUpdateDraft} onUploadMedia={handleUploadMedia} onServerMediaUploaded={handleServerMediaUploaded} />
          )}
          {activeTab === 'faq' && (
            <FaqManagerModule draft={localDraft} locale={locale} onUpdateDraft={handleUpdateDraft} />
          )}
          {activeTab === 'navigation' && (
            <NavigationManagerModule draft={localDraft} locale={locale} onUpdateDraft={handleUpdateDraft} />
          )}
          {activeTab === 'footer' && (
            <FooterManagerModule draft={localDraft} locale={locale} onUpdateDraft={handleUpdateDraft} onUploadMedia={handleUploadMedia} onServerMediaUploaded={handleServerMediaUploaded} />
          )}
          {activeTab === 'marketing' && (
            <AdminMarketingRedirects payload={payload} draft={localDraft} locale={locale} onUpdateDraft={handleUpdateDraft} onPayload={applyServerPayload} onNotify={notify} />
          )}
          {activeTab === 'ai' && (
            <AdminAiAssistant payload={payload} draft={localDraft} locale={locale} onUpdateDraft={handleUpdateDraft} onNotify={notify} />
          )}
          {activeTab === 'seo' && (
            <SeoSettingsModule draft={localDraft} locale={locale} onUpdateDraft={handleUpdateDraft} onUploadMedia={handleUploadMedia} onServerMediaUploaded={handleServerMediaUploaded} />
          )}
          {activeTab === 'analytics' && (
            <AdminAnalytics payload={payload} locale={locale} />
          )}
          {activeTab === 'users' && (
            <UsersManagerModule payload={payload} locale={locale} onPayload={applyServerPayload} onNotify={notify} isSuperAdmin={isSuperAdmin} currentUserId={user.id} />
          )}
          {activeTab === 'settings' && (
            <WebsiteSettingsModule payload={payload} draft={localDraft} locale={locale} onUpdateDraft={handleUpdateDraft} onUploadMedia={handleUploadMedia} onServerMediaUploaded={handleServerMediaUploaded} onPayload={applyServerPayload} />
          )}
          {activeTab === 'backups' && (
            <BackupRestoreModule payload={payload} locale={locale} onPayload={applyServerPayload} onNotify={notify} isSuperAdmin={isSuperAdmin} />
          )}
          {activeTab === 'logs' && (
            <ActivityLogsModule payload={payload} locale={locale} />
          )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      <AnimatePresence>
        {toast && (
          <motion.div
            key="admin-toast"
            role={toast.isError ? 'alert' : 'status'}
            variants={toastVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className={`fixed bottom-5 end-5 z-[70] px-4 py-3 rounded-xl text-xs font-medium border max-w-sm shadow-lg ${
              toast.isError
                ? 'bg-red-950 text-red-100 border-red-700'
                : 'bg-[#0B1230] text-[#F8F7FF] border-[#7138F5]/60'
            }`}
          >
            {toast.msg}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
