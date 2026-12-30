import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Globe, Lock, ShieldCheck } from 'lucide-react';
import type { AdminRole, Locale } from '../../types/cms';
import { api, setAuthToken } from '../../lib/api';
import { MokBrandMark } from '../shared/MokBrandMark';

interface AdminAuthScreenProps {
  locale: Locale;
  onToggleLocale: (next: Locale) => void;
  onAuthenticated: (user: { id: string; email: string; name: string; role: AdminRole; totpEnabled?: boolean }) => void;
  onBackHome: () => void;
}

export function AdminAuthScreen({
  locale,
  onToggleLocale,
  onAuthenticated,
  onBackHome,
}: AdminAuthScreenProps) {
  const [loadingStatus, setLoadingStatus] = useState(true);
  const [setupRequired, setSetupRequired] = useState(false);
  const [envPasscodeActive, setEnvPasscodeActive] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [requiresTotp, setRequiresTotp] = useState(false);
  const [totpCode, setTotpCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .getAuthStatus()
      .then((res) => {
        setSetupRequired(res.setupRequired);
        setEnvPasscodeActive(res.envPasscodeActive);
        if (res.defaultEmailHint) setEmail(res.defaultEmailHint);
      })
      .catch(() => setError(locale === 'fa' ? 'خطا در اتصال به سرور' : 'Unable to reach authentication server'))
      .finally(() => setLoadingStatus(false));
  }, [locale]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (setupRequired) {
      if (password.length < 8) {
        setError(locale === 'fa' ? 'رمز عبور باید حداقل ۸ کاراکتر باشد.' : 'Password must be at least 8 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setError(locale === 'fa' ? 'تکرار رمز عبور مطابقت ندارد.' : 'Passwords do not match.');
        return;
      }
    }

    setSubmitting(true);
    try {
      const res = setupRequired
        ? await api.setupAdmin({ name, email, password })
        : await api.login({
            email: email || undefined,
            password,
            totpCode: requiresTotp && totpCode.trim() ? totpCode.trim() : undefined,
          });
      setAuthToken(res.token);
      onAuthenticated(res.user);
    } catch (err) {
      const authErr = err as Error & { requiresTotp?: boolean };
      if (authErr.requiresTotp) {
        setRequiresTotp(true);
      }
      setError(authErr.message || 'Authentication failed');
    } finally {
      setSubmitting(false);
    }
  };

  const BackIcon = locale === 'fa' ? ArrowRight : ArrowLeft;

  return (
    <div className="min-h-screen flex flex-col bg-[#05091B] text-[#F8F7FF]">
      <div className="flex items-center justify-between px-6 py-4 border-b border-[#BCA4FF]/15">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-2 text-xs text-[#AAAAC4] hover:text-[#F8F7FF] cursor-pointer"
        >
          <BackIcon className="w-4 h-4" />
          <span>{locale === 'fa' ? 'بازگشت به وب‌سایت MOKPRO' : 'Back to MOKPRO Website'}</span>
        </button>
        <button
          type="button"
          onClick={() => onToggleLocale(locale === 'fa' ? 'en' : 'fa')}
          className="inline-flex items-center gap-1.5 text-xs text-[#AAAAC4] hover:text-[#F8F7FF] cursor-pointer"
        >
          <Globe className="w-3.5 h-3.5" />
          <span>{locale === 'fa' ? 'English' : 'فارسی'}</span>
        </button>
      </div>

      <div className="flex-1 flex items-center justify-center p-6">
        <div
          className="mok-modal-panel w-full max-w-md rounded-2xl border border-[#BCA4FF]/18 bg-[#0B1230] p-7 sm:p-8 space-y-6"
          style={{ boxShadow: '0 24px 64px rgba(2, 4, 16, 0.65)' }}
        >
          <div className="space-y-2 text-center">
            <MokBrandMark size={58} className="mx-auto mb-3 rounded-xl" />
            <h1 className="text-2xl font-bold tracking-tight mok-headline">
              {setupRequired
                ? locale === 'fa'
                  ? 'راه‌اندازی اولیه مدیر ارشد'
                  : 'Initial Administrator Setup'
                : locale === 'fa'
                  ? 'ورود به پنل مدیریت MOKPRO'
                  : 'Sign In to MOKPRO CMS'}
            </h1>
            <p className="text-xs text-slate-400 leading-6">
              {setupRequired
                ? locale === 'fa'
                  ? 'هنوز حساب مدیریتی ثبت نشده است. اطلاعات مدیر اصلی را ایجاد کنید تا دسترسی به CMS قفل شود.'
                  : 'No administrator account exists yet. Create the owner account to secure this CMS.'
                : envPasscodeActive
                  ? locale === 'fa'
                    ? 'با ایمیل و رمز عبور مدیریتی یا کد عبور محیط سرور وارد شوید.'
                    : 'Sign in with your administrator password or configured server passcode.'
                  : locale === 'fa'
                    ? 'برای مدیریت محتوا، قالب، رسانه‌ها و فایل‌های APK وارد شوید.'
                    : 'Authenticate to manage pages, themes, media, videos, and APK releases.'}
            </p>
          </div>

          {loadingStatus ? (
            <div className="py-10 text-center text-sm text-slate-400">
              {locale === 'fa' ? 'در حال بررسی وضعیت احراز هویت...' : 'Checking authentication status...'}
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {setupRequired && (
                <label className="block space-y-1.5 text-sm">
                  <span className="text-xs text-slate-300">{locale === 'fa' ? 'نام مدیر' : 'Full Name'}</span>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={locale === 'fa' ? 'مثلاً سهیل' : 'Owner Name'}
                    className="w-full h-11 px-3.5 rounded-lg bg-[#070E1A] border border-white/15 text-sm text-white transition-colors hover:border-white/25 focus-visible:outline-none focus-visible:border-[#C9A24B]"
                  />
                </label>
              )}

              <label className="block space-y-1.5 text-sm">
                <span className="text-xs text-slate-300">{locale === 'fa' ? 'ایمیل مدیر' : 'Administrator Email'}</span>
                <input
                  type="email"
                  required={setupRequired || !envPasscodeActive}
                  dir="ltr"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@mokplus.ir"
                  className="w-full h-11 px-3.5 rounded-lg bg-[#070E1A] border border-white/15 text-sm text-white transition-colors hover:border-white/25 focus-visible:outline-none focus-visible:border-[#C9A24B]"
                />
              </label>

              <label className="block space-y-1.5 text-sm">
                <span className="text-xs text-slate-300">{locale === 'fa' ? 'رمز عبور' : 'Password'}</span>
                <input
                  type="password"
                  required
                  dir="ltr"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full h-11 px-3.5 rounded-lg bg-[#070E1A] border border-white/15 text-sm text-white transition-colors hover:border-white/25 focus-visible:outline-none focus-visible:border-[#C9A24B]"
                />
              </label>

              {setupRequired && (
                <label className="block space-y-1.5 text-sm">
                  <span className="text-xs text-slate-300">{locale === 'fa' ? 'تکرار رمز عبور' : 'Confirm Password'}</span>
                  <input
                    type="password"
                    required
                    dir="ltr"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full h-11 px-3.5 rounded-lg bg-[#070E1A] border border-white/15 text-sm text-white transition-colors hover:border-white/25 focus-visible:outline-none focus-visible:border-[#C9A24B]"
                  />
                </label>
              )}

              {!setupRequired && requiresTotp && (
                <label className="block space-y-1.5 text-sm">
                  <span className="text-xs text-slate-300">
                    {locale === 'fa' ? 'کد تایید دومرحله‌ای (TOTP) یا کد بازیابی' : '2FA Authenticator / Recovery Code'}
                  </span>
                  <input
                    type="text"
                    required
                    dir="ltr"
                    autoFocus
                    value={totpCode}
                    onChange={(e) => setTotpCode(e.target.value)}
                    placeholder="123456"
                    className="w-full h-11 px-3.5 rounded-lg bg-[#070E1A] border border-[#C9A24B]/60 text-sm text-white font-mono-tabular tracking-widest focus-visible:outline-none focus-visible:border-[#C9A24B]"
                  />
                </label>
              )}

              {error && (
                <div
                  role="alert"
                  className="p-3 rounded-lg bg-red-500/15 border border-red-400/30 text-xs text-red-200 leading-relaxed"
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full h-11 inline-flex items-center justify-center gap-2 rounded-lg text-sm font-semibold bg-[#7138F5] text-white hover:bg-[#963BFF] active:scale-[0.99] transition-all cursor-pointer disabled:opacity-60"
              >
                {setupRequired ? <ShieldCheck className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                <span>
                  {submitting
                    ? locale === 'fa'
                      ? 'لطفاً صبر کنید...'
                      : 'Please wait...'
                    : setupRequired
                      ? locale === 'fa'
                        ? 'ثبت و ورود به داشبورد'
                        : 'Create Owner Account'
                      : locale === 'fa'
                        ? 'ورود ایمن'
                        : 'Sign In'}
                </span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
