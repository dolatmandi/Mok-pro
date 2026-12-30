import React, { useState } from 'react';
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
import { MokBrandMark } from '../shared/MokBrandMark';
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
    if (!newsletterEmail.trim()) return;
    setNewsletterStatus('loading');
    setNewsletterMsg('');
    try {
      const res = await api.subscribeNewsletter({ email: newsletterEmail.trim(), locale });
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
      style={{ backgroundColor: 'var(--mok-bg)', color: 'var(--mok-text)' }}
    >
      {previewBanner && (
        <div
          className="px-4 py-2 text-xs flex items-center justify-between gap-4 border-b"
          style={{
            backgroundColor: '#0B1230',
            color: '#F8F7FF',
            borderColor: 'rgba(113,56,245,0.45)',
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
            className="px-3 py-1 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            style={{ backgroundColor: '#7138F5', color: '#F8F7FF' }}
          >
            {locale === 'fa' ? 'بازگشت به مدیریت' : 'Back to Admin'}
          </button>
        </div>
      )}

      <OfflineIndicator locale={locale} />

      {banner && banner.enabled && !bannerDismissed && (
        <div
          className="px-4 py-2 text-xs flex items-center justify-center gap-3 relative"
          style={{
            backgroundColor: banner.bgColor || '#7138F5',
            color: banner.textColor || '#F8F7FF',
          }}
        >
          <span className="font-medium text-center">{t(banner.text, locale)}</span>
          {t(banner.ctaLabel, locale) && banner.ctaUrl && (
            <a
              href={safeUrl(banner.ctaUrl)}
              onClick={(e) => handleLink(e, banner.ctaUrl, banner.ctaUrl.startsWith('http'))}
              className="underline underline-offset-4 font-semibold whitespace-nowrap shrink-0"
            >
              {t(banner.ctaLabel, locale)}
            </a>
          )}
          <button
            type="button"
            onClick={() => setBannerDismissed(true)}
            aria-label="Dismiss announcement"
            className="p-1 opacity-75 hover:opacity-100 cursor-pointer shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Top Bar — 3-zone contract */}
      <header
        className="sticky top-0 z-40 h-16 border-b backdrop-blur-md transition-colors"
        style={{
          backgroundColor: 'var(--mok-nav-bg)',
          borderColor: 'var(--mok-border)',
          color: 'var(--mok-nav-text)',
          boxShadow: 'var(--mok-shadow-xs)',
        }}
      >
        <div className="mok-container h-full flex items-center justify-between gap-4 lg:gap-8">
          {/* Zone 1: Official MOKPRO logo + wordmark */}
          <a
            href="/"
            onClick={(e) => handleLink(e, '/', false)}
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 font-extrabold text-lg tracking-wide rounded-md py-1"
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
                    className="whitespace-nowrap shrink-0 py-1.5 border-b-2 transition-colors rounded-xs hover:opacity-100"
                    style={{
                      color: isActive ? 'var(--mok-accent)' : 'var(--mok-nav-text)',
                      borderColor: isActive ? 'var(--mok-primary)' : 'transparent',
                      opacity: isActive ? 1 : 0.86,
                    }}
                  >
                    {t(item.label, locale)}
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
                    className="flex items-center gap-1 whitespace-nowrap shrink-0 py-1.5 border-b-2 transition-colors cursor-pointer rounded-xs"
                    style={{
                      color: isActive ? 'var(--mok-accent)' : 'var(--mok-nav-text)',
                      borderColor: isActive ? 'var(--mok-primary)' : 'transparent',
                      opacity: isActive ? 1 : 0.86,
                    }}
                  >
                    <span>{t(item.label, locale)}</span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 opacity-70 transition-transform duration-150 ${
                        openDropdown === item.id ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {openDropdown === item.id && (
                    <div className="absolute top-full start-0 pt-2 min-w-[200px] z-50">
                      <div
                        role="menu"
                        className="mok-dropdown-panel rounded-xl border p-1.5"
                        style={{
                          backgroundColor: 'var(--mok-card-bg)',
                          borderColor: 'var(--mok-border)',
                          color: 'var(--mok-text)',
                        }}
                      >
                        <a
                          role="menuitem"
                          href={safeUrl(item.href)}
                          onClick={(e) => handleLink(e, item.href, item.isExternal)}
                          className="block px-3.5 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap hover:bg-[var(--mok-surface-subtle)]"
                        >
                          {t(item.label, locale)}
                        </a>
                        {(item.children || []).map((child) => (
                          <a
                            key={child.id}
                            role="menuitem"
                            href={safeUrl(child.href)}
                            target={child.isExternal ? '_blank' : undefined}
                            rel={child.isExternal ? 'noopener noreferrer' : undefined}
                            onClick={(e) => handleLink(e, child.href, child.isExternal)}
                            className="block px-3.5 py-2 text-sm opacity-85 hover:opacity-100 rounded-lg transition-colors whitespace-nowrap hover:bg-[var(--mok-surface-subtle)]"
                          >
                            {t(child.label, locale)}
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          {/* Zone 3: Search + Language toggle + Single primary action */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label={locale === 'fa' ? 'جستجو' : 'Search'}
              title={locale === 'fa' ? 'جستجو (Ctrl+K)' : 'Search (Ctrl+K)'}
              className="mok-btn-ghost w-10 h-10 p-0"
              style={{ color: 'var(--mok-nav-text)' }}
            >
              <Search className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onToggleLocale(locale === 'fa' ? 'en' : 'fa')}
              aria-label={locale === 'fa' ? 'Switch to English' : 'تغییر زبان به فارسی'}
              className="mok-btn-ghost hidden sm:inline-flex h-10 px-2.5 text-xs font-medium gap-1.5"
              style={{ color: 'var(--mok-nav-text)' }}
            >
              <Globe className="w-3.5 h-3.5 opacity-80" />
              <span>{locale === 'fa' ? 'EN' : 'فا'}</span>
            </button>
            <a
              href="/download"
              onClick={(e) => handleLink(e, '/download', false)}
              className="mok-btn-primary hidden sm:inline-flex h-10 px-4 text-xs"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{locale === 'fa' ? 'دانلود اپلیکیشن' : 'Download App'}</span>
            </a>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={locale === 'fa' ? 'باز یا بسته کردن منو' : 'Toggle navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border cursor-pointer transition-colors hover:bg-[var(--mok-surface-subtle)]"
              style={{ borderColor: 'var(--mok-border)', color: 'var(--mok-nav-text)' }}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu Drawer */}
        {mobileMenuOpen && (
          <div
            className="mok-dropdown-panel lg:hidden border-b px-4 py-4 space-y-1.5"
            style={{
              backgroundColor: 'var(--mok-card-bg)',
              borderColor: 'var(--mok-border)',
              color: 'var(--mok-text)',
            }}
          >
            {navItems.map((item) => {
              const isActive =
                item.href === '/' ? currentPath === '/' : currentPath.startsWith(item.href);
              return (
                <div key={item.id} className="space-y-1">
                  <a
                    href={safeUrl(item.href)}
                    onClick={(e) => handleLink(e, item.href, item.isExternal)}
                    aria-current={isActive ? 'page' : undefined}
                    className="flex items-center min-h-[44px] px-3 text-sm font-medium rounded-lg transition-colors hover:bg-[var(--mok-surface-subtle)]"
                    style={
                      isActive
                        ? { backgroundColor: 'var(--mok-accent-soft)', color: 'var(--mok-accent)' }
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
                      className="flex items-center min-h-[44px] ps-7 pe-3 text-sm opacity-80 rounded-lg transition-colors hover:bg-[var(--mok-surface-subtle)] hover:opacity-100"
                    >
                      {t(c.label, locale)}
                    </a>
                  ))}
                </div>
              );
            })}
            <div
              className="pt-3 mt-2 border-t flex items-center justify-between gap-3"
              style={{ borderColor: 'var(--mok-border)' }}
            >
              <button
                type="button"
                onClick={() => {
                  onToggleLocale(locale === 'fa' ? 'en' : 'fa');
                  setMobileMenuOpen(false);
                }}
                className="mok-btn-ghost min-h-[44px] px-3 text-sm font-medium"
              >
                <Globe className="w-4 h-4 opacity-80" />
                <span>{locale === 'fa' ? 'English (LTR)' : 'فارسی (RTL)'}</span>
              </button>
              <a
                href="/download"
                onClick={(e) => handleLink(e, '/download', false)}
                className="mok-btn-primary min-h-[44px] px-4 text-xs"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{locale === 'fa' ? 'دانلود APK' : 'Download APK'}</span>
              </a>
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {state.settings.maintenanceMode && !previewBanner ? (
          <div className="max-w-xl mx-auto px-6 py-28 text-center space-y-4">
            <MokBrandMark logoUrl={state.settings.logoUrl} size={56} className="mx-auto rounded-xl" />
            <h1 className="text-2xl font-bold mok-headline">
              {locale === 'fa'
                ? 'وب‌سایت موقتاً در حال به‌روزرسانی است'
                : 'Website temporarily under maintenance'}
            </h1>
            <p className="text-sm opacity-75 leading-7">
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
          borderColor: 'rgba(188,164,255,0.14)',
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

        <div className="relative z-10 mok-container py-14 lg:py-16">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-10">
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
                    className="rounded-lg opacity-90"
                  />
                )}
                <div className="min-w-0">
                  <p dir="ltr" className="text-lg font-extrabold tracking-wide text-[#F8F7FF]">
                    {state.footer.brandTitle || state.settings.siteName || 'MOKPRO'}
                  </p>
                  <p className="text-[11px] text-[#BCA4FF]/85 tracking-wide">
                    {t(state.settings.tagline, locale)}
                  </p>
                </div>
              </div>
              <p className="text-sm mok-body opacity-80 max-w-md">
                {t(state.footer.description, locale)}
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-2 text-xs">
                {state.footer.socialLinks.map((soc) => (
                  <a
                    key={soc.id}
                    href={safeUrl(soc.url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 opacity-80 hover:opacity-100 hover:text-[#BCA4FF] transition-colors rounded-xs"
                  >
                    <span>{soc.label}</span>
                  </a>
                ))}
              </div>
            </div>

            {/* Dynamic Footer Link Groups */}
            <div className="md:col-span-4 grid grid-cols-2 gap-6">
              {footerGroups.slice(0, 2).map((grp) => (
                <div key={grp.id} className="space-y-3.5">
                  <h3 className="text-sm font-semibold text-[#F8F7FF]">
                    {t(grp.title, locale)}
                  </h3>
                  <ul className="space-y-2.5 text-sm opacity-80">
                    {grp.links.map((lnk) => (
                      <li key={lnk.id}>
                        <a
                          href={safeUrl(lnk.href)}
                          target={lnk.isExternal ? '_blank' : undefined}
                          rel={lnk.isExternal ? 'noopener noreferrer' : undefined}
                          onClick={(e) => handleLink(e, lnk.href, lnk.isExternal)}
                          className="hover:opacity-100 hover:text-[#BCA4FF] transition-colors rounded-xs"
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
            <div className="md:col-span-4 space-y-3.5">
              <h3 className="text-sm font-semibold text-[#F8F7FF]">
                {locale === 'fa' ? 'ارتباط و پشتیبانی' : 'Contact & Support'}
              </h3>
              <div className="space-y-2.5 text-sm opacity-85">
                {displayEmail && (
                  <p className="flex items-center gap-2">
                    <Mail className="w-3.5 h-3.5 text-[#BCA4FF] shrink-0" />
                    <a
                      dir="ltr"
                      href={`mailto:${displayEmail}`}
                      className="hover:text-[#BCA4FF] transition-colors truncate"
                    >
                      {displayEmail}
                    </a>
                  </p>
                )}
                {displayPhone && (
                  <p className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-[#BCA4FF] shrink-0" />
                    <a
                      dir="ltr"
                      href={`tel:${displayPhone.replace(/\s+/g, '')}`}
                      className="tabular-nums hover:text-[#BCA4FF] transition-colors"
                    >
                      {displayPhone}
                    </a>
                  </p>
                )}
                {(displayAddress || displayCity) && (
                  <p className="flex items-start gap-2">
                    <MapPin className="w-3.5 h-3.5 text-[#BCA4FF] shrink-0 mt-1" />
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
                    className="inline-flex items-center gap-1 text-xs text-[#BCA4FF] hover:underline underline-offset-4"
                  >
                    <span>{locale === 'fa' ? 'مشاهده روی نقشه' : 'View on Google Maps'}</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>

              {state.settings.newsletterEnabled !== false && (
                <form onSubmit={handleNewsletter} className="pt-3 space-y-2">
                  <label
                    htmlFor="mok-footer-newsletter"
                    className="block text-xs font-medium opacity-90"
                  >
                    {locale === 'fa'
                      ? 'عضویت در خبرنامه رویدادها و نسخه‌ها'
                      : 'Events & Release Updates'}
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      id="mok-footer-newsletter"
                      type="email"
                      required
                      dir="ltr"
                      value={newsletterEmail}
                      onChange={(e) => setNewsletterEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="flex-1 min-w-0 h-10 px-3 text-xs rounded-lg bg-[#0B1230] border border-[#BCA4FF]/20 text-[#F8F7FF] placeholder:text-[#AAAAC4]/60 transition-colors hover:border-[#BCA4FF]/40 focus-visible:outline-none focus-visible:border-[#7138F5]"
                    />
                    <button
                      type="submit"
                      disabled={newsletterStatus === 'loading'}
                      className="mok-btn-accent h-10 px-4 text-xs"
                    >
                      {newsletterStatus === 'loading'
                        ? '...'
                        : locale === 'fa'
                          ? 'عضویت'
                          : 'Subscribe'}
                    </button>
                  </div>
                  {newsletterMsg && (
                    <p
                      className={`text-xs ${
                        newsletterStatus === 'error' ? 'text-rose-300' : 'text-[#BCA4FF]'
                      }`}
                    >
                      {newsletterMsg}
                    </p>
                  )}
                </form>
              )}

              <div className="pt-2 flex flex-wrap items-center gap-4 text-xs opacity-70">
                <a
                  href="/terms"
                  onClick={(e) => handleLink(e, '/terms', false)}
                  className="hover:opacity-100 hover:text-[#BCA4FF] transition-colors rounded-xs"
                >
                  {locale === 'fa' ? 'قوانین استفاده' : 'Terms'}
                </a>
                <span aria-hidden="true">·</span>
                <a
                  href="/privacy"
                  onClick={(e) => handleLink(e, '/privacy', false)}
                  className="hover:opacity-100 hover:text-[#BCA4FF] transition-colors rounded-xs"
                >
                  {locale === 'fa' ? 'حریم خصوصی' : 'Privacy'}
                </a>
                <span aria-hidden="true">·</span>
                <a
                  href="/admin"
                  onClick={(e) => handleLink(e, '/admin', false)}
                  className="hover:opacity-100 hover:text-[#BCA4FF] transition-colors rounded-xs"
                >
                  {locale === 'fa' ? 'پنل مدیریت' : 'Admin CMS'}
                </a>
              </div>
            </div>
          </div>

          <div
            className="mt-12 pt-6 border-t flex flex-col sm:flex-row items-center justify-between gap-4 text-xs opacity-75"
            style={{ borderColor: 'rgba(188,164,255,0.14)' }}
          >
            <p>{t(state.footer.copyright, locale)}</p>
            <div className="flex items-center gap-4">
              <PWAInstallButton locale={locale} />
              <button
                type="button"
                onClick={() => onToggleLocale(locale === 'fa' ? 'en' : 'fa')}
                className="hover:opacity-100 hover:text-[#BCA4FF] transition-colors cursor-pointer whitespace-nowrap rounded-xs"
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
