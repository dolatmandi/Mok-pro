import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  ChevronDown,
  Copy,
  Download,
  ExternalLink,
  Eye,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Play,
  QrCode,
  Search,
  Share2,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import type { CmsState, Locale, StaticPage, VideoItem } from '../../types/cms';
import { api } from '../../lib/api';
import { formatNumber, safeUrl, t } from '../../lib/utils';
import { MokBrandMark, SafeImage } from '../shared/MokBrandMark';
import { SafeRichText } from '../shared/SafeRichText';

interface CommonPageProps {
  state: CmsState;
  locale: Locale;
  onNavigate: (path: string) => void;
}

export function DownloadPage({ state, locale }: CommonPageProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [showQr, setShowQr] = useState(false);
  const [showVerifyHelp, setShowVerifyHelp] = useState(false);
  const page = state.pages.find((p) => p.slug === 'download');
  const published = state.apks.filter((a) => a.status === 'published');
  const latest = published.find((a) => a.isRecommended) || published[0];
  const previous = published.filter((a) => a.id !== latest?.id);

  const isAndroidDevice =
    typeof navigator !== 'undefined' && /Android/i.test(navigator.userAgent);
  const baseUrl = (state.seo.canonicalUrl || window.location.origin).replace(/\/$/, '');
  const shareUrl = `${baseUrl}/download`;
  const apkDirectUrl = latest?.hasFile
    ? `${window.location.origin}/api/apk/${encodeURIComponent(latest.id)}/download`
    : shareUrl;

  useEffect(() => {
    if (!showQr) return;
    QRCode.toDataURL(apkDirectUrl, {
      width: 200,
      margin: 2,
      color: { dark: '#0B172A', light: '#FFFFFF' },
    })
      .then(setQrDataUrl)
      .catch(() => setQrDataUrl(''));
  }, [showQr, apkDirectUrl]);

  const copyHash = async (id: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // ignore clipboard restrictions
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16 space-y-12 sm:space-y-14">
      <div className="space-y-3 max-w-2xl">
        <p className="mok-eyebrow">
          {state.settings.appPackageName || 'ir.mokplus.android'}
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight mok-headline">
          {t(page?.title, locale, locale === 'fa' ? 'دانلود اپلیکیشن اندروید MOKPRO' : 'Download MOKPRO for Android')}
        </h1>
        <p className="text-base opacity-75 mok-body">
          {t(page?.subtitle, locale)}
        </p>
      </div>

      {latest ? (
        <div className="mok-card p-6 sm:p-10 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <MokBrandMark logoUrl={state.settings.logoUrl} size={56} />
              <div className="space-y-1">
                <h2 className="text-2xl font-bold tracking-tight mok-headline">
                  {state.settings.siteName} Android
                </h2>
                <p className="text-sm opacity-70 tabular-nums">
                  {locale === 'fa' ? `نسخه ${latest.version}` : `Version ${latest.version}`} ·{' '}
                  {locale === 'fa' ? `کد ${latest.versionCode}` : `Build ${latest.versionCode}`} ·{' '}
                  {latest.minAndroid}
                </p>
              </div>
            </div>

            {latest.hasFile ? (
              <a
                href={`/api/apk/${encodeURIComponent(latest.id)}/download`}
                className="mok-btn-accent h-12 px-7 text-sm"
              >
                <Download className="w-4 h-4" />
                <span>{locale === 'fa' ? `دانلود مستقیم (${latest.fileSize})` : `Download APK (${latest.fileSize})`}</span>
              </a>
            ) : (
              <div className="mok-surface-subtle px-5 py-3 text-xs leading-6 text-center max-w-xs opacity-80">
                {locale === 'fa'
                  ? 'فایل APK این نسخه هنوز در پنل مدیریت بارگذاری نشده است.'
                  : 'APK binary awaiting upload in Admin APK Manager.'}
              </div>
            )}
          </div>

          <div
            className="grid grid-cols-2 sm:grid-cols-4 gap-6 pt-6 border-t"
            style={{ borderColor: 'var(--mok-border)' }}
          >
            <div>
              <p className="text-xs opacity-60">{locale === 'fa' ? 'آخرین نسخه' : 'Latest Version'}</p>
              <p className="text-lg font-semibold mt-1 font-mono-tabular">{latest.version}</p>
            </div>
            <div>
              <p className="text-xs opacity-60">{locale === 'fa' ? 'حجم فایل' : 'File Size'}</p>
              <p className="text-lg font-semibold mt-1 font-mono-tabular">{latest.fileSize}</p>
            </div>
            <div>
              <p className="text-xs opacity-60">{locale === 'fa' ? 'تاریخ انتشار' : 'Release Date'}</p>
              <p className="text-lg font-semibold mt-1 font-mono-tabular">{latest.releaseDate}</p>
            </div>
            <div>
              <p className="text-xs opacity-60">{locale === 'fa' ? 'تعداد دانلود' : 'Downloads'}</p>
              <p className="text-lg font-semibold mt-1 font-mono-tabular">{formatNumber(latest.downloadCount, locale)}</p>
            </div>
          </div>

          {latest.sha256 && (
            <div className="mok-surface-subtle p-4 sm:p-5 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-medium opacity-75 flex items-center gap-1.5 mb-1">
                    <ShieldCheck className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--mok-accent)' }} />
                    <span>SHA-256 Checksum</span>
                  </p>
                  <p dir="ltr" className="text-xs font-mono-tabular break-all opacity-85 text-start">
                    {latest.sha256}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    aria-expanded={showVerifyHelp}
                    onClick={() => setShowVerifyHelp((v) => !v)}
                    className="mok-btn-secondary h-9 px-3 text-xs font-medium"
                  >
                    {locale === 'fa' ? 'راهنمای بررسی' : 'How to verify'}
                  </button>
                  <button
                    type="button"
                    onClick={() => copyHash(latest.id, latest.sha256)}
                    className="mok-btn-secondary h-9 px-3 text-xs font-medium"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>
                      {copiedId === latest.id
                        ? locale === 'fa'
                          ? 'کپی شد'
                          : 'Copied'
                        : locale === 'fa'
                          ? 'کپی'
                          : 'Copy'}
                    </span>
                  </button>
                </div>
              </div>
              {showVerifyHelp && (
                <div
                  className="pt-3 border-t text-xs space-y-2 opacity-80"
                  style={{ borderColor: 'var(--mok-border)' }}
                >
                  <p>
                    {locale === 'fa'
                      ? 'برای اطمینان از اصالت فایل، خروجی دستورات زیر را با مقدار بالا مقایسه کنید:'
                      : 'Verify file integrity by comparing the output of these commands against the hash above:'}
                  </p>
                  <pre dir="ltr" className="p-3 rounded-lg bg-black/5 dark:bg-white/5 overflow-x-auto font-mono-tabular text-[11px] leading-relaxed">
{`Linux/macOS: sha256sum MOK-v${latest.version}.apk
Windows PS:  Get-FileHash MOK-v${latest.version}.apk -Algorithm SHA256`}
                  </pre>
                </div>
              )}
            </div>
          )}

          {/* Device hint, QR Code & Share controls */}
          <div
            className="pt-5 border-t flex flex-wrap items-center justify-between gap-4 text-xs"
            style={{ borderColor: 'var(--mok-border)' }}
          >
            <div className="flex items-center gap-2 opacity-75">
              <Smartphone className="w-4 h-4 shrink-0" style={{ color: 'var(--mok-accent)' }} />
              <span>
                {isAndroidDevice
                  ? locale === 'fa'
                    ? 'دستگاه اندروید شناسایی شد — فایل APK به‌صورت مستقیم قابل نصب است.'
                    : 'Android device detected — ready for direct APK installation.'
                  : locale === 'fa'
                    ? 'برای نصب سریع روی گوشی، کد QR را اسکن کنید.'
                    : 'Scanning the QR code opens this release directly on your Android phone.'}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                aria-expanded={showQr}
                onClick={() => setShowQr((v) => !v)}
                className="mok-btn-secondary h-9 px-3 text-xs font-medium"
              >
                <QrCode className="w-3.5 h-3.5" />
                <span>{showQr ? (locale === 'fa' ? 'بستن QR' : 'Hide QR') : locale === 'fa' ? 'کد QR' : 'QR Code'}</span>
              </button>
              <button
                type="button"
                onClick={() => copyHash('share', shareUrl)}
                className="mok-btn-secondary h-9 px-3 text-xs font-medium"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>{copiedId === 'share' ? (locale === 'fa' ? 'لینک کپی شد' : 'Link copied') : locale === 'fa' ? 'کپی لینک' : 'Copy link'}</span>
              </button>
              <a
                href={`https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(`MOK Android v${latest.version}`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mok-btn-secondary h-9 px-3 text-xs font-medium"
              >
                Telegram
              </a>
              <a
                href={`https://wa.me/?text=${encodeURIComponent(`MOK Android v${latest.version} — ${shareUrl}`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mok-btn-secondary h-9 px-3 text-xs font-medium"
              >
                WhatsApp
              </a>
            </div>
          </div>

          {showQr && qrDataUrl && (
            <div className="mok-dropdown-panel flex flex-col items-center gap-2.5 pt-2">
              <img
                src={qrDataUrl}
                alt="APK download QR code"
                className="w-44 h-44 rounded-xl border bg-white p-2.5"
                style={{ borderColor: 'var(--mok-border)', boxShadow: 'var(--mok-shadow-sm)' }}
              />
              <p className="text-xs opacity-65">
                {locale === 'fa' ? 'اسکن با دوربین گوشی اندروید' : 'Scan with your Android camera'}
              </p>
            </div>
          )}

          <div className="space-y-2 pt-2">
            <h3 className="text-base font-semibold">
              {locale === 'fa' ? 'یادداشت انتشار و تغییرات' : 'Release Notes'}
            </h3>
            <p className="text-sm mok-body opacity-80 whitespace-pre-line">
              {t(latest.releaseNotes, locale)}
            </p>
          </div>
        </div>
      ) : (
        <div className="mok-card p-10 text-center text-sm opacity-75">
          {locale === 'fa' ? 'در حال حاضر نسخه منتشرشده‌ای وجود ندارد.' : 'No APK release is currently published.'}
        </div>
      )}

      {page && page.blocks.length > 0 && (
        <div className="pt-2">
          <SafeRichText blocks={page.blocks} locale={locale} />
        </div>
      )}

      {state.settings.allowPreviousApks && previous.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-xl font-bold tracking-tight">
            {locale === 'fa' ? 'آرشیو نسخه‌های قبلی' : 'Previous Versions'}
          </h2>
          <div className="mok-card overflow-x-auto">
            <table className="mok-table">
              <thead>
                <tr>
                  <th className="text-start">{locale === 'fa' ? 'نسخه' : 'Version'}</th>
                  <th className="text-start">{locale === 'fa' ? 'تاریخ' : 'Date'}</th>
                  <th className="text-start">{locale === 'fa' ? 'حجم' : 'Size'}</th>
                  <th className="text-start">{locale === 'fa' ? 'اندروید' : 'Android'}</th>
                  <th className="text-end">{locale === 'fa' ? 'دریافت' : 'Action'}</th>
                </tr>
              </thead>
              <tbody>
                {previous.map((apk) => (
                  <tr key={apk.id} className="transition-colors hover:bg-[var(--mok-surface-subtle)]">
                    <td className="font-mono-tabular font-medium">v{apk.version}</td>
                    <td className="font-mono-tabular opacity-75">{apk.releaseDate}</td>
                    <td className="font-mono-tabular opacity-75">{apk.fileSize}</td>
                    <td className="opacity-75">{apk.minAndroid}</td>
                    <td className="text-end">
                      {apk.hasFile ? (
                        <a
                          href={`/api/apk/${encodeURIComponent(apk.id)}/download`}
                          className="text-xs font-semibold underline underline-offset-4 hover:opacity-80 transition-opacity rounded-xs"
                          style={{ color: 'var(--mok-accent)' }}
                        >
                          {locale === 'fa' ? 'دانلود' : 'Download'}
                        </a>
                      ) : (
                        <span className="text-xs opacity-50">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export function AboutPage({ state, locale }: CommonPageProps) {
  const page = state.pages.find((p) => p.slug === 'about');
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-10">
      <div className="space-y-3 max-w-3xl">
        <p className="mok-eyebrow">MOKPRO · Music Organizations of Kermanshah</p>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight mok-headline">
          {t(page?.title, locale, locale === 'fa' ? 'درباره MOKPRO' : 'About MOKPRO')}
        </h1>
        <p className="text-base opacity-75 leading-7">{t(page?.subtitle, locale)}</p>
      </div>
      {page?.heroImage && (
        <div
          className="overflow-hidden border"
          style={{
            borderRadius: 'var(--mok-radius-lg)',
            borderColor: 'var(--mok-border)',
            boxShadow: 'var(--mok-shadow-md)',
          }}
        >
          <SafeImage
            src={page.heroImage}
            alt={t(page.title, locale)}
            objectPosition={page.imagePosition}
            className="w-full max-h-[460px] object-cover"
          />
        </div>
      )}
      {page && <SafeRichText blocks={page.blocks} locale={locale} />}
    </div>
  );
}

export function CustomPageView({
  state,
  locale,
  page,
  onNavigate,
}: CommonPageProps & { page: StaticPage }) {
  const layout = page.layout || 'default';
  const containerClass =
    layout === 'wide'
      ? 'mok-container'
      : 'max-w-5xl mx-auto px-4 sm:px-6 lg:px-8';

  if (layout === 'split') {
    return (
      <div className="mok-container py-14 sm:py-16 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-4">
            <p className="mok-eyebrow">{state.settings.siteName || 'MOKPRO'}</p>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight mok-headline">
              {t(page.title, locale)}
            </h1>
            {t(page.subtitle, locale) && (
              <p className="text-base opacity-80 mok-body">{t(page.subtitle, locale)}</p>
            )}
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('/contact')}
                className="mok-btn-accent h-11 px-5 text-sm"
              >
                {locale === 'fa' ? 'ارتباط با دبیرخانه' : 'Contact Us'}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/')}
                className="mok-btn-secondary h-11 px-5 text-sm"
              >
                {locale === 'fa' ? 'بازگشت به خانه' : 'Back Home'}
              </button>
            </div>
          </div>
          {page.heroImage && (
            <div
              className="lg:col-span-6 overflow-hidden border"
              style={{
                borderRadius: 'var(--mok-radius-lg)',
                borderColor: 'var(--mok-border)',
                boxShadow: 'var(--mok-shadow-md)',
              }}
            >
              <SafeImage
                src={page.heroImage}
                alt={t(page.title, locale)}
                objectPosition={page.imagePosition}
                className="w-full h-72 sm:h-96 object-cover"
              />
            </div>
          )}
        </div>
        <SafeRichText blocks={page.blocks} locale={locale} />
      </div>
    );
  }

  return (
    <div className={`${containerClass} py-14 sm:py-16 space-y-10`}>
      <div className="space-y-3 max-w-3xl">
        <p className="mok-eyebrow">{state.settings.siteName || 'MOKPRO'}</p>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight mok-headline">
          {t(page.title, locale)}
        </h1>
        {t(page.subtitle, locale) && (
          <p className="text-base opacity-80 mok-body">{t(page.subtitle, locale)}</p>
        )}
      </div>
      {page.heroImage && (
        <div
          className="overflow-hidden border"
          style={{
            borderRadius: 'var(--mok-radius-lg)',
            borderColor: 'var(--mok-border)',
            boxShadow: 'var(--mok-shadow-md)',
          }}
        >
          <SafeImage
            src={page.heroImage}
            alt={t(page.title, locale)}
            objectPosition={page.imagePosition}
            className="w-full max-h-[460px] object-cover"
          />
        </div>
      )}
      <SafeRichText blocks={page.blocks} locale={locale} />
    </div>
  );
}

export function VideosPage({
  state,
  locale,
  onPlayVideo,
}: CommonPageProps & { onPlayVideo: (video: VideoItem) => void }) {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedCollection, setSelectedCollection] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const published = [...state.videos]
    .filter((v) => v.status === 'published')
    .sort((a, b) => a.order - b.order);

  const featuredVideos = published.filter((v) => v.featured);
  const categories = Array.from(new Set(published.map((v) => t(v.category, locale)))).filter(Boolean);
  const collections = Array.from(new Set(published.map((v) => v.collection))).filter(Boolean);

  const q = searchQuery.trim().toLowerCase();
  const filtered = published.filter((v) => {
    const matchCat = selectedCategory === 'all' || t(v.category, locale) === selectedCategory;
    const matchCol = selectedCollection === 'all' || v.collection === selectedCollection;
    const matchSearch =
      !q ||
      v.title.fa.toLowerCase().includes(q) ||
      v.title.en.toLowerCase().includes(q) ||
      v.description.fa.toLowerCase().includes(q) ||
      v.description.en.toLowerCase().includes(q) ||
      v.tags.some((tg) => tg.toLowerCase().includes(q));
    return matchCat && matchCol && matchSearch;
  });

  return (
    <div className="mok-container py-14 sm:py-16 space-y-10">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight mok-headline">
            {locale === 'fa' ? 'گالری ویدیوها' : 'Video Gallery'}
          </h1>
          <p className="text-base opacity-75 mok-body">
            {locale === 'fa'
              ? 'مجموعه ویدیوهای معرفی، آموزش موسیقی و راهنمای استفاده از اپلیکیشن MOK.'
              : 'Educational sessions, platform walkthroughs, and curated music videos.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 sm:flex-none min-w-[210px]">
            <Search className="w-4 h-4 absolute top-1/2 -translate-y-1/2 start-3 opacity-50 pointer-events-none" />
            <input
              type="search"
              aria-label={locale === 'fa' ? 'جستجو در ویدیوها' : 'Search videos'}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={locale === 'fa' ? 'جستجو در ویدیوها...' : 'Search videos...'}
              className="mok-input ps-9 pe-3"
            />
          </div>
          {collections.length > 1 && (
            <select
              aria-label={locale === 'fa' ? 'فیلتر مجموعه' : 'Filter collection'}
              value={selectedCollection}
              onChange={(e) => setSelectedCollection(e.target.value)}
              className="mok-select w-auto min-w-[160px]"
            >
              <option value="all">{locale === 'fa' ? 'همه مجموعه‌ها' : 'All Collections'}</option>
              {collections.map((col) => (
                <option key={col} value={col}>
                  {col}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {featuredVideos.length > 0 && !q && selectedCategory === 'all' && selectedCollection === 'all' && (
        <div className="mok-card overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <button
            type="button"
            onClick={() => onPlayVideo(featuredVideos[0])}
            className="lg:col-span-7 relative aspect-video lg:aspect-auto min-h-[280px] bg-slate-900 group cursor-pointer overflow-hidden"
          >
            <SafeImage
              src={featuredVideos[0].thumbnailUrl}
              alt={t(featuredVideos[0].title, locale)}
              className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-[#05091B]/45 flex items-center justify-center">
              <span className="w-14 h-14 rounded-full bg-[#7138F5] text-white flex items-center justify-center shadow-lg transition-transform duration-200 ease-out group-hover:scale-110 group-hover:bg-[#963BFF]">
                <Play className="w-6 h-6 fill-current ms-0.5" />
              </span>
            </div>
          </button>
          <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-center space-y-4">
            <p className="mok-eyebrow">
              {locale === 'fa' ? 'ویدیوی برگزیده' : 'Featured Video'}
            </p>
            <h2 className="text-2xl font-bold leading-snug mok-headline">{t(featuredVideos[0].title, locale)}</h2>
            <p className="text-sm opacity-75 mok-body">{t(featuredVideos[0].description, locale)}</p>
            <div className="text-xs opacity-60 tabular-nums">
              {t(featuredVideos[0].category, locale)} · {featuredVideos[0].duration}
            </div>
            <button
              type="button"
              onClick={() => onPlayVideo(featuredVideos[0])}
              className="mok-btn-primary w-fit h-10 px-5 text-xs"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>{locale === 'fa' ? 'پخش ویدیو' : 'Watch Now'}</span>
            </button>
          </div>
        </div>
      )}

      {categories.length > 0 && (
        <div className="mok-segmented" role="tablist" aria-label={locale === 'fa' ? 'دسته‌بندی ویدیوها' : 'Video categories'}>
          <button
            type="button"
            role="tab"
            aria-selected={selectedCategory === 'all'}
            data-active={selectedCategory === 'all'}
            onClick={() => setSelectedCategory('all')}
            className="mok-segmented-btn"
          >
            {locale === 'fa' ? 'همه' : 'All'}
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={selectedCategory === cat}
              data-active={selectedCategory === cat}
              onClick={() => setSelectedCategory(cat)}
              className="mok-segmented-btn"
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="mok-card p-12 text-center text-sm opacity-75">
          {locale === 'fa' ? 'ویدیویی با این فیلتر یافت نشد.' : 'No videos match your filter.'}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((video) => (
            <button
              key={video.id}
              type="button"
              onClick={() => onPlayVideo(video)}
              className="mok-card-interactive overflow-hidden text-start group cursor-pointer flex flex-col"
            >
              <div className="relative aspect-video overflow-hidden bg-slate-900">
                <SafeImage
                  src={video.thumbnailUrl}
                  alt={t(video.title, locale)}
                  className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#05091B]/80 via-[#05091B]/20 to-transparent flex items-center justify-center">
                  <span className="w-12 h-12 rounded-full bg-[#7138F5] text-white flex items-center justify-center shadow-lg transition-transform duration-200 ease-out group-hover:scale-110 group-hover:bg-[#963BFF]">
                    <Play className="w-5 h-5 fill-current ms-0.5" />
                  </span>
                </div>
              </div>
              <div className="p-5 sm:p-6 space-y-2 flex-1 flex flex-col">
                <div className="text-xs opacity-60 flex items-center gap-2 tabular-nums">
                  <span>{t(video.category, locale)}</span>
                  <span aria-hidden="true">·</span>
                  <span>{video.duration}</span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1">
                    <Eye className="w-3 h-3" />
                    {formatNumber(video.viewCount || 0, locale)}
                  </span>
                </div>
                <h2 className="text-base font-semibold leading-snug">{t(video.title, locale)}</h2>
                <p className="text-sm opacity-75 line-clamp-2 mok-body">{t(video.description, locale)}</p>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function FaqPage({ state, locale }: CommonPageProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [openId, setOpenId] = useState<string | null>(null);
  const published = [...state.faqs]
    .filter((f) => f.status === 'published')
    .sort((a, b) => a.order - b.order);

  const categories = Array.from(new Set(published.map((f) => t(f.category, locale)))).filter(Boolean);
  const filtered =
    selectedCategory === 'all'
      ? published
      : published.filter((f) => t(f.category, locale) === selectedCategory);

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-10">
      <div className="space-y-3 text-center">
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight mok-headline">
          {locale === 'fa' ? 'پرسش‌های متداول' : 'Frequently Asked Questions'}
        </h1>
        <p className="text-base opacity-75">
          {locale === 'fa'
            ? 'پاسخ سوالات پرتکرار درباره دانلود، نصب و استفاده از اپلیکیشن MOK.'
            : 'Answers to common questions about installing, updating, and using MOK.'}
        </p>
      </div>

      {categories.length > 0 && (
        <div className="flex justify-center">
          <div className="mok-segmented" role="tablist" aria-label={locale === 'fa' ? 'دسته‌بندی پرسش‌ها' : 'FAQ categories'}>
            <button
              type="button"
              role="tab"
              aria-selected={selectedCategory === 'all'}
              data-active={selectedCategory === 'all'}
              onClick={() => setSelectedCategory('all')}
              className="mok-segmented-btn"
            >
              {locale === 'fa' ? 'همه' : 'All'}
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={selectedCategory === cat}
                data-active={selectedCategory === cat}
                onClick={() => setSelectedCategory(cat)}
                className="mok-segmented-btn"
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="divide-y border-y" style={{ borderColor: 'var(--mok-border)' }}>
        {filtered.map((faq) => {
          const isOpen = openId === faq.id;
          const panelId = `faq-panel-${faq.id}`;
          return (
            <div key={faq.id}>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenId(isOpen ? null : faq.id)}
                className="w-full py-5 px-1 flex items-center justify-between gap-4 text-start cursor-pointer transition-colors hover:opacity-90 rounded-xs"
              >
                <div className="space-y-1">
                  <p className="text-xs opacity-55">{t(faq.category, locale)}</p>
                  <p className="text-base font-medium leading-snug">{t(faq.question, locale)}</p>
                </div>
                <ChevronDown className={`w-4 h-4 shrink-0 opacity-70 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
              </button>
              {isOpen && (
                <div id={panelId} className="pb-5 px-1 text-sm mok-body opacity-80">
                  {t(faq.answer, locale)}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function NewsListPage({ state, locale, onNavigate }: CommonPageProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const published = state.news.filter((n) => n.status === 'published');
  const categories = Array.from(new Set(published.map((n) => t(n.category, locale)))).filter(Boolean);
  const filtered =
    selectedCategory === 'all'
      ? published
      : published.filter((n) => t(n.category, locale) === selectedCategory);

  return (
    <div className="mok-container py-14 sm:py-16 space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight mok-headline">
            {locale === 'fa' ? 'اخبار و اطلاعیه‌ها' : 'News & Announcements'}
          </h1>
          <p className="text-base opacity-75 mok-body">
            {locale === 'fa' ? 'تازه‌ترین گزارش‌ها و تغییرات رسمی پلتفرم MOK.' : 'Latest releases and official updates from MOK.'}
          </p>
        </div>

        {categories.length > 0 && (
          <div className="mok-segmented" role="tablist" aria-label={locale === 'fa' ? 'دسته‌بندی اخبار' : 'News categories'}>
            <button
              type="button"
              role="tab"
              aria-selected={selectedCategory === 'all'}
              data-active={selectedCategory === 'all'}
              onClick={() => setSelectedCategory('all')}
              className="mok-segmented-btn"
            >
              {locale === 'fa' ? 'همه' : 'All'}
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={selectedCategory === cat}
                data-active={selectedCategory === cat}
                onClick={() => setSelectedCategory(cat)}
                className="mok-segmented-btn"
              >
                {cat}
              </button>
            ))}
          </div>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="mok-card p-12 text-center text-sm opacity-75">
          {locale === 'fa' ? 'مطلبی منتشر نشده است.' : 'No announcements published yet.'}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((article) => (
            <article
              key={article.id}
              role="link"
              tabIndex={0}
              onClick={() => onNavigate(`/news/${article.slug}`)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onNavigate(`/news/${article.slug}`);
                }
              }}
              className="mok-card-interactive overflow-hidden cursor-pointer flex flex-col group"
            >
              <div className="aspect-[4/3] overflow-hidden">
                <SafeImage
                  src={article.featuredImage}
                  alt={t(article.title, locale)}
                  className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-105"
                />
              </div>
              <div className="p-5 sm:p-6 space-y-2.5 flex-1 flex flex-col">
                <div className="text-xs opacity-60 flex items-center gap-2 tabular-nums">
                  <span>{t(article.category, locale)}</span>
                  <span aria-hidden="true">·</span>
                  <span>{article.publishedAt}</span>
                </div>
                <h2 className="text-lg font-semibold leading-snug">{t(article.title, locale)}</h2>
                <p className="text-sm opacity-75 mok-body line-clamp-3">{t(article.excerpt, locale)}</p>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export function NewsDetailPage({
  state,
  locale,
  slug,
  onNavigate,
  bookmarkedNewsIds = [],
  onToggleBookmarkNews,
}: CommonPageProps & {
  slug: string;
  bookmarkedNewsIds?: string[];
  onToggleBookmarkNews?: (newsId: string) => void;
}) {
  const [progress, setProgress] = useState(0);
  const [copied, setCopied] = useState(false);
  const article = state.news.find((n) => n.slug === slug && n.status === 'published');
  const BackIcon = locale === 'fa' ? ArrowRight : ArrowLeft;

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const total = doc.scrollHeight - doc.clientHeight;
      if (total <= 0) {
        setProgress(100);
        return;
      }
      setProgress(Math.min(100, Math.max(0, Math.round((window.scrollY / total) * 100))));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [slug]);

  if (!article) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center space-y-4">
        <h1 className="text-2xl font-bold">{locale === 'fa' ? 'مطلب یافت نشد' : 'Article not found'}</h1>
        <button
          type="button"
          onClick={() => onNavigate('/news')}
          className="mok-btn-primary px-5 py-2.5 text-sm font-semibold cursor-pointer"
        >
          {locale === 'fa' ? 'بازگشت به اخبار' : 'Back to News'}
        </button>
      </div>
    );
  }

  const isSaved = bookmarkedNewsIds.includes(article.id);
  const related = state.news
    .filter((n) => n.status === 'published' && n.id !== article.id)
    .slice(0, 3);
  const shareUrl = `${(state.seo.canonicalUrl || window.location.origin).replace(/\/$/, '')}/news/${article.slug}`;

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <>
      <div className="fixed top-16 inset-x-0 h-[2px] z-40 bg-transparent pointer-events-none">
        <div
          className="h-full transition-[width] duration-100"
          style={{ width: `${progress}%`, backgroundColor: 'var(--mok-accent)' }}
        />
      </div>

      <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => onNavigate('/news')}
            className="mok-btn-ghost h-9 px-2.5 text-sm opacity-80 hover:opacity-100"
          >
            <BackIcon className="w-4 h-4" />
            <span>{locale === 'fa' ? 'بازگشت به آرشیو اخبار' : 'Back to News'}</span>
          </button>

          <div className="flex items-center gap-2 text-xs">
            {onToggleBookmarkNews && (
              <button
                type="button"
                onClick={() => onToggleBookmarkNews(article.id)}
                className="mok-btn-secondary h-9 px-3 text-xs font-medium"
                style={{
                  color: isSaved ? 'var(--mok-accent)' : undefined,
                  borderColor: isSaved ? 'var(--mok-accent)' : undefined,
                }}
              >
                <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} />
                <span>{isSaved ? (locale === 'fa' ? 'ذخیره شد' : 'Saved') : locale === 'fa' ? 'ذخیره' : 'Save'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={copyLink}
              className="mok-btn-secondary h-9 px-3 text-xs font-medium"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>{copied ? (locale === 'fa' ? 'کپی شد' : 'Copied') : locale === 'fa' ? 'اشتراک‌گذاری' : 'Share'}</span>
            </button>
          </div>
        </div>

        <div className="space-y-3">
          <div className="text-xs opacity-65 flex items-center gap-2 tabular-nums">
            <span>{t(article.category, locale)}</span>
            <span aria-hidden="true">·</span>
            <span>{article.publishedAt}</span>
            <span aria-hidden="true">·</span>
            <span>{article.author}</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight mok-headline">
            {t(article.title, locale)}
          </h1>
          <p className="text-base opacity-80 mok-body">{t(article.excerpt, locale)}</p>
        </div>

        {article.featuredImage && (
          <div
            className="overflow-hidden border"
            style={{
              borderRadius: 'var(--mok-radius-lg)',
              borderColor: 'var(--mok-border)',
              boxShadow: 'var(--mok-shadow-sm)',
            }}
          >
            <SafeImage
              src={article.featuredImage}
              alt={t(article.title, locale)}
              className="w-full max-h-[480px] object-cover"
            />
          </div>
        )}

        <SafeRichText blocks={article.blocks} locale={locale} />

        {related.length > 0 && (
          <div className="pt-10 mt-10 border-t space-y-5" style={{ borderColor: 'var(--mok-border)' }}>
            <h2 className="text-xl font-bold mok-headline">
              {locale === 'fa' ? 'مطالب مرتبط' : 'Related Articles'}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {related.map((rel) => (
                <button
                  key={rel.id}
                  type="button"
                  onClick={() => onNavigate(`/news/${rel.slug}`)}
                  className="mok-card-interactive overflow-hidden text-start cursor-pointer group"
                >
                  <div className="aspect-[4/3] overflow-hidden">
                    <SafeImage
                      src={rel.featuredImage}
                      alt={t(rel.title, locale)}
                      className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-105"
                    />
                  </div>
                  <div className="p-4 space-y-1.5">
                    <p className="text-[11px] opacity-60 tabular-nums">{rel.publishedAt}</p>
                    <p className="text-sm font-semibold line-clamp-2 leading-snug">{t(rel.title, locale)}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </article>
    </>
  );
}

export function ContactPage({ state, locale }: CommonPageProps) {
  const page = state.pages.find((p) => p.slug === 'contact');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await api.submitContact({ name, email, subject, message });
      setSubmitted(true);
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send message');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-5 space-y-6">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight mok-headline">
            {t(page?.title, locale, locale === 'fa' ? 'تماس با ما' : 'Contact Us')}
          </h1>
          <p className="text-base opacity-75 leading-7">{t(page?.subtitle, locale)}</p>
          {page && <SafeRichText blocks={page.blocks} locale={locale} />}

          <div className="space-y-4 pt-4 border-t" style={{ borderColor: 'var(--mok-border)' }}>
            {(() => {
              const ci = state.settings.contactInfo;
              const primaryEmail = ci?.primaryEmail || state.footer.contactEmail;
              const supportEmail = ci?.supportEmail;
              const primaryPhone = ci?.primaryPhone || state.footer.contactPhone;
              const secondaryPhone = ci?.secondaryPhone;
              const supportPhone = ci?.supportPhone;
              const address = t(ci?.address, locale) || t(state.footer.contactAddress, locale);
              const cityProvince = t(ci?.cityProvince, locale);
              const whatsappHref = ci?.whatsappNumber
                ? ci.whatsappNumber.startsWith('http')
                  ? ci.whatsappNumber
                  : `https://wa.me/${ci.whatsappNumber.replace(/[^\d]/g, '')}`
                : '';

              return (
                <>
                  {primaryEmail && (
                    <div className="flex items-start gap-3 text-sm">
                      <Mail className="w-4 h-4 mt-1 shrink-0" style={{ color: 'var(--mok-accent)' }} />
                      <div>
                        <p className="text-xs opacity-60">
                          {locale === 'fa' ? 'ایمیل اصلی' : 'Primary Email'}
                        </p>
                        <a
                          dir="ltr"
                          href={`mailto:${primaryEmail}`}
                          className={`font-medium hover:underline ${locale === 'fa' ? 'block text-end' : 'block text-start'}`}
                        >
                          {primaryEmail}
                        </a>
                        {supportEmail && supportEmail !== primaryEmail && (
                          <a
                            dir="ltr"
                            href={`mailto:${supportEmail}`}
                            className={`text-xs opacity-75 hover:underline ${locale === 'fa' ? 'block text-end' : 'block text-start'}`}
                          >
                            {locale === 'fa' ? `پشتیبانی: ${supportEmail}` : `Support: ${supportEmail}`}
                          </a>
                        )}
                      </div>
                    </div>
                  )}

                  {(primaryPhone || secondaryPhone || supportPhone) && (
                    <div className="flex items-start gap-3 text-sm">
                      <Phone className="w-4 h-4 mt-1 shrink-0" style={{ color: 'var(--mok-accent)' }} />
                      <div className="space-y-1">
                        <p className="text-xs opacity-60">{locale === 'fa' ? 'تلفن‌های تماس' : 'Phone Numbers'}</p>
                        {primaryPhone && (
                          <p dir="ltr" className={`tabular-nums font-medium ${locale === 'fa' ? 'text-end' : 'text-start'}`}>
                            <a href={`tel:${primaryPhone.replace(/\s+/g, '')}`} className="hover:underline">
                              {primaryPhone}
                            </a>
                          </p>
                        )}
                        {secondaryPhone && (
                          <p dir="ltr" className={`tabular-nums text-xs opacity-80 ${locale === 'fa' ? 'text-end' : 'text-start'}`}>
                            {secondaryPhone}
                          </p>
                        )}
                        {supportPhone && (
                          <p dir="ltr" className={`tabular-nums text-xs opacity-80 ${locale === 'fa' ? 'text-end' : 'text-start'}`}>
                            {locale === 'fa' ? `پشتیبانی: ${supportPhone}` : `Support: ${supportPhone}`}
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  {whatsappHref && (
                    <div className="flex items-start gap-3 text-sm">
                      <MessageCircle className="w-4 h-4 mt-1 shrink-0" style={{ color: 'var(--mok-accent)' }} />
                      <div>
                        <p className="text-xs opacity-60">{locale === 'fa' ? 'واتساپ' : 'WhatsApp'}</p>
                        <a
                          href={safeUrl(whatsappHref)}
                          target="_blank"
                          rel="noopener noreferrer"
                          dir="ltr"
                          className={`font-medium hover:underline ${locale === 'fa' ? 'block text-end' : 'block text-start'}`}
                        >
                          {ci?.whatsappNumber}
                        </a>
                      </div>
                    </div>
                  )}

                  {(address || cityProvince || ci?.postalCode) && (
                    <div className="flex items-start gap-3 text-sm">
                      <MapPin className="w-4 h-4 mt-1 shrink-0" style={{ color: 'var(--mok-accent)' }} />
                      <div className="space-y-1">
                        <p className="text-xs opacity-60">{locale === 'fa' ? 'نشانی دبیرخانه' : 'Office Address'}</p>
                        {address && <p className="font-medium mok-body">{address}</p>}
                        {(cityProvince || ci?.postalCode) && (
                          <p className="text-xs opacity-75">
                            {[cityProvince, ci?.postalCode ? `${locale === 'fa' ? 'کد پستی:' : 'Postal:'} ${ci.postalCode}` : '']
                              .filter(Boolean)
                              .join(' · ')}
                          </p>
                        )}
                        {ci?.googleMapsUrl && (
                          <a
                            href={safeUrl(ci.googleMapsUrl)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-medium hover:underline pt-1"
                            style={{ color: 'var(--mok-accent)' }}
                          >
                            <span>{locale === 'fa' ? 'مشاهده موقعیت در نقشه' : 'Open in Google Maps'}</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                    </div>
                  )}

                  {(ci?.telegramUrl || ci?.instagramUrl || ci?.youtubeUrl) && (
                    <div className="pt-3 flex flex-wrap gap-2">
                      {ci.telegramUrl && (
                        <a
                          href={safeUrl(ci.telegramUrl)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mok-btn-secondary h-9 px-3.5 text-xs"
                        >
                          Telegram
                        </a>
                      )}
                      {ci.instagramUrl && (
                        <a
                          href={safeUrl(ci.instagramUrl)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mok-btn-secondary h-9 px-3.5 text-xs"
                        >
                          Instagram
                        </a>
                      )}
                      {ci.youtubeUrl && (
                        <a
                          href={safeUrl(ci.youtubeUrl)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mok-btn-secondary h-9 px-3.5 text-xs"
                        >
                          YouTube
                        </a>
                      )}
                    </div>
                  )}
                </>
              );
            })()}
          </div>
        </div>

        <div className="lg:col-span-7">
          {state.settings.contactFormEnabled ? (
            <div className="mok-card p-8">
              {submitted ? (
                <div className="py-12 text-center space-y-3">
                  <CheckCircle2 className="w-10 h-10 mx-auto" style={{ color: 'var(--mok-accent)' }} />
                  <h2 className="text-xl font-bold">
                    {locale === 'fa' ? 'پیام شما با موفقیت ثبت شد' : 'Message received'}
                  </h2>
                  <p className="text-sm opacity-75">
                    {locale === 'fa'
                      ? 'دبیرخانه MOKPRO در اولین فرصت به پیام شما پاسخ خواهد داد.'
                      : 'The MOKPRO team will respond to your email shortly.'}
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="mok-btn-primary mt-4 px-5 py-2.5 text-sm font-semibold cursor-pointer"
                  >
                    {locale === 'fa' ? 'ارسال پیام دیگر' : 'Send Another Message'}
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <label className="block space-y-1.5 text-sm">
                      <span className="font-medium">{locale === 'fa' ? 'نام و نام خانوادگی' : 'Full Name'}</span>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="mok-input"
                      />
                    </label>
                    <label className="block space-y-1.5 text-sm">
                      <span className="font-medium">{locale === 'fa' ? 'ایمیل' : 'Email'}</span>
                      <input
                        type="email"
                        required
                        dir="ltr"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="mok-input"
                      />
                    </label>
                  </div>
                  <label className="block space-y-1.5 text-sm">
                    <span className="font-medium">{locale === 'fa' ? 'موضوع' : 'Subject'}</span>
                    <input
                      type="text"
                      required
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="mok-input"
                    />
                  </label>
                  <label className="block space-y-1.5 text-sm">
                    <span className="font-medium">{locale === 'fa' ? 'متن پیام' : 'Message'}</span>
                    <textarea
                      required
                      rows={5}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      className="mok-textarea"
                    />
                  </label>
                  {error && (
                    <p
                      role="alert"
                      className="text-xs px-3 py-2 rounded-lg"
                      style={{ backgroundColor: 'var(--mok-danger-soft)', color: 'var(--mok-danger)' }}
                    >
                      {error}
                    </p>
                  )}
                  <button
                    type="submit"
                    disabled={submitting}
                    className="mok-btn-primary h-11 px-6 text-sm"
                  >
                    {submitting
                      ? locale === 'fa' ? 'در حال ارسال...' : 'Sending...'
                      : locale === 'fa' ? 'ارسال پیام' : 'Send Message'}
                  </button>
                </form>
              )}
            </div>
          ) : (
            <div className="mok-card p-8 text-sm opacity-75">
              {locale === 'fa'
                ? 'فرم تماس موقتاً غیرفعال است. لطفاً از طریق ایمیل با ما در ارتباط باشید.'
                : 'The contact form is currently disabled. Please email us directly.'}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function LegalPage({
  state,
  locale,
  slug,
}: CommonPageProps & { slug: 'terms' | 'privacy' }) {
  const page = state.pages.find((p) => p.slug === slug);
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-6">
      <h1 className="text-3xl font-bold tracking-tight mok-headline">
        {t(page?.title, locale)}
      </h1>
      <p className="text-sm opacity-75">{t(page?.subtitle, locale)}</p>
      {page && <SafeRichText blocks={page.blocks} locale={locale} />}
    </div>
  );
}

export function NotFoundPage({
  locale,
  onNavigate,
  onOpenSearch,
}: {
  locale: Locale;
  onNavigate: (path: string) => void;
  onOpenSearch: () => void;
}) {
  return (
    <div className="max-w-xl mx-auto px-6 py-28 text-center space-y-5">
      <p className="text-sm font-mono-tabular opacity-55">404</p>
      <h1 className="text-3xl font-bold mok-headline">
        {locale === 'fa' ? 'صفحه مورد نظر پیدا نشد' : 'Page not found'}
      </h1>
      <p className="text-sm opacity-75 leading-7">
        {locale === 'fa'
          ? 'نشانی واردشده ممکن است تغییر کرده باشد یا وجود نداشته باشد.'
          : 'The page you requested may have been moved or no longer exists.'}
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        <button
          type="button"
          onClick={() => onNavigate('/')}
          className="mok-btn-primary h-11 px-5 text-sm"
        >
          {locale === 'fa' ? 'بازگشت به صفحه اصلی' : 'Back Home'}
        </button>
        <button
          type="button"
          onClick={() => onNavigate('/download')}
          className="mok-btn-secondary h-11 px-5 text-sm font-medium"
        >
          {locale === 'fa' ? 'دانلود APK' : 'Download APK'}
        </button>
        <button
          type="button"
          onClick={onOpenSearch}
          className="mok-btn-secondary h-11 px-5 text-sm font-medium"
        >
          <Search className="w-4 h-4" />
          <span>{locale === 'fa' ? 'جستجو' : 'Search'}</span>
        </button>
      </div>
    </div>
  );
}
