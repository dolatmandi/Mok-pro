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
  Download,
  FileText,
  Film,
  HardDrive,
  Smartphone,
  Users,
} from 'lucide-react';
import type { AdminDashboardPayload, Locale } from '../../types/cms';
import { formatBytes, formatNumber } from '../../lib/utils';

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
              ? 'خلاصه آمار وب‌سایت رسمی MOK، نسخه فعال اندروید و آخرین فعالیت‌ها.'
              : 'Live summary of MOK website traffic, active Android release, and editorial updates.'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigateTab('builder')}
          className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#0B172A] text-white hover:bg-[#192C4A] cursor-pointer"
        >
          {locale === 'fa' ? 'ویرایش بصری صفحه اصلی' : 'Open Visual Builder'}
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <button
              key={s.label}
              type="button"
              onClick={() => onNavigateTab(s.tab)}
              className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-start hover:border-[#B88E38] transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-500">{s.label}</span>
                <Icon className="w-4 h-4 text-[#B88E38]" />
              </div>
              <p className="text-2xl font-bold mt-2 font-mono-tabular">{s.value}</p>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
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
                <Area type="monotone" dataKey="visits" stroke="#0B172A" fill="#0B172A" fillOpacity={0.14} name="Visits" />
                <Area type="monotone" dataKey="downloads" stroke="#B88E38" fill="#B88E38" fillOpacity={0.25} name="Downloads" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold">
              {locale === 'fa' ? 'آخرین فعالیت‌های مدیریتی' : 'Recent Admin Activity'}
            </h3>
            <button
              type="button"
              onClick={() => onNavigateTab('logs')}
              className="text-xs text-[#B88E38] cursor-pointer"
            >
              {locale === 'fa' ? 'مشاهده همه' : 'View all'}
            </button>
          </div>
          {auditLogs.length === 0 ? (
            <p className="text-xs text-slate-500 py-8 text-center">
              {locale === 'fa' ? 'هنوز فعالیتی ثبت نشده است.' : 'No activity recorded yet.'}
            </p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {auditLogs.slice(0, 6).map((log) => (
                <div key={log.id} className="py-2.5 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-medium truncate">{log.details}</p>
                    <p className="text-[11px] text-slate-500 truncate">{log.actorEmail} · {log.action}</p>
                  </div>
                  <span className="text-[11px] text-slate-400 font-mono-tabular shrink-0">
                    {log.createdAt.slice(5, 16).replace('T', ' ')}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3">
        <h3 className="text-sm font-semibold">
          {locale === 'fa' ? 'تفکیک فضای ذخیره‌سازی سرور' : 'Server Storage Breakdown'}
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
          <div>
            <p className="text-slate-500">{locale === 'fa' ? 'تصاویر' : 'Images'} ({storage.fileCounts.images})</p>
            <p className="font-mono-tabular font-semibold text-sm mt-0.5">{formatBytes(storage.imagesBytes)}</p>
          </div>
          <div>
            <p className="text-slate-500">{locale === 'fa' ? 'ویدیوها' : 'Videos'} ({storage.fileCounts.videos})</p>
            <p className="font-mono-tabular font-semibold text-sm mt-0.5">{formatBytes(storage.videosBytes)}</p>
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

      <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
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
              <Bar dataKey="visits" fill="#0B172A" radius={[4, 4, 0, 0]} name="Visits" />
              <Bar dataKey="downloads" fill="#B88E38" radius={[4, 4, 0, 0]} name="Downloads" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3">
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
        </div>

        <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3">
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
        </div>
      </div>
    </div>
  );
}
