import { useState } from 'react';
import { ArrowLeft, ArrowRight, ChevronDown, Download, Play } from 'lucide-react';
import type { CmsState, Locale, PageSection, VideoItem } from '../../types/cms';
import { safeUrl, t } from '../../lib/utils';
import { SafeImage } from '../shared/MokBrandMark';

interface HomeSectionsProps {
  state: CmsState;
  locale: Locale;
  onNavigate: (path: string) => void;
  onPlayVideo: (video: VideoItem) => void;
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
  const publishedNews = state.news
    .filter((n) => n.status === 'published')
    .slice(0, 3);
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
      return (
        <section
          key={section.id}
          className="relative overflow-hidden"
          style={{
            backgroundColor: section.bgColor || 'var(--mok-primary)',
            color: section.textColor || '#F8FAFC',
            paddingTop: `${Math.max(48, padY)}px`,
            paddingBottom: `${Math.max(48, padY)}px`,
          }}
        >
          {section.bgVideoUrl ? (
            <>
              <video
                autoPlay
                loop
                muted
                playsInline
                poster={section.bgImage || undefined}
                src={section.bgVideoUrl}
                className="absolute inset-0 w-full h-full object-cover opacity-35"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    'linear-gradient(120deg, rgba(11,23,42,0.92) 0%, rgba(11,23,42,0.78) 55%, rgba(11,23,42,0.68) 100%)',
                }}
              />
            </>
          ) : section.bgImage ? (
            <>
              <img
                src={section.bgImage}
                alt=""
                aria-hidden="true"
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover opacity-35"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    'linear-gradient(120deg, rgba(11,23,42,0.92) 0%, rgba(11,23,42,0.78) 55%, rgba(11,23,42,0.68) 100%)',
                }}
              />
            </>
          ) : null}

          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div
              className={`grid gap-12 items-stretch ${
                section.layout === 'centered'
                  ? 'grid-cols-1 max-w-3xl mx-auto text-center'
                  : 'grid-cols-1 lg:grid-cols-12'
              }`}
            >
              <div
                className={`flex flex-col justify-center space-y-6 ${
                  section.layout === 'centered' ? 'items-center' : 'lg:col-span-7 items-start'
                }`}
              >
                <p className="text-xs sm:text-sm font-medium tracking-wide" style={{ color: 'var(--mok-accent)' }}>
                  Music Of Knowledge · mokplus.ir
                </p>
                <h1
                  className="font-bold tracking-tight leading-[1.2] mok-headline"
                  style={{ fontSize: 'clamp(2.1rem, 4vw, 3.5rem)' }}
                >
                  {t(section.title, locale)}
                </h1>
                <p className="text-base sm:text-lg leading-8 opacity-85 max-w-2xl">
                  {t(section.subtitle, locale)}
                </p>
                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <button
                    type="button"
                    onClick={() => onNavigate(section.ctaUrl || '/download')}
                    className="inline-flex items-center gap-2.5 px-6 py-3.5 text-sm font-semibold transition-transform hover:-translate-y-0.5 cursor-pointer whitespace-nowrap"
                    style={{
                      backgroundColor: 'var(--mok-accent)',
                      color: '#0B172A',
                      borderRadius: 'var(--mok-btn-radius)',
                    }}
                  >
                    <Download className="w-4 h-4" />
                    <span>{t(section.ctaLabel, locale, locale === 'fa' ? 'دانلود اپلیکیشن' : 'Download APK')}</span>
                  </button>
                  {t(section.secondaryCtaLabel, locale) && (
                    <button
                      type="button"
                      onClick={() => onNavigate(section.secondaryCtaUrl || '/videos')}
                      className="inline-flex items-center gap-2 px-5 py-3.5 text-sm font-medium border transition-colors hover:bg-white/10 cursor-pointer whitespace-nowrap"
                      style={{
                        borderColor: 'rgba(255,255,255,0.25)',
                        color: '#F8FAFC',
                        borderRadius: 'var(--mok-btn-radius)',
                      }}
                    >
                      <Play className="w-4 h-4" />
                      <span>{t(section.secondaryCtaLabel, locale)}</span>
                    </button>
                  )}
                </div>

                {latestApk && (
                  <div className="flex flex-wrap items-center gap-3 pt-4 text-xs opacity-80 border-t border-white/15 w-full max-w-lg tabular-nums">
                    <span>
                      {locale === 'fa' ? `نسخه ${latestApk.version}` : `Version ${latestApk.version}`}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{latestApk.minAndroid}</span>
                    <span aria-hidden="true">·</span>
                    <span>{latestApk.hasFile ? latestApk.fileSize : locale === 'fa' ? 'آماده بارگذاری فایل' : 'Pending APK upload'}</span>
                  </div>
                )}
              </div>

              {section.layout !== 'centered' && (
                <div className="lg:col-span-5 flex">
                  <div
                    className="w-full overflow-hidden border shadow-2xl"
                    style={{
                      borderRadius: 'var(--mok-radius-lg)',
                      borderColor: section.decorativeAccent ? 'rgba(201,162,75,0.35)' : 'rgba(255,255,255,0.12)',
                    }}
                  >
                    <SafeImage
                      src={section.foregroundImage || section.bgImage}
                      alt={t(section.title, locale)}
                      className="w-full h-72 lg:h-full min-h-[320px] object-cover"
                      fallbackTitle="MOK Android"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      );
    }

    if (section.type === 'features') {
      const items = section.items || [];
      return (
        <section
          key={section.id}
          style={{ ...customBgStyle, ...customTextStyle, paddingTop: `${padY}px`, paddingBottom: `${padY}px` }}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className={`flex flex-col gap-3 max-w-2xl mb-12 ${alignClass}`}>
              <h2 className="text-3xl font-bold tracking-tight mok-headline">
                {t(section.title, locale)}
              </h2>
              <p className="text-base opacity-75 leading-7">{t(section.subtitle, locale)}</p>
            </div>
            <div
              className={`grid gap-6 ${
                section.layout === 'bento'
                  ? 'grid-cols-1 md:grid-cols-12'
                  : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4'
              }`}
            >
              {items.map((item, idx) => {
                const bentoSpan =
                  idx === 0 || idx === 3 ? 'md:col-span-7' : 'md:col-span-5';
                return (
                  <div
                    key={item.id}
                    className={`mok-card p-7 flex flex-col justify-between gap-4 ${
                      section.layout === 'bento' ? bentoSpan : ''
                    }`}
                  >
                    <div className="space-y-3">
                      {t(item.meta, locale) && (
                        <p className="text-xs font-medium opacity-60">{t(item.meta, locale)}</p>
                      )}
                      <h3 className="text-xl font-semibold tracking-tight">{t(item.title, locale)}</h3>
                      <p className="text-sm leading-7 opacity-80">{t(item.description, locale)}</p>
                    </div>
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
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
            <div className="lg:col-span-6 overflow-hidden border" style={{ borderRadius: 'var(--mok-radius-lg)', borderColor: 'var(--mok-border)' }}>
              <SafeImage
                src={section.foregroundImage || section.bgImage}
                alt={t(section.title, locale)}
                className="w-full h-72 lg:h-full min-h-[340px] object-cover"
              />
            </div>
            <div className="lg:col-span-6 flex flex-col justify-center space-y-5">
              <h2 className="text-3xl font-bold tracking-tight mok-headline">
                {t(section.title, locale)}
              </h2>
              <p className="text-base leading-8 opacity-85">{t(section.subtitle, locale)}</p>
              {t(section.body, locale) && (
                <p className="text-sm leading-7 opacity-75">{t(section.body, locale)}</p>
              )}
              {t(section.ctaLabel, locale) && (
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => onNavigate(section.ctaUrl || '/download')}
                    className="mok-btn-primary inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold cursor-pointer"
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
          style={{ ...customBgStyle, ...customTextStyle, paddingTop: `${padY}px`, paddingBottom: `${padY}px` }}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div className="space-y-2 max-w-xl">
                <h2 className="text-3xl font-bold tracking-tight mok-headline">{t(section.title, locale)}</h2>
                <p className="text-sm sm:text-base opacity-75 leading-7">{t(section.subtitle, locale)}</p>
              </div>
              {t(section.ctaLabel, locale) && (
                <button
                  type="button"
                  onClick={() => onNavigate(section.ctaUrl || '/videos')}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold cursor-pointer whitespace-nowrap shrink-0"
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
                      </div>
                      <h3 className="text-base font-semibold leading-snug">{t(video.title, locale)}</h3>
                      <p className="text-sm opacity-75 line-clamp-2 leading-6">{t(video.description, locale)}</p>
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
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div className="space-y-2 max-w-xl">
                <h2 className="text-3xl font-bold tracking-tight mok-headline">{t(section.title, locale)}</h2>
                <p className="text-sm sm:text-base opacity-75 leading-7">{t(section.subtitle, locale)}</p>
              </div>
              {t(section.ctaLabel, locale) && (
                <button
                  type="button"
                  onClick={() => onNavigate(section.ctaUrl || '/news')}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold cursor-pointer whitespace-nowrap shrink-0"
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
                      <h3 className="text-lg font-semibold leading-snug">{t(article.title, locale)}</h3>
                      <p className="text-sm opacity-75 leading-6 line-clamp-2">{t(article.excerpt, locale)}</p>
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
          style={{ ...customBgStyle, ...customTextStyle, paddingTop: `${padY}px`, paddingBottom: `${padY}px` }}
        >
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center space-y-2 mb-10">
              <h2 className="text-3xl font-bold tracking-tight mok-headline">{t(section.title, locale)}</h2>
              <p className="text-sm sm:text-base opacity-75">{t(section.subtitle, locale)}</p>
            </div>
            <div className="divide-y border-y" style={{ borderColor: 'var(--mok-border)' }}>
              {publishedFaqs.map((faq) => {
                const isOpen = openFaqId === faq.id;
                return (
                  <div key={faq.id}>
                    <button
                      type="button"
                      onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                      className="w-full py-5 flex items-center justify-between gap-4 text-start cursor-pointer"
                    >
                      <span className="font-medium text-base">{t(faq.question, locale)}</span>
                      <ChevronDown
                        className={`w-4 h-4 shrink-0 opacity-70 transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="pb-5 text-sm leading-7 opacity-80">{t(faq.answer, locale)}</div>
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
                  className="inline-flex items-center gap-1.5 text-sm font-semibold cursor-pointer"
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
          style={{
            background: section.bgColor || `linear-gradient(135deg, var(--mok-grad-start), var(--mok-grad-end))`,
            color: section.textColor || '#F8FAFC',
            paddingTop: `${padY}px`,
            paddingBottom: `${padY}px`,
          }}
        >
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-5">
            <h2 className="text-3xl font-bold tracking-tight mok-headline">{t(section.title, locale)}</h2>
            <p className="text-base opacity-85 max-w-2xl mx-auto leading-7">{t(section.subtitle, locale)}</p>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => onNavigate(section.ctaUrl || '/download')}
                className="inline-flex items-center gap-2.5 px-7 py-3.5 text-sm font-semibold cursor-pointer"
                style={{
                  backgroundColor: 'var(--mok-accent)',
                  color: '#0B172A',
                  borderRadius: 'var(--mok-btn-radius)',
                }}
              >
                <Download className="w-4 h-4" />
                <span>{t(section.ctaLabel, locale, locale === 'fa' ? 'دانلود نسخه رسمی' : 'Download Official APK')}</span>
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
            <h2 className="text-3xl font-bold tracking-tight mok-headline">{t(section.title, locale)}</h2>
            <p className="text-base opacity-80 leading-8 max-w-3xl">{t(section.subtitle, locale)}</p>
            {t(section.body, locale) && (
              <p className="text-sm opacity-75 leading-7 max-w-3xl">{t(section.body, locale)}</p>
            )}
            {section.foregroundImage && (
              <div className="w-full mt-4 overflow-hidden border" style={{ borderRadius: 'var(--mok-radius-lg)', borderColor: 'var(--mok-border)' }}>
                <SafeImage
                  src={section.foregroundImage}
                  alt={t(section.title, locale)}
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
