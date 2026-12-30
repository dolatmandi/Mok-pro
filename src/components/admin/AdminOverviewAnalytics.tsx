import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileText,
  Film,
  HardDrive,
  Smartphone,
  Users,
} from 'lucide-react';
import type { AdminDashboardPayload, Locale } from '../../types/cms';
import { formatBytes, formatNumber } from '../../lib/utils';
import {
  SpringButton,
  StaggerGroup,
  StaggerItem,
  TiltCard,
  TiltLayer,
} from '../motion/MokMotion';

export function AdminOverview({
  payload,
  locale,
  onNavigateTab,
}: {
  payload: AdminDashboardPayload;
  locale: Locale;
  onNavigateTab: (tab: string) => void;
}) {
  const { draft, analytics, storage, auditLogs } = payload;
  const recommendedApk =
    draft.apks.find((a) => a.isRecommended) || draft.apks[0];
  const publishedNewsCount = draft.news.filter((n) => n.status === 'published').length;
  const publishedVideosCount = draft.videos.filter((v) => v.status === 'published').length;
  const unreadContactsCount = payload.contacts.filter((c) => !c.read).length;
  const missingAltCount = draft.media.filter(
    (m) => (!m.fileType || m.fileType === 'image') && (!m.alt.fa.trim() || !m.alt.en.trim())
  ).length;
  const hasRealApk = Boolean(recommendedApk && recommendedApk.hasFile);
  const subscriberCount = (payload.newsletterSubscribers || []).length;

  const stats = [
    {
      label: locale === 'fa' ? 'کل بازدیدها' : 'Total Visits',
      value: formatNumber(analytics.totalVisits, locale),
      icon: Users,
      tab: 'analytics',
    },
    {
      label: locale === 'fa' ? 'دانلودهای APK' : 'APK Downloads',
      value: formatNumber(analytics.totalDownloads, locale),
      icon: Download,
      tab: 'apks',
    },
    {
      label: locale === 'fa' ? 'نسخه فعلی APK' : 'Current APK',
      value: recommendedApk ? `v${recommendedApk.version}` : '—',
      icon: Smartphone,
      tab: 'apks',
    },
    {
      label: locale === 'fa' ? 'مقالات منتشرشده' : 'Published Articles',
      value: formatNumber(publishedNewsCount, locale),
      icon: FileText,
      tab: 'news',
    },
    {
      label: locale === 'fa' ? 'ویدیوهای منتشرشده' : 'Published Videos',
      value: formatNumber(publishedVideosCount, locale),
      icon: Film,
      tab: 'videos',
    },
    {
      label: locale === 'fa' ? 'فضای ذخیره‌سازی' : 'Storage Used',
      value: formatBytes(storage.totalBytes),
      icon: HardDrive,
      tab: 'media',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight">
            {locale === 'fa' ? 'نمای کلی مدیریت' : 'Dashboard Overview'}
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            {locale === 'fa'
              ? 'خلاصه آمار وب‌سایت رسمی MOKPRO، نسخه فعال اندروید و آخرین فعالیت‌ها.'
              : 'Live summary of MOKPRO website traffic, active Android release, and editorial updates.'}
          </p>
        </div>
        <SpringButton
          data-motion-spring="true"
          onClick={() => onNavigateTab('builder')}
          className="h-9 px-4 rounded-lg text-xs font-semibold bg-[#7138F5] text-white hover:bg-[#963BFF] transition-colors cursor-pointer whitespace-nowrap"
        >
          {locale === 'fa' ? 'ویرایش بصری صفحه اصلی' : 'Open Visual Builder'}
        </SpringButton>
      </div>

      <StaggerGroup immediate tight className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <StaggerItem key={s.label} subtle>
              <TiltCard className="h-full" maxRotateX={4.5} maxRotateY={4.5}>
                <button
                  type="button"
                  onClick={() => onNavigateTab(s.tab)}
                  className="mok-admin-card w-full h-full p-5 text-start hover:border-[#7138F5] transition-colors cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-slate-500 dark:text-[#AAAAC4]">{s.label}</span>
                    <TiltLayer>
                      <Icon className="w-4 h-4 text-[#7138F5] dark:text-[#BCA4FF] shrink-0" />
                    </TiltLayer>
                  </div>
                  <p className="text-2xl font-bold mt-2.5 font-mono-tabular">{s.value}</p>
                </button>
              </TiltCard>
            </StaggerItem>
          );
        })}
      </StaggerGroup>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="mok-admin-card lg:col-span-7 p-5 space-y-4">
          <h3 className="text-sm font-semibold">
            {locale === 'fa' ? 'بازدید و دانلود ۱۴ روز اخیر' : 'Visits & Downloads (Last 14 Days)'}
          </h3>
          <div className="h-64 w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={analytics.daily}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} tickFormatter={(v) => String(v).slice(5)} />
                <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                <Tooltip />
                <Area type="monotone" dataKey="visits" stroke="#BCA4FF" fill="#BCA4FF" fillOpacity={0.14} name="Visits" />
                <Area type="monotone" dataKey="downloads" stroke="#7138F5" fill="#7138F5" fillOpacity={0.28} name="Downloads" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="mok-admin-card lg:col-span-5 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold">
              {locale === 'fa' ? 'آخرین فعالیت‌های مدیریتی' : 'Recent Admin Activity'}
            </h3>
            <button
              type="button"
              onClick={() => onNavigateTab('logs')}
              className="text-xs text-[#7138F5] dark:text-[#BCA4FF] cursor-pointer"
            >
              {locale === 'fa' ? 'مشاهده همه' : 'View all'}
            </button>
          </div>
          {auditLogs.length === 0 ? (
            <p className="text-xs text-slate-500 py-8 text-center">
              {locale === 'fa' ? 'هنوز فعالیتی ثبت نشده است.' : 'No activity recorded yet.'}
            </p>
          ) : (
            <StaggerGroup immediate tight className="divide-y divide-slate-100 dark:divide-slate-800">
              {auditLogs.slice(0, 6).map((log) => (
                <StaggerItem key={log.id} subtle className="py-2.5 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-medium truncate">{log.details}</p>
                    <p className="text-[11px] text-slate-500 truncate">{log.actorEmail} · {log.action}</p>
                  </div>
                  <span className="text-[11px] text-slate-400 font-mono-tabular shrink-0">
                    {log.createdAt.slice(5, 16).replace('T', ' ')}
                  </span>
                </StaggerItem>
              ))}
            </StaggerGroup>
          )}
        </div>
      </div>

      <div className="mok-admin-card p-5 space-y-4">
        <h3 className="text-sm font-semibold">
          {locale === 'fa' ? 'سلامت سیستم و کارهای در انتظار' : 'System Health & Pending Tasks'}
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
          <button
            type="button"
            onClick={() => onNavigateTab('builder')}
            className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 flex items-center gap-2.5 text-start cursor-pointer hover:border-[#7138F5] transition-colors"
          >
            {payload.hasUnpublishedChanges ? (
              <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            )}
            <span>
              {payload.hasUnpublishedChanges
                ? locale === 'fa'
                  ? 'دارای پیش‌نویس منتشرنشده'
                  : 'Unpublished draft changes'
                : locale === 'fa'
                  ? 'تمام تغییرات منتشر شده'
                  : 'All changes published'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigateTab('settings')}
            className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 flex items-center gap-2.5 text-start cursor-pointer hover:border-[#7138F5] transition-colors"
          >
            {unreadContactsCount > 0 ? (
              <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            )}
            <span className="font-mono-tabular">
              {unreadContactsCount} {locale === 'fa' ? 'پیام خوانده‌نشده' : 'unread contact(s)'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigateTab('media')}
            className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 flex items-center gap-2.5 text-start cursor-pointer hover:border-[#7138F5] transition-colors"
          >
            {missingAltCount > 0 ? (
              <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            )}
            <span className="font-mono-tabular">
              {missingAltCount} {locale === 'fa' ? 'تصویر فاقد Alt دوزبانه' : 'image(s) missing alt text'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigateTab('apks')}
            className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 flex items-center gap-2.5 text-start cursor-pointer hover:border-[#7138F5] transition-colors"
          >
            {hasRealApk ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
            )}
            <span>
              {hasRealApk
                ? locale === 'fa'
                  ? 'فایل APK روی سرور آماده است'
                  : 'Recommended APK binary ready'
                : locale === 'fa'
                  ? 'فایل APK هنوز آپلود نشده'
                  : 'APK binary upload pending'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigateTab('marketing')}
            className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 flex items-center gap-2.5 text-start cursor-pointer hover:border-[#7138F5] transition-colors"
          >
            <CheckCircle2 className="w-4 h-4 text-[#7138F5] dark:text-[#BCA4FF] shrink-0" />
            <span className="font-mono-tabular">
              {formatNumber(subscriberCount, locale)} {locale === 'fa' ? 'مشترک خبرنامه' : 'newsletter subscriber(s)'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigateTab('ai')}
            className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 flex items-center gap-2.5 text-start cursor-pointer hover:border-[#7138F5] transition-colors"
          >
            {payload.aiConfigured ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-slate-400 shrink-0" />
            )}
            <span>
              {payload.aiConfigured
                ? locale === 'fa'
                  ? 'دستیار هوش مصنوعی فعال است'
                  : 'AI Assistant ready'
                : locale === 'fa'
                  ? 'دستیار هوش مصنوعی تنظیم نشده'
                  : 'AI Assistant not configured'}
            </span>
          </button>
        </div>
      </div>

      <div className="mok-admin-card p-5 space-y-3">
        <h3 className="text-sm font-semibold">
          {locale === 'fa' ? 'تفکیک فضای ذخیره‌سازی سرور' : 'Server Storage Breakdown'}
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 text-xs">
          <div>
            <p className="text-slate-500">{locale === 'fa' ? 'تصاویر' : 'Images'} ({storage.fileCounts.images})</p>
            <p className="font-mono-tabular font-semibold text-sm mt-0.5">{formatBytes(storage.imagesBytes)}</p>
          </div>
          <div>
            <p className="text-slate-500">{locale === 'fa' ? 'ویدیوها' : 'Videos'} ({storage.fileCounts.videos})</p>
            <p className="font-mono-tabular font-semibold text-sm mt-0.5">{formatBytes(storage.videosBytes)}</p>
          </div>
          <div>
            <p className="text-slate-500">{locale === 'fa' ? 'فایل‌های صوتی' : 'Audio'} ({storage.fileCounts.audio || 0})</p>
            <p className="font-mono-tabular font-semibold text-sm mt-0.5">{formatBytes(storage.audioBytes || 0)}</p>
          </div>
          <div>
            <p className="text-slate-500">{locale === 'fa' ? 'اسناد PDF' : 'Documents'} ({storage.fileCounts.documents || 0})</p>
            <p className="font-mono-tabular font-semibold text-sm mt-0.5">{formatBytes(storage.documentsBytes || 0)}</p>
          </div>
          <div>
            <p className="text-slate-500">{locale === 'fa' ? 'فایل‌های APK' : 'APKs'} ({storage.fileCounts.apks})</p>
            <p className="font-mono-tabular font-semibold text-sm mt-0.5">{formatBytes(storage.apksBytes)}</p>
          </div>
          <div>
            <p className="text-slate-500">{locale === 'fa' ? 'پشتیبان‌ها' : 'Backups'} ({storage.fileCounts.backups})</p>
            <p className="font-mono-tabular font-semibold text-sm mt-0.5">{formatBytes(storage.backupsBytes)}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function AdminAnalytics({
  payload,
  locale,
}: {
  payload: AdminDashboardPayload;
  locale: Locale;
}) {
  const { analytics, draft } = payload;
  const pageEntries = Object.entries(analytics.pageViews).sort((a, b) => b[1] - a[1]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold tracking-tight">
          {locale === 'fa' ? 'آمار و گزارش عملکرد' : 'Analytics'}
        </h2>
        <p className="text-xs text-slate-500 mt-1">
          {locale === 'fa'
            ? 'آمار واقعی ثبت‌شده توسط سرور برای بازدید صفحات و دانلود نسخه‌های APK.'
            : 'Real server-tracked page views and APK download counts.'}
        </p>
      </div>

      <StaggerGroup immediate tight className="space-y-6">
        <StaggerItem subtle className="mok-admin-card p-5 space-y-4">
          <h3 className="text-sm font-semibold">
            {locale === 'fa' ? 'روند روزانه بازدید و دانلود' : 'Daily Visits & Downloads'}
          </h3>
          <div className="h-72 w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics.daily}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} tickFormatter={(v) => String(v).slice(5)} />
                <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="visits" fill="#BCA4FF" radius={[4, 4, 0, 0]} name="Visits" />
                <Bar dataKey="downloads" fill="#7138F5" radius={[4, 4, 0, 0]} name="Downloads" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </StaggerItem>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <StaggerItem subtle className="mok-admin-card p-5 space-y-3">
            <h3 className="text-sm font-semibold">
              {locale === 'fa' ? 'بازدید به تفکیک صفحه' : 'Views by Page'}
            </h3>
            {pageEntries.length === 0 ? (
              <p className="text-xs text-slate-500 py-6 text-center">
                {locale === 'fa' ? 'هنوز بازدیدی ثبت نشده است.' : 'No page views recorded yet.'}
              </p>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                {pageEntries.map(([path, count]) => (
                  <div key={path} className="py-2.5 flex items-center justify-between">
                    <span dir="ltr" className="font-mono-tabular text-xs">{path}</span>
                    <span className="font-mono-tabular font-semibold">{formatNumber(count, locale)}</span>
                  </div>
                ))}
              </div>
            )}
          </StaggerItem>

          <StaggerItem subtle className="mok-admin-card p-5 space-y-3">
            <h3 className="text-sm font-semibold">
              {locale === 'fa' ? 'آمار دانلود بر اساس نسخه APK' : 'Downloads by APK Version'}
            </h3>
            <div className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
              {draft.apks.map((apk) => (
                <div key={apk.id} className="py-2.5 flex items-center justify-between">
                  <span className="font-mono-tabular text-xs">v{apk.version} ({apk.status})</span>
                  <span className="font-mono-tabular font-semibold">{formatNumber(apk.downloadCount, locale)}</span>
                </div>
              ))}
            </div>
          </StaggerItem>
        </div>
      </StaggerGroup>
    </div>
  );
}
