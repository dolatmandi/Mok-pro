import React, { useState } from 'react';
import { ChevronDown, Download, Globe, Menu, Search, X } from 'lucide-react';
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
  const [newsletterStatus, setNewsletterStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [newsletterMsg, setNewsletterMsg] = useState('');

  const banner = state.settings.announcementBanner;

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
            : 'You are subscribed to MOK updates.'
      );
    } catch (err) {
      setNewsletterStatus('error');
      setNewsletterMsg(err instanceof Error ? err.message : 'Unable to subscribe');
    }
  };

  const navItems = [...state.navigation]
    .filter((n) => !n.hidden)
    .sort((a, b) => a.order - b.order);

  const handleLink = (e: React.MouseEvent, href: string, isExternal: boolean) => {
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
            backgroundColor: '#0B172A',
            color: '#F8FAFC',
            borderColor: 'rgba(201,162,75,0.4)',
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
            className="px-3 py-1 rounded text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer"
            style={{ backgroundColor: '#C9A24B', color: '#0B172A' }}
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
            backgroundColor: banner.bgColor || '#B88E38',
            color: banner.textColor || '#0B172A',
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
        className="sticky top-0 z-40 h-16 border-b backdrop-blur-md"
        style={{
          backgroundColor: 'var(--mok-nav-bg)',
          borderColor: 'var(--mok-border)',
          color: 'var(--mok-nav-text)',
        }}
      >
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line brand mark */}
          <a
            href="/"
            onClick={(e) => handleLink(e, '/', false)}
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 font-bold text-lg tracking-tight focus-visible:outline-none focus-visible:ring-2"
            style={{ color: 'var(--mok-nav-text)' }}
          >
            <MokBrandMark logoUrl={state.settings.logoUrl} size={28} />
            <span>{state.settings.siteName || 'MOK'}</span>
          </a>

          {/* Zone 2: Clean single-line navigation links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium">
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
                    className="whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors"
                    style={{
                      color: isActive ? 'var(--mok-accent)' : 'var(--mok-nav-text)',
                      borderColor: isActive ? 'var(--mok-accent)' : 'transparent',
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
                    onClick={() => setOpenDropdown(openDropdown === item.id ? null : item.id)}
                    className="flex items-center gap-1 whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer"
                    style={{
                      color: isActive ? 'var(--mok-accent)' : 'var(--mok-nav-text)',
                      borderColor: isActive ? 'var(--mok-accent)' : 'transparent',
                    }}
                  >
                    <span>{t(item.label, locale)}</span>
                    <ChevronDown className="w-3.5 h-3.5 opacity-70" />
                  </button>
                  {openDropdown === item.id && (
                    <div
                      className="absolute top-full start-0 pt-2 min-w-[180px] z-50"
                    >
                      <div
                        className="rounded-lg border py-1.5 shadow-lg"
                        style={{
                          backgroundColor: 'var(--mok-card-bg)',
                          borderColor: 'var(--mok-border)',
                          color: 'var(--mok-text)',
                        }}
                      >
                        <a
                          href={safeUrl(item.href)}
                          onClick={(e) => handleLink(e, item.href, item.isExternal)}
                          className="block px-4 py-2 text-sm hover:opacity-80 transition-opacity whitespace-nowrap"
                        >
                          {t(item.label, locale)}
                        </a>
                        {(item.children || []).map((child) => (
                          <a
                            key={child.id}
                            href={safeUrl(child.href)}
                            target={child.isExternal ? '_blank' : undefined}
                            rel={child.isExternal ? 'noopener noreferrer' : undefined}
                            onClick={(e) => handleLink(e, child.href, child.isExternal)}
                            className="block px-4 py-2 text-sm opacity-85 hover:opacity-100 transition-opacity whitespace-nowrap"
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
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label={locale === 'fa' ? 'جستجو' : 'Search'}
              title={locale === 'fa' ? 'جستجو (Ctrl+K)' : 'Search (Ctrl+K)'}
              className="inline-flex items-center justify-center w-9 h-9 rounded-lg opacity-75 hover:opacity-100 cursor-pointer transition-opacity"
              style={{ color: 'var(--mok-nav-text)' }}
            >
              <Search className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onToggleLocale(locale === 'fa' ? 'en' : 'fa')}
              aria-label="Switch language"
              className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium opacity-80 hover:opacity-100 whitespace-nowrap shrink-0 cursor-pointer px-2 py-1.5"
              style={{ color: 'var(--mok-nav-text)' }}
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{locale === 'fa' ? 'EN' : 'فا'}</span>
            </button>
            <a
              href="/download"
              onClick={(e) => handleLink(e, '/download', false)}
              className="mok-btn-primary hidden sm:inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{locale === 'fa' ? 'دانلود اپلیکیشن' : 'Download App'}</span>
            </a>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border cursor-pointer"
              style={{ borderColor: 'var(--mok-border)', color: 'var(--mok-nav-text)' }}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu Drawer */}
        {mobileMenuOpen && (
          <div
            className="md:hidden border-b px-4 py-4 space-y-2 shadow-lg"
            style={{
              backgroundColor: 'var(--mok-card-bg)',
              borderColor: 'var(--mok-border)',
              color: 'var(--mok-text)',
            }}
          >
            {navItems.map((item) => (
              <div key={item.id} className="space-y-1">
                <a
                  href={safeUrl(item.href)}
                  onClick={(e) => handleLink(e, item.href, item.isExternal)}
                  className="block px-3 py-2.5 text-sm font-medium rounded-lg"
                >
                  {t(item.label, locale)}
                </a>
                {(item.children || []).map((c) => (
                  <a
                    key={c.id}
                    href={safeUrl(c.href)}
                    onClick={(e) => handleLink(e, c.href, c.isExternal)}
                    className="block ps-7 pe-3 py-1.5 text-sm opacity-80"
                  >
                    {t(c.label, locale)}
                  </a>
                ))}
              </div>
            ))}
            <div className="pt-3 mt-2 border-t flex items-center justify-between gap-3" style={{ borderColor: 'var(--mok-border)' }}>
              <button
                type="button"
                onClick={() => {
                  onToggleLocale(locale === 'fa' ? 'en' : 'fa');
                  setMobileMenuOpen(false);
                }}
                className="inline-flex items-center gap-1.5 text-sm font-medium px-3 py-2 cursor-pointer"
              >
                <Globe className="w-4 h-4" />
                <span>{locale === 'fa' ? 'English (LTR)' : 'فارسی (RTL)'}</span>
              </button>
              <a
                href="/download"
                onClick={(e) => handleLink(e, '/download', false)}
                className="mok-btn-primary inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold whitespace-nowrap"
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
            <MokBrandMark logoUrl={state.settings.logoUrl} size={44} className="mx-auto" />
            <h1 className="text-2xl font-bold mok-headline">
              {locale === 'fa' ? 'وب‌سایت موقتاً در حال به‌روزرسانی است' : 'Website temporarily under maintenance'}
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

      {/* Footer */}
      <footer
        className="border-t"
        style={{
          backgroundColor: state.footer.bgColor || 'var(--mok-footer-bg)',
          color: state.footer.textColor || 'var(--mok-footer-text)',
          borderColor: 'rgba(255,255,255,0.08)',
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
            <div className="md:col-span-5 space-y-4">
              <div className="flex items-center gap-2.5">
                <MokBrandMark logoUrl={state.footer.logoUrl || state.settings.logoUrl} size={28} />
                <span className="text-lg font-bold tracking-tight">{state.footer.brandTitle || state.settings.siteName}</span>
              </div>
              <p className="text-sm leading-7 opacity-80 max-w-md">
                {t(state.footer.description, locale)}
              </p>
              <div className="flex flex-wrap items-center gap-5 pt-2 text-xs">
                {state.footer.socialLinks.map((soc) => (
                  <a
                    key={soc.id}
                    href={safeUrl(soc.url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="opacity-75 hover:opacity-100 transition-opacity underline-offset-4 hover:underline"
                  >
                    {soc.label}
                  </a>
                ))}
              </div>
            </div>

            <div className="md:col-span-3 space-y-3">
              <h3 className="text-sm font-semibold">{locale === 'fa' ? 'دسترسی سریع' : 'Navigation'}</h3>
              <ul className="space-y-2 text-sm opacity-80">
                <li>
                  <a href="/download" onClick={(e) => handleLink(e, '/download', false)} className="hover:opacity-100">
                    {locale === 'fa' ? 'دانلود اپلیکیشن اندروید' : 'Download Android APK'}
                  </a>
                </li>
                <li>
                  <a href="/videos" onClick={(e) => handleLink(e, '/videos', false)} className="hover:opacity-100">
                    {locale === 'fa' ? 'گالری ویدیوها' : 'Video Gallery'}
                  </a>
                </li>
                <li>
                  <a href="/news" onClick={(e) => handleLink(e, '/news', false)} className="hover:opacity-100">
                    {locale === 'fa' ? 'اخبار و اطلاعیه‌ها' : 'News & Announcements'}
                  </a>
                </li>
                <li>
                  <a href="/faq" onClick={(e) => handleLink(e, '/faq', false)} className="hover:opacity-100">
                    {locale === 'fa' ? 'پرسش‌های متداول' : 'FAQ'}
                  </a>
                </li>
              </ul>
            </div>

            <div className="md:col-span-4 space-y-3">
              <h3 className="text-sm font-semibold">{locale === 'fa' ? 'ارتباط و پشتیبانی' : 'Contact & Support'}</h3>
              <div className="space-y-2 text-sm opacity-80">
                {state.footer.contactEmail && (
                  <p dir="ltr" className={locale === 'fa' ? 'text-end' : 'text-start'}>
                    <a href={`mailto:${state.footer.contactEmail}`} className="hover:opacity-100">
                      {state.footer.contactEmail}
                    </a>
                  </p>
                )}
                {state.footer.contactPhone && (
                  <p dir="ltr" className={`tabular-nums ${locale === 'fa' ? 'text-end' : 'text-start'}`}>
                    {state.footer.contactPhone}
                  </p>
                )}
                {t(state.footer.contactAddress, locale) && (
                  <p>{t(state.footer.contactAddress, locale)}</p>
                )}
              </div>
              {state.settings.newsletterEnabled !== false && (
                <form onSubmit={handleNewsletter} className="pt-3 space-y-2">
                  <p className="text-xs font-medium opacity-90">
                    {locale === 'fa' ? 'عضویت در خبرنامه انتشار نسخه‌ها' : 'Release Updates Newsletter'}
                  </p>
                  <div className="flex items-center gap-2">
                    <input
                      type="email"
                      required
                      dir="ltr"
                      value={newsletterEmail}
                      onChange={(e) => setNewsletterEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="flex-1 min-w-0 px-3 py-2 text-xs rounded-md bg-white/10 border border-white/15 text-white placeholder:text-white/45 focus:outline-none focus:border-[#C9A24B]"
                    />
                    <button
                      type="submit"
                      disabled={newsletterStatus === 'loading'}
                      className="px-3.5 py-2 text-xs font-semibold rounded-md cursor-pointer whitespace-nowrap disabled:opacity-60"
                      style={{ backgroundColor: 'var(--mok-accent)', color: '#0B172A' }}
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
                        newsletterStatus === 'error' ? 'text-red-300' : 'text-amber-200'
                      }`}
                    >
                      {newsletterMsg}
                    </p>
                  )}
                </form>
              )}
              <div className="pt-2 flex flex-wrap items-center gap-4 text-xs opacity-70">
                <a href="/terms" onClick={(e) => handleLink(e, '/terms', false)} className="hover:opacity-100">
                  {locale === 'fa' ? 'قوانین استفاده' : 'Terms'}
                </a>
                <span aria-hidden="true">·</span>
                <a href="/privacy" onClick={(e) => handleLink(e, '/privacy', false)} className="hover:opacity-100">
                  {locale === 'fa' ? 'حریم خصوصی' : 'Privacy'}
                </a>
                <span aria-hidden="true">·</span>
                <a href="/admin" onClick={(e) => handleLink(e, '/admin', false)} className="hover:opacity-100">
                  {locale === 'fa' ? 'پنل مدیریت' : 'Admin CMS'}
                </a>
              </div>
            </div>
          </div>

          <div
            className="mt-12 pt-6 border-t flex flex-col sm:flex-row items-center justify-between gap-4 text-xs opacity-75"
            style={{ borderColor: 'rgba(255,255,255,0.10)' }}
          >
            <p>{t(state.footer.copyright, locale)}</p>
            <div className="flex items-center gap-4">
              <PWAInstallButton locale={locale} />
              <button
                type="button"
                onClick={() => onToggleLocale(locale === 'fa' ? 'en' : 'fa')}
                className="hover:opacity-100 cursor-pointer whitespace-nowrap"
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
