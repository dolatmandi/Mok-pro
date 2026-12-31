import React, { useEffect, useState } from 'react';
import { ArrowRight, Lock, ShieldCheck } from 'lucide-react';
import type { AdminRole } from '../../types/cms';
import { api, setAuthToken } from '../../lib/api';
import { MokBrandMark } from '../shared/MokBrandMark';

interface AdminAuthScreenProps {
  onAuthenticated: (user: {
    id: string;
    email: string;
    name: string;
    role: AdminRole;
    totpEnabled?: boolean;
  }) => void;
  onBackHome: () => void;
}

export function AdminAuthScreen({ onAuthenticated, onBackHome }: AdminAuthScreenProps) {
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
      .catch(() => setError('خطا در اتصال به سرور احراز هویت'))
      .finally(() => setLoadingStatus(false));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (setupRequired) {
      if (password.length < 8) {
        setError('رمز عبور باید حداقل ۸ کاراکتر باشد.');
        return;
      }
      if (password !== confirmPassword) {
        setError('تکرار رمز عبور مطابقت ندارد.');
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
      setError(authErr.message || 'ورود ناموفق بود');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div dir="rtl" className="min-h-screen flex flex-col bg-[#F8F5EC] text-[#0B1530]">
      <div className="flex items-center justify-between px-6 py-4 border-b border-[#D4AF37]/25 bg-white/80 backdrop-blur-sm">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-2 text-xs font-bold text-[#0F2042] hover:text-[#C59B27] transition cursor-pointer"
        >
          <ArrowRight className="w-4 h-4" />
          <span>بازگشت به وب‌سایت MOKPRO</span>
        </button>
        <span className="text-[11px] font-extrabold tracking-[0.2em] text-[#C59B27]" dir="ltr">
          MOKPRO CMS
        </span>
      </div>

      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md rounded-2xl border border-[#D4AF37]/30 bg-white p-7 sm:p-8 space-y-6 shadow-xl">
          <div className="space-y-2 text-center">
            <MokBrandMark size={72} className="mx-auto mb-3" alt="MOKPRO" />
            <h1 className="text-2xl font-black tracking-tight text-[#0F2042]">
              {setupRequired ? 'راه‌اندازی اولیه مدیر ارشد' : 'ورود به پنل مدیریت MOKPRO'}
            </h1>
            <p className="text-xs text-[#4B5563] leading-6">
              {setupRequired
                ? 'هنوز حساب مدیریتی ثبت نشده است. اطلاعات مدیر اصلی را ایجاد کنید تا دسترسی به CMS قفل شود.'
                : envPasscodeActive
                  ? 'با ایمیل و رمز عبور مدیریتی یا کد عبور محیط سرور وارد شوید.'
                  : 'برای مدیریت محتوا، ویرایش مستقیم، رسانه‌ها و فایل‌های APK وارد شوید.'}
            </p>
          </div>

          {loadingStatus ? (
            <div className="py-10 text-center text-sm text-[#4B5563]">
              در حال بررسی وضعیت احراز هویت...
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {setupRequired && (
                <label className="block space-y-1.5 text-sm">
                  <span className="text-xs font-semibold text-[#0F2042]">نام مدیر</span>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="نام و نام خانوادگی"
                    className="w-full h-11 px-3.5 rounded-lg bg-[#F8F5EC]/60 border border-[#D4AF37]/30 text-sm text-[#0B1530] focus-visible:outline-none focus-visible:border-[#0F2042]"
                  />
                </label>
              )}

              <label className="block space-y-1.5 text-sm">
                <span className="text-xs font-semibold text-[#0F2042]">ایمیل مدیر</span>
                <input
                  type="email"
                  required={setupRequired || !envPasscodeActive}
                  dir="ltr"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@mokpro.ir"
                  className="w-full h-11 px-3.5 rounded-lg bg-[#F8F5EC]/60 border border-[#D4AF37]/30 text-sm text-[#0B1530] focus-visible:outline-none focus-visible:border-[#0F2042]"
                />
              </label>

              <label className="block space-y-1.5 text-sm">
                <span className="text-xs font-semibold text-[#0F2042]">رمز عبور</span>
                <input
                  type="password"
                  required
                  dir="ltr"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full h-11 px-3.5 rounded-lg bg-[#F8F5EC]/60 border border-[#D4AF37]/30 text-sm text-[#0B1530] focus-visible:outline-none focus-visible:border-[#0F2042]"
                />
              </label>

              {setupRequired && (
                <label className="block space-y-1.5 text-sm">
                  <span className="text-xs font-semibold text-[#0F2042]">تکرار رمز عبور</span>
                  <input
                    type="password"
                    required
                    dir="ltr"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full h-11 px-3.5 rounded-lg bg-[#F8F5EC]/60 border border-[#D4AF37]/30 text-sm text-[#0B1530] focus-visible:outline-none focus-visible:border-[#0F2042]"
                  />
                </label>
              )}

              {!setupRequired && requiresTotp && (
                <label className="block space-y-1.5 text-sm">
                  <span className="text-xs font-semibold text-[#0F2042]">
                    کد تایید دومرحله‌ای (TOTP) یا کد بازیابی
                  </span>
                  <input
                    type="text"
                    required
                    dir="ltr"
                    autoFocus
                    value={totpCode}
                    onChange={(e) => setTotpCode(e.target.value)}
                    placeholder="123456"
                    className="w-full h-11 px-3.5 rounded-lg bg-[#F8F5EC]/60 border border-[#C59B27] text-sm text-[#0B1530] font-mono tracking-widest focus-visible:outline-none focus-visible:border-[#0F2042]"
                  />
                </label>
              )}

              {error && (
                <div
                  role="alert"
                  className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 leading-relaxed"
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full h-11 inline-flex items-center justify-center gap-2 rounded-lg text-sm font-extrabold bg-[#0F2042] text-[#E5C158] hover:bg-[#152B52] active:scale-[0.99] transition-all cursor-pointer disabled:opacity-60"
              >
                {setupRequired ? <ShieldCheck className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                <span>
                  {submitting
                    ? 'لطفاً صبر کنید...'
                    : setupRequired
                      ? 'ثبت و ورود به داشبورد'
                      : 'ورود ایمن'}
                </span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
