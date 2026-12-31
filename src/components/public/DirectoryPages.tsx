import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calendar,
  Clock,
  Mail,
  MapPin,
  Music,
  Phone,
  Search,
  Send,
  X,
} from 'lucide-react';
import type { Locale } from '../../types/cms';
import {
  getOrgCities,
  SAMPLE_ARTISTS,
  SAMPLE_EDUCATION,
  SAMPLE_EVENTS,
  SAMPLE_ORGANIZATIONS,
  type EducationCategory,
  type EventCategory,
  type MokArtist,
  type MokEducationResource,
  type MokEvent,
  type OrganizationCategory,
} from '../../data/mokproCatalog';
import { safeUrl, t } from '../../lib/utils';
import { modalBackdropVariants, modalPanelVariants } from '../../lib/motion';
import { SafeImage } from '../shared/MokBrandMark';

interface NavProps {
  locale: Locale;
  onNavigate: (path: string) => void;
}

/* ============================================================================
   1. ORGANIZATIONS DIRECTORY PAGE (/organizations)
   ============================================================================ */
export function OrganizationsPage({
  locale,
  onNavigate,
  onOpenRegisterOrg,
}: NavProps & { onOpenRegisterOrg: () => void }) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'all' | OrganizationCategory>('all');
  const [city, setCity] = useState('all');
  const [sortAsc, setSortAsc] = useState(false);

  const cities = useMemo(() => getOrgCities(locale), [locale]);
  const ArrowIcon = locale === 'fa' ? ArrowLeft : ArrowRight;

  const filtered = useMemo(() => {
    let list = [...SAMPLE_ORGANIZATIONS];
    if (category !== 'all') list = list.filter((o) => o.category === category);
    if (city !== 'all') list = list.filter((o) => o.city[locale] === city);
    const q = search.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (o) =>
          o.name[locale].toLowerCase().includes(q) ||
          o.shortDescription[locale].toLowerCase().includes(q) ||
          o.categoryLabel[locale].toLowerCase().includes(q) ||
          o.city[locale].toLowerCase().includes(q)
      );
    }
    if (sortAsc) {
      list.sort((a, b) => a.name[locale].localeCompare(b.name[locale], locale === 'fa' ? 'fa' : 'en'));
    }
    return list;
  }, [category, city, search, sortAsc, locale]);

  return (
    <div className="bg-[#FBFBFD] min-h-[70vh] py-12 lg:py-16">
      <div className="mok-container space-y-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#D4AF37]/30 pb-8">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-semibold mok-gold-text">
              {locale === 'fa' ? 'جامعه موسیقی کرمانشاه' : 'Kermanshah Musical Community'}
            </p>
            <h1 className="mok-display mok-headline text-[#0F2042]">
              {locale === 'fa' ? 'تشکل‌ها و مجموعه‌های موسیقی' : 'Organizations & Associations'}
            </h1>
            <p className="text-base text-[#4B5563]">
              {locale === 'fa'
                ? 'تمامی موارد زیر پروفایل‌های نمونه و نمایشی هستند تا پس از ارسال و تأیید نمایندگان، تشکل‌های واقعی استان در این بخش ثبت شوند.'
                : 'All entries below are clearly labeled sample profiles demonstrating the directory layout until authentic organizations are submitted and verified.'}
            </p>
          </div>
          <button type="button" onClick={onOpenRegisterOrg} className="mok-btn-navy px-6">
            {locale === 'fa' ? 'ثبت تشکل شما' : 'Register Your Organization'}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 p-4 rounded-xl bg-white border border-[#D4AF37]/30 shadow-sm">
          <div className="md:col-span-4 relative">
            <Search
              className="w-4 h-4 text-[#8A6D1B] absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none"
              strokeWidth={1.75}
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={locale === 'fa' ? 'جستجوی تشکل یا شهر...' : 'Search organizations...'}
              className="mok-input ps-10 text-sm"
            />
          </div>
          <div className="md:col-span-3">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as 'all' | OrganizationCategory)}
              className="mok-select text-sm"
            >
              <option value="all">{locale === 'fa' ? 'همه دسته‌ها' : 'All Categories'}</option>
              <option value="association">{locale === 'fa' ? 'انجمن موسیقی' : 'Music Association'}</option>
              <option value="cultural">{locale === 'fa' ? 'نهاد فرهنگی' : 'Cultural Organization'}</option>
              <option value="institute">{locale === 'fa' ? 'آموزشگاه موسیقی' : 'Music Institute'}</option>
              <option value="traditional">{locale === 'fa' ? 'سنتی و مقامی' : 'Traditional Ensemble'}</option>
              <option value="contemporary">{locale === 'fa' ? 'معاصر و تلفیقی' : 'Contemporary Group'}</option>
              <option value="student">{locale === 'fa' ? 'کانون دانشجویی' : 'Student Organization'}</option>
            </select>
          </div>
          <div className="md:col-span-3">
            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="mok-select text-sm"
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
              onClick={() => setSortAsc((v) => !v)}
              className={`w-full min-h-11 px-3 rounded-lg border text-xs font-semibold cursor-pointer ${
                sortAsc
                  ? 'bg-[#0F2042] text-[#E5C158] border-[#0F2042]'
                  : 'bg-[#FBFBFD] text-[#0F2042] border-[#0F2042]/20 hover:border-[#D4AF37]'
              }`}
            >
              {locale === 'fa' ? (sortAsc ? 'الفبایی ✓' : 'مرتب‌سازی الفبایی') : sortAsc ? 'Sorted A–Z ✓' : 'Sort A–Z'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((org) => (
            <article key={org.id} className="mok-card-gold p-6 flex flex-col justify-between gap-5">
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="w-12 h-12 rounded-xl bg-[#0F2042] text-[#E5C158] border border-[#D4AF37]/50 flex items-center justify-center font-bold text-sm">
                    {org.monogram}
                  </div>
                  <span className="text-xs font-medium text-[#8A6D1B]">
                    {org.featured
                      ? locale === 'fa'
                        ? 'برگزیده · نمونه'
                        : 'Featured · Sample'
                      : locale === 'fa'
                        ? 'نمونه'
                        : 'Sample'}
                  </span>
                </div>
                <div className="space-y-1.5">
                  <p className="text-xs text-[#4B5563]">
                    {t(org.categoryLabel, locale)} · {t(org.city, locale)}
                  </p>
                  <h2 className="text-lg font-bold text-[#0F2042] leading-snug">
                    {t(org.name, locale)}
                  </h2>
                  <p className="text-sm text-[#4B5563] leading-relaxed">
                    {t(org.shortDescription, locale)}
                  </p>
                </div>
              </div>
              <div className="pt-4 border-t border-[#D4AF37]/20 flex items-center justify-between gap-3">
                <span className="text-xs text-[#4B5563] truncate">{t(org.city, locale)}</span>
                <button
                  type="button"
                  onClick={() => onNavigate(`/organizations/${org.slug}`)}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F2042] hover:text-[#8A6D1B] cursor-pointer"
                >
                  <span>{locale === 'fa' ? 'مشاهده پروفایل' : 'View Profile'}</span>
                  <ArrowIcon className="w-4 h-4" strokeWidth={1.75} />
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   2. ORGANIZATION DETAIL PAGE (/organizations/:slug)
   ============================================================================ */
export function OrganizationDetailPage({
  slug,
  locale,
  onNavigate,
  onOpenRegisterOrg,
}: NavProps & { slug: string; onOpenRegisterOrg: () => void }) {
  const org = SAMPLE_ORGANIZATIONS.find((o) => o.slug === slug);
  const BackIcon = locale === 'fa' ? ArrowRight : ArrowLeft;

  if (!org) {
    return (
      <div className="mok-container py-24 text-center space-y-4">
        <h1 className="mok-h2 text-[#0F2042]">
          {locale === 'fa' ? 'تشکل مورد نظر یافت نشد' : 'Organization not found'}
        </h1>
        <button
          type="button"
          onClick={() => onNavigate('/organizations')}
          className="mok-btn-navy px-6"
        >
          {locale === 'fa' ? 'بازگشت به فهرست' : 'Back to Directory'}
        </button>
      </div>
    );
  }

  return (
    <div className="bg-[#FBFBFD] py-12 lg:py-16">
      <div className="mok-container max-w-4xl space-y-8">
        <button
          type="button"
          onClick={() => onNavigate('/organizations')}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#0F2042] hover:text-[#8A6D1B] cursor-pointer"
        >
          <BackIcon className="w-4 h-4" strokeWidth={1.75} />
          <span>{locale === 'fa' ? 'بازگشت به تشکل‌ها' : 'Back to Organizations'}</span>
        </button>

        <div className="rounded-2xl bg-white border border-[#D4AF37]/40 shadow-sm p-6 sm:p-10 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-center gap-6 border-b border-[#D4AF37]/25 pb-6">
            <div className="w-20 h-20 rounded-2xl bg-[#0F2042] border-2 border-[#D4AF37] text-[#E5C158] flex items-center justify-center font-bold text-2xl shrink-0">
              {org.monogram}
            </div>
            <div className="space-y-1.5">
              <p className="text-xs font-semibold mok-gold-text">
                {locale === 'fa' ? 'پروفایل نمونه نمایشی' : 'Sample Demonstration Profile'} ·{' '}
                {t(org.categoryLabel, locale)}
              </p>
              <h1 className="text-2xl sm:text-3xl font-bold text-[#0F2042]">
                {t(org.name, locale)}
              </h1>
              <p className="text-sm text-[#4B5563] flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-[#C59B27]" strokeWidth={1.75} />
                {t(org.address, locale)}
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <h2 className="text-lg font-bold text-[#0F2042]">
              {locale === 'fa' ? 'معرفی مجموعه' : 'About This Organization'}
            </h2>
            <p className="text-base text-[#242936] leading-relaxed">{t(org.about, locale)}</p>
          </div>

          <div className="space-y-3 pt-4 border-t border-[#D4AF37]/20">
            <h2 className="text-lg font-bold text-[#0F2042]">
              {locale === 'fa' ? 'محورهای فعالیت' : 'Focus Areas'}
            </h2>
            <ul className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm text-[#242936]">
              {org.focusAreas.map((area, idx) => (
                <li
                  key={idx}
                  className="p-3 rounded-lg bg-[#F9FAF2] border border-[#D4AF37]/30 font-medium text-[#0F2042]"
                >
                  {t(area, locale)}
                </li>
              ))}
            </ul>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-[#D4AF37]/20 text-sm">
            <p className="flex items-center gap-2 text-[#242936]">
              <Mail className="w-4 h-4 text-[#C59B27]" strokeWidth={1.75} />
              <a dir="ltr" href={`mailto:${org.email}`} className="hover:text-[#8A6D1B]">
                {org.email}
              </a>
            </p>
            <p className="flex items-center gap-2 text-[#242936]">
              <Phone className="w-4 h-4 text-[#C59B27]" strokeWidth={1.75} />
              <span dir="ltr" className="tabular-nums">
                {org.phone}
              </span>
            </p>
          </div>

          <div className="pt-4 border-t border-[#D4AF37]/25 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3 text-xs">
              {org.socials.telegram && (
                <a
                  href={safeUrl(org.socials.telegram)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[#0F2042] hover:text-[#8A6D1B] font-semibold"
                >
                  <Send className="w-3.5 h-3.5 text-[#C59B27]" strokeWidth={1.75} />
                  Telegram
                </a>
              )}
              {org.socials.instagram && (
                <a
                  href={safeUrl(org.socials.instagram)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[#0F2042] hover:text-[#8A6D1B] font-semibold"
                >
                  Instagram
                </a>
              )}
            </div>
            <button type="button" onClick={onOpenRegisterOrg} className="mok-btn-navy px-6">
              {locale === 'fa' ? 'ثبت تشکل واقعی شما' : 'Submit Your Authentic Profile'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   3. EVENTS & CONCERTS PAGE (/events)
   ============================================================================ */
export function EventsPage({
  locale,
  onNavigate,
  onOpenRegisterEvent,
}: NavProps & { onOpenRegisterEvent: (evt: MokEvent) => void }) {
  const [tab, setTab] = useState<'all' | 'upcoming' | 'past'>('all');
  const [category, setCategory] = useState<'all' | EventCategory>('all');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    let list = [...SAMPLE_EVENTS];
    if (tab === 'upcoming') list = list.filter((e) => e.registrationStatus !== 'past');
    if (tab === 'past') list = list.filter((e) => e.registrationStatus === 'past');
    if (category !== 'all') list = list.filter((e) => e.category === category);
    const q = search.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (e) =>
          e.title[locale].toLowerCase().includes(q) ||
          e.summary[locale].toLowerCase().includes(q) ||
          e.venue[locale].toLowerCase().includes(q)
      );
    }
    return list;
  }, [tab, category, search, locale]);

  return (
    <div className="bg-[#FBFBFD] min-h-[70vh] py-12 lg:py-16">
      <div className="mok-container space-y-10">
        <div className="space-y-2 max-w-2xl border-b border-[#D4AF37]/30 pb-8">
          <p className="text-xs font-semibold mok-gold-text">
            {locale === 'fa' ? 'تقویم فرهنگی و هنری (نمونه)' : 'Cultural Calendar (Sample Listings)'}
          </p>
          <h1 className="mok-display mok-headline text-[#0F2042]">
            {locale === 'fa' ? 'رویدادها و کنسرت‌های موسیقی' : 'Events & Concerts'}
          </h1>
          <p className="text-base text-[#4B5563]">
            {locale === 'fa'
              ? 'مرور کنسرت‌ها، جشنواره‌های گروه‌نوازی، کارگاه‌ها و کرسی‌های آزاداندیشی موسیقی استان کرمانشاه.'
              : 'Browse sample concerts, ensemble festivals, workshops, and open discussion sessions across Kermanshah.'}
          </p>
        </div>

        {/* Interactive Calendar Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {SAMPLE_EVENTS.map((evt) => (
            <button
              key={evt.id}
              type="button"
              onClick={() => onNavigate(`/events/${evt.slug}`)}
              className="p-4 rounded-xl bg-white border border-[#D4AF37]/35 hover:border-[#0F2042] text-start transition-colors cursor-pointer flex items-center gap-3"
            >
              <div className="w-12 h-12 rounded-lg bg-[#0F2042] text-[#E5C158] flex flex-col items-center justify-center shrink-0">
                <span className="text-base font-bold leading-none tabular-nums">
                  {t(evt.dayBadge, locale)}
                </span>
                <span className="text-[10px] mt-0.5 text-white/85">
                  {t(evt.monthBadge, locale)}
                </span>
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#0F2042] truncate">{t(evt.title, locale)}</p>
                <p className="text-[11px] text-[#4B5563] truncate">{t(evt.categoryLabel, locale)}</p>
              </div>
            </button>
          ))}
        </div>

        {/* Filters */}
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between p-4 rounded-xl bg-[#F9FAF2] border border-[#D4AF37]/25">
          <div className="mok-segmented bg-white border-[#D4AF37]/30">
            {(
              [
                { id: 'all', label: { fa: 'همه', en: 'All' } },
                { id: 'upcoming', label: { fa: 'پیش‌رو', en: 'Upcoming' } },
                { id: 'past', label: { fa: 'گذشته', en: 'Past' } },
              ] as const
            ).map((tItem) => (
              <button
                key={tItem.id}
                type="button"
                data-active={tab === tItem.id}
                onClick={() => setTab(tItem.id)}
                className="mok-segmented-btn"
              >
                {t(tItem.label, locale)}
              </button>
            ))}
          </div>
          <div className="flex flex-col sm:flex-row gap-3 flex-1 md:max-w-lg">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={locale === 'fa' ? 'جستجوی عنوان یا محل...' : 'Search event or venue...'}
              className="mok-input text-sm bg-white"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as 'all' | EventCategory)}
              className="mok-select text-sm bg-white sm:w-48"
            >
              <option value="all">{locale === 'fa' ? 'همه دسته‌ها' : 'All Categories'}</option>
              <option value="concert">{locale === 'fa' ? 'کنسرت' : 'Concert'}</option>
              <option value="festival">{locale === 'fa' ? 'جشنواره' : 'Festival'}</option>
              <option value="discussion">{locale === 'fa' ? 'کرسی آزاداندیشی' : 'Open Discussion'}</option>
              <option value="workshop">{locale === 'fa' ? 'کارگاه' : 'Workshop'}</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filtered.map((evt) => (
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
                <div className="absolute top-3 start-3 rounded-lg bg-[#0F2042]/92 border border-[#D4AF37] px-3 py-1.5 text-center">
                  <p className="text-lg font-bold text-[#E5C158] leading-none tabular-nums">
                    {t(evt.dayBadge, locale)}
                  </p>
                  <p className="text-[11px] text-white/90 mt-0.5">{t(evt.monthBadge, locale)}</p>
                </div>
              </div>
              <div className="sm:col-span-7 p-6 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <p className="text-xs font-medium text-[#8A6D1B]">
                    {t(evt.categoryLabel, locale)} · {t(evt.displayDate, locale)}
                  </p>
                  <h2 className="text-lg font-bold text-[#0F2042]">{t(evt.title, locale)}</h2>
                  <p className="text-sm text-[#4B5563] line-clamp-2">{t(evt.summary, locale)}</p>
                  <p className="text-xs text-[#4B5563] flex items-center gap-1.5 pt-1">
                    <MapPin className="w-3.5 h-3.5 text-[#C59B27]" strokeWidth={1.75} />
                    <span className="truncate">{t(evt.venue, locale)}</span>
                  </p>
                </div>
                <div className="pt-3 border-t border-[#D4AF37]/20 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => onNavigate(`/events/${evt.slug}`)}
                    className="text-xs font-semibold text-[#0F2042] hover:text-[#8A6D1B] cursor-pointer"
                  >
                    {locale === 'fa' ? 'مشاهده جزئیات' : 'View Details'}
                  </button>
                  {evt.registrationStatus === 'open' && (
                    <button
                      type="button"
                      onClick={() => onOpenRegisterEvent(evt)}
                      className="mok-btn-navy min-h-9 px-4 text-xs"
                    >
                      {locale === 'fa' ? 'پیش‌ثبت‌نام' : 'Register'}
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   4. EVENT DETAIL PAGE (/events/:slug)
   ============================================================================ */
export function EventDetailPage({
  slug,
  locale,
  onNavigate,
  onOpenRegisterEvent,
}: NavProps & { slug: string; onOpenRegisterEvent: (evt: MokEvent) => void }) {
  const evt = SAMPLE_EVENTS.find((e) => e.slug === slug);
  const BackIcon = locale === 'fa' ? ArrowRight : ArrowLeft;

  if (!evt) {
    return (
      <div className="mok-container py-24 text-center space-y-4">
        <h1 className="mok-h2 text-[#0F2042]">
          {locale === 'fa' ? 'رویداد مورد نظر یافت نشد' : 'Event not found'}
        </h1>
        <button type="button" onClick={() => onNavigate('/events')} className="mok-btn-navy px-6">
          {locale === 'fa' ? 'بازگشت به رویدادها' : 'Back to Events'}
        </button>
      </div>
    );
  }

  return (
    <div className="bg-[#FBFBFD] py-12 lg:py-16">
      <div className="mok-container max-w-4xl space-y-8">
        <button
          type="button"
          onClick={() => onNavigate('/events')}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#0F2042] hover:text-[#8A6D1B] cursor-pointer"
        >
          <BackIcon className="w-4 h-4" strokeWidth={1.75} />
          <span>{locale === 'fa' ? 'بازگشت به رویدادها' : 'Back to Events'}</span>
        </button>

        <div className="rounded-2xl bg-white border border-[#D4AF37]/40 overflow-hidden shadow-sm">
          <div className="aspect-[16/8] relative bg-[#0F2042]">
            <SafeImage src={evt.imageUrl} alt={t(evt.title, locale)} className="w-full h-full object-cover" />
            <div className="absolute bottom-4 start-4 rounded-xl bg-[#0F2042]/92 border border-[#D4AF37] px-4 py-2 text-center">
              <p className="text-2xl font-bold text-[#E5C158] leading-none tabular-nums">
                {t(evt.dayBadge, locale)}
              </p>
              <p className="text-xs text-white/90 mt-1">{t(evt.monthBadge, locale)}</p>
            </div>
          </div>
          <div className="p-6 sm:p-10 space-y-6">
            <div className="space-y-2">
              <p className="text-xs font-semibold mok-gold-text">
                {t(evt.categoryLabel, locale)} · {locale === 'fa' ? 'رویداد نمایشی' : 'Sample Listing'}
              </p>
              <h1 className="text-2xl sm:text-3xl font-bold text-[#0F2042]">
                {t(evt.title, locale)}
              </h1>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 py-4 border-y border-[#D4AF37]/25 text-sm">
              <div className="space-y-1">
                <p className="text-xs text-[#4B5563] flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#C59B27]" strokeWidth={1.75} />
                  {locale === 'fa' ? 'تاریخ' : 'Date'}
                </p>
                <p className="font-semibold text-[#0F2042]">{t(evt.displayDate, locale)}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-[#4B5563] flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#C59B27]" strokeWidth={1.75} />
                  {locale === 'fa' ? 'زمان' : 'Time'}
                </p>
                <p className="font-semibold text-[#0F2042]">{t(evt.time, locale)}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-[#4B5563] flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#C59B27]" strokeWidth={1.75} />
                  {locale === 'fa' ? 'محل برگزاری' : 'Venue'}
                </p>
                <p className="font-semibold text-[#0F2042]">{t(evt.venue, locale)}</p>
              </div>
            </div>

            <p className="text-base text-[#242936] leading-relaxed">{t(evt.description, locale)}</p>
            <p className="text-sm text-[#4B5563]">
              {locale === 'fa' ? 'برگزارکننده:' : 'Organizer:'} {t(evt.organizer, locale)}
            </p>

            {evt.registrationStatus === 'open' && (
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => onOpenRegisterEvent(evt)}
                  className="mok-btn-navy px-7"
                >
                  {locale === 'fa' ? 'پیش‌ثبت‌نام در این رویداد' : 'Register for This Event'}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   5. EDUCATION & RESEARCH PAGE (/education)
   ============================================================================ */
export function EducationPage({ locale }: NavProps) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'all' | EducationCategory>('all');
  const [activeResource, setActiveResource] = useState<MokEducationResource | null>(null);

  const filtered = useMemo(() => {
    let list = [...SAMPLE_EDUCATION];
    if (category !== 'all') list = list.filter((r) => r.category === category);
    const q = search.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (r) =>
          r.title[locale].toLowerCase().includes(q) ||
          r.summary[locale].toLowerCase().includes(q) ||
          r.categoryLabel[locale].toLowerCase().includes(q)
      );
    }
    return list;
  }, [category, search, locale]);

  return (
    <div className="bg-[#FBFBFD] min-h-[70vh] py-12 lg:py-16">
      <div className="mok-container space-y-10">
        <div className="space-y-2 max-w-2xl border-b border-[#D4AF37]/30 pb-8">
          <p className="text-xs font-semibold mok-gold-text">
            {locale === 'fa' ? 'مرکز آموزش و پژوهش (نمونه)' : 'Education & Research Center'}
          </p>
          <h1 className="mok-display mok-headline text-[#0F2042]">
            {locale === 'fa' ? 'منابع آموزشی و پژوهشی' : 'Music Education & Research'}
          </h1>
          <p className="text-base text-[#4B5563]">
            {locale === 'fa'
              ? 'مقالات، سرفصل‌های تئوری موسیقی، معرفی سازها، کارگاه‌های تخصصی و پژوهش‌های بومی.'
              : 'Searchable training guides, instrument notes, music theory lessons, workshops, and regional research.'}
          </p>
        </div>

        <div className="flex flex-col md:flex-row gap-4 justify-between items-stretch md:items-center">
          <div className="mok-segmented bg-white border-[#D4AF37]/30">
            {(
              [
                { id: 'all', label: { fa: 'همه', en: 'All' } },
                { id: 'theory', label: { fa: 'تئوری', en: 'Theory' } },
                { id: 'instrument', label: { fa: 'سازها', en: 'Instruments' } },
                { id: 'workshop', label: { fa: 'کارگاه', en: 'Workshops' } },
                { id: 'research', label: { fa: 'پژوهش', en: 'Research' } },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                data-active={category === item.id}
                onClick={() => setCategory(item.id)}
                className="mok-segmented-btn"
              >
                {t(item.label, locale)}
              </button>
            ))}
          </div>
          <div className="relative md:w-72">
            <Search
              className="w-4 h-4 text-[#8A6D1B] absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none"
              strokeWidth={1.75}
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={locale === 'fa' ? 'جستجو در آموزش‌ها...' : 'Search resources...'}
              className="mok-input ps-10 text-sm bg-white"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filtered.map((res) => (
            <article key={res.id} className="mok-card-gold overflow-hidden flex flex-col">
              <div className="aspect-[16/8] bg-[#0F2042]">
                <SafeImage
                  src={res.imageUrl}
                  alt={t(res.title, locale)}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <p className="text-xs font-medium text-[#8A6D1B]">
                    {t(res.categoryLabel, locale)} · {t(res.level, locale)} · {t(res.duration, locale)}
                  </p>
                  <h2 className="text-xl font-bold text-[#0F2042]">{t(res.title, locale)}</h2>
                  <p className="text-sm text-[#4B5563] leading-relaxed">{t(res.summary, locale)}</p>
                </div>
                <div className="pt-3 border-t border-[#D4AF37]/20 flex items-center justify-between">
                  <span className="text-xs text-[#4B5563]">{t(res.publishedDate, locale)}</span>
                  <button
                    type="button"
                    onClick={() => setActiveResource(res)}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F2042] hover:text-[#8A6D1B] cursor-pointer"
                  >
                    <BookOpen className="w-4 h-4 text-[#C59B27]" strokeWidth={1.75} />
                    <span>{locale === 'fa' ? 'مطالعه مطلب' : 'Read Guide'}</span>
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Interactive Education Reader Modal */}
      <AnimatePresence>
        {activeResource && (
          <motion.div
            variants={modalBackdropVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={() => setActiveResource(null)}
            className="fixed inset-0 z-[var(--z-modal)] flex items-center justify-center p-4 bg-[#0F2042]/60 backdrop-blur-sm"
          >
            <motion.div
              variants={modalPanelVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              role="dialog"
              aria-modal="true"
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-2xl bg-white border border-[#D4AF37]/50 shadow-2xl p-6 sm:p-8 space-y-5"
            >
              <button
                type="button"
                onClick={() => setActiveResource(null)}
                aria-label="Close"
                className="absolute top-4 end-4 w-10 h-10 rounded-full flex items-center justify-center text-[#0F2042] hover:bg-[#F7F5EF] cursor-pointer"
              >
                <X className="w-5 h-5" strokeWidth={1.75} />
              </button>
              <p className="text-xs font-semibold mok-gold-text pe-10">
                {t(activeResource.categoryLabel, locale)} · {t(activeResource.author, locale)}
              </p>
              <h2 className="text-2xl font-bold text-[#0F2042] pe-8">
                {t(activeResource.title, locale)}
              </h2>
              <p className="text-sm text-[#4B5563]">
                {t(activeResource.level, locale)} · {t(activeResource.duration, locale)} ·{' '}
                {t(activeResource.publishedDate, locale)}
              </p>
              <div className="pt-4 border-t border-[#D4AF37]/25 space-y-4 text-base text-[#242936] leading-relaxed whitespace-pre-line">
                {t(activeResource.content, locale)}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ============================================================================
   6. ARTIST NETWORK PAGE (/artists)
   ============================================================================ */
export function ArtistsPage({
  locale,
  onOpenArtistModal,
  onOpenJoinModal,
}: {
  locale: Locale;
  onOpenArtistModal: (artist: MokArtist) => void;
  onOpenJoinModal: () => void;
}) {
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return SAMPLE_ARTISTS;
    return SAMPLE_ARTISTS.filter(
      (a) =>
        a.name[locale].toLowerCase().includes(q) ||
        a.specialty[locale].toLowerCase().includes(q) ||
        a.city[locale].toLowerCase().includes(q) ||
        a.instruments.some((i) => i[locale].toLowerCase().includes(q))
    );
  }, [search, locale]);

  return (
    <div className="bg-[#FBFBFD] min-h-[70vh] py-12 lg:py-16">
      <div className="mok-container space-y-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#D4AF37]/30 pb-8">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-semibold mok-gold-text">
              {locale === 'fa' ? 'پروفایل‌های نمایشی جامعه هنری' : 'Community Directory (Sample Profiles)'}
            </p>
            <h1 className="mok-display mok-headline text-[#0F2042]">
              {locale === 'fa' ? 'شبکه هنرمندان و نوازندگان' : 'Music Community & Artists'}
            </h1>
            <p className="text-base text-[#4B5563]">
              {locale === 'fa'
                ? 'برای آشنایی با نوازندگان، آهنگسازان و مدرسین استان و آغاز همکاری‌های هنری.'
                : 'Sample artist profiles demonstrating how musicians, ensembles, and educators connect across Kermanshah.'}
            </p>
          </div>
          <button type="button" onClick={onOpenJoinModal} className="mok-btn-navy px-6">
            {locale === 'fa' ? 'پیوستن به شبکه هنرمندان' : 'Join the Artist Network'}
          </button>
        </div>

        <div className="relative max-w-md">
          <Search
            className="w-4 h-4 text-[#8A6D1B] absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none"
            strokeWidth={1.75}
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={locale === 'fa' ? 'جستجوی ساز، تخصص یا شهر...' : 'Search instrument, specialty, or city...'}
            className="mok-input ps-10 text-sm bg-white"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filtered.map((artist) => (
            <article
              key={artist.id}
              className="mok-card-gold p-6 flex flex-col justify-between gap-5 text-center"
            >
              <div className="space-y-3">
                <div className="mx-auto w-16 h-16 rounded-full bg-[#0F2042] border-2 border-[#D4AF37] text-[#E5C158] flex items-center justify-center font-bold text-lg">
                  {artist.monogram}
                </div>
                <div className="space-y-1">
                  <h2 className="text-base font-bold text-[#0F2042]">{t(artist.name, locale)}</h2>
                  <p className="text-xs font-medium text-[#8A6D1B]">{t(artist.specialty, locale)}</p>
                  <p className="text-xs text-[#4B5563]">{t(artist.city, locale)}</p>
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
          ))}
        </div>
      </div>
    </div>
  );
}
