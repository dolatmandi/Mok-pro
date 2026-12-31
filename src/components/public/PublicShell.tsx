import React, { useEffect, useState } from 'react';
import {
  Download,
  Instagram,
  Mail,
  MapPin,
  Menu,
  Pencil,
  Phone,
  Search,
  Send,
  X,
  Youtube,
} from 'lucide-react';
import type { CmsState } from '../../types/cms';
import { api } from '../../lib/api';
import { t } from '../../lib/utils';
import { MokBrandMark } from '../shared/MokBrandMark';
import { useInlineCms } from '../inline/InlineCmsContext';
import { toFaDigits } from '../../lib/jalali';

interface PublicShellProps {
  state: CmsState;
  currentPath: string;
  onNavigate: (path: string) => void;
  onOpenSearch: () => void;
  children: React.ReactNode;
}

const DEFAULT_NAV = [
  { id: 'nav-home', label: 'خانه', href: '/' },
  { id: 'nav-videos', label: 'ویدیو و رسانه', href: '/#videos' },
  { id: 'nav-groups', label: 'گروه‌نوازی‌ها', href: '/#groups' },
  { id: 'nav-orgs', label: 'تشکل‌ها', href: '/#organizations' },
  { id: 'nav-events', label: 'رویدادها و تقویم', href: '/#events' },
  { id: 'nav-houses', label: 'خانه‌های ساز', href: '/#houses' },
  { id: 'nav-faq', label: 'پرسش‌ها', href: '/#faq' },
];

export function PublicShell({
  state,
  currentPath,
  onNavigate,
  onOpenSearch,
  children,
}: PublicShellProps) {
  const { editMode, openEditor, adminUser, onAdminLoginOpen } = useInlineCms();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterMsg, setNewsletterMsg] = useState<{ text: string; isError?: boolean } | null>(null);
  const [newsletterBusy, setNewsletterBusy] = useState(false);

  const appInstallUrl = state.settings.appInstallUrl || '/download';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navItems =
    state.navigation && state.navigation.length > 0
      ? state.navigation
          .filter((n) => !n.hidden)
          .sort((a, b) => a.order - b.order)
          .map((n) => ({ id: n.id, label: t(n.label, 'fa'), href: n.href }))
      : DEFAULT_NAV;

  const handleLink = (href: string) => {
    setMobileOpen(false);
    if (!href) return;
    if (href.startsWith('http://') || href.startsWith('https://')) {
      window.open(href, '_blank', 'noopener,noreferrer');
      return;
    }
    if (href.startsWith('/#')) {
      const targetId = href.slice(2);
      if (currentPath !== '/') {
        onNavigate('/');
        window.setTimeout(() => {
          document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 250);
      } else {
        document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      return;
    }
    onNavigate(href);
  };

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setNewsletterBusy(true);
    setNewsletterMsg(null);
    try {
      const res = await api.subscribeNewsletter({ email: newsletterEmail.trim(), locale: 'fa' });
      setNewsletterMsg({
        text: res.alreadySubscribed
          ? 'این ایمیل پیش‌تر در خبرنامه ثبت شده است.'
          : 'عضویت شما در خبرنامه رسمی MOKPRO با موفقیت ثبت شد.',
      });
      setNewsletterEmail('');
    } catch (err) {
      setNewsletterMsg({
        text: err instanceof Error ? err.message : 'خطا در ثبت ایمیل. لطفاً دوباره تلاش کنید.',
        isError: true,
      });
    } finally {
      setNewsletterBusy(false);
    }
  };

  const tgUrl = state.settings.contactInfo?.telegramUrl || '';
  const igUrl = state.settings.contactInfo?.instagramUrl || '';
  const ytUrl = state.settings.contactInfo?.youtubeUrl || '';

  return (
    <div dir="rtl" lang="fa" className="min-h-screen flex flex-col bg-[#F8F5EC]/40 text-[#0F2042]">
      {/* Sticky Frosted-Glass Header — Persian Only, Zero Language Toggle */}
      <header
        className={`sticky top-0 z-40 transition-all border-b ${
          scrolled
            ? 'bg-white/95 backdrop-blur-md border-[#D4AF37]/35 shadow-sm'
            : 'bg-white/88 backdrop-blur-sm border-[#D4AF37]/20'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 sm:h-[72px] flex items-center justify-between gap-3">
          {/* Official Brand Logo */}
          <button
            type="button"
            onClick={() => handleLink('/')}
            className="flex items-center gap-2.5 shrink-0 cursor-pointer group"
            aria-label="صفحه اصلی MOKPRO"
          >
            <MokBrandMark
              logoUrl={state.settings.logoUrl}
              size={44}
              compact
              className="sm:w-[48px] sm:h-[48px] ring-1 ring-[#D4AF37]/30 transition-transform group-hover:scale-103"
            />
            <div className="text-right leading-tight">
              <div
                className="text-sm sm:text-base font-extrabold tracking-[0.12em] text-[#0F2042]"
                dir="ltr"
              >
                {state.settings.siteName || 'MOKPRO'}
              </div>
              <div className="hidden sm:block text-[10px] font-medium text-[#6B5A2C]">
                جامعه موسیقی کرمانشاه
              </div>
            </div>
          </button>

          {/* Desktop Single-Line Navigation */}
          <nav className="hidden lg:flex items-center gap-1" aria-label="منوی اصلی">
            {navItems.map((item) => {
              const active =
                item.href === '/'
                  ? currentPath === '/'
                  : !item.href.startsWith('/#') && currentPath === item.href;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleLink(item.href)}
                  className={`px-3 py-2 rounded-lg text-[13px] font-semibold whitespace-nowrap shrink-0 transition cursor-pointer ${
                    active
                      ? 'text-[#0F2042] bg-[#F8F5EC] border border-[#D4AF37]/30'
                      : 'text-[#242936] hover:text-[#0F2042] hover:bg-[#F8F5EC]/70'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Actions: Search + Install MOK CTA + Mobile Menu */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="جستجو"
              className="w-9 h-9 rounded-lg border border-[#D4AF37]/30 bg-white hover:bg-[#F8F5EC] inline-flex items-center justify-center text-[#0F2042] cursor-pointer"
            >
              <Search className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => handleLink(appInstallUrl)}
              className="hidden sm:inline-flex h-10 px-4 rounded-lg bg-[#0F2042] hover:bg-[#152B52] text-[#E5C158] text-xs font-extrabold items-center gap-1.5 whitespace-nowrap shrink-0 shadow-xs transition cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>نصب اپلیکیشن MOK</span>
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen((p) => !p)}
              aria-label="منو"
              className="lg:hidden w-9 h-9 rounded-lg border border-[#D4AF37]/35 bg-white inline-flex items-center justify-center text-[#0F2042] cursor-pointer"
            >
              {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-[#D4AF37]/25 bg-white px-4 py-4 space-y-2 shadow-lg">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleLink(item.href)}
                className="w-full text-right px-3 py-2.5 rounded-lg text-sm font-semibold text-[#0F2042] hover:bg-[#F8F5EC] cursor-pointer"
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => handleLink(appInstallUrl)}
              className="w-full mt-2 h-11 rounded-lg bg-[#0F2042] text-[#E5C158] text-sm font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>نصب اپلیکیشن MOK</span>
            </button>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Fully CMS-Controlled Deep Navy & Gold Footer */}
      <footer className="bg-[#0B1530] text-[#F8F5EC] border-t border-[#D4AF37]/40 relative">
        {editMode && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-5">
            <button
              type="button"
              onClick={() => openEditor({ kind: 'footer' })}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#D4AF37] text-[#0B1530] px-3 py-1.5 text-xs font-bold cursor-pointer hover:bg-[#E5C158]"
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>ویرایش مستقیم فوتر، تماس، شبکه‌های اجتماعی و کپی‌رایت</span>
            </button>
          </div>
        )}

        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Official Brand Column */}
          <div className="space-y-4">
            <button
              type="button"
              onClick={() => handleLink('/')}
              className="flex items-center gap-3 cursor-pointer"
            >
              <div className="p-0.5 rounded-full bg-[#F8F5EC]/95 ring-1 ring-[#D4AF37]/60 shrink-0">
                <MokBrandMark logoUrl={state.footer.logoUrl || state.settings.logoUrl} size={56} compact />
              </div>
              <div className="text-right">
                <div className="text-lg font-extrabold tracking-[0.14em] text-[#E5C158]" dir="ltr">
                  {state.footer.brandTitle || 'MOKPRO'}
                </div>
                <div className="text-[11px] text-[#F8F5EC]/75">
                  جامعه موسیقی استان کرمانشاه
                </div>
              </div>
            </button>
            <p className="text-xs leading-7 text-[#F8F5EC]/78">
              {t(
                state.footer.description,
                'fa',
                'درگاه رسمی معرفی اپلیکیشن MOK، تشکل‌های موسیقی، گروه‌نوازی‌ها، نمایشگاه‌ها، رویدادها و خانه‌های تخصصی ساز استان کرمانشاه.'
              )}
            </p>
            <div className="flex items-center gap-2.5 pt-1">
              {tgUrl && (
                <a
                  href={tgUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="تلگرام"
                  className="w-9 h-9 rounded-lg border border-[#D4AF37]/35 flex items-center justify-center text-[#E5C158] hover:bg-[#D4AF37]/15 transition"
                >
                  <Send className="w-4 h-4" />
                </a>
              )}
              {igUrl && (
                <a
                  href={igUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="اینستاگرام"
                  className="w-9 h-9 rounded-lg border border-[#D4AF37]/35 flex items-center justify-center text-[#E5C158] hover:bg-[#D4AF37]/15 transition"
                >
                  <Instagram className="w-4 h-4" />
                </a>
              )}
              {ytUrl && (
                <a
                  href={ytUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="یوتیوب"
                  className="w-9 h-9 rounded-lg border border-[#D4AF37]/35 flex items-center justify-center text-[#E5C158] hover:bg-[#D4AF37]/15 transition"
                >
                  <Youtube className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-[#E5C158]">بخش‌های اصلی</h3>
            <ul className="space-y-2 text-xs text-[#F8F5EC]/80">
              {[
                { label: 'ویدیوها و گزارش‌های هنری', href: '/#videos' },
                { label: 'نمایشگاه‌های موسیقی', href: '/#exhibitions' },
                { label: 'گروه‌نوازی‌ها', href: '/#groups' },
                { label: 'تشکل‌ها و پروژه‌ها', href: '/#organizations' },
                { label: 'رویدادها و تقویم شمسی', href: '/#events' },
                { label: 'خانه‌های ساز و کلوب‌ها', href: '/#houses' },
              ].map((lnk) => (
                <li key={lnk.href}>
                  <button
                    type="button"
                    onClick={() => handleLink(lnk.href)}
                    className="hover:text-[#E5C158] transition cursor-pointer"
                  >
                    {lnk.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-[#E5C158]">ارتباط و پشتیبانی</h3>
            <ul className="space-y-2.5 text-xs text-[#F8F5EC]/80">
              <li className="flex items-start gap-2">
                <Mail className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" />
                <span dir="ltr">{state.footer.contactEmail || state.settings.supportEmail || 'info@mokpro.ir'}</span>
              </li>
              {state.footer.contactPhone && (
                <li className="flex items-start gap-2">
                  <Phone className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" />
                  <span dir="ltr">{toFaDigits(state.footer.contactPhone)}</span>
                </li>
              )}
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" />
                <span className="leading-6">
                  {t(state.footer.contactAddress, 'fa', 'کرمانشاه — پلتفرم جامعه موسیقی استان کرمانشاه')}
                </span>
              </li>
              <li className="pt-1 flex flex-wrap gap-3 text-[11px]">
                <button type="button" onClick={() => handleLink('/contact')} className="hover:text-[#E5C158] cursor-pointer">
                  تماس با ما
                </button>
                <button type="button" onClick={() => handleLink('/privacy')} className="hover:text-[#E5C158] cursor-pointer">
                  حریم خصوصی
                </button>
                <button type="button" onClick={() => handleLink('/terms')} className="hover:text-[#E5C158] cursor-pointer">
                  قوانین
                </button>
              </li>
            </ul>
          </div>

          {/* Newsletter & App CTA */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-[#E5C158]">خبرنامه و اپلیکیشن</h3>
            <p className="text-xs text-[#F8F5EC]/75 leading-6">
              برای دریافت تازه‌ترین اطلاعیه‌های رسمی و رویدادها عضو خبرنامه شوید.
            </p>
            <form onSubmit={handleNewsletter} className="space-y-2">
              <input
                type="email"
                dir="ltr"
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="email@example.com"
                className="w-full h-10 px-3 rounded-lg bg-white/10 border border-[#D4AF37]/30 text-xs text-white placeholder:text-white/45 focus:outline-none focus:border-[#E5C158]"
              />
              <button
                type="submit"
                disabled={newsletterBusy}
                className="w-full h-9 rounded-lg bg-[#D4AF37] hover:bg-[#E5C158] text-[#0B1530] text-xs font-extrabold cursor-pointer transition disabled:opacity-60"
              >
                {newsletterBusy ? 'در حال ثبت...' : 'عضویت در خبرنامه'}
              </button>
            </form>
            {newsletterMsg && (
              <p className={`text-[11px] ${newsletterMsg.isError ? 'text-red-300' : 'text-emerald-300'}`}>
                {newsletterMsg.text}
              </p>
            )}
          </div>
        </div>

        {/* Bottom Copyright Strip */}
        <div className="border-t border-white/10 bg-[#070E21]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3 text-[11px] text-[#F8F5EC]/68">
            <span>
              {t(
                state.footer.copyright,
                'fa',
                '© ۱۴۰۵ MOKPRO — تمامی حقوق این پلتفرم متعلق به موک پرو است.'
              )}
            </span>
            <div className="flex items-center gap-4">
              <span dir="ltr" className="text-[#E5C158]/80">
                mokpro.ir
              </span>
              {!adminUser && (
                <button
                  type="button"
                  onClick={onAdminLoginOpen}
                  className="text-[#F8F5EC]/40 hover:text-[#E5C158] transition cursor-pointer"
                >
                  ورود مدیر
                </button>
              )}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
