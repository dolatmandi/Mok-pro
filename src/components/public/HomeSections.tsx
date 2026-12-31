import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useInView, useReducedMotion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  Clock,
  GraduationCap,
  MapPin,
  Music,
  Play,
  PlaySquare,
  Search,
  Users,
} from 'lucide-react';
import type { CmsState, Locale, VideoItem } from '../../types/cms';
import {
  getOrgCities,
  localizeDigits,
  OFFICIAL_REFERENCE_ARTWORK,
  PLATFORM_STATS,
  SAMPLE_ARTISTS,
  SAMPLE_EDUCATION,
  SAMPLE_EVENTS,
  SAMPLE_ORGANIZATIONS,
  SAMPLE_TESTIMONIALS,
  TAQ_BOSTAN_PHOTO,
  type MokArtist,
  type MokEvent,
  type OrganizationCategory,
} from '../../data/mokproCatalog';
import { t } from '../../lib/utils';
import { VIEWPORT_ONCE, fadeUpVariants } from '../../lib/motion';
import { MokBrandMark, SafeImage } from '../shared/MokBrandMark';
import { SpringButton, StaggerGroup, StaggerItem } from '../motion/MokMotion';

interface HomeSectionsProps {
  state: CmsState;
  locale: Locale;
  onNavigate: (path: string) => void;
  onPlayVideo: (video: VideoItem) => void;
  onOpenJoinModal: () => void;
  onOpenRegisterOrgModal: () => void;
  onOpenRegisterEventModal: (event: MokEvent) => void;
  onOpenArtistModal: (artist: MokArtist) => void;
}

function AnimatedCounter({ value, suffix, locale }: { value: number; suffix: string; locale: Locale }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const prefersReduced = useReducedMotion();
  const [display, setDisplay] = useState(prefersReduced ? value : 0);

  useEffect(() => {
    if (!inView || prefersReduced) {
      if (inView) setDisplay(value);
      return;
    }
    const duration = 900;
    const start = performance.now();
    let raf = 0;
    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(value * eased));
      if (progress < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [inView, value, prefersReduced]);

  return (
    <span ref={ref} className="tabular-nums">
      {localizeDigits(display, locale)}
      {suffix}
    </span>
  );
}

function GoldenStaffWaves({ className = '' }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1440 280"
      fill="none"
      preserveAspectRatio="none"
      className={`pointer-events-none select-none ${className}`}
    >
      <defs>
        <linearGradient id="mokGoldWave" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#D4AF37" stopOpacity="0" />
          <stop offset="28%" stopColor="#D4AF37" stopOpacity="0.45" />
          <stop offset="52%" stopColor="#E5C158" stopOpacity="0.62" />
          <stop offset="76%" stopColor="#C59B27" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#D4AF37" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0, 12, 24, 36, 48].map((offset) => (
        <path
          key={offset}
          d={`M0 ${145 + offset} C 320 ${65 + offset}, 620 ${225 + offset}, 960 ${120 + offset} C 1180 ${60 + offset}, 1320 ${170 + offset}, 1440 ${130 + offset}`}
          stroke="url(#mokGoldWave)"
          strokeWidth="1.1"
        />
      ))}
    </svg>
  );
}

export function HomeSections({
  state,
  locale,
  onNavigate,
  onPlayVideo,
  onOpenJoinModal,
  onOpenRegisterOrgModal,
  onOpenRegisterEventModal,
  onOpenArtistModal,
}: HomeSectionsProps) {
  const ArrowIcon = locale === 'fa' ? ArrowLeft : ArrowRight;

  // Organizations interactive filters
  const [orgSearch, setOrgSearch] = useState('');
  const [orgCategory, setOrgCategory] = useState<'all' | OrganizationCategory>('all');
  const [orgCity, setOrgCity] = useState('all');
  const [orgSortAsc, setOrgSortAsc] = useState(false);

  // Events interactive tabs
  const [eventTab, setEventTab] = useState<'all' | 'upcoming' | 'past'>('all');

  // Education search
  const [eduQuery, setEduQuery] = useState('');

  const cities = useMemo(() => getOrgCities(locale), [locale]);

  const filteredOrgs = useMemo(() => {
    let list = [...SAMPLE_ORGANIZATIONS];
    if (orgCategory !== 'all') {
      list = list.filter((o) => o.category === orgCategory);
    }
    if (orgCity !== 'all') {
      list = list.filter((o) => o.city[locale] === orgCity);
    }
    const q = orgSearch.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (o) =>
          o.name[locale].toLowerCase().includes(q) ||
          o.shortDescription[locale].toLowerCase().includes(q) ||
          o.categoryLabel[locale].toLowerCase().includes(q) ||
          o.city[locale].toLowerCase().includes(q)
      );
    }
    if (orgSortAsc) {
      list.sort((a, b) => a.name[locale].localeCompare(b.name[locale], locale === 'fa' ? 'fa' : 'en'));
    }
    return list;
  }, [orgCategory, orgCity, orgSearch, orgSortAsc, locale]);

  const filteredEvents = useMemo(() => {
    if (eventTab === 'upcoming') return SAMPLE_EVENTS.filter((e) => e.registrationStatus !== 'past');
    if (eventTab === 'past') return SAMPLE_EVENTS.filter((e) => e.registrationStatus === 'past');
    return SAMPLE_EVENTS;
  }, [eventTab]);

  const filteredEdu = useMemo(() => {
    const q = eduQuery.trim().toLowerCase();
    if (!q) return SAMPLE_EDUCATION;
    return SAMPLE_EDUCATION.filter(
      (r) =>
        r.title[locale].toLowerCase().includes(q) ||
        r.summary[locale].toLowerCase().includes(q) ||
        r.categoryLabel[locale].toLowerCase().includes(q)
    );
  }, [eduQuery, locale]);

  const publishedVideos = [...state.videos]
    .filter((v) => v.status === 'published')
    .sort((a, b) => a.order - b.order)
    .slice(0, 3);

  const publishedNews = state.news
    .filter((n) => n.status === 'published')
    .slice(0, 3);

  const quickFeatures = [
    {
      id: 'feat-orgs',
      icon: Users,
      title: { fa: 'تشکل‌ها و انجمن‌ها', en: 'Organizations & Associations' },
      desc: {
        fa: 'کشف تشکل‌ها، آموزشگاه‌ها و گروه‌های موسیقی استان کرمانشاه',
        en: 'Discover music organizations, institutes, and cultural ensembles.',
      },
      href: '/organizations',
    },
    {
      id: 'feat-events',
      icon: Calendar,
      title: { fa: 'رویدادها و کنسرت‌ها', en: 'Events & Concerts' },
      desc: {
        fa: 'تقویم اجراها، جشنواره‌ها، نشست‌های تخصصی و پیش‌ثبت‌نام',
        en: 'Concerts, festivals, performances, and musical gatherings.',
      },
      href: '/events',
    },
    {
      id: 'feat-edu',
      icon: GraduationCap,
      title: { fa: 'آموزش و پژوهش', en: 'Education & Research' },
      desc: {
        fa: 'دسترسی به مقالات، منابع تئوری، کارگاه‌ها و پژوهش‌های بومی',
        en: 'Educational guides, workshops, courses, and research archives.',
      },
      href: '/education',
    },
    {
      id: 'feat-media',
      icon: PlaySquare,
      title: { fa: 'رسانه و محتوا', en: 'Media & Content' },
      desc: {
        fa: 'ویدیوها، مستندها، اخبار فرهنگی و گزارش‌های هنری استان',
        en: 'Videos, interviews, documentaries, and cultural reports.',
      },
      href: '/videos',
    },
    {
      id: 'feat-artists',
      icon: Award,
      title: { fa: 'حمایت از هنرمندان', en: 'Artist Support' },
      desc: {
        fa: 'معرفی استعدادها، شبکه‌سازی نوازندگان و فرصت‌های همکاری',
        en: 'Showcase talents, connect musicians, and unlock collaborations.',
      },
      href: '/artists',
    },
  ];

  return (
    <div className="bg-[#FBFBFD] text-[#0B0F19]">
      {/* ================================================================
          1. HERO SECTION — Luminous Ivory, Navy & Gold + Reference Artwork
          ================================================================ */}
      <section className="relative overflow-hidden bg-gradient-to-b from-white via-[#FBFBFD] to-[#F7F5EF] pt-10 pb-20 lg:pt-16 lg:pb-24">
        {/* Soft sunlit gold atmosphere */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 60% 55% at 72% 30%, rgba(229, 193, 88, 0.16) 0%, rgba(255, 255, 255, 0) 68%), radial-gradient(ellipse 45% 40% at 15% 20%, rgba(15, 32, 66, 0.05) 0%, rgba(255, 255, 255, 0) 65%)',
          }}
        />
        <GoldenStaffWaves className="absolute inset-x-0 bottom-8 w-full h-56 opacity-60" />

        <div className="relative z-10 mok-container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Editorial Copy Column */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6 space-y-6 text-start"
            >
              <div className="inline-flex items-center gap-3 text-xs font-semibold mok-gold-text">
                <span className="h-px w-8 bg-[#D4AF37]" aria-hidden="true" />
                <span dir="ltr" className="uppercase tracking-[0.14em]">
                  Music Organizations of Kermanshah
                </span>
              </div>

              {locale === 'fa' ? (
                <div className="space-y-3">
                  <h1
                    className="font-extrabold text-[#0F2042] leading-[1.35] text-balance"
                    style={{ fontSize: 'clamp(2rem, 3.8vw, 3.1rem)' }}
                  >
                    فراتر از موسیقی، شبکه‌ای برای ساختن{' '}
                    <span className="text-[#8A6D1B]">آینده موسیقی</span>
                  </h1>
                  <p dir="ltr" className="text-sm font-medium tracking-[0.12em] text-[#152B52]/75 uppercase">
                    MOKPRO · Kermanshah Cultural Music Network
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  <h1
                    className="mok-font-serif font-bold text-[#0F2042] leading-[1.08] text-balance"
                    style={{ fontSize: 'clamp(2.5rem, 4.6vw, 4rem)' }}
                  >
                    Music Organizations <br />
                    of <span className="text-[#A8831F]">Kermanshah</span>
                  </h1>
                  <p className="text-sm font-medium text-[#152B52]/80">
                    «فراتر از موسیقی، شبکه‌ای برای ساختن آینده موسیقی»
                  </p>
                </div>
              )}

              <p className="text-base text-[#242936] leading-relaxed max-w-xl">
                {locale === 'fa'
                  ? 'موک پرو بستری برای هم‌اندیشی، هم‌آفرینی و شکوفایی استعدادهای موسیقی است؛ جایی برای ارتباط، همکاری و ساختن آینده‌ای پویاتر برای موسیقی کرمانشاه.'
                  : 'MOKPRO is a comprehensive digital ecosystem designed to connect music organizations, empower artists, support musical education, and develop the cultural and artistic future of Kermanshah.'}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <SpringButton
                  data-motion-spring="true"
                  onClick={() => onNavigate('/organizations')}
                  className="mok-btn-navy px-6"
                >
                  <span>{locale === 'fa' ? 'بررسی تشکل‌ها' : 'Explore Organizations'}</span>
                  <ArrowIcon className="w-4 h-4" strokeWidth={1.75} />
                </SpringButton>
                <SpringButton
                  data-motion-spring="true"
                  onClick={() => onNavigate('/events')}
                  className="mok-btn-gold-outline px-6"
                >
                  <Calendar className="w-4 h-4 text-[#C59B27]" strokeWidth={1.75} />
                  <span>{locale === 'fa' ? 'مشاهده رویدادها' : 'Discover Events'}</span>
                </SpringButton>
                <button
                  type="button"
                  onClick={() => onNavigate('/about')}
                  className="mok-btn-ghost px-3 text-sm font-semibold text-[#0F2042] hover:text-[#8A6D1B]"
                >
                  {locale === 'fa' ? 'درباره موک پرو' : 'Learn About MOKPRO'}
                </button>
              </div>
            </motion.div>

            {/* Primary Reference Artwork Composition */}
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1], delay: 0.08 }}
              className="lg:col-span-6"
            >
              <div className="relative mx-auto">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-3 rounded-2xl bg-gradient-to-tr from-[#D4AF37]/20 via-transparent to-[#0F2042]/12 blur-lg"
                />
                <figure className="relative rounded-2xl overflow-hidden border border-[#D4AF37]/50 bg-white shadow-[0_22px_50px_rgba(15,32,66,0.14)]">
                  <SafeImage
                    src={OFFICIAL_REFERENCE_ARTWORK}
                    alt={
                      locale === 'fa'
                        ? 'نشان رسمی موک پرو با طاق‌بستان کرمانشاه، کلید سل طلایی و شبکه موسیقی'
                        : 'Official MOKPRO visual identity featuring the navy and gold musical M emblem, treble clef, and Taq-e Bostan rock relief'
                    }
                    className="w-full h-auto object-cover aspect-[3/2]"
                  />
                </figure>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ================================================================
          2. FIVE FLOATING QUICK-ACCESS FEATURE CARDS
          ================================================================ */}
      <section className="relative z-20 -mt-10 lg:-mt-12 pb-12 lg:pb-16">
        <div className="mok-container">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {quickFeatures.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.href)}
                  className="mok-card-gold p-5 text-start flex flex-col gap-3 cursor-pointer group h-full"
                >
                  <div className="w-11 h-11 rounded-xl bg-[#F9FAF2] border border-[#D4AF37]/40 flex items-center justify-center text-[#0F2042] group-hover:bg-[#0F2042] group-hover:text-[#E5C158] transition-colors">
                    <Icon className="w-5 h-5" strokeWidth={1.75} />
                  </div>
                  <div className="space-y-1">
                    <h2 className="text-sm font-bold text-[#0F2042] leading-snug">
                      {t(item.title, locale)}
                    </h2>
                    <p className="text-xs text-[#4B5563] leading-relaxed">
                      {t(item.desc, locale)}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================================================================
          3. ORGANIZATIONS & ASSOCIATIONS
          ================================================================ */}
      <section id="organizations" className="mok-section bg-white border-t border-[#D4AF37]/20">
        <div className="mok-container space-y-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-semibold mok-gold-text">
                {locale === 'fa' ? 'نمونه‌های نمایشی ساختار فهرست' : 'Sample Directory Preview'}
              </p>
              <h2 className="mok-h2 mok-headline text-[#0F2042]">
                {locale === 'fa'
                  ? 'تشکل‌ها و مجموعه‌های موسیقی'
                  : 'Organizations & Associations'}
              </h2>
              <p className="text-base text-[#4B5563]">
                {locale === 'fa'
                  ? 'جامعه موسیقی کرمانشاه را بشناسید — این فهرست شامل پروفایل‌های نمایشی است تا اطلاعات واقعی تشکل‌ها توسط نمایندگان ثبت و تأیید شود.'
                  : 'Discover the Musical Community of Kermanshah. Entries below are clearly labeled sample profiles until authentic organizations are verified and registered.'}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={onOpenRegisterOrgModal}
                className="mok-btn-gold-outline px-5 text-sm"
              >
                {locale === 'fa' ? 'ثبت تشکل شما' : 'Register Your Organization'}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/organizations')}
                className="mok-btn-ghost px-3 text-sm font-semibold text-[#0F2042] hover:text-[#8A6D1B]"
              >
                <span>{locale === 'fa' ? 'مشاهده همه' : 'View Directory'}</span>
                <ArrowIcon className="w-4 h-4" strokeWidth={1.75} />
              </button>
            </div>
          </div>

          {/* Working Search, Category, City & Sort Bar */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 p-4 rounded-xl bg-[#F9FAF2] border border-[#D4AF37]/25">
            <div className="md:col-span-4 relative">
              <Search
                className="w-4 h-4 text-[#8A6D1B] absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none"
                strokeWidth={1.75}
              />
              <input
                type="search"
                value={orgSearch}
                onChange={(e) => setOrgSearch(e.target.value)}
                placeholder={
                  locale === 'fa' ? 'جستجوی نام، تخصص یا شهر...' : 'Search name, focus, or city...'
                }
                className="mok-input ps-10 text-sm bg-white"
              />
            </div>
            <div className="md:col-span-3">
              <select
                value={orgCategory}
                onChange={(e) => setOrgCategory(e.target.value as 'all' | OrganizationCategory)}
                className="mok-select text-sm bg-white"
                aria-label={locale === 'fa' ? 'فیلتر دسته‌بندی' : 'Filter by category'}
              >
                <option value="all">{locale === 'fa' ? 'همه دسته‌ها' : 'All Categories'}</option>
                <option value="association">{locale === 'fa' ? 'انجمن موسیقی' : 'Music Association'}</option>
                <option value="traditional">{locale === 'fa' ? 'سنتی و مقامی' : 'Traditional Ensemble'}</option>
                <option value="institute">{locale === 'fa' ? 'آموزشگاه موسیقی' : 'Music Institute'}</option>
                <option value="student">{locale === 'fa' ? 'کانون دانشجویی' : 'Student Organization'}</option>
                <option value="contemporary">{locale === 'fa' ? 'معاصر و تلفیقی' : 'Contemporary Group'}</option>
                <option value="cultural">{locale === 'fa' ? 'نهاد فرهنگی' : 'Cultural Organization'}</option>
              </select>
            </div>
            <div className="md:col-span-3">
              <select
                value={orgCity}
                onChange={(e) => setOrgCity(e.target.value)}
                className="mok-select text-sm bg-white"
                aria-label={locale === 'fa' ? 'فیلتر شهر' : 'Filter by city'}
              >
                <option value="all">{locale === 'fa' ? 'همه شهرها' : 'All Locations'}</option>
                {cities.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="md:col-span-2">
              <button
                type="button"
                onClick={() => setOrgSortAsc((v) => !v)}
                className={`w-full min-h-11 px-3 rounded-lg border text-xs font-semibold cursor-pointer transition-colors ${
                  orgSortAsc
                    ? 'bg-[#0F2042] text-[#E5C158] border-[#0F2042]'
                    : 'bg-white text-[#0F2042] border-[#0F2042]/20 hover:border-[#D4AF37]'
                }`}
              >
                {orgSortAsc
                  ? locale === 'fa'
                    ? 'مرتب‌سازی الفبایی ✓'
                    : 'Sorted A–Z ✓'
                  : locale === 'fa'
                    ? 'مرتب‌سازی الفبایی'
                    : 'Sort A–Z'}
              </button>
            </div>
          </div>

          {filteredOrgs.length === 0 ? (
            <div className="p-10 rounded-xl border border-[#D4AF37]/30 bg-[#FBFBFD] text-center text-sm text-[#4B5563]">
              {locale === 'fa'
                ? 'نتیجه‌ای با این فیلترها یافت نشد.'
                : 'No organizations matched your filters.'}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredOrgs.map((org) => (
                <article
                  key={org.id}
                  className="mok-card-gold p-6 flex flex-col justify-between gap-5"
                >
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="w-12 h-12 rounded-xl bg-[#0F2042] text-[#E5C158] border border-[#D4AF37]/50 flex items-center justify-center font-bold text-sm shrink-0">
                        {org.monogram}
                      </div>
                      <span className="text-xs font-medium text-[#8A6D1B]">
                        {locale === 'fa' ? 'نمونه' : 'Sample'}
                      </span>
                    </div>
                    <div className="space-y-2">
                      <p className="text-xs text-[#4B5563]">
                        {t(org.categoryLabel, locale)} · {t(org.city, locale)}
                      </p>
                      <h3 className="text-lg font-bold text-[#0F2042] leading-snug">
                        {t(org.name, locale)}
                      </h3>
                      <p className="text-sm text-[#4B5563] leading-relaxed">
                        {t(org.shortDescription, locale)}
                      </p>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-[#D4AF37]/20 flex items-center justify-between gap-3">
                    <span className="text-xs text-[#4B5563] truncate" dir="ltr">
                      {org.email}
                    </span>
                    <button
                      type="button"
                      onClick={() => onNavigate(`/organizations/${org.slug}`)}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F2042] hover:text-[#8A6D1B] cursor-pointer whitespace-nowrap"
                    >
                      <span>{locale === 'fa' ? 'مشاهده پروفایل' : 'View Profile'}</span>
                      <ArrowIcon className="w-4 h-4" strokeWidth={1.75} />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ================================================================
          4. UPCOMING EVENTS & CONCERTS
          ================================================================ */}
      <section id="events" className="mok-section bg-[#F7F5EF] border-t border-[#D4AF37]/25">
        <div className="mok-container space-y-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-semibold mok-gold-text">
                {locale === 'fa' ? 'تقویم فرهنگی و هنری (نمونه)' : 'Cultural Calendar (Sample Listings)'}
              </p>
              <h2 className="mok-h2 mok-headline text-[#0F2042]">
                {locale === 'fa'
                  ? 'رویدادها و برنامه‌های موسیقی'
                  : 'Upcoming Events & Concerts'}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="mok-segmented bg-white border-[#D4AF37]/30">
                {(
                  [
                    { id: 'all', label: { fa: 'همه', en: 'All' } },
                    { id: 'upcoming', label: { fa: 'پیش‌رو', en: 'Upcoming' } },
                    { id: 'past', label: { fa: 'برگزارشده', en: 'Past' } },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    data-active={eventTab === tab.id}
                    onClick={() => setEventTab(tab.id)}
                    className="mok-segmented-btn"
                  >
                    {t(tab.label, locale)}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => onNavigate('/events')}
                className="mok-btn-ghost px-3 text-sm font-semibold text-[#0F2042] hover:text-[#8A6D1B]"
              >
                <span>{locale === 'fa' ? 'تقویم کامل' : 'Full Calendar'}</span>
                <ArrowIcon className="w-4 h-4" strokeWidth={1.75} />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredEvents.map((evt) => {
              const statusLabel =
                evt.registrationStatus === 'open'
                  ? locale === 'fa'
                    ? 'ثبت‌نام باز (نمونه)'
                    : 'Registration Open'
                  : evt.registrationStatus === 'soon'
                    ? locale === 'fa'
                      ? 'به‌زودی'
                      : 'Coming Soon'
                    : locale === 'fa'
                      ? 'برگزار شده'
                      : 'Completed';

              return (
                <article
                  key={evt.id}
                  className="mok-card-gold overflow-hidden grid grid-cols-1 sm:grid-cols-12 items-stretch"
                >
                  <div className="sm:col-span-5 relative min-h-[200px] bg-[#0F2042]">
                    <SafeImage
                      src={evt.imageUrl}
                      alt={t(evt.title, locale)}
                      className="w-full h-full object-cover"
                    />
                    <div
                      className="absolute top-3 start-3 rounded-lg bg-[#0F2042]/92 border border-[#D4AF37] px-3 py-1.5 text-center text-white shadow-md"
                    >
                      <p className="text-lg font-bold leading-none text-[#E5C158] tabular-nums">
                        {t(evt.dayBadge, locale)}
                      </p>
                      <p className="text-[11px] mt-0.5 text-white/90">
                        {t(evt.monthBadge, locale)}
                      </p>
                    </div>
                  </div>
                  <div className="sm:col-span-7 p-6 flex flex-col justify-between gap-4">
                    <div className="space-y-2">
                      <p className="text-xs text-[#8A6D1B] font-medium">
                        {t(evt.categoryLabel, locale)} · {statusLabel}
                      </p>
                      <h3 className="text-lg font-bold text-[#0F2042] leading-snug">
                        {t(evt.title, locale)}
                      </h3>
                      <p className="text-sm text-[#4B5563] line-clamp-2 leading-relaxed">
                        {t(evt.summary, locale)}
                      </p>
                      <div className="space-y-1 pt-1 text-xs text-[#4B5563]">
                        <p className="flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-[#C59B27] shrink-0" strokeWidth={1.75} />
                          <span>{t(evt.time, locale)}</span>
                        </p>
                        <p className="flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-[#C59B27] shrink-0" strokeWidth={1.75} />
                          <span className="truncate">{t(evt.venue, locale)}</span>
                        </p>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-[#D4AF37]/20 flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => onNavigate(`/events/${evt.slug}`)}
                        className="text-xs font-semibold text-[#0F2042] hover:text-[#8A6D1B] cursor-pointer"
                      >
                        {locale === 'fa' ? 'جزئیات رویداد' : 'Event Details'}
                      </button>
                      {evt.registrationStatus === 'open' && (
                        <button
                          type="button"
                          onClick={() => onOpenRegisterEventModal(evt)}
                          className="mok-btn-navy min-h-9 px-4 text-xs ms-auto"
                        >
                          {locale === 'fa' ? 'پیش‌ثبت‌نام' : 'Register'}
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================================================================
          5. ABOUT MOKPRO & CULTURAL HERITAGE (Taq-e Bostan Split)
          ================================================================ */}
      <section className="mok-section bg-white border-t border-[#D4AF37]/20">
        <div className="mok-container grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
          <motion.div
            variants={fadeUpVariants}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT_ONCE}
            className="lg:col-span-6"
          >
            <div className="relative h-full min-h-[340px] rounded-2xl overflow-hidden border border-[#D4AF37]/45 shadow-[0_18px_40px_rgba(15,32,66,0.1)]">
              <SafeImage
                src={TAQ_BOSTAN_PHOTO}
                alt={
                  locale === 'fa'
                    ? 'اثر تاریخی طاق‌بستان کرمانشاه — نماد هویت فرهنگی موک پرو'
                    : 'Taq-e Bostan historical rock relief in Kermanshah'
                }
                className="w-full h-full object-cover"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0F2042]/55 via-transparent to-transparent"
              />
              <div className="absolute bottom-4 inset-x-4 flex items-center justify-between text-white text-xs">
                <span className="font-medium">
                  {locale === 'fa'
                    ? 'طاق‌بستان، کرمانشاه — میراث ماندگار هنر و موسیقی'
                    : 'Taq-e Bostan, Kermanshah — Cultural Heritage'}
                </span>
              </div>
            </div>
          </motion.div>

          <motion.div
            variants={fadeUpVariants}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT_ONCE}
            className="lg:col-span-6 flex flex-col justify-center space-y-6"
          >
            <div className="space-y-2">
              <p className="text-xs font-semibold mok-gold-text">
                {locale === 'fa' ? 'هویت، رسالت و چشم‌انداز' : 'Mission & Cultural Identity'}
              </p>
              <h2 className="mok-h2 mok-headline text-[#0F2042]">
                {locale === 'fa' ? 'درباره موک پرو' : 'About MOKPRO'}
              </h2>
            </div>

            <div className="py-4 border-y border-[#D4AF37]/35">
              <p className="text-lg sm:text-xl font-semibold text-[#0F2042] leading-relaxed">
                {locale === 'fa'
                  ? '«از ریشه‌های فرهنگی کرمانشاه تا افق‌های نوین موسیقی؛ موک پرو پلی میان هنر، هویت و آینده است.»'
                  : '“From the cultural roots of Kermanshah to the new horizons of music; MOKPRO is a bridge between art, identity, and the future.”'}
              </p>
            </div>

            <p className="text-base text-[#242936] leading-relaxed">
              {locale === 'fa'
                ? 'موک پرو (Music Organizations of Kermanshah) یک بستر جامع دیجیتال برای پیوند دادن انجمن‌ها، آموزشگاه‌ها، گروه‌های موسیقی، مدرسین و هنرمندان استان کرمانشاه است. رسالت ما حمایت از خلاقیت محلی، حفظ میراث موسیقایی، ارتقای دسترسی به آموزش و تسهیل همکاری‌های حرفه‌ای است.'
                : 'MOKPRO unites music associations, institutes, ensembles, instructors, and performers across Kermanshah province. Our mission is to safeguard musical heritage, broaden access to education, support local artists, and enable lasting collaboration through modern digital infrastructure.'}
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('/about')}
                className="mok-btn-navy px-6"
              >
                <span>{locale === 'fa' ? 'آشنایی بیشتر با موک پرو' : 'Read Our Full Story'}</span>
                <ArrowIcon className="w-4 h-4" strokeWidth={1.75} />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/download')}
                className="mok-btn-gold-outline px-5"
              >
                {locale === 'fa' ? 'دانلود اپلیکیشن اندروید' : 'Android App'}
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ================================================================
          6. MEDIA & EDUCATION CENTER
          ================================================================ */}
      <section className="mok-section bg-[#FBFBFD] border-t border-[#D4AF37]/20">
        <div className="mok-container space-y-20">
          {/* A. Media Center (Videos + News from live CMS) */}
          <div className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-1">
                <p className="text-xs font-semibold mok-gold-text">
                  {locale === 'fa' ? 'مرکز رسانه و محتوا' : 'Media Center'}
                </p>
                <h2 className="mok-h2 mok-headline text-[#0F2042]">
                  {locale === 'fa'
                    ? 'ویدیوها، گفتگوها و گزارش‌های هنری'
                    : 'Videos, Documentaries & Cultural News'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('/videos')}
                className="mok-btn-ghost px-3 text-sm font-semibold text-[#0F2042] hover:text-[#8A6D1B]"
              >
                <span>{locale === 'fa' ? 'آرشیو ویدیوها' : 'All Media'}</span>
                <ArrowIcon className="w-4 h-4" strokeWidth={1.75} />
              </button>
            </div>

            {publishedVideos.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {publishedVideos.map((video) => (
                  <button
                    key={video.id}
                    type="button"
                    onClick={() => onPlayVideo(video)}
                    className="mok-card-gold overflow-hidden text-start group cursor-pointer flex flex-col"
                  >
                    <div className="relative aspect-video overflow-hidden bg-[#0F2042]">
                      <SafeImage
                        src={video.thumbnailUrl}
                        alt={t(video.title, locale)}
                        className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-[#0F2042]/30 group-hover:bg-[#0F2042]/20 transition-colors flex items-center justify-center">
                        <span className="w-12 h-12 rounded-full bg-[#0F2042] border border-[#E5C158] text-[#E5C158] flex items-center justify-center shadow-lg transition-transform duration-200 group-hover:scale-110">
                          <Play className="w-5 h-5 fill-current ms-0.5" strokeWidth={1.75} />
                        </span>
                      </div>
                    </div>
                    <div className="p-5 space-y-2">
                      <p className="text-xs text-[#8A6D1B] tabular-nums">
                        {t(video.category, locale)} · {video.duration}
                      </p>
                      <h3 className="text-base font-bold text-[#0F2042] leading-snug">
                        {t(video.title, locale)}
                      </h3>
                      <p className="text-sm text-[#4B5563] line-clamp-2">
                        {t(video.description, locale)}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {publishedNews.length > 0 && (
              <div className="pt-4 border-t border-[#D4AF37]/25 grid grid-cols-1 md:grid-cols-3 gap-6">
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
                    className="p-5 rounded-xl bg-white border border-[#D4AF37]/25 hover:border-[#C59B27] transition-colors cursor-pointer space-y-2"
                  >
                    <p className="text-xs text-[#4B5563] tabular-nums">
                      {t(article.category, locale)} · {article.publishedAt}
                    </p>
                    <h3 className="text-base font-bold text-[#0F2042] leading-snug">
                      {t(article.title, locale)}
                    </h3>
                    <p className="text-xs text-[#4B5563] line-clamp-2 leading-relaxed">
                      {t(article.excerpt, locale)}
                    </p>
                  </article>
                ))}
              </div>
            )}
          </div>

          <div className="mok-gold-divider" />

          {/* B. Education Center */}
          <div className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="space-y-1">
                <p className="text-xs font-semibold mok-gold-text">
                  {locale === 'fa' ? 'مرکز آموزش و پژوهش' : 'Education Center'}
                </p>
                <h2 className="mok-h2 mok-headline text-[#0F2042]">
                  {locale === 'fa'
                    ? 'منابع آموزشی، کارگاه‌ها و پژوهش‌ها'
                    : 'Training, Theory & Research Resources'}
                </h2>
              </div>
              <div className="flex items-center gap-3">
                <div className="relative w-64 max-w-full">
                  <Search
                    className="w-4 h-4 text-[#8A6D1B] absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none"
                    strokeWidth={1.75}
                  />
                  <input
                    type="search"
                    value={eduQuery}
                    onChange={(e) => setEduQuery(e.target.value)}
                    placeholder={locale === 'fa' ? 'جستجو در منابع...' : 'Search guides...'}
                    className="mok-input ps-10 min-h-10 text-sm bg-white"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('/education')}
                  className="mok-btn-ghost px-3 text-sm font-semibold text-[#0F2042] hover:text-[#8A6D1B] whitespace-nowrap"
                >
                  {locale === 'fa' ? 'همه منابع' : 'Explore'}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
              {filteredEdu.map((res) => (
                <article
                  key={res.id}
                  onClick={() => onNavigate('/education')}
                  role="link"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') onNavigate('/education');
                  }}
                  className="mok-card-gold p-5 flex flex-col justify-between gap-4 cursor-pointer"
                >
                  <div className="space-y-2.5">
                    <div className="w-10 h-10 rounded-lg bg-[#F9FAF2] border border-[#D4AF37]/35 flex items-center justify-center text-[#0F2042]">
                      <BookOpen className="w-5 h-5 text-[#C59B27]" strokeWidth={1.75} />
                    </div>
                    <p className="text-xs text-[#8A6D1B] font-medium">
                      {t(res.categoryLabel, locale)} · {t(res.duration, locale)}
                    </p>
                    <h3 className="text-base font-bold text-[#0F2042] leading-snug">
                      {t(res.title, locale)}
                    </h3>
                    <p className="text-xs text-[#4B5563] line-clamp-3 leading-relaxed">
                      {t(res.summary, locale)}
                    </p>
                  </div>
                  <p className="text-xs text-[#0F2042] font-medium pt-3 border-t border-[#D4AF37]/20">
                    {t(res.level, locale)}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================
          7. MUSIC COMMUNITY & ARTIST NETWORK
          ================================================================ */}
      <section className="mok-section bg-white border-t border-[#D4AF37]/20">
        <div className="mok-container space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1">
              <p className="text-xs font-semibold mok-gold-text">
                {locale === 'fa' ? 'پروفایل‌های نمایشی جامعه هنری' : 'Community Network (Sample Profiles)'}
              </p>
              <h2 className="mok-h2 mok-headline text-[#0F2042]">
                {locale === 'fa'
                  ? 'شبکه هنرمندان و نوازندگان'
                  : 'Music Community & Artist Network'}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/artists')}
              className="mok-btn-ghost px-3 text-sm font-semibold text-[#0F2042] hover:text-[#8A6D1B]"
            >
              <span>{locale === 'fa' ? 'صفحه هنرمندان' : 'Browse Artists'}</span>
              <ArrowIcon className="w-4 h-4" strokeWidth={1.75} />
            </button>
          </div>

          <StaggerGroup className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {SAMPLE_ARTISTS.map((artist) => (
              <StaggerItem key={artist.id}>
                <article className="mok-card-gold p-6 h-full flex flex-col justify-between gap-5 text-center">
                  <div className="space-y-3">
                    <div className="mx-auto w-16 h-16 rounded-full bg-[#0F2042] border-2 border-[#D4AF37] text-[#E5C158] flex items-center justify-center font-bold text-lg shadow-sm">
                      {artist.monogram}
                    </div>
                    <div className="space-y-1">
                      <h3 className="text-base font-bold text-[#0F2042] leading-snug">
                        {t(artist.name, locale)}
                      </h3>
                      <p className="text-xs text-[#8A6D1B] font-medium">
                        {t(artist.specialty, locale)}
                      </p>
                      <p className="text-xs text-[#4B5563]">
                        {t(artist.city, locale)}
                      </p>
                    </div>
                    <p className="text-xs text-[#4B5563] flex items-center justify-center gap-1.5">
                      <Music className="w-3.5 h-3.5 text-[#C59B27]" strokeWidth={1.75} />
                      <span>{artist.instruments.map((i) => t(i, locale)).join(' · ')}</span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenArtistModal(artist)}
                    className="mok-btn-gold-outline w-full min-h-10 text-xs"
                  >
                    {locale === 'fa' ? 'مشاهده پروفایل' : 'View Profile'}
                  </button>
                </article>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      {/* ================================================================
          8. STATISTICS & PLATFORM IMPACT
          ================================================================ */}
      <section className="py-16 lg:py-20 bg-white border-y border-[#D4AF37]/30">
        <div className="mok-container space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 divide-y sm:divide-y-0 sm:divide-x sm:divide-x-reverse divide-[#D4AF37]/25">
            {PLATFORM_STATS.map((stat) => (
              <div key={stat.id} className="text-center space-y-2 pt-4 sm:pt-0 px-4">
                <p className="text-4xl lg:text-5xl font-bold text-[#C59B27] mok-font-serif tabular-nums">
                  <AnimatedCounter value={stat.value} suffix={stat.suffix} locale={locale} />
                </p>
                <p className="text-sm font-bold text-[#0F2042]">{t(stat.label, locale)}</p>
                <p className="text-xs text-[#4B5563]">{t(stat.note, locale)}</p>
              </div>
            ))}
          </div>
          <p className="text-center text-xs text-[#4B5563]">
            {locale === 'fa'
              ? 'ارقام فوق مقادیر اولیه قابل ویرایش برای نمایش ساختار پلتفرم هستند و با ثبت رسمی اعضا و تشکل‌ها به‌روزرسانی می‌شوند.'
              : 'Baseline figures above are editable demonstration placeholders until official member and organization records are published.'}
          </p>
        </div>
      </section>

      {/* ================================================================
          9. TESTIMONIALS & COMMUNITY FEEDBACK
          ================================================================ */}
      <section className="mok-section bg-[#FBFBFD]">
        <div className="mok-container space-y-10">
          <div className="text-center space-y-2 max-w-2xl mx-auto">
            <p className="text-xs font-semibold mok-gold-text">
              {locale === 'fa' ? 'نمونه بازخوردها (محتوای نمایشی)' : 'Community Perspectives (Demo Content)'}
            </p>
            <h2 className="mok-h2 mok-headline text-[#0F2042]">
              {locale === 'fa'
                ? 'دیدگاه اعضای جامعه موسیقی'
                : 'Testimonials & Community Feedback'}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {SAMPLE_TESTIMONIALS.map((item) => (
              <figure
                key={item.id}
                className="bg-[#F9FAF2] border-y border-[#D4AF37]/45 p-7 flex flex-col justify-between gap-6"
              >
                <blockquote className="text-sm text-[#242936] leading-relaxed">
                  {t(item.quote, locale)}
                </blockquote>
                <figcaption className="flex items-center gap-3 pt-4 border-t border-[#D4AF37]/25">
                  <div className="w-11 h-11 rounded-full bg-[#0F2042] text-[#E5C158] flex items-center justify-center font-bold text-xs shrink-0">
                    {item.monogram}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#0F2042] truncate">
                      {t(item.name, locale)}
                    </p>
                    <p className="text-xs text-[#4B5563] truncate">
                      {t(item.role, locale)} · {t(item.organization, locale)}
                    </p>
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================
          10. PRE-FOOTER CALL TO ACTION
          ================================================================ */}
      <section className="relative overflow-hidden bg-[#F9FAF2] border-t border-[#D4AF37]/35 py-20 lg:py-24">
        <GoldenStaffWaves className="absolute inset-x-0 bottom-0 w-full h-48 opacity-65" />
        <div className="relative z-10 mok-container max-w-3xl text-center space-y-6">
          <div className="mx-auto w-16 h-16 rounded-2xl bg-white border border-[#D4AF37]/50 shadow-sm flex items-center justify-center p-1.5">
            <MokBrandMark logoUrl={state.settings.logoUrl} size={48} className="rounded-xl" />
          </div>
          <h2 className="mok-h2 mok-headline text-[#0F2042]">
            {locale === 'fa'
              ? 'آینده موسیقی کرمانشاه را با هم می‌سازیم'
              : 'Building the Future of Kermanshah Music Together'}
          </h2>
          <p className="text-base text-[#242936] leading-relaxed mx-auto max-w-xl">
            {locale === 'fa'
              ? 'به شبکه موک پرو بپیوندید و بخشی از جریان هم‌افزایی هنرمندان، نوازندگان، تشکل‌ها و خالقان فرهنگی استان باشید.'
              : 'Join MOKPRO and become part of a growing network of musicians, artists, organizations, and cultural creators.'}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <SpringButton
              data-motion-spring="true"
              onClick={onOpenJoinModal}
              className="mok-btn-navy px-7"
            >
              {locale === 'fa' ? 'عضویت در شبکه' : 'Join the Network'}
            </SpringButton>
            <SpringButton
              data-motion-spring="true"
              onClick={onOpenRegisterOrgModal}
              className="mok-btn-gold-outline px-7"
            >
              {locale === 'fa' ? 'ثبت تشکل شما' : 'Register Your Organization'}
            </SpringButton>
          </div>
        </div>
      </section>
    </div>
  );
}
