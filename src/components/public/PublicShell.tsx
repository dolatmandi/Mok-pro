import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ChevronDown,
  Download,
  ExternalLink,
  Globe,
  Mail,
  MapPin,
  Menu,
  Phone,
  Search,
  X,
} from 'lucide-react';
import type { CmsState, Locale } from '../../types/cms';
import { api } from '../../lib/api';
import { safeUrl, t } from '../../lib/utils';
import {
  MOK_EASE,
  MOK_SPRINGS,
  dropdownVariants,
  subtleFadeUpVariants,
  tightStaggerVariants,
} from '../../lib/motion';
import { MorphIndicator, SpringButton, SpringLink } from '../motion/MokMotion';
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
  previewBanner?: {
    onExitPreview: () => void;
  };
  children: React.ReactNode;
}

export function PublicShell({
  state,
  locale,
  currentPath,
  onNavigate,
  onToggleLocale,
  onOpenSearch,
  previewBanner,
  children,
}: PublicShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterStatus, setNewsletterStatus] = useState<
    'idle' | 'loading' | 'success' | 'error'
  >('idle');
  const [newsletterMsg, setNewsletterMsg] = useState('');

  const banner = state.settings.announcementBanner;
  const contact = state.settings.contactInfo;
  const displayEmail = contact?.primaryEmail || state.footer.contactEmail;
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

  const navItems = [...state.navigation]
    .filter((n) => !n.hidden)
    .sort((a, b) => a.order - b.order);

  const footerGroups =
    state.footer.linkGroups && state.footer.linkGroups.length > 0
      ? state.footer.linkGroups
      : [
          {
            id: 'grp-default',
            title: { fa: 'دسترسی سریع', en: 'Navigation' },
            links: [
              { id: 'l1', label: { fa: 'تشکل‌ها و انجمن‌ها', en: 'Organizations' }, href: '/organizations' },
              { id: 'l2', label: { fa: 'رویدادها و کنسرت‌ها', en: 'Events & Concerts' }, href: '/events' },
              { id: 'l3', label: { fa: 'گالری ویدیوها', en: 'Video Gallery' }, href: '/videos' },
              { id: 'l4', label: { fa: 'دانلود اپلیکیشن', en: 'Download APK' }, href: '/download' },
            ],
          },
        ];

  const handleLink = (e: React.MouseEvent, href: string, isExternal?: boolean) => {
    if (isExternal || href.startsWith('http')) return;
    e.preventDefault();
    setMobileMenuOpen(false);
    setOpenDropdown(null);
    onNavigate(href);
  };

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ backgroundColor: 'var(--color-bg)', color: 'var(--color-text)' }}
    >
      {previewBanner && (
        <div
          className="px-4 py-2 text-xs flex items-center justify-between gap-4 border-b"
          style={{
            backgroundColor: 'var(--color-surface)',
            color: 'var(--color-text)',
            borderColor: 'var(--color-border-strong)',
          }}
        >
          <span className="truncate">
            {locale === 'fa'
              ? 'حالت پیش‌نمایش زنده — تغییرات ذخیره‌شده پیش‌نویس را مشاهده می‌کنید.'
              : 'Live Preview Mode — Viewing your current unpublished draft.'}
          </span>
          <button
            type="button"
            onClick={previewBanner.onExitPreview}
            className="mok-btn-primary px-4 text-xs"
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
            <div
              className="px-4 py-2 text-xs flex items-center justify-center gap-3 relative"
              style={{
                backgroundColor: banner.bgColor || 'var(--color-primary)',
                color: banner.textColor || 'var(--color-primary-text)',
              }}
            >
              <span className="font-medium text-center">{t(banner.text, locale)}</span>
              {t(banner.ctaLabel, locale) && banner.ctaUrl && (
                <a
                  href={safeUrl(banner.ctaUrl)}
                  onClick={(e) => handleLink(e, banner.ctaUrl, banner.ctaUrl.startsWith('http'))}
                  className="underline underline-offset-4 font-bold whitespace-nowrap shrink-0"
                >
                  {t(banner.ctaLabel, locale)}
                </a>
              )}
              <button
                type="button"
                onClick={() => setBannerDismissed(true)}
                aria-label={locale === 'fa' ? 'بستن اعلان' : 'Dismiss announcement'}
                className="inline-flex items-center justify-center w-11 h-11 -my-2 cursor-pointer shrink-0 rounded-lg hover:bg-white/10 transition-colors"
              >
                <X className="w-4 h-4" strokeWidth={1.75} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Bar — 3-zone contract */}
      <header
        className="sticky top-0 z-[var(--z-header)] h-16 border-b backdrop-blur-md transition-colors"
        style={{
          backgroundColor: 'var(--mok-nav-bg)',
          borderColor: 'var(--color-border)',
          color: 'var(--mok-nav-text)',
          boxShadow: 'var(--shadow-sm)',
        }}
      >
        <div className="mok-container h-full flex items-center justify-between gap-4 lg:gap-8">
          {/* Zone 1: Official MOKPRO logo + wordmark */}
          <a
            href="/"
            onClick={(e) => handleLink(e, '/', false)}
            className="flex items-center gap-3 whitespace-nowrap shrink-0 font-bold text-lg rounded-lg py-1"
            style={{ color: 'var(--mok-nav-text)' }}
          >
            <MokBrandMark
              logoUrl={state.settings.logoUrl}
              size={34}
              className="rounded-lg"
            />
            <span dir="ltr">{state.settings.siteName || 'MOKPRO'}</span>
          </a>

          {/* Zone 2: Clean single-line navigation links */}
          <nav
            aria-label={locale === 'fa' ? 'منوی اصلی' : 'Primary navigation'}
            className="hidden lg:flex items-center gap-6 text-sm font-medium"
          >
            {navItems.map((item) => {
              const hasChildren = Boolean(item.children && item.children.length > 0);
              const isActive =
                item.href === '/' ? currentPath === '/' : currentPath.startsWith(item.href);

              if (!hasChildren) {
                return (
                  <a
                    key={item.id}
                    href={safeUrl(item.href)}
                    target={item.isExternal ? '_blank' : undefined}
                    rel={item.isExternal ? 'noopener noreferrer' : undefined}
                    onClick={(e) => handleLink(e, item.href, item.isExternal)}
                    aria-current={isActive ? 'page' : undefined}
                    className="relative whitespace-nowrap shrink-0 py-2 transition-colors rounded hover:text-[var(--color-accent)]"
                    style={{
                      color: isActive ? 'var(--color-accent)' : 'var(--mok-nav-text)',
                    }}
                  >
                    {t(item.label, locale)}
                    {isActive && (
                      <MorphIndicator
                        layoutId="public-nav-indicator"
                        className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-[var(--color-primary)]"
                      />
                    )}
                  </a>
                );
              }

              return (
                <div
                  key={item.id}
                  className="relative"
                  onMouseEnter={() => setOpenDropdown(item.id)}
                  onMouseLeave={() => setOpenDropdown(null)}
                >
                  <button
                    type="button"
                    aria-expanded={openDropdown === item.id}
                    aria-haspopup="menu"
                    onClick={() => setOpenDropdown(openDropdown === item.id ? null : item.id)}
                    className="relative flex items-center gap-1 whitespace-nowrap shrink-0 py-2 transition-colors cursor-pointer rounded hover:text-[var(--color-accent)]"
                    style={{
                      color: isActive ? 'var(--color-accent)' : 'var(--mok-nav-text)',
                    }}
                  >
                    <span>{t(item.label, locale)}</span>
                    <motion.span
                      animate={{ rotate: openDropdown === item.id ? 180 : 0 }}
                      transition={MOK_SPRINGS.responsive}
                      className="inline-flex"
                    >
                      <ChevronDown strokeWidth={1.75} className="w-4 h-4" />
                    </motion.span>
                    {isActive && (
                      <MorphIndicator
                        layoutId="public-nav-indicator"
                        className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-[var(--color-primary)]"
                      />
                    )}
                  </button>
                  <AnimatePresence>
                    {openDropdown === item.id && (
                      <motion.div
                        key={`dropdown-${item.id}`}
                        variants={dropdownVariants}
                        initial="hidden"
                        animate="visible"
                        exit="exit"
                        className="absolute top-full start-0 pt-2 min-w-[216px] z-[var(--z-overlay)]"
                      >
                        <motion.div
                          role="menu"
                          variants={tightStaggerVariants}
                          initial="hidden"
                          animate="visible"
                          className="rounded-[12px] shadow-[var(--shadow-md)] border p-2"
                          style={{
                            backgroundColor: 'var(--color-surface-overlay)',
                            borderColor: 'var(--color-border-strong)',
                            color: 'var(--color-text)',
                          }}
                        >
                          <motion.a
                            variants={subtleFadeUpVariants}
                            role="menuitem"
                            href={safeUrl(item.href)}
                            onClick={(e) => handleLink(e, item.href, item.isExternal)}
                            className="flex items-center min-h-11 px-3 text-sm font-medium rounded-lg transition-colors whitespace-nowrap hover:bg-[var(--color-surface-subtle)]"
                          >
                            {t(item.label, locale)}
                          </motion.a>
                          {(item.children || []).map((child) => (
                            <motion.a
                              key={child.id}
                              variants={subtleFadeUpVariants}
                              role="menuitem"
                              href={safeUrl(child.href)}
                              target={child.isExternal ? '_blank' : undefined}
                              rel={child.isExternal ? 'noopener noreferrer' : undefined}
                              onClick={(e) => handleLink(e, child.href, child.isExternal)}
                              className="flex items-center min-h-11 px-3 text-sm mok-muted hover:text-[var(--color-text)] rounded-lg transition-colors whitespace-nowrap hover:bg-[var(--color-surface-subtle)]"
                            >
                              {t(child.label, locale)}
                            </motion.a>
                          ))}
                        </motion.div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </nav>

          {/* Zone 3: Search + Language toggle + Single primary action */}
          <div className="flex items-center gap-2 shrink-0">
            <SpringButton
              data-motion-spring="true"
              onClick={onOpenSearch}
              aria-label={locale === 'fa' ? 'جستجو' : 'Search'}
              title={locale === 'fa' ? 'جستجو (Ctrl+K)' : 'Search (Ctrl+K)'}
              className="mok-btn-ghost w-11 h-11 p-0"
              style={{ color: 'var(--mok-nav-text)' }}
            >
              <Search className="w-4 h-4" strokeWidth={1.75} />
            </SpringButton>
            <SpringButton
              data-motion-spring="true"
              onClick={() => onToggleLocale(locale === 'fa' ? 'en' : 'fa')}
              aria-label={locale === 'fa' ? 'Switch to English' : 'تغییر زبان به فارسی'}
              className="mok-btn-ghost hidden sm:inline-flex px-3 text-xs font-medium gap-2"
              style={{ color: 'var(--mok-nav-text)' }}
            >
              <Globe className="w-4 h-4" strokeWidth={1.75} />
              <span>{locale === 'fa' ? 'EN' : 'فا'}</span>
            </SpringButton>
            <SpringLink
              data-motion-spring="true"
              href="/download"
              onClick={(e) => handleLink(e, '/download', false)}
              className="mok-btn-primary hidden sm:inline-flex px-4 text-sm"
            >
              <Download className="w-4 h-4" strokeWidth={1.75} />
              <span>{locale === 'fa' ? 'دانلود اپلیکیشن' : 'Download App'}</span>
            </SpringLink>
            <SpringButton
              data-motion-spring="true"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={locale === 'fa' ? 'باز یا بسته کردن منو' : 'Toggle navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border cursor-pointer transition-colors hover:bg-[var(--color-surface-subtle)]"
              style={{ borderColor: 'var(--color-border-strong)', color: 'var(--mok-nav-text)' }}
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
                  height: { duration: 0.28, ease: MOK_EASE.out },
                  opacity: { duration: 0.2, ease: MOK_EASE.out },
                },
              }}
              exit={{
                opacity: 0,
                height: 0,
                transition: {
                  height: { duration: 0.2, ease: MOK_EASE.exit },
                  opacity: { duration: 0.14, ease: MOK_EASE.exit },
                },
              }}
              className="lg:hidden overflow-hidden border-b shadow-[var(--shadow-md)] z-[var(--z-overlay)]"
              style={{
                backgroundColor: 'var(--color-surface-overlay)',
                borderColor: 'var(--color-border-strong)',
                color: 'var(--color-text)',
              }}
            >
              <motion.div
                variants={tightStaggerVariants}
                initial="hidden"
                animate="visible"
                className="px-4 py-4 space-y-1"
              >
                {navItems.map((item) => {
                  const isActive =
                    item.href === '/' ? currentPath === '/' : currentPath.startsWith(item.href);
                  return (
                    <motion.div key={item.id} variants={subtleFadeUpVariants} className="space-y-1">
                      <a
                        href={safeUrl(item.href)}
                        onClick={(e) => handleLink(e, item.href, item.isExternal)}
                        aria-current={isActive ? 'page' : undefined}
                        className="flex items-center min-h-11 px-3 text-sm font-medium rounded-lg transition-colors hover:bg-[var(--color-surface-subtle)]"
                        style={
                          isActive
                            ? {
                                backgroundColor: 'var(--color-accent-soft)',
                                color: 'var(--color-accent)',
                                fontWeight: 700,
                              }
                            : undefined
                        }
                      >
                        {t(item.label, locale)}
                      </a>
                      {(item.children || []).map((c) => (
                        <a
                          key={c.id}
                          href={safeUrl(c.href)}
                          onClick={(e) => handleLink(e, c.href, c.isExternal)}
                          className="flex items-center min-h-11 ps-8 pe-3 text-sm mok-muted rounded-lg transition-colors hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-text)]"
                        >
                          {t(c.label, locale)}
                        </a>
                      ))}
                    </motion.div>
                  );
                })}
                <motion.div
                  variants={subtleFadeUpVariants}
                  className="pt-4 mt-2 border-t flex items-center justify-between gap-3"
                  style={{ borderColor: 'var(--color-border)' }}
                >
                  <SpringButton
                    data-motion-spring="true"
                    onClick={() => {
                      onToggleLocale(locale === 'fa' ? 'en' : 'fa');
                      setMobileMenuOpen(false);
                    }}
                    className="mok-btn-ghost px-3 text-sm font-medium"
                  >
                    <Globe className="w-4 h-4" strokeWidth={1.75} />
                    <span>{locale === 'fa' ? 'English (LTR)' : 'فارسی (RTL)'}</span>
                  </SpringButton>
                  <SpringLink
                    data-motion-spring="true"
                    href="/download"
                    onClick={(e) => handleLink(e, '/download', false)}
                    className="mok-btn-primary px-4 text-sm"
                  >
                    <Download className="w-4 h-4" strokeWidth={1.75} />
                    <span>{locale === 'fa' ? 'دانلود APK' : 'Download APK'}</span>
                  </SpringLink>
                </motion.div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {state.settings.maintenanceMode && !previewBanner ? (
          <div className="max-w-xl mx-auto px-6 py-24 text-center space-y-4">
            <MokBrandMark logoUrl={state.settings.logoUrl} size={56} className="mx-auto rounded-xl" />
            <h1 className="mok-h2 mok-headline">
              {locale === 'fa'
                ? 'وب‌سایت موقتاً در حال به‌روزرسانی است'
                : 'Website temporarily under maintenance'}
            </h1>
            <p className="text-base mok-muted mok-body mx-auto">
              {locale === 'fa'
                ? 'در حال اعمال تغییرات جدید هستیم. لطفاً کمی بعد دوباره سر بزنید.'
                : 'We are applying scheduled updates. Please check back shortly.'}
            </p>
          </div>
        ) : (
          children
        )}
      </main>

      {/* Dynamic Footer */}
      <footer
        className="relative overflow-hidden border-t"
        style={{
          backgroundColor: state.footer.bgColor || 'var(--mok-footer-bg)',
          color: state.footer.textColor || 'var(--mok-footer-text)',
          borderColor: 'var(--color-border)',
        }}
      >
        {state.footer.bgImage && (
          <>
            <img
              src={state.footer.bgImage}
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover opacity-15 pointer-events-none"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'linear-gradient(180deg, rgba(4,7,22,0.92) 0%, rgba(4,7,22,0.88) 100%)',
              }}
            />
          </>
        )}

        <div className="relative z-10 mok-container py-12 lg:py-16">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
            {/* Brand column */}
            <div className="md:col-span-4 space-y-4">
              <div className="flex items-center gap-3">
                <MokBrandMark
                  logoUrl={state.footer.logoUrl || state.settings.logoUrl}
                  size={40}
                  className="rounded-xl"
                />
                {state.footer.secondaryLogoUrl && (
                  <MokBrandMark
                    logoUrl={state.footer.secondaryLogoUrl}
                    size={34}
                    alt="Partner logo"
                    className="rounded-lg"
                  />
                )}
                <div className="min-w-0">
                  <p dir="ltr" className="text-lg font-bold text-[#F8F7FF]">
                    {state.footer.brandTitle || state.settings.siteName || 'MOKPRO'}
                  </p>
                  <p className="text-xs text-[#D2CFE8]">
                    {t(state.settings.tagline, locale)}
                  </p>
                </div>
              </div>
              <p className="text-sm mok-body text-[#D2CFE8]">
                {t(state.footer.description, locale)}
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-2 text-xs">
                {state.footer.socialLinks.map((soc) => (
                  <a
                    key={soc.id}
                    href={safeUrl(soc.url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 min-h-11 text-[#E2E0F5] hover:text-[#C4B0FF] transition-colors rounded"
                  >
                    <span>{soc.label}</span>
                  </a>
                ))}
              </div>
            </div>

            {/* Dynamic Footer Link Groups */}
            <div className="md:col-span-4 grid grid-cols-2 gap-6">
              {footerGroups.slice(0, 2).map((grp) => (
                <div key={grp.id} className="space-y-3">
                  <h3 className="text-sm font-bold text-[#F8F7FF]">
                    {t(grp.title, locale)}
                  </h3>
                  <ul className="space-y-2 text-sm text-[#D2CFE8]">
                    {grp.links.map((lnk) => (
                      <li key={lnk.id}>
                        <a
                          href={safeUrl(lnk.href)}
                          target={lnk.isExternal ? '_blank' : undefined}
                          rel={lnk.isExternal ? 'noopener noreferrer' : undefined}
                          onClick={(e) => handleLink(e, lnk.href, lnk.isExternal)}
                          className="inline-flex items-center min-h-8 hover:text-[#C4B0FF] transition-colors rounded"
                        >
                          {t(lnk.label, locale)}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            {/* Single-source-of-truth Contact & Newsletter */}
            <div className="md:col-span-4 space-y-4">
              <h3 className="text-sm font-bold text-[#F8F7FF]">
                {locale === 'fa' ? 'ارتباط و پشتیبانی' : 'Contact & Support'}
              </h3>
              <div className="space-y-2 text-sm text-[#E2E0F5]">
                {displayEmail && (
                  <p className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-[#C4B0FF] shrink-0" strokeWidth={1.75} />
                    <a
                      dir="ltr"
                      href={`mailto:${displayEmail}`}
                      className="hover:text-[#C4B0FF] transition-colors truncate"
                    >
                      {displayEmail}
                    </a>
                  </p>
                )}
                {displayPhone && (
                  <p className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-[#C4B0FF] shrink-0" strokeWidth={1.75} />
                    <a
                      dir="ltr"
                      href={`tel:${displayPhone.replace(/\s+/g, '')}`}
                      className="tabular-nums hover:text-[#C4B0FF] transition-colors"
                    >
                      {displayPhone}
                    </a>
                  </p>
                )}
                {(displayAddress || displayCity) && (
                  <p className="flex items-start gap-2">
                    <MapPin className="w-4 h-4 text-[#C4B0FF] shrink-0 mt-1" strokeWidth={1.75} />
                    <span className="mok-body">
                      {displayAddress || displayCity}
                    </span>
                  </p>
                )}
                {contact?.googleMapsUrl && (
                  <a
                    href={safeUrl(contact.googleMapsUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-[#C4B0FF] hover:underline underline-offset-4"
                  >
                    <span>{locale === 'fa' ? 'مشاهده روی نقشه' : 'View on Google Maps'}</span>
                    <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.75} />
                  </a>
                )}
              </div>

              {state.settings.newsletterEnabled !== false && (
                <form onSubmit={handleNewsletter} noValidate className="pt-2 space-y-2">
                  <label
                    htmlFor="mok-footer-newsletter"
                    className="block text-xs font-medium text-[#E2E0F5]"
                  >
                    {locale === 'fa'
                      ? 'عضویت در خبرنامه رویدادها و نسخه‌ها'
                      : 'Events & Release Updates'}
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      id="mok-footer-newsletter"
                      type="email"
                      dir="ltr"
                      aria-invalid={newsletterStatus === 'error' ? true : undefined}
                      value={newsletterEmail}
                      onChange={(e) => {
                        setNewsletterEmail(e.target.value);
                        if (newsletterStatus === 'error') {
                          setNewsletterStatus('idle');
                          setNewsletterMsg('');
                        }
                      }}
                      placeholder="you@example.com"
                      className="flex-1 min-w-0 min-h-11 px-3 text-sm rounded-lg border text-[#F8F7FF] placeholder:text-[#B8B8D6] transition-colors focus-visible:outline-2 focus-visible:outline-[#C4B0FF]"
                      style={{
                        backgroundColor: 'var(--color-media-base)',
                        borderColor:
                          newsletterStatus === 'error'
                            ? 'var(--color-error)'
                            : 'rgba(196,176,255,0.32)',
                      }}
                    />
                    <SpringButton
                      type="submit"
                      data-motion-spring="true"
                      disabled={newsletterStatus === 'loading'}
                      className="mok-btn-primary px-4 text-sm"
                    >
                      {newsletterStatus === 'loading'
                        ? '...'
                        : locale === 'fa'
                          ? 'عضویت'
                          : 'Subscribe'}
                    </SpringButton>
                  </div>
                  {newsletterMsg && (
                    <FeedbackNotice
                      tone={newsletterStatus === 'error' ? 'error' : 'success'}
                    >
                      <span className="text-[#F8F7FF] text-xs">{newsletterMsg}</span>
                    </FeedbackNotice>
                  )}
                </form>
              )}

              <div className="pt-2 flex flex-wrap items-center gap-3 text-xs text-[#D2CFE8]">
                <a
                  href="/terms"
                  onClick={(e) => handleLink(e, '/terms', false)}
                  className="hover:text-[#C4B0FF] transition-colors rounded"
                >
                  {locale === 'fa' ? 'قوانین استفاده' : 'Terms'}
                </a>
                <span aria-hidden="true">·</span>
                <a
                  href="/privacy"
                  onClick={(e) => handleLink(e, '/privacy', false)}
                  className="hover:text-[#C4B0FF] transition-colors rounded"
                >
                  {locale === 'fa' ? 'حریم خصوصی' : 'Privacy'}
                </a>
                <span aria-hidden="true">·</span>
                <a
                  href="/admin"
                  onClick={(e) => handleLink(e, '/admin', false)}
                  className="hover:text-[#C4B0FF] transition-colors rounded"
                >
                  {locale === 'fa' ? 'پنل مدیریت' : 'Admin CMS'}
                </a>
              </div>
            </div>
          </div>

          <div
            className="mt-12 pt-6 border-t flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#D2CFE8]"
            style={{ borderColor: 'rgba(196,176,255,0.18)' }}
          >
            <p>{t(state.footer.copyright, locale)}</p>
            <div className="flex items-center gap-4">
              <PWAInstallButton locale={locale} />
              <button
                type="button"
                onClick={() => onToggleLocale(locale === 'fa' ? 'en' : 'fa')}
                className="min-h-11 px-2 hover:text-[#C4B0FF] transition-colors cursor-pointer whitespace-nowrap rounded"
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
