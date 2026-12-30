import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useMotionValue, useSpring } from 'motion/react';
import QRCode from 'qrcode';
import {
  AlertCircle,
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
import { MOK_SPRINGS, fadeUpVariants } from '../../lib/motion';
import {
  AnimatedCollapse,
  MorphIndicator,
  SpringButton,
  SpringLink,
  StaggerGroup,
  StaggerItem,
  TiltCard,
  TiltLayer,
} from '../motion/MokMotion';
import { MokBrandMark, SafeImage } from '../shared/MokBrandMark';
import { SafeRichText } from '../shared/SafeRichText';
import { FeedbackNotice, Toast } from '../shared/UiPrimitives';

interface CommonPageProps {
  state: CmsState;
  locale: Locale;
  onNavigate: (path: string) => void;
}

export function DownloadPage({ state, locale }: CommonPageProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState('');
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
      color: { dark: '#05091B', light: '#FFFFFF' },
    })
      .then(setQrDataUrl)
      .catch(() => setQrDataUrl(''));
  }, [showQr, apkDirectUrl]);

  const copyHash = async (id: string, value: string, label?: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedId(id);
      setToastMsg(
        label ||
          (locale === 'fa' ? 'در حافظه کپی شد.' : 'Copied to clipboard.')
      );
      setTimeout(() => setCopiedId(null), 1800);
      setTimeout(() => setToastMsg(''), 2600);
    } catch {
      // ignore clipboard restrictions
    }
  };

  return (
    <div className="mok-container mok-section space-y-12">
      <div className="space-y-3 max-w-2xl">
        <p className="mok-eyebrow">
          {state.settings.appPackageName || 'ir.mokpro.android'}
        </p>
        <h1 className="mok-display mok-headline">
          {t(page?.title, locale, locale === 'fa' ? 'دانلود اپلیکیشن اندروید MOKPRO' : 'Download MOKPRO for Android')}
        </h1>
        <p className="text-base mok-muted mok-body">
          {t(page?.subtitle, locale)}
        </p>
      </div>

      {latest ? (
        <div className="mok-card p-6 lg:p-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <MokBrandMark logoUrl={state.settings.logoUrl} size={56} className="rounded-xl" />
              <div className="space-y-1">
                <h2 className="mok-h3 mok-headline">
                  {state.settings.siteName} Android
                </h2>
                <p className="text-sm mok-muted tabular-nums">
                  {locale === 'fa' ? `نسخه ${latest.version}` : `Version ${latest.version}`} ·{' '}
                  {locale === 'fa' ? `کد ${latest.versionCode}` : `Build ${latest.versionCode}`} ·{' '}
                  {latest.minAndroid}
                </p>
              </div>
            </div>

            {latest.hasFile ? (
              <SpringLink
                data-motion-spring="true"
                href={`/api/apk/${encodeURIComponent(latest.id)}/download`}
                className="mok-btn-primary px-6 text-sm"
              >
                <Download className="w-4 h-4" strokeWidth={1.75} />
                <span>{locale === 'fa' ? `دانلود مستقیم (${latest.fileSize})` : `Download APK (${latest.fileSize})`}</span>
              </SpringLink>
            ) : (
              <FeedbackNotice tone="warning" className="max-w-xs text-xs">
                {locale === 'fa'
                  ? 'فایل APK این نسخه هنوز در پنل مدیریت بارگذاری نشده است.'
                  : 'APK binary awaiting upload in Admin APK Manager.'}
              </FeedbackNotice>
            )}
          </div>

          <div
            className="grid grid-cols-2 md:grid-cols-4 gap-6 pt-6 border-t"
            style={{ borderColor: 'var(--color-border)' }}
          >
            <div>
              <p className="text-xs mok-muted">{locale === 'fa' ? 'آخرین نسخه' : 'Latest Version'}</p>
              <p className="text-lg font-bold mt-1 font-mono-tabular">{latest.version}</p>
            </div>
            <div>
              <p className="text-xs mok-muted">{locale === 'fa' ? 'حجم فایل' : 'File Size'}</p>
              <p className="text-lg font-bold mt-1 font-mono-tabular">{latest.fileSize}</p>
            </div>
            <div>
              <p className="text-xs mok-muted">{locale === 'fa' ? 'تاریخ انتشار' : 'Release Date'}</p>
              <p className="text-lg font-bold mt-1 font-mono-tabular">{latest.releaseDate}</p>
            </div>
            <div>
              <p className="text-xs mok-muted">{locale === 'fa' ? 'تعداد دانلود' : 'Downloads'}</p>
              <p className="text-lg font-bold mt-1 font-mono-tabular">{formatNumber(latest.downloadCount, locale)}</p>
            </div>
          </div>

          {latest.sha256 && (
            <div className="mok-surface-subtle p-4 lg:p-6 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-xs font-medium mok-muted flex items-center gap-2 mb-1">
                    <ShieldCheck className="w-4 h-4 shrink-0" strokeWidth={1.75} style={{ color: 'var(--color-accent)' }} />
                    <span>SHA-256 Checksum</span>
                  </p>
                  <p dir="ltr" className="text-xs font-mono-tabular break-all text-[var(--color-text)] text-start">
                    {latest.sha256}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <SpringButton
                    data-motion-spring="true"
                    aria-expanded={showVerifyHelp}
                    onClick={() => setShowVerifyHelp((v) => !v)}
                    className="mok-btn-secondary px-4 text-xs"
                  >
                    {locale === 'fa' ? 'راهنمای بررسی' : 'How to verify'}
                  </SpringButton>
                  <SpringButton
                    data-motion-spring="true"
                    onClick={() =>
                      copyHash(
                        latest.id,
                        latest.sha256,
                        locale === 'fa' ? 'کد SHA-256 کپی شد.' : 'SHA-256 checksum copied.'
                      )
                    }
                    className="mok-btn-secondary px-4 text-xs"
                  >
                    <Copy className="w-4 h-4" strokeWidth={1.75} />
                    <span>
                      {copiedId === latest.id
                        ? locale === 'fa'
                          ? 'کپی شد'
                          : 'Copied'
                        : locale === 'fa'
                          ? 'کپی'
                          : 'Copy'}
                    </span>
                  </SpringButton>
                </div>
              </div>
              <AnimatedCollapse open={showVerifyHelp}>
                <div
                  className="pt-4 border-t text-xs space-y-2 mok-muted"
                  style={{ borderColor: 'var(--color-border)' }}
                >
                  <p>
                    {locale === 'fa'
                      ? 'برای اطمینان از اصالت فایل، خروجی دستورات زیر را با مقدار بالا مقایسه کنید:'
                      : 'Verify file integrity by comparing the output of these commands against the hash above:'}
                  </p>
                  <pre
                    dir="ltr"
                    className="p-4 rounded-lg overflow-x-auto font-mono-tabular text-xs leading-relaxed text-[var(--color-text)] border"
                    style={{ backgroundColor: 'var(--color-surface)', borderColor: 'var(--color-border)' }}
                  >
{`Linux/macOS: sha256sum MOK-v${latest.version}.apk
Windows PS:  Get-FileHash MOK-v${latest.version}.apk -Algorithm SHA256`}
                  </pre>
                </div>
              </AnimatedCollapse>
            </div>
          )}

          {/* Device hint, QR Code & Share controls */}
          <div
            className="pt-6 border-t flex flex-wrap items-center justify-between gap-4 text-xs"
            style={{ borderColor: 'var(--color-border)' }}
          >
            <div className="flex items-center gap-2 mok-muted">
              <Smartphone className="w-4 h-4 shrink-0" strokeWidth={1.75} style={{ color: 'var(--color-accent)' }} />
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
              <SpringButton
                data-motion-spring="true"
                aria-expanded={showQr}
                onClick={() => setShowQr((v) => !v)}
                className="mok-btn-secondary px-4 text-xs"
              >
                <QrCode className="w-4 h-4" strokeWidth={1.75} />
                <span>{showQr ? (locale === 'fa' ? 'بستن QR' : 'Hide QR') : locale === 'fa' ? 'کد QR' : 'QR Code'}</span>
              </SpringButton>
              <SpringButton
                data-motion-spring="true"
                onClick={() =>
                  copyHash(
                    'share',
                    shareUrl,
                    locale === 'fa' ? 'لینک صفحه دانلود کپی شد.' : 'Download link copied.'
                  )
                }
                className="mok-btn-secondary px-4 text-xs"
              >
                <Share2 className="w-4 h-4" strokeWidth={1.75} />
                <span>{copiedId === 'share' ? (locale === 'fa' ? 'لینک کپی شد' : 'Link copied') : locale === 'fa' ? 'کپی لینک' : 'Copy link'}</span>
              </SpringButton>
              <a
                href={`https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(`MOK Android v${latest.version}`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mok-btn-ghost px-3 text-xs"
              >
                Telegram
              </a>
              <a
                href={`https://wa.me/?text=${encodeURIComponent(`MOK Android v${latest.version} — ${shareUrl}`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mok-btn-ghost px-3 text-xs"
              >
                WhatsApp
              </a>
            </div>
          </div>

          <AnimatedCollapse open={showQr && Boolean(qrDataUrl)}>
            <div className="flex flex-col items-center gap-3 pt-2">
              <img
                src={qrDataUrl}
                alt="APK download QR code"
                width={176}
                height={176}
                className="w-44 h-44 rounded-xl border bg-white p-2"
                style={{ borderColor: 'var(--color-border)', boxShadow: 'var(--shadow-sm)' }}
              />
              <p className="text-xs mok-muted">
                {locale === 'fa' ? 'اسکن با دوربین گوشی اندروید' : 'Scan with your Android camera'}
              </p>
            </div>
          </AnimatedCollapse>

          <div className="space-y-2 pt-2">
            <h3 className="text-base font-bold">
              {locale === 'fa' ? 'یادداشت انتشار و تغییرات' : 'Release Notes'}
            </h3>
            <p className="text-sm mok-body mok-muted whitespace-pre-line">
              {t(latest.releaseNotes, locale)}
            </p>
          </div>
        </div>
      ) : (
        <div className="mok-card p-8 text-center text-sm mok-muted">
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
          <h2 className="mok-h3 mok-headline">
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
                  <tr key={apk.id} className="transition-colors hover:bg-[var(--color-surface-subtle)]">
                    <td className="font-mono-tabular font-medium">v{apk.version}</td>
                    <td className="font-mono-tabular mok-muted">{apk.releaseDate}</td>
                    <td className="font-mono-tabular mok-muted">{apk.fileSize}</td>
                    <td className="mok-muted">{apk.minAndroid}</td>
                    <td className="text-end">
                      {apk.hasFile ? (
                        <a
                          href={`/api/apk/${encodeURIComponent(apk.id)}/download`}
                          className="text-xs font-medium underline underline-offset-4 hover:opacity-80 transition-opacity rounded"
                          style={{ color: 'var(--color-accent)' }}
                        >
                          {locale === 'fa' ? 'دانلود' : 'Download'}
                        </a>
                      ) : (
                        <span className="text-xs mok-muted">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <AnimatePresence>
        {toastMsg && (
          <Toast key="download-toast" message={toastMsg} tone="success" onClose={() => setToastMsg('')} />
        )}
      </AnimatePresence>
    </div>
  );
}

export function AboutPage({ state, locale }: CommonPageProps) {
  const page = state.pages.find((p) => p.slug === 'about');
  return (
    <div className="mok-container mok-section space-y-8">
      <div className="space-y-3 max-w-3xl">
        <p className="mok-eyebrow">MOKPRO · Music Organizations of Kermanshah</p>
        <h1 className="mok-display mok-headline">
          {t(page?.title, locale, locale === 'fa' ? 'درباره MOKPRO' : 'About MOKPRO')}
        </h1>
        <p className="text-base mok-muted mok-body">{t(page?.subtitle, locale)}</p>
      </div>
      {page?.heroImage && (
        <div
          className="overflow-hidden border"
          style={{
            borderRadius: 'var(--radius-card)',
            borderColor: 'var(--color-border)',
            boxShadow: 'var(--shadow-md)',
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

  if (layout === 'split') {
    return (
      <div className="mok-container mok-section space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-6 space-y-4">
            <p className="mok-eyebrow">{state.settings.siteName || 'MOKPRO'}</p>
            <h1 className="mok-display mok-headline">
              {t(page.title, locale)}
            </h1>
            {t(page.subtitle, locale) && (
              <p className="text-base mok-muted mok-body">{t(page.subtitle, locale)}</p>
            )}
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('/contact')}
                className="mok-btn-primary px-6 text-sm"
              >
                {locale === 'fa' ? 'ارتباط با دبیرخانه' : 'Contact Us'}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/')}
                className="mok-btn-secondary px-6 text-sm"
              >
                {locale === 'fa' ? 'بازگشت به خانه' : 'Back Home'}
              </button>
            </div>
          </div>
          {page.heroImage && (
            <div
              className="lg:col-span-6 overflow-hidden border"
              style={{
                borderRadius: 'var(--radius-card)',
                borderColor: 'var(--color-border)',
                boxShadow: 'var(--shadow-md)',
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
    <div className="mok-container mok-section space-y-8">
      <div className="space-y-3 max-w-3xl">
        <p className="mok-eyebrow">{state.settings.siteName || 'MOKPRO'}</p>
        <h1 className="mok-display mok-headline">
          {t(page.title, locale)}
        </h1>
        {t(page.subtitle, locale) && (
          <p className="text-base mok-muted mok-body">{t(page.subtitle, locale)}</p>
        )}
      </div>
      {page.heroImage && (
        <div
          className="overflow-hidden border"
          style={{
            borderRadius: 'var(--radius-card)',
            borderColor: 'var(--color-border)',
            boxShadow: 'var(--shadow-md)',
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
    <div className="mok-container mok-section space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <h1 className="mok-display mok-headline">
            {locale === 'fa' ? 'گالری ویدیوها' : 'Video Gallery'}
          </h1>
          <p className="text-base mok-muted mok-body">
            {locale === 'fa'
              ? 'مجموعه ویدیوهای معرفی، آموزش موسیقی و راهنمای استفاده از اپلیکیشن MOK.'
              : 'Educational sessions, platform walkthroughs, and curated music videos.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 sm:flex-none min-w-[220px]">
            <Search
              strokeWidth={1.75}
              className="w-4 h-4 absolute top-1/2 -translate-y-1/2 start-3 mok-muted pointer-events-none"
            />
            <input
              type="search"
              aria-label={locale === 'fa' ? 'جستجو در ویدیوها' : 'Search videos'}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={locale === 'fa' ? 'جستجو در ویدیوها...' : 'Search videos...'}
              className="mok-input ps-10 pe-3"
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
            className="lg:col-span-7 relative aspect-video lg:aspect-auto min-h-[280px] group cursor-pointer overflow-hidden"
            style={{ backgroundColor: 'var(--color-media-base)' }}
          >
            <SafeImage
              src={featuredVideos[0].thumbnailUrl}
              alt={t(featuredVideos[0].title, locale)}
              className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-[#05091B]/42 flex items-center justify-center">
              <span
                className="w-14 h-14 rounded-full text-white flex items-center justify-center transition-transform duration-200 ease-out group-hover:scale-105"
                style={{ backgroundColor: 'var(--color-primary)', boxShadow: 'var(--shadow-md)' }}
              >
                <Play className="w-6 h-6 fill-current ms-0.5" strokeWidth={1.75} />
              </span>
            </div>
          </button>
          <div className="lg:col-span-5 p-6 lg:p-8 flex flex-col justify-center space-y-4">
            <p className="mok-eyebrow">
              {locale === 'fa' ? 'ویدیوی برگزیده' : 'Featured Video'}
            </p>
            <h2 className="mok-h3 mok-headline">{t(featuredVideos[0].title, locale)}</h2>
            <p className="text-sm mok-muted mok-body">{t(featuredVideos[0].description, locale)}</p>
            <div className="text-xs mok-muted tabular-nums">
              {t(featuredVideos[0].category, locale)} · {featuredVideos[0].duration}
            </div>
            <SpringButton
              data-motion-spring="true"
              onClick={() => onPlayVideo(featuredVideos[0])}
              className="mok-btn-primary w-fit px-6 text-sm"
            >
              <Play className="w-4 h-4 fill-current" strokeWidth={1.75} />
              <span>{locale === 'fa' ? 'پخش ویدیو' : 'Watch Now'}</span>
            </SpringButton>
          </div>
        </div>
      )}

      {categories.length > 0 && (
        <div className="mok-segmented" role="tablist" aria-label={locale === 'fa' ? 'دسته‌بندی ویدیوها' : 'Video categories'}>
          <button
            type="button"
            role="tab"
            aria-selected={selectedCategory === 'all'}
            onClick={() => setSelectedCategory('all')}
            className={`mok-segmented-btn relative ${selectedCategory === 'all' ? 'text-[var(--color-primary-text)] font-bold' : ''}`}
          >
            {selectedCategory === 'all' && (
              <MorphIndicator
                layoutId="videos-cat-pill"
                className="absolute inset-0 rounded-[6px] bg-[var(--color-primary)] -z-0"
              />
            )}
            <span className="relative z-10">{locale === 'fa' ? 'همه' : 'All'}</span>
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={selectedCategory === cat}
              onClick={() => setSelectedCategory(cat)}
              className={`mok-segmented-btn relative ${selectedCategory === cat ? 'text-[var(--color-primary-text)] font-bold' : ''}`}
            >
              {selectedCategory === cat && (
                <MorphIndicator
                  layoutId="videos-cat-pill"
                  className="absolute inset-0 rounded-[6px] bg-[var(--color-primary)] -z-0"
                />
              )}
              <span className="relative z-10">{cat}</span>
            </button>
          ))}
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="mok-card p-12 text-center text-sm mok-muted">
          {locale === 'fa' ? 'ویدیویی با این فیلتر یافت نشد.' : 'No videos match your filter.'}
        </div>
      ) : (
        <StaggerGroup
          key={`${selectedCategory}-${selectedCollection}-${q}`}
          immediate
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6"
        >
          {filtered.map((video) => (
            <StaggerItem key={video.id}>
              <TiltCard className="h-full" maxRotateX={5} maxRotateY={5}>
                <button
                  type="button"
                  onClick={() => onPlayVideo(video)}
                  className="mok-card-interactive w-full h-full overflow-hidden text-start group cursor-pointer flex flex-col"
                >
                  <div
                    className="relative aspect-video overflow-hidden"
                    style={{ backgroundColor: 'var(--color-media-base)' }}
                  >
                    <SafeImage
                      src={video.thumbnailUrl}
                      alt={t(video.title, locale)}
                      className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#05091B]/52 via-transparent to-transparent flex items-center justify-center">
                      <TiltLayer>
                        <span
                          className="w-12 h-12 rounded-full text-white flex items-center justify-center transition-transform duration-200 ease-out group-hover:scale-108"
                          style={{ backgroundColor: 'var(--color-primary)', boxShadow: 'var(--shadow-md)' }}
                        >
                          <Play className="w-5 h-5 fill-current ms-0.5" strokeWidth={1.75} />
                        </span>
                      </TiltLayer>
                    </div>
                  </div>
                  <div className="p-6 space-y-2 flex-1 flex flex-col">
                    <div className="text-xs mok-muted flex items-center gap-2 tabular-nums">
                      <span>{t(video.category, locale)}</span>
                      <span aria-hidden="true">·</span>
                      <span>{video.duration}</span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1">
                        <Eye className="w-3.5 h-3.5" strokeWidth={1.75} />
                        {formatNumber(video.viewCount || 0, locale)}
                      </span>
                    </div>
                    <h2 className="text-base font-bold leading-snug">{t(video.title, locale)}</h2>
                    <p className="text-sm mok-muted line-clamp-2 mok-body">{t(video.description, locale)}</p>
                  </div>
                </button>
              </TiltCard>
            </StaggerItem>
          ))}
        </StaggerGroup>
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
    <div className="max-w-3xl mx-auto px-4 md:px-6 mok-section space-y-8">
      <div className="space-y-3 text-center">
        <h1 className="mok-display mok-headline">
          {locale === 'fa' ? 'پرسش‌های متداول' : 'Frequently Asked Questions'}
        </h1>
        <p className="text-base mok-muted mok-body mx-auto">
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
              onClick={() => setSelectedCategory('all')}
              className={`mok-segmented-btn relative ${selectedCategory === 'all' ? 'text-[var(--color-primary-text)] font-bold' : ''}`}
            >
              {selectedCategory === 'all' && (
                <MorphIndicator
                  layoutId="faq-cat-pill"
                  className="absolute inset-0 rounded-[6px] bg-[var(--color-primary)] -z-0"
                />
              )}
              <span className="relative z-10">{locale === 'fa' ? 'همه' : 'All'}</span>
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={selectedCategory === cat}
                onClick={() => setSelectedCategory(cat)}
                className={`mok-segmented-btn relative ${selectedCategory === cat ? 'text-[var(--color-primary-text)] font-bold' : ''}`}
              >
                {selectedCategory === cat && (
                  <MorphIndicator
                    layoutId="faq-cat-pill"
                    className="absolute inset-0 rounded-[6px] bg-[var(--color-primary)] -z-0"
                  />
                )}
                <span className="relative z-10">{cat}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      <StaggerGroup
        key={selectedCategory}
        immediate
        tight
        className="divide-y divide-[var(--color-border)] border-y border-[var(--color-border)]"
      >
        {filtered.map((faq) => {
          const isOpen = openId === faq.id;
          const panelId = `faq-panel-${faq.id}`;
          return (
            <StaggerItem key={faq.id} subtle>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenId(isOpen ? null : faq.id)}
                className="w-full min-h-11 py-4 px-1 flex items-center justify-between gap-4 text-start cursor-pointer transition-colors hover:text-[var(--color-accent)] rounded"
              >
                <div className="space-y-1">
                  <p className="text-xs mok-muted">{t(faq.category, locale)}</p>
                  <p className="text-base font-medium leading-snug">{t(faq.question, locale)}</p>
                </div>
                <motion.span
                  animate={{ rotate: isOpen ? 180 : 0 }}
                  transition={MOK_SPRINGS.responsive}
                  className="shrink-0 inline-flex"
                >
                  <ChevronDown strokeWidth={1.75} className="w-4 h-4 mok-muted" />
                </motion.span>
              </button>
              <AnimatedCollapse open={isOpen}>
                <div id={panelId} className="pb-4 px-1 text-sm mok-body mok-muted">
                  {t(faq.answer, locale)}
                </div>
              </AnimatedCollapse>
            </StaggerItem>
          );
        })}
      </StaggerGroup>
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
    <div className="mok-container mok-section space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <h1 className="mok-display mok-headline">
            {locale === 'fa' ? 'اخبار و اطلاعیه‌ها' : 'News & Announcements'}
          </h1>
          <p className="text-base mok-muted mok-body">
            {locale === 'fa' ? 'تازه‌ترین گزارش‌ها و تغییرات رسمی پلتفرم MOK.' : 'Latest releases and official updates from MOK.'}
          </p>
        </div>

        {categories.length > 0 && (
          <div className="mok-segmented" role="tablist" aria-label={locale === 'fa' ? 'دسته‌بندی اخبار' : 'News categories'}>
            <button
              type="button"
              role="tab"
              aria-selected={selectedCategory === 'all'}
              onClick={() => setSelectedCategory('all')}
              className={`mok-segmented-btn relative ${selectedCategory === 'all' ? 'text-[var(--color-primary-text)] font-bold' : ''}`}
            >
              {selectedCategory === 'all' && (
                <MorphIndicator
                  layoutId="news-cat-pill"
                  className="absolute inset-0 rounded-[6px] bg-[var(--color-primary)] -z-0"
                />
              )}
              <span className="relative z-10">{locale === 'fa' ? 'همه' : 'All'}</span>
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={selectedCategory === cat}
                onClick={() => setSelectedCategory(cat)}
                className={`mok-segmented-btn relative ${selectedCategory === cat ? 'text-[var(--color-primary-text)] font-bold' : ''}`}
              >
                {selectedCategory === cat && (
                  <MorphIndicator
                    layoutId="news-cat-pill"
                    className="absolute inset-0 rounded-[6px] bg-[var(--color-primary)] -z-0"
                  />
                )}
                <span className="relative z-10">{cat}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="mok-card p-12 text-center text-sm mok-muted">
          {locale === 'fa' ? 'مطلبی منتشر نشده است.' : 'No announcements published yet.'}
        </div>
      ) : (
        <StaggerGroup
          key={selectedCategory}
          immediate
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6"
        >
          {filtered.map((article) => (
            <StaggerItem key={article.id}>
              <TiltCard className="h-full" maxRotateX={4.5} maxRotateY={4.5}>
                <article
                  role="link"
                  tabIndex={0}
                  onClick={() => onNavigate(`/news/${article.slug}`)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onNavigate(`/news/${article.slug}`);
                    }
                  }}
                  className="mok-card-interactive h-full overflow-hidden cursor-pointer flex flex-col group"
                >
                  <div
                    className="aspect-[4/3] overflow-hidden"
                    style={{ backgroundColor: 'var(--color-media-base)' }}
                  >
                    <SafeImage
                      src={article.featuredImage}
                      alt={t(article.title, locale)}
                      className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                    />
                  </div>
                  <div className="p-6 space-y-2 flex-1 flex flex-col">
                    <div className="text-xs mok-muted flex items-center gap-2 tabular-nums">
                      <span>{t(article.category, locale)}</span>
                      <span aria-hidden="true">·</span>
                      <span>{article.publishedAt}</span>
                    </div>
                    <h2 className="text-lg font-bold leading-snug">{t(article.title, locale)}</h2>
                    <p className="text-sm mok-muted mok-body line-clamp-3">{t(article.excerpt, locale)}</p>
                  </div>
                </article>
              </TiltCard>
            </StaggerItem>
          ))}
        </StaggerGroup>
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
  const rawProgress = useMotionValue(0);
  const smoothScaleX = useSpring(rawProgress, MOK_SPRINGS.gentle);
  const [copied, setCopied] = useState(false);
  const article = state.news.find((n) => n.slug === slug && n.status === 'published');
  const BackIcon = locale === 'fa' ? ArrowRight : ArrowLeft;

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const total = doc.scrollHeight - doc.clientHeight;
      if (total <= 0) {
        rawProgress.set(1);
        return;
      }
      rawProgress.set(Math.min(1, Math.max(0, window.scrollY / total)));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [slug, rawProgress]);

  if (!article) {
    return (
      <div className="max-w-3xl mx-auto px-4 md:px-6 mok-section text-center space-y-4">
        <h1 className="mok-h2 mok-headline">{locale === 'fa' ? 'مطلب یافت نشد' : 'Article not found'}</h1>
        <SpringButton
          data-motion-spring="true"
          onClick={() => onNavigate('/news')}
          className="mok-btn-primary px-6 text-sm"
        >
          {locale === 'fa' ? 'بازگشت به اخبار' : 'Back to News'}
        </SpringButton>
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
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // ignore
    }
  };

  return (
    <>
      <div className="fixed top-16 inset-x-0 h-[2px] z-[var(--z-header)] bg-transparent pointer-events-none">
        <motion.div
          className="h-full origin-start"
          style={{
            scaleX: smoothScaleX,
            backgroundColor: 'var(--color-accent)',
            transformOrigin: locale === 'fa' ? 'right center' : 'left center',
          }}
        />
      </div>

      <article className="max-w-4xl mx-auto px-4 md:px-6 mok-section space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => onNavigate('/news')}
            className="mok-btn-ghost px-3 text-sm"
          >
            <BackIcon className="w-4 h-4" strokeWidth={1.75} />
            <span>{locale === 'fa' ? 'بازگشت به آرشیو اخبار' : 'Back to News'}</span>
          </button>

          <div className="flex items-center gap-2 text-xs">
            {onToggleBookmarkNews && (
              <button
                type="button"
                onClick={() => onToggleBookmarkNews(article.id)}
                className="mok-btn-secondary px-4 text-xs"
                style={{
                  color: isSaved ? 'var(--color-accent)' : undefined,
                  borderColor: isSaved ? 'var(--color-accent)' : undefined,
                }}
              >
                <Bookmark
                  strokeWidth={1.75}
                  className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`}
                />
                <span>{isSaved ? (locale === 'fa' ? 'ذخیره شد' : 'Saved') : locale === 'fa' ? 'ذخیره' : 'Save'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={copyLink}
              className="mok-btn-secondary px-4 text-xs"
            >
              <Share2 className="w-4 h-4" strokeWidth={1.75} />
              <span>{copied ? (locale === 'fa' ? 'کپی شد' : 'Copied') : locale === 'fa' ? 'اشتراک‌گذاری' : 'Share'}</span>
            </button>
          </div>
        </div>

        <div className="space-y-3">
          <div className="text-xs mok-muted flex items-center gap-2 tabular-nums">
            <span>{t(article.category, locale)}</span>
            <span aria-hidden="true">·</span>
            <span>{article.publishedAt}</span>
            <span aria-hidden="true">·</span>
            <span>{article.author}</span>
          </div>
          <h1 className="mok-display mok-headline">
            {t(article.title, locale)}
          </h1>
          <p className="text-base mok-muted mok-body">{t(article.excerpt, locale)}</p>
        </div>

        {article.featuredImage && (
          <div
            className="overflow-hidden border"
            style={{
              borderRadius: 'var(--radius-card)',
              borderColor: 'var(--color-border)',
              boxShadow: 'var(--shadow-sm)',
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
          <div className="pt-8 mt-8 border-t space-y-6" style={{ borderColor: 'var(--color-border)' }}>
            <h2 className="mok-h3 mok-headline">
              {locale === 'fa' ? 'مطالب مرتبط' : 'Related Articles'}
            </h2>
            <StaggerGroup className="grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-6">
              {related.map((rel) => (
                <StaggerItem key={rel.id}>
                  <TiltCard className="h-full" maxRotateX={4} maxRotateY={4}>
                    <button
                      type="button"
                      onClick={() => onNavigate(`/news/${rel.slug}`)}
                      className="mok-card-interactive w-full h-full overflow-hidden text-start cursor-pointer group"
                    >
                      <div
                        className="aspect-[4/3] overflow-hidden"
                        style={{ backgroundColor: 'var(--color-media-base)' }}
                      >
                        <SafeImage
                          src={rel.featuredImage}
                          alt={t(rel.title, locale)}
                          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                        />
                      </div>
                      <div className="p-4 space-y-2">
                        <p className="text-xs mok-muted tabular-nums">{rel.publishedAt}</p>
                        <p className="text-sm font-bold line-clamp-2 leading-snug">{t(rel.title, locale)}</p>
                      </div>
                    </button>
                  </TiltCard>
                </StaggerItem>
              ))}
            </StaggerGroup>
          </div>
        )}
      </article>

      <AnimatePresence>
        {copied && (
          <Toast
            key="article-copied-toast"
            message={locale === 'fa' ? 'لینک مطلب در حافظه کپی شد.' : 'Article link copied.'}
            tone="success"
            onClose={() => setCopied(false)}
          />
        )}
      </AnimatePresence>
    </>
  );
}

export function ContactPage({ state, locale }: CommonPageProps) {
  const page = state.pages.find((p) => p.slug === 'contact');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{
    name?: string;
    email?: string;
    subject?: string;
    message?: string;
  }>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const validate = () => {
    const next: typeof fieldErrors = {};
    if (!name.trim()) {
      next.name = locale === 'fa' ? 'وارد کردن نام الزامی است.' : 'Full name is required.';
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = locale === 'fa' ? 'یک نشانی ایمیل معتبر وارد کنید.' : 'Enter a valid email address.';
    }
    if (!subject.trim()) {
      next.subject = locale === 'fa' ? 'موضوع پیام را وارد کنید.' : 'Subject is required.';
    }
    if (message.trim().length < 10) {
      next.message =
        locale === 'fa'
          ? 'متن پیام باید حداقل ۱۰ نویسه باشد.'
          : 'Message must be at least 10 characters.';
    }
    setFieldErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!validate()) return;
    setSubmitting(true);
    try {
      await api.submitContact({
        name: name.trim(),
        email: email.trim(),
        subject: subject.trim(),
        message: message.trim(),
      });
      setSubmitted(true);
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
      setFieldErrors({});
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send message');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mok-container mok-section">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
        <div className="lg:col-span-5 space-y-6">
          <h1 className="mok-display mok-headline">
            {t(page?.title, locale, locale === 'fa' ? 'تماس با ما' : 'Contact Us')}
          </h1>
          <p className="text-base mok-muted mok-body">{t(page?.subtitle, locale)}</p>
          {page && <SafeRichText blocks={page.blocks} locale={locale} />}

          <div className="space-y-4 pt-6 border-t" style={{ borderColor: 'var(--color-border)' }}>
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
                      <Mail className="w-4 h-4 mt-1 shrink-0" strokeWidth={1.75} style={{ color: 'var(--color-accent)' }} />
                      <div>
                        <p className="text-xs mok-muted">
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
                            className={`text-xs mok-muted hover:underline ${locale === 'fa' ? 'block text-end' : 'block text-start'}`}
                          >
                            {locale === 'fa' ? `پشتیبانی: ${supportEmail}` : `Support: ${supportEmail}`}
                          </a>
                        )}
                      </div>
                    </div>
                  )}

                  {(primaryPhone || secondaryPhone || supportPhone) && (
                    <div className="flex items-start gap-3 text-sm">
                      <Phone className="w-4 h-4 mt-1 shrink-0" strokeWidth={1.75} style={{ color: 'var(--color-accent)' }} />
                      <div className="space-y-1">
                        <p className="text-xs mok-muted">{locale === 'fa' ? 'تلفن‌های تماس' : 'Phone Numbers'}</p>
                        {primaryPhone && (
                          <p dir="ltr" className={`tabular-nums font-medium ${locale === 'fa' ? 'text-end' : 'text-start'}`}>
                            <a href={`tel:${primaryPhone.replace(/\s+/g, '')}`} className="hover:underline">
                              {primaryPhone}
                            </a>
                          </p>
                        )}
                        {secondaryPhone && (
                          <p dir="ltr" className={`tabular-nums text-xs mok-muted ${locale === 'fa' ? 'text-end' : 'text-start'}`}>
                            {secondaryPhone}
                          </p>
                        )}
                        {supportPhone && (
                          <p dir="ltr" className={`tabular-nums text-xs mok-muted ${locale === 'fa' ? 'text-end' : 'text-start'}`}>
                            {locale === 'fa' ? `پشتیبانی: ${supportPhone}` : `Support: ${supportPhone}`}
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  {whatsappHref && (
                    <div className="flex items-start gap-3 text-sm">
                      <MessageCircle className="w-4 h-4 mt-1 shrink-0" strokeWidth={1.75} style={{ color: 'var(--color-accent)' }} />
                      <div>
                        <p className="text-xs mok-muted">{locale === 'fa' ? 'واتساپ' : 'WhatsApp'}</p>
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
                      <MapPin className="w-4 h-4 mt-1 shrink-0" strokeWidth={1.75} style={{ color: 'var(--color-accent)' }} />
                      <div className="space-y-1">
                        <p className="text-xs mok-muted">{locale === 'fa' ? 'نشانی دبیرخانه' : 'Office Address'}</p>
                        {address && <p className="font-medium mok-body">{address}</p>}
                        {(cityProvince || ci?.postalCode) && (
                          <p className="text-xs mok-muted">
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
                            style={{ color: 'var(--color-accent)' }}
                          >
                            <span>{locale === 'fa' ? 'مشاهده موقعیت در نقشه' : 'Open in Google Maps'}</span>
                            <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.75} />
                          </a>
                        )}
                      </div>
                    </div>
                  )}

                  {(ci?.telegramUrl || ci?.instagramUrl || ci?.youtubeUrl) && (
                    <div className="pt-2 flex flex-wrap gap-2">
                      {ci.telegramUrl && (
                        <a
                          href={safeUrl(ci.telegramUrl)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mok-btn-secondary px-4 text-xs"
                        >
                          Telegram
                        </a>
                      )}
                      {ci.instagramUrl && (
                        <a
                          href={safeUrl(ci.instagramUrl)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mok-btn-secondary px-4 text-xs"
                        >
                          Instagram
                        </a>
                      )}
                      {ci.youtubeUrl && (
                        <a
                          href={safeUrl(ci.youtubeUrl)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mok-btn-secondary px-4 text-xs"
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
            <motion.div
              variants={fadeUpVariants}
              initial="hidden"
              animate="visible"
              className="mok-card p-6 lg:p-8"
            >
              <AnimatePresence mode="wait" initial={false}>
              {submitted ? (
                <motion.div
                  key="contact-submitted"
                  initial={{ opacity: 0, scale: 0.96, y: 8 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={MOK_SPRINGS.responsive}
                  className="py-12 text-center space-y-4"
                >
                  <CheckCircle2
                    strokeWidth={1.75}
                    className="w-10 h-10 mx-auto"
                    style={{ color: 'var(--color-success)' }}
                  />
                  <h2 className="mok-h3 mok-headline">
                    {locale === 'fa' ? 'پیام شما با موفقیت ثبت شد' : 'Message received'}
                  </h2>
                  <p className="text-sm mok-muted mok-body mx-auto">
                    {locale === 'fa'
                      ? 'دبیرخانه MOKPRO در اولین فرصت به پیام شما پاسخ خواهد داد.'
                      : 'The MOKPRO team will respond to your email shortly.'}
                  </p>
                  <SpringButton
                    data-motion-spring="true"
                    onClick={() => setSubmitted(false)}
                    className="mok-btn-primary mt-2 px-6 text-sm"
                  >
                    {locale === 'fa' ? 'ارسال پیام دیگر' : 'Send Another Message'}
                  </SpringButton>
                </motion.div>
              ) : (
                <motion.form
                  key="contact-form"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.18 }}
                  onSubmit={handleSubmit}
                  noValidate
                  className="space-y-6"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2 text-sm">
                      <label htmlFor="contact-name" className="block font-medium">
                        {locale === 'fa' ? 'نام و نام خانوادگی' : 'Full Name'}
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        value={name}
                        aria-invalid={fieldErrors.name ? true : undefined}
                        aria-describedby={fieldErrors.name ? 'contact-name-error' : undefined}
                        onChange={(e) => {
                          setName(e.target.value);
                          if (fieldErrors.name) setFieldErrors((p) => ({ ...p, name: undefined }));
                        }}
                        className="mok-input"
                      />
                      {fieldErrors.name && (
                        <p
                          id="contact-name-error"
                          className="flex items-center gap-1 text-xs"
                          style={{ color: 'var(--color-error)' }}
                        >
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
                          <span>{fieldErrors.name}</span>
                        </p>
                      )}
                    </div>
                    <div className="space-y-2 text-sm">
                      <label htmlFor="contact-email" className="block font-medium">
                        {locale === 'fa' ? 'ایمیل' : 'Email'}
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        dir="ltr"
                        value={email}
                        aria-invalid={fieldErrors.email ? true : undefined}
                        aria-describedby={fieldErrors.email ? 'contact-email-error' : undefined}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: undefined }));
                        }}
                        className="mok-input"
                      />
                      {fieldErrors.email && (
                        <p
                          id="contact-email-error"
                          className="flex items-center gap-1 text-xs"
                          style={{ color: 'var(--color-error)' }}
                        >
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
                          <span>{fieldErrors.email}</span>
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="space-y-2 text-sm">
                    <label htmlFor="contact-subject" className="block font-medium">
                      {locale === 'fa' ? 'موضوع' : 'Subject'}
                    </label>
                    <input
                      id="contact-subject"
                      type="text"
                      value={subject}
                      aria-invalid={fieldErrors.subject ? true : undefined}
                      aria-describedby={fieldErrors.subject ? 'contact-subject-error' : undefined}
                      onChange={(e) => {
                        setSubject(e.target.value);
                        if (fieldErrors.subject) setFieldErrors((p) => ({ ...p, subject: undefined }));
                      }}
                      className="mok-input"
                    />
                    {fieldErrors.subject && (
                      <p
                        id="contact-subject-error"
                        className="flex items-center gap-1 text-xs"
                        style={{ color: 'var(--color-error)' }}
                      >
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
                        <span>{fieldErrors.subject}</span>
                      </p>
                    )}
                  </div>
                  <div className="space-y-2 text-sm">
                    <label htmlFor="contact-message" className="block font-medium">
                      {locale === 'fa' ? 'متن پیام' : 'Message'}
                    </label>
                    <textarea
                      id="contact-message"
                      rows={5}
                      value={message}
                      aria-invalid={fieldErrors.message ? true : undefined}
                      aria-describedby={fieldErrors.message ? 'contact-message-error' : undefined}
                      onChange={(e) => {
                        setMessage(e.target.value);
                        if (fieldErrors.message) setFieldErrors((p) => ({ ...p, message: undefined }));
                      }}
                      className="mok-textarea"
                    />
                    {fieldErrors.message && (
                      <p
                        id="contact-message-error"
                        className="flex items-center gap-1 text-xs"
                        style={{ color: 'var(--color-error)' }}
                      >
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
                        <span>{fieldErrors.message}</span>
                      </p>
                    )}
                  </div>
                  {error && <FeedbackNotice tone="error">{error}</FeedbackNotice>}
                  <SpringButton
                    type="submit"
                    data-motion-spring="true"
                    disabled={submitting}
                    className="mok-btn-primary px-6 text-sm"
                  >
                    {submitting
                      ? locale === 'fa' ? 'در حال ارسال...' : 'Sending...'
                      : locale === 'fa' ? 'ارسال پیام' : 'Send Message'}
                  </SpringButton>
                </motion.form>
              )}
              </AnimatePresence>
            </motion.div>
          ) : (
            <div className="mok-card p-8 text-sm mok-muted">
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
    <div className="max-w-4xl mx-auto px-4 md:px-6 mok-section space-y-6">
      <h1 className="mok-h2 mok-headline">
        {t(page?.title, locale)}
      </h1>
      <p className="text-sm mok-muted mok-body">{t(page?.subtitle, locale)}</p>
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
    <div className="max-w-xl mx-auto px-6 py-24 text-center space-y-6">
      <p className="text-sm font-mono-tabular mok-muted">404</p>
      <h1 className="mok-h2 mok-headline">
        {locale === 'fa' ? 'صفحه مورد نظر پیدا نشد' : 'Page not found'}
      </h1>
      <p className="text-base mok-muted mok-body mx-auto">
        {locale === 'fa'
          ? 'نشانی واردشده ممکن است تغییر کرده باشد یا وجود نداشته باشد.'
          : 'The page you requested may have been moved or no longer exists.'}
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        <SpringButton
          data-motion-spring="true"
          onClick={() => onNavigate('/')}
          className="mok-btn-primary px-6 text-sm"
        >
          {locale === 'fa' ? 'بازگشت به صفحه اصلی' : 'Back Home'}
        </SpringButton>
        <SpringButton
          data-motion-spring="true"
          onClick={() => onNavigate('/download')}
          className="mok-btn-secondary px-6 text-sm"
        >
          {locale === 'fa' ? 'دانلود APK' : 'Download APK'}
        </SpringButton>
        <SpringButton
          data-motion-spring="true"
          onClick={onOpenSearch}
          className="mok-btn-ghost px-4 text-sm"
        >
          <Search className="w-4 h-4" strokeWidth={1.75} />
          <span>{locale === 'fa' ? 'جستجو' : 'Search'}</span>
        </SpringButton>
      </div>
    </div>
  );
}
