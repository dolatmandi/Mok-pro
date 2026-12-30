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
  Eye,
  Mail,
  MapPin,
  Phone,
  Play,
  QrCode,
  Search,
  Share2,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import type { CmsState, Locale, VideoItem } from '../../types/cms';
import { api } from '../../lib/api';
import { formatNumber, t } from '../../lib/utils';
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
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-14">
      <div className="space-y-3 max-w-2xl">
        <p className="text-xs font-medium" style={{ color: 'var(--mok-accent)' }}>
          {state.settings.appPackageName || 'ir.mokplus.android'}
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight mok-headline">
          {t(page?.title, locale, locale === 'fa' ? 'دانلود اپلیکیشن اندروید MOK' : 'Download MOK for Android')}
        </h1>
        <p className="text-base opacity-75 leading-7">
          {t(page?.subtitle, locale)}
        </p>
      </div>

      {latest ? (
        <div className="mok-card p-8 sm:p-10 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <MokBrandMark logoUrl={state.settings.logoUrl} size={56} />
              <div className="space-y-1">
                <h2 className="text-2xl font-bold tracking-tight">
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
                className="mok-btn-primary inline-flex items-center justify-center gap-2.5 px-7 py-3.5 text-sm font-semibold whitespace-nowrap shrink-0"
              >
                <Download className="w-4 h-4" />
                <span>{locale === 'fa' ? `دانلود مستقیم (${latest.fileSize})` : `Download APK (${latest.fileSize})`}</span>
              </a>
            ) : (
              <div
                className="px-5 py-3 rounded-lg border text-xs leading-6 text-center max-w-xs"
                style={{ borderColor: 'var(--mok-border)', backgroundColor: 'var(--mok-surface)' }}
              >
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
            <div
              className="p-4 rounded-lg border space-y-3"
              style={{ borderColor: 'var(--mok-border)', backgroundColor: 'var(--mok-bg)' }}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs opacity-65 flex items-center gap-1.5 mb-1">
                    <ShieldCheck className="w-3.5 h-3.5" style={{ color: 'var(--mok-accent)' }} />
                    <span>SHA-256 Checksum</span>
                  </p>
                  <p className="text-xs font-mono-tabular break-all opacity-85">{latest.sha256}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setShowVerifyHelp((v) => !v)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs border rounded-md cursor-pointer whitespace-nowrap"
                    style={{ borderColor: 'var(--mok-border)' }}
                  >
                    {locale === 'fa' ? 'راهنمای بررسی' : 'How to verify'}
                  </button>
                  <button
                    type="button"
                    onClick={() => copyHash(latest.id, latest.sha256)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs border rounded-md cursor-pointer whitespace-nowrap"
                    style={{ borderColor: 'var(--mok-border)' }}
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
                  <pre dir="ltr" className="p-2.5 rounded bg-black/5 overflow-x-auto font-mono-tabular text-[11px]">
{`Linux/macOS: sha256sum MOK-v${latest.version}.apk
Windows PS:  Get-FileHash MOK-v${latest.version}.apk -Algorithm SHA256`}
                  </pre>
                </div>
              )}
            </div>
          )}

          {/* Device hint, QR Code & Share controls */}
          <div
            className="pt-4 border-t flex flex-wrap items-center justify-between gap-4 text-xs"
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
                onClick={() => setShowQr((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border cursor-pointer"
                style={{ borderColor: 'var(--mok-border)' }}
              >
                <QrCode className="w-3.5 h-3.5" />
                <span>{showQr ? (locale === 'fa' ? 'بستن QR' : 'Hide QR') : locale === 'fa' ? 'کد QR' : 'QR Code'}</span>
              </button>
              <button
                type="button"
                onClick={() => copyHash('share', shareUrl)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border cursor-pointer"
                style={{ borderColor: 'var(--mok-border)' }}
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>{copiedId === 'share' ? (locale === 'fa' ? 'لینک کپی شد' : 'Link copied') : locale === 'fa' ? 'کپی لینک' : 'Copy link'}</span>
              </button>
              <a
                href={`https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(`MOK Android v${latest.version}`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-2.5 py-1.5 rounded-md border hover:opacity-100 opacity-80"
                style={{ borderColor: 'var(--mok-border)' }}
              >
                Telegram
              </a>
              <a
                href={`https://wa.me/?text=${encodeURIComponent(`MOK Android v${latest.version} — ${shareUrl}`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-2.5 py-1.5 rounded-md border hover:opacity-100 opacity-80"
                style={{ borderColor: 'var(--mok-border)' }}
              >
                WhatsApp
              </a>
            </div>
          </div>

          {showQr && qrDataUrl && (
            <div className="flex flex-col items-center gap-2 pt-2">
              <img
                src={qrDataUrl}
                alt="APK download QR code"
                className="w-40 h-40 rounded-lg border bg-white p-2"
                style={{ borderColor: 'var(--mok-border)' }}
              />
              <p className="text-xs opacity-60">
                {locale === 'fa' ? 'اسکن با دوربین گوشی اندروید' : 'Scan with your Android camera'}
              </p>
            </div>
          )}

          <div className="space-y-2 pt-2">
            <h3 className="text-base font-semibold">
              {locale === 'fa' ? 'یادداشت انتشار و تغییرات' : 'Release Notes'}
            </h3>
            <p className="text-sm leading-7 opacity-80 whitespace-pre-line">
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
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-xs opacity-65" style={{ borderColor: 'var(--mok-border)' }}>
                  <th className="py-3 px-5 text-start font-medium">{locale === 'fa' ? 'نسخه' : 'Version'}</th>
                  <th className="py-3 px-5 text-start font-medium">{locale === 'fa' ? 'تاریخ' : 'Date'}</th>
                  <th className="py-3 px-5 text-start font-medium">{locale === 'fa' ? 'حجم' : 'Size'}</th>
                  <th className="py-3 px-5 text-start font-medium">{locale === 'fa' ? 'اندروید' : 'Android'}</th>
                  <th className="py-3 px-5 text-end font-medium">{locale === 'fa' ? 'دریافت' : 'Action'}</th>
                </tr>
              </thead>
              <tbody className="divide-y" style={{ borderColor: 'var(--mok-border)' }}>
                {previous.map((apk) => (
                  <tr key={apk.id}>
                    <td className="py-3.5 px-5 font-mono-tabular font-medium">v{apk.version}</td>
                    <td className="py-3.5 px-5 font-mono-tabular opacity-75">{apk.releaseDate}</td>
                    <td className="py-3.5 px-5 font-mono-tabular opacity-75">{apk.fileSize}</td>
                    <td className="py-3.5 px-5 opacity-75">{apk.minAndroid}</td>
                    <td className="py-3.5 px-5 text-end">
                      {apk.hasFile ? (
                        <a
                          href={`/api/apk/${encodeURIComponent(apk.id)}/download`}
                          className="text-xs font-semibold underline underline-offset-4"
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
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight mok-headline">
          {t(page?.title, locale, locale === 'fa' ? 'درباره MOK' : 'About MOK')}
        </h1>
        <p className="text-base opacity-75 leading-7">{t(page?.subtitle, locale)}</p>
      </div>
      {page?.heroImage && (
        <div className="overflow-hidden border" style={{ borderRadius: 'var(--mok-radius-lg)', borderColor: 'var(--mok-border)' }}>
          <SafeImage
            src={page.heroImage}
            alt={t(page.title, locale)}
            className="w-full max-h-[440px] object-cover"
          />
        </div>
      )}
      {page && <SafeRichText blocks={page.blocks} locale={locale} />}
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-10">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight mok-headline">
            {locale === 'fa' ? 'گالری ویدیوها' : 'Video Gallery'}
          </h1>
          <p className="text-base opacity-75 leading-7">
            {locale === 'fa'
              ? 'مجموعه ویدیوهای معرفی، آموزش موسیقی و راهنمای استفاده از اپلیکیشن MOK.'
              : 'Educational sessions, platform walkthroughs, and curated music videos.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 absolute top-1/2 -translate-y-1/2 start-3 opacity-50" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={locale === 'fa' ? 'جستجو در ویدیوها...' : 'Search videos...'}
              className="ps-9 pe-3 py-2 text-xs rounded-lg border bg-transparent min-w-[200px] focus:outline-none focus:ring-2"
              style={{ borderColor: 'var(--mok-border)' }}
            />
          </div>
          {collections.length > 1 && (
            <select
              value={selectedCollection}
              onChange={(e) => setSelectedCollection(e.target.value)}
              className="px-3 py-2 text-xs rounded-lg border bg-transparent"
              style={{ borderColor: 'var(--mok-border)' }}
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
        <div className="mok-card overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          <button
            type="button"
            onClick={() => onPlayVideo(featuredVideos[0])}
            className="lg:col-span-7 relative aspect-video lg:aspect-auto min-h-[260px] bg-slate-900 group cursor-pointer"
          >
            <SafeImage
              src={featuredVideos[0].thumbnailUrl}
              alt={t(featuredVideos[0].title, locale)}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-black/35 flex items-center justify-center">
              <span className="w-14 h-14 rounded-full bg-white/95 text-[#0B172A] flex items-center justify-center shadow-lg">
                <Play className="w-6 h-6 fill-current ms-0.5" />
              </span>
            </div>
          </button>
          <div className="lg:col-span-5 p-8 flex flex-col justify-center space-y-4">
            <p className="text-xs font-medium" style={{ color: 'var(--mok-accent)' }}>
              {locale === 'fa' ? 'ویدیوی برگزیده' : 'Featured Video'}
            </p>
            <h2 className="text-2xl font-bold leading-snug">{t(featuredVideos[0].title, locale)}</h2>
            <p className="text-sm opacity-75 leading-7">{t(featuredVideos[0].description, locale)}</p>
            <div className="text-xs opacity-60 tabular-nums">
              {t(featuredVideos[0].category, locale)} · {featuredVideos[0].duration}
            </div>
            <button
              type="button"
              onClick={() => onPlayVideo(featuredVideos[0])}
              className="mok-btn-primary w-fit px-5 py-2.5 text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>{locale === 'fa' ? 'پخش ویدیو' : 'Watch Now'}</span>
            </button>
          </div>
        </div>
      )}

      {categories.length > 0 && (
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg border w-fit" style={{ borderColor: 'var(--mok-border)', backgroundColor: 'var(--mok-surface)' }}>
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer transition-colors ${
              selectedCategory === 'all' ? 'bg-[var(--mok-primary)] text-white' : 'opacity-75 hover:opacity-100'
            }`}
          >
            {locale === 'fa' ? 'همه' : 'All'}
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer transition-colors whitespace-nowrap ${
                selectedCategory === cat ? 'bg-[var(--mok-primary)] text-white' : 'opacity-75 hover:opacity-100'
              }`}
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
              className="mok-card overflow-hidden text-start group cursor-pointer flex flex-col"
            >
              <div className="relative aspect-video overflow-hidden bg-slate-900">
                <SafeImage
                  src={video.thumbnailUrl}
                  alt={t(video.title, locale)}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent flex items-center justify-center">
                  <span className="w-12 h-12 rounded-full bg-white/95 text-[#0B172A] flex items-center justify-center shadow-lg transition-transform group-hover:scale-110">
                    <Play className="w-5 h-5 fill-current ms-0.5" />
                  </span>
                </div>
              </div>
              <div className="p-5 space-y-2 flex-1 flex flex-col">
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
                <p className="text-sm opacity-75 line-clamp-2 leading-6">{t(video.description, locale)}</p>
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
        <div className="flex flex-wrap items-center justify-center gap-1 p-1 rounded-lg border w-fit mx-auto" style={{ borderColor: 'var(--mok-border)', backgroundColor: 'var(--mok-surface)' }}>
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
              selectedCategory === 'all' ? 'bg-[var(--mok-primary)] text-white' : 'opacity-75'
            }`}
          >
            {locale === 'fa' ? 'همه' : 'All'}
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer whitespace-nowrap ${
                selectedCategory === cat ? 'bg-[var(--mok-primary)] text-white' : 'opacity-75'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      <div className="divide-y border-y" style={{ borderColor: 'var(--mok-border)' }}>
        {filtered.map((faq) => {
          const isOpen = openId === faq.id;
          return (
            <div key={faq.id}>
              <button
                type="button"
                onClick={() => setOpenId(isOpen ? null : faq.id)}
                className="w-full py-5 flex items-center justify-between gap-4 text-start cursor-pointer"
              >
                <div className="space-y-1">
                  <p className="text-xs opacity-55">{t(faq.category, locale)}</p>
                  <p className="text-base font-medium">{t(faq.question, locale)}</p>
                </div>
                <ChevronDown className={`w-4 h-4 shrink-0 opacity-70 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
              </button>
              {isOpen && <div className="pb-5 text-sm leading-7 opacity-80">{t(faq.answer, locale)}</div>}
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight mok-headline">
            {locale === 'fa' ? 'اخبار و اطلاعیه‌ها' : 'News & Announcements'}
          </h1>
          <p className="text-base opacity-75">
            {locale === 'fa' ? 'تازه‌ترین گزارش‌ها و تغییرات رسمی پلتفرم MOK.' : 'Latest releases and official updates from MOK.'}
          </p>
        </div>

        {categories.length > 0 && (
          <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg border" style={{ borderColor: 'var(--mok-border)', backgroundColor: 'var(--mok-surface)' }}>
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                selectedCategory === 'all' ? 'bg-[var(--mok-primary)] text-white' : 'opacity-75'
              }`}
            >
              {locale === 'fa' ? 'همه' : 'All'}
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer whitespace-nowrap ${
                  selectedCategory === cat ? 'bg-[var(--mok-primary)] text-white' : 'opacity-75'
                }`}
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
              onClick={() => onNavigate(`/news/${article.slug}`)}
              className="mok-card overflow-hidden cursor-pointer flex flex-col group"
            >
              <div className="aspect-[4/3] overflow-hidden">
                <SafeImage
                  src={article.featuredImage}
                  alt={t(article.title, locale)}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <div className="p-6 space-y-2.5 flex-1 flex flex-col">
                <div className="text-xs opacity-60 flex items-center gap-2 tabular-nums">
                  <span>{t(article.category, locale)}</span>
                  <span aria-hidden="true">·</span>
                  <span>{article.publishedAt}</span>
                </div>
                <h2 className="text-lg font-semibold leading-snug">{t(article.title, locale)}</h2>
                <p className="text-sm opacity-75 leading-6 line-clamp-3">{t(article.excerpt, locale)}</p>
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
      <div className="fixed top-0 inset-x-0 h-[3px] z-50 bg-transparent pointer-events-none">
        <div
          className="h-full transition-[width] duration-100"
          style={{ width: `${progress}%`, backgroundColor: 'var(--mok-accent)' }}
        />
      </div>

      <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => onNavigate('/news')}
            className="inline-flex items-center gap-2 text-sm opacity-75 hover:opacity-100 cursor-pointer"
          >
            <BackIcon className="w-4 h-4" />
            <span>{locale === 'fa' ? 'بازگشت به آرشیو اخبار' : 'Back to News'}</span>
          </button>

          <div className="flex items-center gap-2 text-xs">
            {onToggleBookmarkNews && (
              <button
                type="button"
                onClick={() => onToggleBookmarkNews(article.id)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border cursor-pointer"
                style={{
                  borderColor: 'var(--mok-border)',
                  color: isSaved ? 'var(--mok-accent)' : undefined,
                }}
              >
                <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} />
                <span>{isSaved ? (locale === 'fa' ? 'ذخیره شد' : 'Saved') : locale === 'fa' ? 'ذخیره' : 'Save'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={copyLink}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border cursor-pointer"
              style={{ borderColor: 'var(--mok-border)' }}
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
          <p className="text-base opacity-80 leading-7">{t(article.excerpt, locale)}</p>
        </div>

        {article.featuredImage && (
          <div className="overflow-hidden border" style={{ borderRadius: 'var(--mok-radius-lg)', borderColor: 'var(--mok-border)' }}>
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
            <h2 className="text-xl font-bold">
              {locale === 'fa' ? 'مطالب مرتبط' : 'Related Articles'}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {related.map((rel) => (
                <button
                  key={rel.id}
                  type="button"
                  onClick={() => onNavigate(`/news/${rel.slug}`)}
                  className="mok-card overflow-hidden text-start cursor-pointer group"
                >
                  <div className="aspect-[4/3] overflow-hidden">
                    <SafeImage
                      src={rel.featuredImage}
                      alt={t(rel.title, locale)}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-4 space-y-1.5">
                    <p className="text-[11px] opacity-60 tabular-nums">{rel.publishedAt}</p>
                    <p className="text-sm font-semibold line-clamp-2">{t(rel.title, locale)}</p>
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
            <div className="flex items-start gap-3 text-sm">
              <Mail className="w-4 h-4 mt-1 shrink-0" style={{ color: 'var(--mok-accent)' }} />
              <div>
                <p className="text-xs opacity-60">{locale === 'fa' ? 'ایمیل پشتیبانی' : 'Support Email'}</p>
                <p dir="ltr" className={locale === 'fa' ? 'text-end font-medium' : 'text-start font-medium'}>
                  {state.footer.contactEmail}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 text-sm">
              <Phone className="w-4 h-4 mt-1 shrink-0" style={{ color: 'var(--mok-accent)' }} />
              <div>
                <p className="text-xs opacity-60">{locale === 'fa' ? 'تلفن' : 'Phone'}</p>
                <p dir="ltr" className={`tabular-nums font-medium ${locale === 'fa' ? 'text-end' : 'text-start'}`}>
                  {state.footer.contactPhone}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 text-sm">
              <MapPin className="w-4 h-4 mt-1 shrink-0" style={{ color: 'var(--mok-accent)' }} />
              <div>
                <p className="text-xs opacity-60">{locale === 'fa' ? 'نشانی' : 'Address'}</p>
                <p className="font-medium">{t(state.footer.contactAddress, locale)}</p>
              </div>
            </div>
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
                      ? 'تیم پشتیبانی MOK در اولین فرصت به ایمیل شما پاسخ خواهد داد.'
                      : 'The MOK support team will respond to your email shortly.'}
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
                        className="w-full px-3.5 py-2.5 rounded-lg border text-sm bg-transparent focus:outline-none focus:ring-2"
                        style={{ borderColor: 'var(--mok-border)' }}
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
                        className="w-full px-3.5 py-2.5 rounded-lg border text-sm bg-transparent focus:outline-none focus:ring-2"
                        style={{ borderColor: 'var(--mok-border)' }}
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
                      className="w-full px-3.5 py-2.5 rounded-lg border text-sm bg-transparent focus:outline-none focus:ring-2"
                      style={{ borderColor: 'var(--mok-border)' }}
                    />
                  </label>
                  <label className="block space-y-1.5 text-sm">
                    <span className="font-medium">{locale === 'fa' ? 'متن پیام' : 'Message'}</span>
                    <textarea
                      required
                      rows={5}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg border text-sm bg-transparent focus:outline-none focus:ring-2"
                      style={{ borderColor: 'var(--mok-border)' }}
                    />
                  </label>
                  {error && <p className="text-xs text-red-600">{error}</p>}
                  <button
                    type="submit"
                    disabled={submitting}
                    className="mok-btn-primary px-6 py-3 text-sm font-semibold cursor-pointer disabled:opacity-60"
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
          className="mok-btn-primary px-5 py-2.5 text-sm font-semibold cursor-pointer"
        >
          {locale === 'fa' ? 'بازگشت به صفحه اصلی' : 'Back Home'}
        </button>
        <button
          type="button"
          onClick={() => onNavigate('/download')}
          className="px-5 py-2.5 text-sm rounded-lg border cursor-pointer"
          style={{ borderColor: 'var(--mok-border)' }}
        >
          {locale === 'fa' ? 'دانلود APK' : 'Download APK'}
        </button>
        <button
          type="button"
          onClick={onOpenSearch}
          className="px-5 py-2.5 text-sm rounded-lg border inline-flex items-center gap-1.5 cursor-pointer"
          style={{ borderColor: 'var(--mok-border)' }}
        >
          <Search className="w-3.5 h-3.5" />
          <span>{locale === 'fa' ? 'جستجو' : 'Search'}</span>
        </button>
      </div>
    </div>
  );
}
