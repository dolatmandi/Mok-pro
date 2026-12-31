import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Globe,
  Mail,
  MapPin,
  Menu,
  Phone,
  Search,
  Send,
  X,
} from 'lucide-react';
import type { CmsState, Locale } from '../../types/cms';
import { api } from '../../lib/api';
import { safeUrl, t } from '../../lib/utils';
import {
  MOK_EASE,
  subtleFadeUpVariants,
  tightStaggerVariants,
} from '../../lib/motion';
import { MorphIndicator, SpringButton } from '../motion/MokMotion';
import { MokBrandMark } from '../shared/MokBrandMark';
import { FeedbackNotice } from '../shared/UiPrimitives';
import { OfflineIndicator, PWAInstallButton } from '../../hooks/usePWAInstall';

interface PublicShellProps {
  state: CmsState;
  locale: Locale;
  currentPath: string;
  onNavigate: (path: string) => void;
  onToggleLocale: (next: Locale) => void;
  onOpenSearch: () => void;
  onOpenJoinModal: () => void;
  previewBanner?: {
    onExitPreview: () => void;
  };
  children: React.ReactNode;
}

const PRIMARY_NAV = [
  { id: 'home', href: '/', label: { fa: 'خانه', en: 'Home' } },
  { id: 'organizations', href: '/organizations', label: { fa: 'تشکل‌ها', en: 'Organizations' } },
  { id: 'events', href: '/events', label: { fa: 'رویدادها', en: 'Events' } },
  { id: 'education', href: '/education', label: { fa: 'آموزش', en: 'Education' } },
  { id: 'media', href: '/videos', label: { fa: 'رسانه', en: 'Media' } },
  { id: 'about', href: '/about', label: { fa: 'درباره ما', en: 'About' } },
  { id: 'contact', href: '/contact', label: { fa: 'تماس', en: 'Contact' } },
];

export function PublicShell({
  state,
  locale,
  currentPath,
  onNavigate,
  onToggleLocale,
  onOpenSearch,
  onOpenJoinModal,
  previewBanner,
  children,
}: PublicShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterStatus, setNewsletterStatus] = useState<
    'idle' | 'loading' | 'success' | 'error'
  >('idle');
  const [newsletterMsg, setNewsletterMsg] = useState('');

  const banner = state.settings.announcementBanner;
  const contact = state.settings.contactInfo;
  const displayEmail = contact?.primaryEmail || state.footer.contactEmail || 'info@mokpro.ir';
  const displayPhone = contact?.primaryPhone || state.footer.contactPhone;
  const displayAddress = t(contact?.address, locale) || t(state.footer.contactAddress, locale);
  const displayCity = t(contact?.cityProvince, locale);

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newsletterEmail.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setNewsletterStatus('error');
      setNewsletterMsg(
        locale === 'fa'
          ? 'لطفاً یک نشانی ایمیل معتبر وارد کنید.'
          : 'Please enter a valid email address.'
      );
      return;
    }
    setNewsletterStatus('loading');
    setNewsletterMsg('');
    try {
      const res = await api.subscribeNewsletter({ email: trimmed, locale });
      setNewsletterStatus('success');
      setNewsletterEmail('');
      setNewsletterMsg(
        res.alreadySubscribed
          ? locale === 'fa'
            ? 'این ایمیل قبلاً ثبت شده است.'
            : 'This email is already subscribed.'
          : locale === 'fa'
            ? 'عضویت شما در خبرنامه ثبت شد.'
            : 'You are subscribed to MOKPRO updates.'
      );
    } catch (err) {
      setNewsletterStatus('error');
      setNewsletterMsg(err instanceof Error ? err.message : 'Unable to subscribe');
    }
  };

  const handleLink = (e: React.MouseEvent, href: string, isExternal?: boolean) => {
    if (isExternal || href.startsWith('http')) return;
    e.preventDefault();
    setMobileMenuOpen(false);
    onNavigate(href);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FBFBFD] text-[#0B0F19]">
      {previewBanner && (
        <div className="px-4 py-2 text-xs flex items-center justify-between gap-4 border-b border-[#D4AF37]/40 bg-[#F9FAF2] text-[#0F2042]">
          <span className="truncate font-medium">
            {locale === 'fa'
              ? 'حالت پیش‌نمایش زنده — تغییرات ذخیره‌شده پیش‌نویس را مشاهده می‌کنید.'
              : 'Live Preview Mode — Viewing your current unpublished draft.'}
          </span>
          <button
            type="button"
            onClick={previewBanner.onExitPreview}
            className="mok-btn-navy px-4 text-xs min-h-9"
          >
            {locale === 'fa' ? 'بازگشت به مدیریت' : 'Back to Admin'}
          </button>
        </div>
      )}

      <OfflineIndicator locale={locale} />

      <AnimatePresence initial={false}>
        {banner && banner.enabled && !bannerDismissed && (
          <motion.div
            key="announcement-banner"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.24, ease: MOK_EASE.out }}
            className="overflow-hidden"
          >
            <div className="px-4 py-2 text-xs flex items-center justify-center gap-3 bg-[#0F2042] text-[#F7F5EF] border-b border-[#D4AF37]/40">
              <span className="font-medium text-center">{t(banner.text, locale)}</span>
              {t(banner.ctaLabel, locale) && banner.ctaUrl && (
                <a
                  href={safeUrl(banner.ctaUrl)}
                  onClick={(e) => handleLink(e, banner.ctaUrl, banner.ctaUrl.startsWith('http'))}
                  className="underline underline-offset-4 font-semibold text-[#E5C158] whitespace-nowrap shrink-0"
                >
                  {t(banner.ctaLabel, locale)}
                </a>
              )}
              <button
                type="button"
                onClick={() => setBannerDismissed(true)}
                aria-label={locale === 'fa' ? 'بستن اعلان' : 'Dismiss announcement'}
                className="inline-flex items-center justify-center w-8 h-8 cursor-pointer shrink-0 rounded-lg hover:bg-white/10 transition-colors"
              >
                <X className="w-4 h-4" strokeWidth={1.75} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sticky Frosted-Glass White Header with Metallic Gold Border */}
      <header
        className="sticky top-0 z-[var(--z-header)] h-16 border-b border-[#D4AF37]/35 backdrop-blur-md transition-colors"
        style={{
          backgroundColor: 'rgba(255, 255, 255, 0.9)',
          boxShadow: '0 2px 16px rgba(15, 32, 66, 0.05)',
        }}
      >
        <div className="mok-container h-full flex items-center justify-between gap-4 lg:gap-8">
          {/* Zone 1: Brand mark + wordmark */}
          <a
            href="/"
            onClick={(e) => handleLink(e, '/', false)}
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 rounded-lg py-1"
          >
            <MokBrandMark
              logoUrl={state.settings.logoUrl}
              size={34}
              className="rounded-lg"
            />
            <span dir="ltr" className="text-lg font-extrabold tracking-tight">
              <span className="text-[#C59B27]">MOK</span>
              <span className="text-[#0F2042]">PRO</span>
            </span>
          </a>

          {/* Zone 2: Clean single-line navigation links */}
          <nav
            aria-label={locale === 'fa' ? 'منوی اصلی' : 'Primary navigation'}
            className="hidden lg:flex items-center gap-5 xl:gap-6 text-sm font-medium"
          >
            {PRIMARY_NAV.map((item) => {
              const isActive =
                item.href === '/'
                  ? currentPath === '/'
                  : currentPath.startsWith(item.href) ||
                    (item.href === '/videos' && currentPath.startsWith('/news'));
              return (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={(e) => handleLink(e, item.href, false)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative whitespace-nowrap shrink-0 py-2 transition-colors rounded ${
                    isActive ? 'text-[#0F2042] font-bold' : 'text-[#242936] hover:text-[#8A6D1B]'
                  }`}
                >
                  {t(item.label, locale)}
                  {isActive && (
                    <MorphIndicator
                      layoutId="public-nav-indicator"
                      className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-[#D4AF37]"
                    />
                  )}
                </a>
              );
            })}
          </nav>

          {/* Zone 3: Language toggle + Join Network CTA */}
          <div className="flex items-center gap-2 shrink-0">
            <SpringButton
              data-motion-spring="true"
              onClick={onOpenSearch}
              aria-label={locale === 'fa' ? 'جستجو' : 'Search'}
              title={locale === 'fa' ? 'جستجو (Ctrl+K)' : 'Search (Ctrl+K)'}
              className="inline-flex items-center justify-center w-10 h-10 rounded-lg text-[#0F2042] hover:bg-[#F7F5EF] transition-colors cursor-pointer"
            >
              <Search className="w-4 h-4" strokeWidth={1.75} />
            </SpringButton>
            <SpringButton
              data-motion-spring="true"
              onClick={() => onToggleLocale(locale === 'fa' ? 'en' : 'fa')}
              aria-label={locale === 'fa' ? 'Switch to English' : 'تغییر زبان به فارسی'}
              className="hidden sm:inline-flex items-center justify-center gap-1.5 min-h-10 px-3 rounded-lg text-xs font-semibold text-[#0F2042] border border-[#D4AF37]/40 bg-white hover:bg-[#F9FAF2] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Globe className="w-3.5 h-3.5 text-[#C59B27]" strokeWidth={1.75} />
              <span>{locale === 'fa' ? 'English' : 'فارسی'}</span>
            </SpringButton>
            <SpringButton
              data-motion-spring="true"
              onClick={onOpenJoinModal}
              className="mok-btn-navy hidden sm:inline-flex px-4 min-h-10 text-xs sm:text-sm"
            >
              <span>{locale === 'fa' ? 'عضویت در شبکه' : 'Join Network'}</span>
            </SpringButton>
            <SpringButton
              data-motion-spring="true"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={locale === 'fa' ? 'باز یا بسته کردن منو' : 'Toggle navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#D4AF37]/45 text-[#0F2042] bg-white cursor-pointer"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" strokeWidth={1.75} />
              ) : (
                <Menu className="w-5 h-5" strokeWidth={1.75} />
              )}
            </SpringButton>
          </div>
        </div>

        {/* Mobile Menu Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              key="mobile-nav-drawer"
              initial={{ opacity: 0, height: 0 }}
              animate={{
                opacity: 1,
                height: 'auto',
                transition: {
                  height: { duration: 0.26, ease: MOK_EASE.out },
                  opacity: { duration: 0.2, ease: MOK_EASE.out },
                },
              }}
              exit={{
                opacity: 0,
                height: 0,
                transition: {
                  height: { duration: 0.18, ease: MOK_EASE.exit },
                  opacity: { duration: 0.12, ease: MOK_EASE.exit },
                },
              }}
              className="lg:hidden overflow-hidden border-b border-[#D4AF37]/40 bg-white shadow-xl z-[var(--z-overlay)]"
            >
              <motion.div
                variants={tightStaggerVariants}
                initial="hidden"
                animate="visible"
                className="px-4 py-4 space-y-1"
              >
                {PRIMARY_NAV.map((item) => {
                  const isActive =
                    item.href === '/' ? currentPath === '/' : currentPath.startsWith(item.href);
                  return (
                    <motion.a
                      key={item.id}
                      variants={subtleFadeUpVariants}
                      href={item.href}
                      onClick={(e) => handleLink(e, item.href, false)}
                      aria-current={isActive ? 'page' : undefined}
                      className={`flex items-center min-h-11 px-3 text-sm rounded-lg transition-colors ${
                        isActive
                          ? 'bg-[#F9FAF2] text-[#0F2042] font-bold border border-[#D4AF37]/35'
                          : 'text-[#242936] hover:bg-[#F7F5EF]'
                      }`}
                    >
                      {t(item.label, locale)}
                    </motion.a>
                  );
                })}
                <motion.a
                  variants={subtleFadeUpVariants}
                  href="/artists"
                  onClick={(e) => handleLink(e, '/artists', false)}
                  className="flex items-center min-h-11 px-3 text-sm rounded-lg text-[#242936] hover:bg-[#F7F5EF]"
                >
                  {locale === 'fa' ? 'شبکه هنرمندان' : 'Artist Network'}
                </motion.a>
                <motion.a
                  variants={subtleFadeUpVariants}
                  href="/download"
                  onClick={(e) => handleLink(e, '/download', false)}
                  className="flex items-center min-h-11 px-3 text-sm rounded-lg text-[#242936] hover:bg-[#F7F5EF]"
                >
                  {locale === 'fa' ? 'دانلود اپلیکیشن' : 'Download App'}
                </motion.a>
                <motion.div
                  variants={subtleFadeUpVariants}
                  className="pt-3 mt-2 border-t border-[#D4AF37]/25 flex flex-wrap items-center justify-between gap-3"
                >
                  <button
                    type="button"
                    onClick={() => {
                      onToggleLocale(locale === 'fa' ? 'en' : 'fa');
                      setMobileMenuOpen(false);
                    }}
                    className="mok-btn-gold-outline px-4 text-xs min-h-10"
                  >
                    <Globe className="w-4 h-4 text-[#C59B27]" strokeWidth={1.75} />
                    <span>{locale === 'fa' ? 'English (LTR)' : 'فارسی (RTL)'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onOpenJoinModal();
                    }}
                    className="mok-btn-navy px-5 text-xs min-h-10 flex-1"
                  >
                    {locale === 'fa' ? 'عضویت در شبکه' : 'Join Network'}
                  </button>
                </motion.div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Main Content */}
      <main className="flex-1 bg-[#FBFBFD]">
        {state.settings.maintenanceMode && !previewBanner ? (
          <div className="max-w-xl mx-auto px-6 py-24 text-center space-y-4">
            <MokBrandMark logoUrl={state.settings.logoUrl} size={56} className="mx-auto rounded-xl" />
            <h1 className="mok-h2 mok-headline text-[#0F2042]">
              {locale === 'fa'
                ? 'وب‌سایت موقتاً در حال به‌روزرسانی است'
                : 'Website temporarily under maintenance'}
            </h1>
            <p className="text-base text-[#4B5563] mx-auto">
              {locale === 'fa'
                ? 'در حال اعمال تغییرات جدید هستیم. لطفاً کمی بعد دوباره سر بزنید.'
                : 'We are applying scheduled updates. Please check back shortly.'}
            </p>
          </div>
        ) : (
          children
        )}
      </main>

      {/* Premium Deep Navy Footer with Metallic Gold Details */}
      <footer className="relative bg-[#0F2042] text-[#F7F5EF] border-t border-[#D4AF37]/45 overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#E5C158] to-transparent opacity-80"
        />
        <div className="relative z-10 mok-container py-14 lg:py-16">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
            {/* Brand column */}
            <div className="md:col-span-4 space-y-4">
              <div className="flex items-center gap-3">
                <MokBrandMark
                  logoUrl={state.footer.logoUrl || state.settings.logoUrl}
                  size={44}
                  className="rounded-xl border border-[#D4AF37]/40 bg-white p-0.5"
                />
                <div className="min-w-0">
                  <p dir="ltr" className="text-xl font-extrabold tracking-tight">
                    <span className="text-[#E5C158]">MOK</span>
                    <span className="text-white">PRO</span>
                  </p>
                  <p dir="ltr" className="text-[11px] tracking-[0.14em] text-[#D4AF37] uppercase">
                    Music Organizations of Kermanshah
                  </p>
                </div>
              </div>
              <p className="text-sm text-[#D8DEE9] leading-relaxed max-w-sm">
                {locale === 'fa'
                  ? 'فراتر از موسیقی، شبکه‌ای برای ساختن آینده موسیقی — بستر رسمی هم‌اندیشی، معرفی تشکل‌ها، رویدادها، آموزش و حمایت از هنرمندان استان کرمانشاه.'
                  : 'Beyond music, a network for building the future of music — connecting associations, events, education, media, and artists across Kermanshah.'}
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href={safeUrl(contact?.telegramUrl || 'https://t.me/mokpro')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#E5C158] hover:text-white border border-[#D4AF37]/35 rounded-lg px-3 py-2 transition-colors"
                >
                  <Send className="w-3.5 h-3.5" strokeWidth={1.75} />
                  <span>Telegram</span>
                </a>
                <a
                  href={safeUrl(contact?.instagramUrl || 'https://instagram.com/mokpro.ir')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#E5C158] hover:text-white border border-[#D4AF37]/35 rounded-lg px-3 py-2 transition-colors"
                >
                  <span>Instagram</span>
                </a>
                <a
                  href={`mailto:${displayEmail}`}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#E5C158] hover:text-white border border-[#D4AF37]/35 rounded-lg px-3 py-2 transition-colors"
                >
                  <Mail className="w-3.5 h-3.5" strokeWidth={1.75} />
                  <span>Email</span>
                </a>
              </div>
            </div>

            {/* Footer Navigation */}
            <div className="md:col-span-4 grid grid-cols-2 gap-6">
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-[#E5C158]">
                  {locale === 'fa' ? 'صفحات اصلی' : 'Navigation'}
                </h3>
                <ul className="space-y-2 text-sm text-[#D8DEE9]">
                  {[
                    { href: '/', label: { fa: 'خانه', en: 'Home' } },
                    { href: '/about', label: { fa: 'درباره موک پرو', en: 'About Us' } },
                    { href: '/organizations', label: { fa: 'تشکل‌ها و انجمن‌ها', en: 'Organizations' } },
                    { href: '/events', label: { fa: 'رویدادها و کنسرت‌ها', en: 'Events' } },
                    { href: '/education', label: { fa: 'آموزش و پژوهش', en: 'Education' } },
                  ].map((lnk) => (
                    <li key={lnk.href}>
                      <a
                        href={lnk.href}
                        onClick={(e) => handleLink(e, lnk.href, false)}
                        className="inline-flex items-center min-h-8 hover:text-[#E5C158] transition-colors"
                      >
                        {t(lnk.label, locale)}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-[#E5C158]">
                  {locale === 'fa' ? 'بخش‌های بیشتر' : 'Platform'}
                </h3>
                <ul className="space-y-2 text-sm text-[#D8DEE9]">
                  {[
                    { href: '/videos', label: { fa: 'رسانه و ویدیوها', en: 'Media' } },
                    { href: '/artists', label: { fa: 'شبکه هنرمندان', en: 'Artists' } },
                    { href: '/news', label: { fa: 'اخبار و اطلاعیه‌ها', en: 'News' } },
                    { href: '/download', label: { fa: 'دانلود اپلیکیشن', en: 'Download App' } },
                    { href: '/contact', label: { fa: 'تماس با ما', en: 'Contact' } },
                  ].map((lnk) => (
                    <li key={lnk.href}>
                      <a
                        href={lnk.href}
                        onClick={(e) => handleLink(e, lnk.href, false)}
                        className="inline-flex items-center min-h-8 hover:text-[#E5C158] transition-colors"
                      >
                        {t(lnk.label, locale)}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Contact & Newsletter */}
            <div className="md:col-span-4 space-y-4">
              <h3 className="text-sm font-bold text-[#E5C158]">
                {locale === 'fa' ? 'ارتباط و خبرنامه' : 'Contact & Updates'}
              </h3>
              <div className="space-y-2 text-sm text-[#D8DEE9]">
                {displayEmail && (
                  <p className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-[#D4AF37] shrink-0" strokeWidth={1.75} />
                    <a
                      dir="ltr"
                      href={`mailto:${displayEmail}`}
                      className="hover:text-[#E5C158] transition-colors truncate"
                    >
                      {displayEmail}
                    </a>
                  </p>
                )}
                {displayPhone && (
                  <p className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-[#D4AF37] shrink-0" strokeWidth={1.75} />
                    <a
                      dir="ltr"
                      href={`tel:${displayPhone.replace(/\s+/g, '')}`}
                      className="tabular-nums hover:text-[#E5C158] transition-colors"
                    >
                      {displayPhone}
                    </a>
                  </p>
                )}
                {(displayAddress || displayCity) && (
                  <p className="flex items-start gap-2">
                    <MapPin className="w-4 h-4 text-[#D4AF37] shrink-0 mt-1" strokeWidth={1.75} />
                    <span className="leading-relaxed">{displayAddress || displayCity}</span>
                  </p>
                )}
              </div>

              {state.settings.newsletterEnabled !== false && (
                <form onSubmit={handleNewsletter} noValidate className="pt-1 space-y-2">
                  <label
                    htmlFor="mok-footer-newsletter"
                    className="block text-xs font-medium text-[#E5C158]"
                  >
                    {locale === 'fa'
                      ? 'عضویت در خبرنامه رویدادها و فراخوان‌ها'
                      : 'Subscribe to event updates'}
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      id="mok-footer-newsletter"
                      type="email"
                      dir="ltr"
                      value={newsletterEmail}
                      onChange={(e) => {
                        setNewsletterEmail(e.target.value);
                        if (newsletterStatus === 'error') {
                          setNewsletterStatus('idle');
                          setNewsletterMsg('');
                        }
                      }}
                      placeholder="you@example.com"
                      className="flex-1 min-w-0 min-h-11 px-3 text-sm rounded-lg border border-[#D4AF37]/35 bg-[#152B52] text-white placeholder:text-[#9CA3AF] focus-visible:outline-2 focus-visible:outline-[#E5C158]"
                    />
                    <button
                      type="submit"
                      disabled={newsletterStatus === 'loading'}
                      className="min-h-11 px-4 rounded-lg bg-[#D4AF37] text-[#0F2042] font-bold text-sm hover:bg-[#E5C158] transition-colors cursor-pointer shrink-0"
                    >
                      {newsletterStatus === 'loading'
                        ? '...'
                        : locale === 'fa'
                          ? 'ثبت'
                          : 'Join'}
                    </button>
                  </div>
                  {newsletterMsg && (
                    <FeedbackNotice tone={newsletterStatus === 'error' ? 'error' : 'success'}>
                      <span className="text-white text-xs">{newsletterMsg}</span>
                    </FeedbackNotice>
                  )}
                </form>
              )}

              <div className="pt-2 flex flex-wrap items-center gap-3 text-xs text-[#CBD5E1]">
                <a
                  href="/privacy"
                  onClick={(e) => handleLink(e, '/privacy', false)}
                  className="hover:text-[#E5C158] transition-colors"
                >
                  {locale === 'fa' ? 'حریم خصوصی' : 'Privacy Policy'}
                </a>
                <span aria-hidden="true">·</span>
                <a
                  href="/terms"
                  onClick={(e) => handleLink(e, '/terms', false)}
                  className="hover:text-[#E5C158] transition-colors"
                >
                  {locale === 'fa' ? 'قوانین و مقررات' : 'Terms & Conditions'}
                </a>
                <span aria-hidden="true">·</span>
                <a
                  href="/admin"
                  onClick={(e) => handleLink(e, '/admin', false)}
                  className="hover:text-[#E5C158] transition-colors"
                >
                  {locale === 'fa' ? 'پنل مدیریت' : 'Admin CMS'}
                </a>
              </div>
            </div>
          </div>

          <div className="mt-12 pt-6 border-t border-[#D4AF37]/25 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#CBD5E1]">
            <div className="space-y-1 text-center sm:text-start">
              <p dir="ltr">© 2026 MOKPRO — Music Organizations of Kermanshah. All Rights Reserved.</p>
              <p className="text-[#E5C158]/90">تمامی حقوق این پلتفرم متعلق به موک پرو است.</p>
            </div>
            <div className="flex items-center gap-4">
              <PWAInstallButton locale={locale} />
              <button
                type="button"
                onClick={() => onToggleLocale(locale === 'fa' ? 'en' : 'fa')}
                className="min-h-10 px-2 hover:text-[#E5C158] transition-colors cursor-pointer whitespace-nowrap"
              >
                {locale === 'fa' ? 'Switch to English (LTR)' : 'تغییر زبان به فارسی (RTL)'}
              </button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
