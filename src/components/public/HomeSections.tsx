import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  ChevronDown,
  Compass,
  Download,
  GraduationCap,
  Music,
  Play,
  PlaySquare,
  Sparkles,
  Users,
} from 'lucide-react';
import type {
  CmsState,
  Locale,
  PageSection,
  QuickAccessIconName,
  VideoItem,
} from '../../types/cms';
import { safeUrl, t } from '../../lib/utils';
import { MokBrandMark, OFFICIAL_MOKPRO_HERO_URL, SafeImage } from '../shared/MokBrandMark';

interface HomeSectionsProps {
  state: CmsState;
  locale: Locale;
  onNavigate: (path: string) => void;
  onPlayVideo: (video: VideoItem) => void;
}

const QUICK_ACCESS_ICONS: Record<QuickAccessIconName, typeof Users> = {
  users: Users,
  calendar: Calendar,
  graduation: GraduationCap,
  video: PlaySquare,
  award: Award,
  music: Music,
  book: BookOpen,
  download: Download,
  sparkles: Sparkles,
  compass: Compass,
};

function renderHeroWordmark(rawTitle: string, isDefaultBrand: boolean) {
  const upper = rawTitle.trim().toUpperCase();
  if (isDefaultBrand || upper === 'MOKPRO') {
    return (
      <span dir="ltr" className="inline-flex items-baseline justify-center font-extrabold tracking-[0.06em]">
        <span className="text-[#F8F7FF]">MOK</span>
        <span
          className="bg-clip-text text-transparent"
          style={{
            backgroundImage: 'linear-gradient(135deg, #963BFF 0%, #7138F5 45%, #BCA4FF 100%)',
          }}
        >
          PRO
        </span>
      </span>
    );
  }
  return <span>{rawTitle}</span>;
}

export function HomeSections({ state, locale, onNavigate, onPlayVideo }: HomeSectionsProps) {
  const [openFaqId, setOpenFaqId] = useState<string | null>(
    state.faqs.find((f) => f.status === 'published')?.id || null
  );

  const sections = [...state.homeSections]
    .filter((s) => !s.hidden)
    .sort((a, b) => a.order - b.order);

  const publishedApks = state.apks.filter((a) => a.status === 'published');
  const latestApk = publishedApks.find((a) => a.isRecommended) || publishedApks[0];
  const publishedVideos = [...state.videos]
    .filter((v) => v.status === 'published')
    .sort((a, b) => a.order - b.order)
    .slice(0, 3);
  const publishedNews = state.news.filter((n) => n.status === 'published').slice(0, 3);
  const publishedFaqs = [...state.faqs]
    .filter((f) => f.status === 'published')
    .sort((a, b) => a.order - b.order)
    .slice(0, 5);

  const ArrowIcon = locale === 'fa' ? ArrowLeft : ArrowRight;

  const renderSection = (section: PageSection) => {
    const alignClass =
      section.align === 'center'
        ? 'text-center items-center'
        : section.align === 'end'
          ? 'text-end items-end'
          : 'text-start items-start';

    const customBgStyle = section.bgColor ? { backgroundColor: section.bgColor } : undefined;
    const customTextStyle = section.textColor ? { color: section.textColor } : undefined;
    const padY = section.paddingY || 80;

    if (section.type === 'hero') {
      const heroBg = section.bgImage || OFFICIAL_MOKPRO_HERO_URL;
      const heroLogo = section.heroLogoUrl || section.foregroundImage || state.settings.logoUrl;
      const heroTitle = t(section.title, locale, state.settings.siteName || 'MOKPRO');
      const englishSub =
        section.heroEnglishSubtitle || 'MUSIC ORGANIZATIONS OF KERMANSHAH';
      const sloganText = t(
        section.heroSlogan,
        locale,
        locale === 'fa'
          ? 'فراتر از موسیقی، شبکه‌ای برای ساختن آینده موسیقی'
          : 'Beyond music, a network building the future of music'
      );
      const quickItems = (section.quickAccessItems || []).filter((q) => !q.hidden);

      return (
        <section
          key={section.id}
          className="relative overflow-hidden flex flex-col justify-between min-h-[640px] lg:min-h-[700px]"
          style={{
            backgroundColor: section.bgColor || '#05091B',
            color: section.textColor || '#F8F7FF',
            paddingTop: `${Math.max(48, Math.min(padY, 88))}px`,
            paddingBottom: '0px',
          }}
        >
          {/* Ambient radial lighting inspired by Reference Image 1 */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 55% 60% at 15% 42%, rgba(113,56,245,0.34) 0%, rgba(5,9,27,0) 70%), radial-gradient(ellipse 50% 55% at 86% 32%, rgba(150,59,255,0.28) 0%, rgba(5,9,27,0) 72%), radial-gradient(ellipse 80% 35% at 50% 96%, rgba(113,56,245,0.32) 0%, rgba(5,9,27,0) 72%)',
            }}
          />

          {/* Background artwork / video with soft vignette so text never collides */}
          {section.bgVideoUrl ? (
            <video
              autoPlay
              loop
              muted
              playsInline
              poster={heroBg || undefined}
              src={section.bgVideoUrl}
              className="absolute inset-0 w-full h-full object-cover opacity-30"
              style={{ objectPosition: section.imagePosition || 'center' }}
            />
          ) : heroBg ? (
            <img
              src={heroBg}
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover opacity-35 mix-blend-lighten"
              style={{ objectPosition: section.imagePosition || 'center' }}
            />
          ) : null}

          {/* Multi-layer deep midnight vignette keeping center ultra-legible */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(5,9,27,0.74) 0%, rgba(5,9,27,0.58) 42%, rgba(5,9,27,0.78) 78%, #05091B 100%), radial-gradient(ellipse 68% 64% at 50% 44%, rgba(5,9,27,0.82) 0%, rgba(5,9,27,0.35) 68%, rgba(5,9,27,0.18) 100%)',
            }}
          />

          {/* Subtle responsive vector flowing musical staff lines */}
          <svg
            aria-hidden="true"
            viewBox="0 0 1440 420"
            fill="none"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-x-0 top-12 w-full h-[360px] opacity-35"
          >
            <defs>
              <linearGradient id="mokproStaffLeft" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#963BFF" stopOpacity="0.85" />
                <stop offset="45%" stopColor="#7138F5" stopOpacity="0.32" />
                <stop offset="100%" stopColor="#BCA4FF" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="mokproStaffRight" x1="1" y1="0" x2="0" y2="0">
                <stop offset="0%" stopColor="#BCA4FF" stopOpacity="0.55" />
                <stop offset="50%" stopColor="#7138F5" stopOpacity="0.18" />
                <stop offset="100%" stopColor="#963BFF" stopOpacity="0" />
              </linearGradient>
            </defs>
            {[0, 14, 28, 42, 56].map((offset) => (
              <path
                key={`sl-${offset}`}
                d={`M-40 ${250 + offset} C 180 ${120 + offset}, 340 ${340 + offset}, 620 ${190 + offset}`}
                stroke="url(#mokproStaffLeft)"
                strokeWidth="1.2"
              />
            ))}
            {[0, 15, 30, 45].map((offset) => (
              <path
                key={`sr-${offset}`}
                d={`M1480 ${230 + offset} C 1220 ${110 + offset}, 1060 ${330 + offset}, 820 ${175 + offset}`}
                stroke="url(#mokproStaffRight)"
                strokeWidth="1"
              />
            ))}
          </svg>

          {/* Main hero center lockup */}
          <div className="relative z-10 mok-container flex-1 flex flex-col items-center justify-center text-center pt-4 pb-10 lg:pb-12">
            {/* Official preserved MOKPRO logo */}
            <div
              className="mb-5 p-2 rounded-[22px] border border-[#BCA4FF]/25 bg-[#05091B]/75 backdrop-blur-sm"
              style={{
                boxShadow:
                  '0 0 0 1px rgba(113,56,245,0.22), 0 18px 48px rgba(113,56,245,0.28)',
              }}
            >
              <MokBrandMark
                logoUrl={heroLogo}
                size={88}
                alt="MOKPRO official logo"
                className="rounded-[14px]"
              />
            </div>

            <h1
              className="font-extrabold mok-headline leading-none mb-3"
              style={{ fontSize: 'clamp(2.6rem, 6vw, 4.75rem)' }}
            >
              {renderHeroWordmark(heroTitle, heroTitle.trim().toUpperCase() === 'MOKPRO')}
            </h1>

            {englishSub && (
              <p
                dir="ltr"
                className="text-xs sm:text-sm font-medium tracking-[0.26em] uppercase text-[#F8F7FF]/90 mb-6"
              >
                {englishSub}
              </p>
            )}

            {/* Divider-flanked Persian brand slogan */}
            {sloganText && (
              <div className="flex items-center justify-center gap-4 w-full max-w-2xl mb-5">
                <span className="hidden sm:block h-px flex-1 bg-gradient-to-l from-[#BCA4FF]/65 to-transparent" />
                <p className="text-base sm:text-lg lg:text-xl font-medium text-[#F8F7FF] mok-headline">
                  {sloganText}
                </p>
                <span className="hidden sm:block h-px flex-1 bg-gradient-to-r from-[#BCA4FF]/65 to-transparent" />
              </div>
            )}

            {t(section.subtitle, locale) && (
              <p className="text-sm sm:text-base text-[#AAAAC4] max-w-2xl mok-body mb-7">
                {t(section.subtitle, locale)}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-center gap-3.5">
              <button
                type="button"
                onClick={() => onNavigate(section.ctaUrl || '/download')}
                className="mok-btn-accent h-12 px-7 text-sm font-semibold"
              >
                <Download className="w-4 h-4" />
                <span>
                  {t(
                    section.ctaLabel,
                    locale,
                    locale === 'fa' ? 'دانلود اپلیکیشن' : 'Download App'
                  )}
                </span>
              </button>
              {t(section.secondaryCtaLabel, locale) && (
                <button
                  type="button"
                  onClick={() => onNavigate(section.secondaryCtaUrl || '/events')}
                  className="inline-flex items-center justify-center gap-2 h-12 px-6 text-sm font-medium border transition-colors hover:bg-[#7138F5]/20 cursor-pointer whitespace-nowrap shrink-0"
                  style={{
                    borderColor: 'rgba(188,164,255,0.34)',
                    color: '#F8F7FF',
                    backgroundColor: 'rgba(11,18,48,0.62)',
                    borderRadius: 'var(--mok-btn-radius)',
                  }}
                >
                  <Calendar className="w-4 h-4 text-[#BCA4FF]" />
                  <span>{t(section.secondaryCtaLabel, locale)}</span>
                </button>
              )}
            </div>

            {latestApk && (
              <div className="flex flex-wrap items-center justify-center gap-3 mt-6 text-xs text-[#AAAAC4] tabular-nums">
                <span>
                  {locale === 'fa'
                    ? `نسخه ${latestApk.version}`
                    : `Version ${latestApk.version}`}
                </span>
                <span aria-hidden="true">·</span>
                <span>{latestApk.minAndroid}</span>
                <span aria-hidden="true">·</span>
                <span>
                  {latestApk.hasFile
                    ? latestApk.fileSize
                    : locale === 'fa'
                      ? 'آماده بارگذاری فایل'
                      : 'Pending APK upload'}
                </span>
              </div>
            )}
          </div>

          {/* Bottom horizon: 5 Quick-Access Shortcuts + subtle audience violet horizon */}
          {quickItems.length > 0 && (
            <div className="relative z-10 border-t border-[#BCA4FF]/15 bg-[#05091B]/72 backdrop-blur-md">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-transparent via-[#7138F5]/65 to-transparent"
              />
              <div className="mok-container py-5">
                <div
                  className={`grid gap-2 sm:gap-0 ${
                    quickItems.length >= 5
                      ? 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-5'
                      : quickItems.length === 4
                        ? 'grid-cols-2 lg:grid-cols-4'
                        : 'grid-cols-2 sm:grid-cols-3'
                  }`}
                >
                  {quickItems.map((item, idx) => {
                    const Icon = QUICK_ACCESS_ICONS[item.icon] || Music;
                    const label = t(item.label, locale);
                    const href = safeUrl(item.href || '/');
                    return (
                      <a
                        key={item.id}
                        href={href}
                        onClick={(e) => {
                          if ((item.href || '/').startsWith('/')) {
                            e.preventDefault();
                            onNavigate(item.href || '/');
                          }
                        }}
                        className={`group flex flex-col items-center justify-center gap-2.5 min-h-[78px] px-4 py-3 text-center transition-colors rounded-lg hover:bg-[#7138F5]/14 ${
                          idx > 0 ? 'lg:border-s lg:border-[#BCA4FF]/18' : ''
                        }`}
                      >
                        <Icon className="w-6 h-6 text-[#BCA4FF] transition-transform duration-200 group-hover:scale-110 group-hover:text-[#F8F7FF]" />
                        <span className="text-xs sm:text-sm font-medium text-[#F8F7FF]/92 group-hover:text-[#FFFFFF] leading-snug">
                          {label}
                        </span>
                      </a>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </section>
      );
    }

    if (section.type === 'features') {
      const items = section.items || [];
      return (
        <section
          key={section.id}
          style={{
            ...customBgStyle,
            ...customTextStyle,
            paddingTop: `${padY}px`,
            paddingBottom: `${padY}px`,
          }}
        >
          <div className="mok-container">
            <div className={`flex flex-col gap-3 max-w-2xl mb-12 ${alignClass}`}>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mok-headline">
                {t(section.title, locale)}
              </h2>
              <p className="text-base opacity-75 mok-body">{t(section.subtitle, locale)}</p>
            </div>
            <div
              className={`grid gap-6 ${
                section.layout === 'bento'
                  ? 'grid-cols-1 md:grid-cols-12'
                  : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4'
              }`}
            >
              {items.map((item, idx) => {
                const rowIdx = Math.floor(idx / 2);
                const isLastOdd = items.length % 2 === 1 && idx === items.length - 1;
                const bentoSpan = isLastOdd
                  ? 'md:col-span-12'
                  : rowIdx % 2 === 0
                    ? idx % 2 === 0
                      ? 'md:col-span-7'
                      : 'md:col-span-5'
                    : idx % 2 === 0
                      ? 'md:col-span-5'
                      : 'md:col-span-7';

                const cardBody = (
                  <>
                    {item.imageUrl && (
                      <div className="mb-4 -mx-6 -mt-6 sm:-mx-7 sm:-mt-7 aspect-[16/9] overflow-hidden rounded-t-[calc(var(--mok-radius-lg)-1px)]">
                        <SafeImage
                          src={item.imageUrl}
                          alt={t(item.title, locale)}
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      </div>
                    )}
                    <div className="space-y-2.5 flex-1">
                      {t(item.meta, locale) && (
                        <p
                          className="text-xs font-semibold tabular-nums"
                          style={{ color: 'var(--mok-accent)' }}
                        >
                          {t(item.meta, locale)}
                        </p>
                      )}
                      <h3 className="text-lg sm:text-xl font-semibold tracking-tight mok-headline">
                        {t(item.title, locale)}
                      </h3>
                      <p className="text-sm mok-body opacity-80">{t(item.description, locale)}</p>
                    </div>
                    {item.href && (
                      <div
                        className="pt-4 mt-2 flex items-center gap-1.5 text-xs font-semibold border-t"
                        style={{
                          borderColor: 'var(--mok-border)',
                          color: 'var(--mok-accent)',
                        }}
                      >
                        <span>{locale === 'fa' ? 'مشاهده جزئیات' : 'Explore'}</span>
                        <ArrowIcon className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                      </div>
                    )}
                  </>
                );

                if (item.href) {
                  return (
                    <a
                      key={item.id}
                      href={safeUrl(item.href)}
                      onClick={(e) => {
                        if (item.href!.startsWith('/')) {
                          e.preventDefault();
                          onNavigate(item.href!);
                        }
                      }}
                      className={`mok-card-interactive group p-6 sm:p-7 flex flex-col justify-between gap-2 text-start ${
                        section.layout === 'bento' ? bentoSpan : ''
                      }`}
                    >
                      {cardBody}
                    </a>
                  );
                }

                return (
                  <div
                    key={item.id}
                    className={`mok-card-interactive group p-6 sm:p-7 flex flex-col justify-between gap-2 ${
                      section.layout === 'bento' ? bentoSpan : ''
                    }`}
                  >
                    {cardBody}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      );
    }

    if (section.type === 'showcase') {
      return (
        <section
          key={section.id}
          className="border-y"
          style={{
            backgroundColor: section.bgColor || 'var(--mok-surface)',
            color: section.textColor || 'var(--mok-text)',
            borderColor: 'var(--mok-border)',
            paddingTop: `${padY}px`,
            paddingBottom: `${padY}px`,
          }}
        >
          <div className="mok-container grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
            <div
              className="lg:col-span-6 overflow-hidden border"
              style={{
                borderRadius: 'var(--mok-radius-lg)',
                borderColor: 'var(--mok-border)',
                boxShadow: 'var(--mok-shadow-md)',
              }}
            >
              <SafeImage
                src={section.foregroundImage || section.bgImage}
                alt={t(section.title, locale)}
                objectPosition={section.imagePosition}
                className="w-full h-72 lg:h-full min-h-[340px] object-cover"
              />
            </div>
            <div className="lg:col-span-6 flex flex-col justify-center space-y-5">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mok-headline">
                {t(section.title, locale)}
              </h2>
              <p className="text-base mok-body opacity-85">{t(section.subtitle, locale)}</p>
              {t(section.body, locale) && (
                <p className="text-sm mok-body opacity-75">{t(section.body, locale)}</p>
              )}
              {t(section.ctaLabel, locale) && (
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => onNavigate(section.ctaUrl || '/download')}
                    className="mok-btn-accent h-11 px-6 text-sm"
                  >
                    <span>{t(section.ctaLabel, locale)}</span>
                    <ArrowIcon className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </section>
      );
    }

    if (section.type === 'video') {
      return (
        <section
          key={section.id}
          style={{
            ...customBgStyle,
            ...customTextStyle,
            paddingTop: `${padY}px`,
            paddingBottom: `${padY}px`,
          }}
        >
          <div className="mok-container">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div className="space-y-2 max-w-xl">
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mok-headline">
                  {t(section.title, locale)}
                </h2>
                <p className="text-sm sm:text-base opacity-75 mok-body">
                  {t(section.subtitle, locale)}
                </p>
              </div>
              {t(section.ctaLabel, locale) && (
                <button
                  type="button"
                  onClick={() => onNavigate(section.ctaUrl || '/videos')}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold cursor-pointer whitespace-nowrap shrink-0 hover:opacity-80 transition-opacity rounded-xs"
                  style={{ color: 'var(--mok-accent)' }}
                >
                  <span>{t(section.ctaLabel, locale)}</span>
                  <ArrowIcon className="w-4 h-4" />
                </button>
              )}
            </div>

            {publishedVideos.length === 0 ? (
              <div className="mok-card p-10 text-center text-sm opacity-70">
                {locale === 'fa' ? 'هنوز ویدیویی منتشر نشده است.' : 'No videos published yet.'}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {publishedVideos.map((video) => (
                  <button
                    key={video.id}
                    type="button"
                    onClick={() => onPlayVideo(video)}
                    className="mok-card-interactive overflow-hidden text-start group cursor-pointer flex flex-col"
                  >
                    <div className="relative aspect-video overflow-hidden bg-[#05091B]">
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
                      <div className="text-xs opacity-65 flex items-center gap-2 tabular-nums">
                        <span>{t(video.category, locale)}</span>
                        <span aria-hidden="true">·</span>
                        <span>{video.duration}</span>
                      </div>
                      <h3 className="text-base font-semibold leading-snug">
                        {t(video.title, locale)}
                      </h3>
                      <p className="text-sm opacity-75 line-clamp-2 mok-body">
                        {t(video.description, locale)}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </section>
      );
    }

    if (section.type === 'news') {
      return (
        <section
          key={section.id}
          className="border-t"
          style={{
            backgroundColor: section.bgColor || 'var(--mok-surface)',
            color: section.textColor || 'var(--mok-text)',
            borderColor: 'var(--mok-border)',
            paddingTop: `${padY}px`,
            paddingBottom: `${padY}px`,
          }}
        >
          <div className="mok-container">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div className="space-y-2 max-w-xl">
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mok-headline">
                  {t(section.title, locale)}
                </h2>
                <p className="text-sm sm:text-base opacity-75 mok-body">
                  {t(section.subtitle, locale)}
                </p>
              </div>
              {t(section.ctaLabel, locale) && (
                <button
                  type="button"
                  onClick={() => onNavigate(section.ctaUrl || '/news')}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold cursor-pointer whitespace-nowrap shrink-0 hover:opacity-80 transition-opacity rounded-xs"
                  style={{ color: 'var(--mok-accent)' }}
                >
                  <span>{t(section.ctaLabel, locale)}</span>
                  <ArrowIcon className="w-4 h-4" />
                </button>
              )}
            </div>

            {publishedNews.length === 0 ? (
              <div className="mok-card p-10 text-center text-sm opacity-70">
                {locale === 'fa' ? 'هنوز خبری منتشر نشده است.' : 'No announcements published yet.'}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {publishedNews.map((article) => (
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
                    <div className="aspect-[4/3] overflow-hidden bg-[#05091B]">
                      <SafeImage
                        src={article.featuredImage}
                        alt={t(article.title, locale)}
                        className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-105"
                      />
                    </div>
                    <div className="p-5 sm:p-6 space-y-2.5 flex-1 flex flex-col">
                      <div className="text-xs opacity-65 flex items-center gap-2 tabular-nums">
                        <span>{t(article.category, locale)}</span>
                        <span aria-hidden="true">·</span>
                        <span>{article.publishedAt}</span>
                      </div>
                      <h3 className="text-lg font-semibold leading-snug">
                        {t(article.title, locale)}
                      </h3>
                      <p className="text-sm opacity-75 mok-body line-clamp-2">
                        {t(article.excerpt, locale)}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>
      );
    }

    if (section.type === 'faq') {
      return (
        <section
          key={section.id}
          style={{
            ...customBgStyle,
            ...customTextStyle,
            paddingTop: `${padY}px`,
            paddingBottom: `${padY}px`,
          }}
        >
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center space-y-2 mb-10">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mok-headline">
                {t(section.title, locale)}
              </h2>
              <p className="text-sm sm:text-base opacity-75 mok-body">
                {t(section.subtitle, locale)}
              </p>
            </div>
            <div className="divide-y border-y" style={{ borderColor: 'var(--mok-border)' }}>
              {publishedFaqs.map((faq) => {
                const isOpen = openFaqId === faq.id;
                const panelId = `home-faq-panel-${faq.id}`;
                return (
                  <div key={faq.id}>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                      className="w-full py-5 px-1 flex items-center justify-between gap-4 text-start cursor-pointer transition-colors hover:opacity-90 rounded-xs"
                    >
                      <span className="font-medium text-base leading-snug">
                        {t(faq.question, locale)}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 shrink-0 text-[#BCA4FF] transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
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
            {t(section.ctaLabel, locale) && (
              <div className="mt-8 text-center">
                <button
                  type="button"
                  onClick={() => onNavigate(section.ctaUrl || '/faq')}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold cursor-pointer hover:opacity-80 transition-opacity rounded-xs"
                  style={{ color: 'var(--mok-accent)' }}
                >
                  <span>{t(section.ctaLabel, locale)}</span>
                  <ArrowIcon className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </section>
      );
    }

    if (section.type === 'download_cta') {
      return (
        <section
          key={section.id}
          className="relative overflow-hidden border-t"
          style={{
            borderColor: 'var(--mok-border)',
            background:
              section.bgColor ||
              'radial-gradient(ellipse 70% 80% at 50% 0%, rgba(113,56,245,0.32) 0%, #0B1230 60%, #05091B 100%)',
            color: section.textColor || '#F8F7FF',
            paddingTop: `${padY}px`,
            paddingBottom: `${padY}px`,
          }}
        >
          <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-5">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mok-headline">
              {t(section.title, locale)}
            </h2>
            <p className="text-base opacity-85 max-w-2xl mx-auto mok-body">
              {t(section.subtitle, locale)}
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => onNavigate(section.ctaUrl || '/download')}
                className="mok-btn-accent h-12 px-8 text-sm"
              >
                <Download className="w-4 h-4" />
                <span>
                  {t(
                    section.ctaLabel,
                    locale,
                    locale === 'fa' ? 'دانلود نسخه رسمی' : 'Download Official APK'
                  )}
                </span>
              </button>
            </div>
          </div>
        </section>
      );
    }

    // Generic text_block / about / contact sections added via Visual Builder
    return (
      <section
        key={section.id}
        style={{
          ...customBgStyle,
          ...customTextStyle,
          paddingTop: `${padY}px`,
          paddingBottom: `${padY}px`,
        }}
      >
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className={`flex flex-col gap-4 ${alignClass}`}>
            <h2 className="text-3xl font-bold tracking-tight mok-headline">
              {t(section.title, locale)}
            </h2>
            <p className="text-base opacity-80 leading-8 max-w-3xl">
              {t(section.subtitle, locale)}
            </p>
            {t(section.body, locale) && (
              <p className="text-sm opacity-75 leading-7 max-w-3xl">{t(section.body, locale)}</p>
            )}
            {section.foregroundImage && (
              <div
                className="w-full mt-4 overflow-hidden border"
                style={{
                  borderRadius: 'var(--mok-radius-lg)',
                  borderColor: 'var(--mok-border)',
                }}
              >
                <SafeImage
                  src={section.foregroundImage}
                  alt={t(section.title, locale)}
                  objectPosition={section.imagePosition}
                  className="w-full max-h-[420px] object-cover"
                />
              </div>
            )}
            {t(section.ctaLabel, locale) && (
              <div className="pt-2">
                <a
                  href={safeUrl(section.ctaUrl || '/contact')}
                  onClick={(e) => {
                    if ((section.ctaUrl || '/contact').startsWith('/')) {
                      e.preventDefault();
                      onNavigate(section.ctaUrl || '/contact');
                    }
                  }}
                  className="mok-btn-primary inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold"
                >
                  <span>{t(section.ctaLabel, locale)}</span>
                  <ArrowIcon className="w-4 h-4" />
                </a>
              </div>
            )}
          </div>
        </div>
      </section>
    );
  };

  return <div>{sections.map(renderSection)}</div>;
}
