import { useRef, useState } from 'react';
import { motion } from 'motion/react';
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
import {
  MOK_SPRINGS,
  VIEWPORT_ONCE,
  fadeUpVariants,
  heroItemVariants,
  heroLogoVariants,
  subtleFadeUpVariants,
} from '../../lib/motion';
import {
  AnimatedCollapse,
  HeroParallaxLayer,
  SpringButton,
  SpringLink,
  StaggerGroup,
  StaggerItem,
  TiltCard,
  TiltLayer,
} from '../motion/MokMotion';
import {
  isHeritageHeroImage,
  MokBrandMark,
  OFFICIAL_MOKPRO_HERO_URL,
  resolveHeritageImageUrl,
  SafeImage,
} from '../shared/MokBrandMark';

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
      <span dir="ltr" className="inline-flex items-baseline justify-center font-bold">
        <span className="text-[#F8F7FF]">MOK</span>
        <span
          className="bg-clip-text text-transparent"
          style={{
            backgroundImage: 'linear-gradient(135deg, #963BFF 0%, #7138F5 45%, #C4B0FF 100%)',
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
  const heroRef = useRef<HTMLElement>(null);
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

    if (section.type === 'hero') {
      const heroBg = resolveHeritageImageUrl(section.bgImage) || OFFICIAL_MOKPRO_HERO_URL;
      const isHeritageBg = isHeritageHeroImage(heroBg);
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
          ref={heroRef}
          key={section.id}
          className="relative overflow-hidden flex flex-col justify-between min-h-[640px] lg:min-h-[700px] pt-12 lg:pt-16"
          style={{
            backgroundColor: section.bgColor || 'var(--color-hero-bg)',
            color: section.textColor || 'var(--color-hero-text)',
          }}
        >
          {/* Background artwork / video with natural heritage exposure (no purple blend haze) */}
          {section.bgVideoUrl ? (
            <video
              autoPlay
              loop
              muted
              playsInline
              poster={heroBg || undefined}
              src={section.bgVideoUrl}
              className="absolute inset-0 w-full h-full object-cover opacity-75 mok-hero-heritage-bg"
              style={{ objectPosition: section.imagePosition || 'center' }}
            />
          ) : heroBg ? (
            <img
              src={heroBg}
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover mok-hero-heritage-bg"
              style={{
                objectPosition: isHeritageBg
                  ? 'center 18%'
                  : section.imagePosition || 'center',
              }}
            />
          ) : null}

          {/* Ambient purple identity glow kept on the LEFT (treble clef) and bottom horizon */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 mok-hero-ambient" />

          {/* Localized center text-readability scrim leaving Taq Bostan on the right clear */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 mok-hero-scrim" />

          {/* Subtle responsive vector flowing musical staff lines (decorative left side ONLY — gentle scroll parallax) */}
          <HeroParallaxLayer
            targetRef={heroRef}
            offsetY={28}
            className="pointer-events-none absolute inset-x-0 top-12 w-full h-[360px]"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 1440 420"
              fill="none"
              preserveAspectRatio="none"
              className="w-full h-full opacity-28"
            >
              <defs>
                <linearGradient id="mokproStaffLeft" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#963BFF" stopOpacity="0.82" />
                  <stop offset="45%" stopColor="#7138F5" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#BCA4FF" stopOpacity="0" />
                </linearGradient>
              </defs>
              {[0, 14, 28, 42, 56].map((offset) => (
                <path
                  key={`sl-${offset}`}
                  d={`M-40 ${250 + offset} C 160 ${120 + offset}, 310 ${340 + offset}, 540 ${190 + offset}`}
                  stroke="url(#mokproStaffLeft)"
                  strokeWidth="1.2"
                />
              ))}
            </svg>
          </HeroParallaxLayer>

          {/* Main hero center lockup — coordinated sequential entrance */}
          <StaggerGroup
            immediate
            delay={0.04}
            className="relative z-10 mok-container flex-1 flex flex-col items-center justify-center text-center pt-4 pb-12 mok-hero-text-shadow"
          >
            {/* Official preserved MOKPRO logo */}
            <motion.div
              variants={heroLogoVariants}
              className="mb-6 p-2 border bg-[#05091B]/75 backdrop-blur-sm"
              style={{
                borderRadius: 'var(--radius-card)',
                borderColor: 'rgba(196,176,255,0.28)',
                boxShadow: 'var(--shadow-md)',
              }}
            >
              <MokBrandMark
                logoUrl={heroLogo}
                size={88}
                alt="MOKPRO official logo"
                className="rounded-lg"
              />
            </motion.div>

            <motion.h1
              variants={heroItemVariants}
              className="font-bold mok-headline leading-none mb-3"
              style={{ fontSize: 'clamp(2.5rem, 6vw, 4.5rem)' }}
            >
              {renderHeroWordmark(heroTitle, heroTitle.trim().toUpperCase() === 'MOKPRO')}
            </motion.h1>

            {englishSub && (
              <motion.p
                variants={heroItemVariants}
                dir="ltr"
                className="text-xs sm:text-sm font-medium uppercase text-[#F8F7FF] mb-6"
              >
                {englishSub}
              </motion.p>
            )}

            {/* Divider-flanked Persian brand slogan */}
            {sloganText && (
              <motion.div
                variants={heroItemVariants}
                className="flex items-center justify-center gap-4 w-full max-w-2xl mb-4"
              >
                <span className="hidden sm:block h-px flex-1 bg-gradient-to-l from-[#C4B0FF]/65 to-transparent" />
                <p className="text-base sm:text-lg lg:text-xl font-medium text-[#F8F7FF] mok-headline">
                  {sloganText}
                </p>
                <span className="hidden sm:block h-px flex-1 bg-gradient-to-r from-[#C4B0FF]/65 to-transparent" />
              </motion.div>
            )}

            {t(section.subtitle, locale) && (
              <motion.p
                variants={heroItemVariants}
                className="text-sm sm:text-base text-[#D2CFE8] mok-body mx-auto mb-8"
              >
                {t(section.subtitle, locale)}
              </motion.p>
            )}

            <motion.div
              variants={heroItemVariants}
              className="flex flex-wrap items-center justify-center gap-4"
            >
              <SpringButton
                data-motion-spring="true"
                onClick={() => onNavigate(section.ctaUrl || '/download')}
                className="mok-btn-primary px-6 text-sm"
              >
                <Download className="w-4 h-4" strokeWidth={1.75} />
                <span>
                  {t(
                    section.ctaLabel,
                    locale,
                    locale === 'fa' ? 'دانلود اپلیکیشن' : 'Download App'
                  )}
                </span>
              </SpringButton>
              {t(section.secondaryCtaLabel, locale) && (
                <SpringButton
                  data-motion-spring="true"
                  onClick={() => onNavigate(section.secondaryCtaUrl || '/events')}
                  className="mok-btn-secondary px-6 text-sm"
                  style={{
                    borderColor: 'rgba(196,176,255,0.42)',
                    color: '#F8F7FF',
                    backgroundColor: 'rgba(11,18,48,0.72)',
                  }}
                >
                  <Calendar className="w-4 h-4 text-[#C4B0FF]" strokeWidth={1.75} />
                  <span>{t(section.secondaryCtaLabel, locale)}</span>
                </SpringButton>
              )}
            </motion.div>

            {latestApk && (
              <motion.div
                variants={heroItemVariants}
                className="flex flex-wrap items-center justify-center gap-3 mt-6 text-xs text-[#D2CFE8] tabular-nums"
              >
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
              </motion.div>
            )}
          </StaggerGroup>

          {/* Bottom horizon: Quick-Access Shortcuts — staggered coordinated reveal */}
          {quickItems.length > 0 && (
            <div className="relative z-10 border-t border-[#C4B0FF]/18 bg-[#05091B]/78 backdrop-blur-md">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-transparent via-[#7138F5]/65 to-transparent"
              />
              <div className="mok-container py-4">
                <StaggerGroup
                  immediate
                  tight
                  delay={0.28}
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
                      <motion.a
                        key={item.id}
                        variants={subtleFadeUpVariants}
                        whileHover={{ y: -2 }}
                        whileTap={{ scale: 0.97 }}
                        transition={MOK_SPRINGS.responsive}
                        href={href}
                        onClick={(e) => {
                          if ((item.href || '/').startsWith('/')) {
                            e.preventDefault();
                            onNavigate(item.href || '/');
                          }
                        }}
                        className={`group flex flex-col items-center justify-center gap-2 min-h-[80px] px-4 py-3 text-center transition-colors rounded-lg hover:bg-[#7138F5]/16 ${
                          idx > 0 ? 'lg:border-s lg:border-[#C4B0FF]/20' : ''
                        }`}
                      >
                        <Icon
                          strokeWidth={1.75}
                          className="w-6 h-6 text-[#C4B0FF] transition-colors duration-200 group-hover:text-[#F8F7FF]"
                        />
                        <span className="text-xs sm:text-sm font-medium text-[#F8F7FF] leading-snug">
                          {label}
                        </span>
                      </motion.a>
                    );
                  })}
                </StaggerGroup>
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
          className="mok-section"
          style={{ ...customBgStyle, ...customTextStyle }}
        >
          <div className="mok-container">
            <motion.div
              variants={fadeUpVariants}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className={`flex flex-col gap-3 max-w-2xl mb-12 ${alignClass}`}
            >
              <h2 className="mok-h2 mok-headline">
                {t(section.title, locale)}
              </h2>
              <p className="text-base mok-muted mok-body">{t(section.subtitle, locale)}</p>
            </motion.div>
            <StaggerGroup
              className={`grid gap-4 lg:gap-6 ${
                section.layout === 'bento'
                  ? 'grid-cols-1 md:grid-cols-12'
                  : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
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
                      <div className="mb-4 -mx-6 -mt-6 aspect-[16/9] overflow-hidden rounded-t-[11px]">
                        <SafeImage
                          src={item.imageUrl}
                          alt={t(item.title, locale)}
                          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                        />
                      </div>
                    )}
                    <div className="space-y-2 flex-1">
                      {t(item.meta, locale) && (
                        <TiltLayer>
                          <p
                            className="text-xs font-medium tabular-nums"
                            style={{ color: 'var(--color-accent)' }}
                          >
                            {t(item.meta, locale)}
                          </p>
                        </TiltLayer>
                      )}
                      <h3 className="text-xl font-bold mok-headline">
                        {t(item.title, locale)}
                      </h3>
                      <p className="text-sm mok-body mok-muted">{t(item.description, locale)}</p>
                    </div>
                    {item.href && (
                      <div
                        className="pt-4 mt-2 flex items-center gap-2 text-sm font-medium border-t"
                        style={{
                          borderColor: 'var(--color-border)',
                          color: 'var(--color-accent)',
                        }}
                      >
                        <span>{locale === 'fa' ? 'مشاهده جزئیات' : 'Explore'}</span>
                        <ArrowIcon className="w-4 h-4 transition-transform group-hover:translate-x-0.5" strokeWidth={1.75} />
                      </div>
                    )}
                  </>
                );

                return (
                  <StaggerItem
                    key={item.id}
                    className={section.layout === 'bento' ? bentoSpan : ''}
                  >
                    <TiltCard className="h-full" maxRotateX={4.5} maxRotateY={4.5}>
                      {item.href ? (
                        <a
                          href={safeUrl(item.href)}
                          onClick={(e) => {
                            if (item.href!.startsWith('/')) {
                              e.preventDefault();
                              onNavigate(item.href!);
                            }
                          }}
                          className="mok-card-interactive group p-6 h-full flex flex-col justify-between gap-2 text-start"
                        >
                          {cardBody}
                        </a>
                      ) : (
                        <div className="mok-card-interactive group p-6 h-full flex flex-col justify-between gap-2">
                          {cardBody}
                        </div>
                      )}
                    </TiltCard>
                  </StaggerItem>
                );
              })}
            </StaggerGroup>
          </div>
        </section>
      );
    }

    if (section.type === 'showcase') {
      return (
        <section
          key={section.id}
          className="mok-section border-y"
          style={{
            backgroundColor: section.bgColor || 'var(--color-surface)',
            color: section.textColor || 'var(--color-text)',
            borderColor: 'var(--color-border)',
          }}
        >
          <StaggerGroup className="mok-container grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <StaggerItem className="lg:col-span-6">
              <div
                className="h-full overflow-hidden border"
                style={{
                  borderRadius: 'var(--radius-card)',
                  borderColor: 'var(--color-border)',
                  boxShadow: 'var(--shadow-md)',
                }}
              >
                <SafeImage
                  src={section.foregroundImage || section.bgImage}
                  alt={t(section.title, locale)}
                  objectPosition={section.imagePosition}
                  className="w-full h-72 lg:h-full min-h-[340px] object-cover"
                />
              </div>
            </StaggerItem>
            <StaggerItem className="lg:col-span-6 flex flex-col justify-center space-y-4">
              <h2 className="mok-h2 mok-headline">
                {t(section.title, locale)}
              </h2>
              <p className="text-base mok-body text-[var(--color-text)]">{t(section.subtitle, locale)}</p>
              {t(section.body, locale) && (
                <p className="text-sm mok-body mok-muted">{t(section.body, locale)}</p>
              )}
              {t(section.ctaLabel, locale) && (
                <div className="pt-2">
                  <SpringButton
                    data-motion-spring="true"
                    onClick={() => onNavigate(section.ctaUrl || '/download')}
                    className="mok-btn-primary px-6 text-sm"
                  >
                    <span>{t(section.ctaLabel, locale)}</span>
                    <ArrowIcon className="w-4 h-4" strokeWidth={1.75} />
                  </SpringButton>
                </div>
              )}
            </StaggerItem>
          </StaggerGroup>
        </section>
      );
    }

    if (section.type === 'video') {
      return (
        <section
          key={section.id}
          className="mok-section"
          style={{ ...customBgStyle, ...customTextStyle }}
        >
          <div className="mok-container">
            <motion.div
              variants={fadeUpVariants}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12"
            >
              <div className="space-y-2 max-w-xl">
                <h2 className="mok-h2 mok-headline">
                  {t(section.title, locale)}
                </h2>
                <p className="text-base mok-muted mok-body">
                  {t(section.subtitle, locale)}
                </p>
              </div>
              {t(section.ctaLabel, locale) && (
                <SpringButton
                  data-motion-spring="true"
                  onClick={() => onNavigate(section.ctaUrl || '/videos')}
                  className="mok-btn-ghost px-3 text-sm font-medium"
                  style={{ color: 'var(--color-accent)' }}
                >
                  <span>{t(section.ctaLabel, locale)}</span>
                  <ArrowIcon className="w-4 h-4" strokeWidth={1.75} />
                </SpringButton>
              )}
            </motion.div>

            {publishedVideos.length === 0 ? (
              <div className="mok-card p-8 text-center text-sm mok-muted">
                {locale === 'fa' ? 'هنوز ویدیویی منتشر نشده است.' : 'No videos published yet.'}
              </div>
            ) : (
              <StaggerGroup className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
                {publishedVideos.map((video) => (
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
                          </div>
                          <h3 className="text-base font-bold leading-snug">
                            {t(video.title, locale)}
                          </h3>
                          <p className="text-sm mok-muted line-clamp-2 mok-body">
                            {t(video.description, locale)}
                          </p>
                        </div>
                      </button>
                    </TiltCard>
                  </StaggerItem>
                ))}
              </StaggerGroup>
            )}
          </div>
        </section>
      );
    }

    if (section.type === 'news') {
      return (
        <section
          key={section.id}
          className="mok-section border-t"
          style={{
            backgroundColor: section.bgColor || 'var(--color-surface)',
            color: section.textColor || 'var(--color-text)',
            borderColor: 'var(--color-border)',
          }}
        >
          <div className="mok-container">
            <motion.div
              variants={fadeUpVariants}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12"
            >
              <div className="space-y-2 max-w-xl">
                <h2 className="mok-h2 mok-headline">
                  {t(section.title, locale)}
                </h2>
                <p className="text-base mok-muted mok-body">
                  {t(section.subtitle, locale)}
                </p>
              </div>
              {t(section.ctaLabel, locale) && (
                <SpringButton
                  data-motion-spring="true"
                  onClick={() => onNavigate(section.ctaUrl || '/news')}
                  className="mok-btn-ghost px-3 text-sm font-medium"
                  style={{ color: 'var(--color-accent)' }}
                >
                  <span>{t(section.ctaLabel, locale)}</span>
                  <ArrowIcon className="w-4 h-4" strokeWidth={1.75} />
                </SpringButton>
              )}
            </motion.div>

            {publishedNews.length === 0 ? (
              <div className="mok-card p-8 text-center text-sm mok-muted">
                {locale === 'fa' ? 'هنوز خبری منتشر نشده است.' : 'No announcements published yet.'}
              </div>
            ) : (
              <StaggerGroup className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
                {publishedNews.map((article) => (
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
                          <h3 className="text-lg font-bold leading-snug">
                            {t(article.title, locale)}
                          </h3>
                          <p className="text-sm mok-muted mok-body line-clamp-2">
                            {t(article.excerpt, locale)}
                          </p>
                        </div>
                      </article>
                    </TiltCard>
                  </StaggerItem>
                ))}
              </StaggerGroup>
            )}
          </div>
        </section>
      );
    }

    if (section.type === 'faq') {
      return (
        <section
          key={section.id}
          className="mok-section"
          style={{ ...customBgStyle, ...customTextStyle }}
        >
          <div className="max-w-3xl mx-auto px-4 md:px-6">
            <motion.div
              variants={fadeUpVariants}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="text-center space-y-2 mb-12"
            >
              <h2 className="mok-h2 mok-headline">
                {t(section.title, locale)}
              </h2>
              <p className="text-base mok-muted mok-body mx-auto">
                {t(section.subtitle, locale)}
              </p>
            </motion.div>
            <StaggerGroup
              tight
              className="divide-y divide-[var(--color-border)] border-y border-[var(--color-border)]"
            >
              {publishedFaqs.map((faq) => {
                const isOpen = openFaqId === faq.id;
                const panelId = `home-faq-panel-${faq.id}`;
                return (
                  <StaggerItem key={faq.id} subtle>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                      className="w-full min-h-11 py-4 px-1 flex items-center justify-between gap-4 text-start cursor-pointer transition-colors hover:text-[var(--color-accent)] rounded"
                    >
                      <span className="font-medium text-base leading-snug">
                        {t(faq.question, locale)}
                      </span>
                      <motion.span
                        animate={{ rotate: isOpen ? 180 : 0 }}
                        transition={MOK_SPRINGS.responsive}
                        className="shrink-0 inline-flex"
                      >
                        <ChevronDown
                          strokeWidth={1.75}
                          style={{ color: 'var(--color-accent)' }}
                          className="w-4 h-4"
                        />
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
            {t(section.ctaLabel, locale) && (
              <div className="mt-8 text-center">
                <SpringButton
                  data-motion-spring="true"
                  onClick={() => onNavigate(section.ctaUrl || '/faq')}
                  className="mok-btn-ghost px-4 text-sm font-medium"
                  style={{ color: 'var(--color-accent)' }}
                >
                  <span>{t(section.ctaLabel, locale)}</span>
                  <ArrowIcon className="w-4 h-4" strokeWidth={1.75} />
                </SpringButton>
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
          className="mok-section relative overflow-hidden border-t"
          style={{
            borderColor: 'var(--color-border)',
            background:
              section.bgColor ||
              'radial-gradient(ellipse 70% 80% at 50% 0%, rgba(113,56,245,0.28) 0%, #0B1230 62%, #05091B 100%)',
            color: section.textColor || '#F8F7FF',
          }}
        >
          <motion.div
            variants={fadeUpVariants}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT_ONCE}
            className="relative z-10 mok-container max-w-4xl text-center space-y-6"
          >
            <h2 className="mok-h2 mok-headline">
              {t(section.title, locale)}
            </h2>
            <p className="text-base text-[#D2CFE8] mx-auto mok-body">
              {t(section.subtitle, locale)}
            </p>
            <div className="pt-2">
              <SpringButton
                data-motion-spring="true"
                onClick={() => onNavigate(section.ctaUrl || '/download')}
                className="mok-btn-primary px-8 text-sm"
              >
                <Download className="w-4 h-4" strokeWidth={1.75} />
                <span>
                  {t(
                    section.ctaLabel,
                    locale,
                    locale === 'fa' ? 'دانلود نسخه رسمی' : 'Download Official APK'
                  )}
                </span>
              </SpringButton>
            </div>
          </motion.div>
        </section>
      );
    }

    // Generic text_block / about / contact sections added via Visual Builder
    return (
      <section
        key={section.id}
        className="mok-section"
        style={{ ...customBgStyle, ...customTextStyle }}
      >
        <div className="mok-container">
          <div className={`flex flex-col gap-4 ${alignClass}`}>
            <h2 className="mok-h2 mok-headline">
              {t(section.title, locale)}
            </h2>
            <p className="text-base mok-body text-[var(--color-text)]">
              {t(section.subtitle, locale)}
            </p>
            {t(section.body, locale) && (
              <p className="text-sm mok-body mok-muted">{t(section.body, locale)}</p>
            )}
            {section.foregroundImage && (
              <div
                className="w-full mt-4 overflow-hidden border"
                style={{
                  borderRadius: 'var(--radius-card)',
                  borderColor: 'var(--color-border)',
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
                <SpringLink
                  data-motion-spring="true"
                  href={safeUrl(section.ctaUrl || '/contact')}
                  onClick={(e) => {
                    if ((section.ctaUrl || '/contact').startsWith('/')) {
                      e.preventDefault();
                      onNavigate(section.ctaUrl || '/contact');
                    }
                  }}
                  className="mok-btn-primary px-6 text-sm"
                >
                  <span>{t(section.ctaLabel, locale)}</span>
                  <ArrowIcon className="w-4 h-4" strokeWidth={1.75} />
                </SpringLink>
              </div>
            )}
          </div>
        </div>
      </section>
    );
  };

  return <div>{sections.map(renderSection)}</div>;
}
