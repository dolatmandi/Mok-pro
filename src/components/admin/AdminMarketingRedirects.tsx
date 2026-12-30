import { useState } from 'react';
import {
  AlertTriangle,
  ArrowRightLeft,
  CheckCircle2,
  Download,
  Megaphone,
  Plus,
  SearchCheck,
  Trash2,
} from 'lucide-react';
import type {
  AdminDashboardPayload,
  AnnouncementBanner,
  CmsState,
  Locale,
  RedirectRule,
} from '../../types/cms';
import { api } from '../../lib/api';
import { makeId } from '../../lib/utils';
import { LocalizedField } from './AdminShared';

function csvEscape(value: string): string {
  const safe = String(value ?? '');
  if (/[",\n\r]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export function AdminMarketingRedirects({
  payload,
  draft,
  locale,
  onUpdateDraft,
  onPayload,
  onNotify,
}: {
  payload: AdminDashboardPayload;
  draft: CmsState;
  locale: Locale;
  onUpdateDraft: (next: CmsState) => void;
  onPayload: (next: AdminDashboardPayload) => void;
  onNotify: (msg: string, isError?: boolean) => void;
}) {
  const [newFrom, setNewFrom] = useState('');
  const [newTo, setNewTo] = useState('');
  const [newCode, setNewCode] = useState<301 | 302>(301);

  const banner: AnnouncementBanner = draft.settings.announcementBanner || {
    enabled: false,
    text: { fa: '', en: '' },
    ctaLabel: { fa: '', en: '' },
    ctaUrl: '/download',
    bgColor: '#B88E38',
    textColor: '#0B172A',
  };

  const updateBanner = (patch: Partial<AnnouncementBanner>) => {
    onUpdateDraft({
      ...draft,
      settings: {
        ...draft.settings,
        announcementBanner: { ...banner, ...patch },
      },
    });
  };

  const redirects = draft.redirects || [];
  const updateRedirects = (next: RedirectRule[]) => {
    onUpdateDraft({ ...draft, redirects: next });
  };

  const handleAddRedirect = () => {
    const fromPath = newFrom.trim();
    const toPath = newTo.trim();
    if (!fromPath.startsWith('/') || !toPath) {
      onNotify(
        locale === 'fa'
          ? 'مسیر مبدا باید با / شروع شود و مقصد خالی نباشد.'
          : 'Source path must start with / and destination cannot be empty.',
        true
      );
      return;
    }
    updateRedirects([
      ...redirects,
      {
        id: makeId('red'),
        fromPath,
        toPath,
        statusCode: newCode,
        enabled: true,
      },
    ]);
    setNewFrom('');
    setNewTo('');
  };

  const handleExportCsv = () => {
    const header = ['email', 'locale', 'createdAt'].join(',');
    const rows = (payload.newsletterSubscribers || []).map((s) =>
      [csvEscape(s.email), csvEscape(s.locale), csvEscape(s.createdAt)].join(',')
    );
    const blob = new Blob([[header, ...rows].join('\n')], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mok-newsletter-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDeleteSubscriber = async (id: string) => {
    try {
      const next = await api.deleteSubscriber(id);
      onPayload(next);
      onNotify(locale === 'fa' ? 'مشترک حذف شد.' : 'Subscriber removed.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Delete failed', true);
    }
  };

  // Live SEO Health Audit
  const imageMedia = draft.media.filter((m) => !m.fileType || m.fileType === 'image');
  const missingAltMedia = imageMedia.filter((m) => !m.alt.fa.trim() || !m.alt.en.trim());
  const titleLenFa = draft.seo.siteTitle.fa.trim().length;
  const titleLenEn = draft.seo.siteTitle.en.trim().length;
  const descLenFa = draft.seo.metaDescription.fa.trim().length;
  const descLenEn = draft.seo.metaDescription.en.trim().length;
  const slugCounts = new Map<string, number>();
  for (const n of draft.news) {
    slugCounts.set(n.slug, (slugCounts.get(n.slug) || 0) + 1);
  }
  const duplicateSlugs = [...slugCounts.entries()].filter(([, count]) => count > 1).map(([slug]) => slug);
  const missingNewsImages = draft.news.filter((n) => !n.featuredImage.trim());

  const auditChecks = [
    {
      label: locale === 'fa' ? 'طول عنوان سئو (فارسی)' : 'SEO Site Title Length (FA)',
      ok: titleLenFa >= 35 && titleLenFa <= 65,
      detail: `${titleLenFa} chars (ideal 35–65)`,
    },
    {
      label: locale === 'fa' ? 'طول عنوان سئو (انگلیسی)' : 'SEO Site Title Length (EN)',
      ok: titleLenEn >= 35 && titleLenEn <= 65,
      detail: `${titleLenEn} chars (ideal 35–65)`,
    },
    {
      label: locale === 'fa' ? 'طول توضیحات متا (فارسی)' : 'Meta Description Length (FA)',
      ok: descLenFa >= 110 && descLenFa <= 160,
      detail: `${descLenFa} chars (ideal 110–160)`,
    },
    {
      label: locale === 'fa' ? 'طول توضیحات متا (انگلیسی)' : 'Meta Description Length (EN)',
      ok: descLenEn >= 110 && descLenEn <= 160,
      detail: `${descLenEn} chars (ideal 110–160)`,
    },
    {
      label: locale === 'fa' ? 'متن جایگزین (Alt) تصاویر' : 'Image Media Alt Text',
      ok: missingAltMedia.length === 0,
      detail:
        missingAltMedia.length === 0
          ? locale === 'fa'
            ? 'تمام تصاویر دارای متن Alt هستند'
            : 'All images have bilingual alt text'
          : locale === 'fa'
            ? `${missingAltMedia.length} تصویر فاقد Alt دوزبانه`
            : `${missingAltMedia.length} image(s) missing FA or EN alt text`,
    },
    {
      label: locale === 'fa' ? 'تکراری نبودن Slug اخبار' : 'Unique News Slugs',
      ok: duplicateSlugs.length === 0,
      detail:
        duplicateSlugs.length === 0
          ? locale === 'fa'
            ? 'همه آدرس‌های خبری یکتا هستند'
            : 'All article slugs are unique'
          : `${locale === 'fa' ? 'تکراری:' : 'Duplicates:'} ${duplicateSlugs.join(', ')}`,
    },
    {
      label: locale === 'fa' ? 'تصویر شاخص مقالات' : 'News Featured Images',
      ok: missingNewsImages.length === 0,
      detail:
        missingNewsImages.length === 0
          ? locale === 'fa'
            ? 'همه اخبار تصویر شاخص دارند'
            : 'All articles have featured images'
          : locale === 'fa'
            ? `${missingNewsImages.length} مقاله بدون تصویر شاخص`
            : `${missingNewsImages.length} article(s) missing featured image`,
    },
    {
      label: locale === 'fa' ? 'نقشه سایت و نمایه شدن' : 'Sitemap & Indexing',
      ok: Boolean(draft.seo.sitemapEnabled && !draft.seo.noIndex),
      detail: `sitemap=${draft.seo.sitemapEnabled ? 'on' : 'off'} · noIndex=${draft.seo.noIndex ? 'on' : 'off'}`,
    },
  ];

  const subscribers = payload.newsletterSubscribers || [];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold tracking-tight">
          {locale === 'fa' ? 'بازاریابی، خبرنامه، ریدایرکت‌ها و ممیزی سئو' : 'Marketing, Redirects & SEO Audit'}
        </h2>
        <p className="text-xs text-slate-500 mt-1">
          {locale === 'fa'
            ? 'مدیریت نوار اعلان بالای سایت، مشترکین خبرنامه، تغییر مسیرهای ۳۰۱/۳۰۲ و سلامت سئو.'
            : 'Control the top announcement banner, newsletter subscribers, 301/302 URL redirects, and live SEO checks.'}
        </p>
      </div>

      {/* Announcement Banner + Newsletter Toggle */}
      <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-sm font-semibold flex items-center gap-2">
            <Megaphone className="w-4 h-4 text-[#B88E38]" />
            <span>{locale === 'fa' ? 'نوار اعلان سراسری بالای سایت' : 'Announcement Banner'}</span>
          </h3>
          <div className="flex flex-wrap items-center gap-5 text-xs">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={banner.enabled}
                onChange={(e) => updateBanner({ enabled: e.target.checked })}
              />
              <span>{locale === 'fa' ? 'نمایش نوار اعلان' : 'Banner Enabled'}</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={draft.settings.newsletterEnabled !== false}
                onChange={(e) =>
                  onUpdateDraft({
                    ...draft,
                    settings: { ...draft.settings, newsletterEnabled: e.target.checked },
                  })
                }
              />
              <span>{locale === 'fa' ? 'فرم خبرنامه فوتر فعال' : 'Footer Newsletter Enabled'}</span>
            </label>
          </div>
        </div>

        <LocalizedField
          label={locale === 'fa' ? 'متن اعلان' : 'Announcement Text'}
          value={banner.text}
          onChange={(next) => updateBanner({ text: next })}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <LocalizedField
            label={locale === 'fa' ? 'متن دکمه / لینک' : 'CTA Label'}
            value={banner.ctaLabel}
            onChange={(next) => updateBanner({ ctaLabel: next })}
          />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
            <label className="sm:col-span-1 text-xs space-y-1 block">
              <span className="text-slate-500">URL</span>
              <input
                type="text"
                dir="ltr"
                value={banner.ctaUrl}
                onChange={(e) => updateBanner({ ctaUrl: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent text-xs font-mono-tabular"
              />
            </label>
            <label className="text-xs space-y-1 block">
              <span className="text-slate-500">{locale === 'fa' ? 'پس‌زمینه' : 'Background'}</span>
              <input
                type="color"
                value={banner.bgColor || '#B88E38'}
                onChange={(e) => updateBanner({ bgColor: e.target.value })}
                className="w-full h-9 rounded-lg border border-slate-200 cursor-pointer"
              />
            </label>
            <label className="text-xs space-y-1 block">
              <span className="text-slate-500">{locale === 'fa' ? 'رنگ متن' : 'Text'}</span>
              <input
                type="color"
                value={banner.textColor || '#0B172A'}
                onChange={(e) => updateBanner({ textColor: e.target.value })}
                className="w-full h-9 rounded-lg border border-slate-200 cursor-pointer"
              />
            </label>
          </div>
        </div>
      </div>

      {/* Newsletter Subscribers */}
      <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-sm font-semibold">
            {locale === 'fa' ? 'مشترکین خبرنامه' : 'Newsletter Subscribers'} ({subscribers.length})
          </h3>
          <button
            type="button"
            disabled={subscribers.length === 0}
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs disabled:opacity-50 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{locale === 'fa' ? 'خروجی CSV' : 'Export CSV'}</span>
          </button>
        </div>

        {subscribers.length === 0 ? (
          <p className="text-xs text-slate-500 py-6 text-center">
            {locale === 'fa' ? 'هنوز کاربری در خبرنامه عضو نشده است.' : 'No newsletter subscribers yet.'}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                  <th className="py-2.5 px-3 text-start">{locale === 'fa' ? 'ایمیل' : 'Email'}</th>
                  <th className="py-2.5 px-3 text-start">{locale === 'fa' ? 'زبان' : 'Locale'}</th>
                  <th className="py-2.5 px-3 text-start">{locale === 'fa' ? 'تاریخ عضویت' : 'Subscribed'}</th>
                  <th className="py-2.5 px-3 text-end">{locale === 'fa' ? 'حذف' : 'Action'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {subscribers.map((sub) => (
                  <tr key={sub.id}>
                    <td className="py-2.5 px-3 font-mono-tabular">{sub.email}</td>
                    <td className="py-2.5 px-3 uppercase">{sub.locale}</td>
                    <td className="py-2.5 px-3 font-mono-tabular text-slate-500">
                      {sub.createdAt.slice(0, 16).replace('T', ' ')}
                    </td>
                    <td className="py-2.5 px-3 text-end">
                      <button
                        type="button"
                        onClick={() => handleDeleteSubscriber(sub.id)}
                        className="p-1 text-red-500 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* 301/302 Redirect Manager */}
      <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
        <h3 className="text-sm font-semibold flex items-center gap-2">
          <ArrowRightLeft className="w-4 h-4 text-[#B88E38]" />
          <span>{locale === 'fa' ? 'مدیریت ریدایرکت‌های ۳۰۱ / ۳۰۲' : '301 / 302 Redirect Manager'}</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
          <label className="sm:col-span-4 text-xs space-y-1 block">
            <span className="text-slate-500">{locale === 'fa' ? 'مسیر مبدا' : 'From Path'}</span>
            <input
              type="text"
              dir="ltr"
              value={newFrom}
              onChange={(e) => setNewFrom(e.target.value)}
              placeholder="/old-download"
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent text-xs font-mono-tabular"
            />
          </label>
          <label className="sm:col-span-4 text-xs space-y-1 block">
            <span className="text-slate-500">{locale === 'fa' ? 'مسیر یا URL مقصد' : 'To Path / URL'}</span>
            <input
              type="text"
              dir="ltr"
              value={newTo}
              onChange={(e) => setNewTo(e.target.value)}
              placeholder="/download"
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent text-xs font-mono-tabular"
            />
          </label>
          <label className="sm:col-span-2 text-xs space-y-1 block">
            <span className="text-slate-500">{locale === 'fa' ? 'کد' : 'Code'}</span>
            <select
              value={newCode}
              onChange={(e) => setNewCode(Number(e.target.value) as 301 | 302)}
              className="w-full px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-mono-tabular"
            >
              <option value={301}>301</option>
              <option value={302}>302</option>
            </select>
          </label>
          <button
            type="button"
            onClick={handleAddRedirect}
            className="sm:col-span-2 inline-flex items-center justify-center gap-1 py-2 px-3 rounded-lg bg-[#0B172A] text-white text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{locale === 'fa' ? 'افزودن' : 'Add'}</span>
          </button>
        </div>

        {redirects.length === 0 ? (
          <p className="text-xs text-slate-500 py-4 text-center">
            {locale === 'fa' ? 'هنوز ریدایرکتی تعریف نشده است.' : 'No redirect rules configured yet.'}
          </p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {redirects.map((rule) => (
              <div key={rule.id} className="py-3 grid grid-cols-1 sm:grid-cols-12 gap-2 items-center text-xs">
                <input
                  type="text"
                  dir="ltr"
                  value={rule.fromPath}
                  onChange={(e) =>
                    updateRedirects(
                      redirects.map((r) => (r.id === rule.id ? { ...r, fromPath: e.target.value } : r))
                    )
                  }
                  className="sm:col-span-4 px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-transparent font-mono-tabular"
                />
                <input
                  type="text"
                  dir="ltr"
                  value={rule.toPath}
                  onChange={(e) =>
                    updateRedirects(
                      redirects.map((r) => (r.id === rule.id ? { ...r, toPath: e.target.value } : r))
                    )
                  }
                  className="sm:col-span-4 px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-transparent font-mono-tabular"
                />
                <select
                  value={rule.statusCode}
                  onChange={(e) =>
                    updateRedirects(
                      redirects.map((r) =>
                        r.id === rule.id ? { ...r, statusCode: Number(e.target.value) as 301 | 302 } : r
                      )
                    )
                  }
                  className="sm:col-span-1 px-2 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono-tabular"
                >
                  <option value={301}>301</option>
                  <option value={302}>302</option>
                </select>
                <label className="sm:col-span-2 inline-flex items-center gap-1.5 justify-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rule.enabled}
                    onChange={(e) =>
                      updateRedirects(
                        redirects.map((r) => (r.id === rule.id ? { ...r, enabled: e.target.checked } : r))
                      )
                    }
                  />
                  <span>{locale === 'fa' ? 'فعال' : 'Active'}</span>
                </label>
                <div className="sm:col-span-1 text-end">
                  <button
                    type="button"
                    onClick={() => updateRedirects(redirects.filter((r) => r.id !== rule.id))}
                    className="p-1.5 text-red-500 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Live SEO Health Audit */}
      <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
        <h3 className="text-sm font-semibold flex items-center gap-2">
          <SearchCheck className="w-4 h-4 text-[#B88E38]" />
          <span>{locale === 'fa' ? 'ممیزی زنده سلامت سئو' : 'Live SEO Health Audit'}</span>
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {auditChecks.map((check) => (
            <div
              key={check.label}
              className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 flex items-start gap-3 text-xs"
            >
              {check.ok ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
              )}
              <div className="min-w-0">
                <p className="font-semibold">{check.label}</p>
                <p className="text-slate-500 mt-0.5 font-mono-tabular break-words">{check.detail}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
