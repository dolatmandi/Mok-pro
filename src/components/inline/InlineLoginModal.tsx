import React, { useEffect, useState } from 'react';
import { Lock, ShieldCheck, X } from 'lucide-react';
import { api, setAuthToken } from '../../lib/api';
import { MokBrandMark } from '../shared/MokBrandMark';
import type { InlineAdminUser } from './InlineCmsContext';

interface InlineLoginModalProps {
  open: boolean;
  logoUrl?: string;
  onClose: () => void;
  onAuthenticated: (user: InlineAdminUser) => void;
  onOpenFullAdmin: () => void;
}

export function InlineLoginModal({
  open,
  logoUrl,
  onClose,
  onAuthenticated,
  onOpenFullAdmin,
}: InlineLoginModalProps) {
  const [setupRequired, setSetupRequired] = useState(false);
  const [envPasscodeActive, setEnvPasscodeActive] = useState(false);
  const [loadingStatus, setLoadingStatus] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [totpCode, setTotpCode] = useState('');
  const [requiresTotp, setRequiresTotp] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');
    setLoadingStatus(true);
    api
      .getAuthStatus()
      .then((res) => {
        setSetupRequired(res.setupRequired);
        setEnvPasscodeActive(res.envPasscodeActive);
        if (res.defaultEmailHint) setEmail(res.defaultEmailHint);
      })
      .catch(() => setError('خطا در اتصال به سرور احراز هویت'))
      .finally(() => setLoadingStatus(false));
  }, [open]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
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
      setPassword('');
      setTotpCode('');
      onAuthenticated(res.user);
      onClose();
    } catch (err) {
      const e2 = err as Error & { requiresTotp?: boolean };
      if (e2.requiresTotp) setRequiresTotp(true);
      setError(e2.message || 'اطلاعات ورود نادرست است.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-[#0B1530]/65 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-white border border-[#D4AF37]/40 p-6 sm:p-7 shadow-2xl space-y-5 text-[#0F2042]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <MokBrandMark logoUrl={logoUrl} size={46} compact />
            <div>
              <h2 className="text-base font-extrabold">
                {setupRequired ? 'راه‌اندازی مدیر ارشد' : 'ورود مدیر برای ویرایش مستقیم'}
              </h2>
              <p className="text-xs text-[#5B6472] mt-0.5">
                تنها مدیران مجاز به ابزارهای ویرایش دسترسی دارند.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg inline-flex items-center justify-center hover:bg-[#F8F5EC] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {loadingStatus ? (
          <div className="py-6 text-center text-xs text-[#5B6472]">در حال بررسی وضعیت...</div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3.5">
            {setupRequired && (
              <label className="block space-y-1 text-xs">
                <span className="font-semibold">نام کامل مدیر</span>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-[#D4AF37]/40 bg-[#FBFBFD] text-sm focus:outline-none focus:border-[#0F2042]"
                />
              </label>
            )}
            <label className="block space-y-1 text-xs">
              <span className="font-semibold">ایمیل مدیر</span>
              <input
                type="email"
                dir="ltr"
                required={setupRequired || !envPasscodeActive}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@mokpro.ir"
                className="w-full h-10 px-3 rounded-lg border border-[#D4AF37]/40 bg-[#FBFBFD] text-sm focus:outline-none focus:border-[#0F2042]"
              />
            </label>
            <label className="block space-y-1 text-xs">
              <span className="font-semibold">رمز عبور</span>
              <input
                type="password"
                dir="ltr"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full h-10 px-3 rounded-lg border border-[#D4AF37]/40 bg-[#FBFBFD] text-sm focus:outline-none focus:border-[#0F2042]"
              />
            </label>
            {requiresTotp && (
              <label className="block space-y-1 text-xs">
                <span className="font-semibold">کد تایید دومرحله‌ای</span>
                <input
                  type="text"
                  dir="ltr"
                  required
                  value={totpCode}
                  onChange={(e) => setTotpCode(e.target.value)}
                  placeholder="123456"
                  className="w-full h-10 px-3 rounded-lg border border-[#D4AF37] bg-[#FBFBFD] text-sm font-mono tracking-widest focus:outline-none"
                />
              </label>
            )}
            {error && (
              <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
                {error}
              </div>
            )}
            <button
              type="submit"
              disabled={submitting}
              className="w-full h-11 rounded-lg bg-[#0F2042] hover:bg-[#152B52] text-[#E5C158] font-bold text-sm inline-flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-60"
            >
              {setupRequired ? <ShieldCheck className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
              <span>{submitting ? 'در حال ورود...' : setupRequired ? 'ایجاد حساب و فعال‌سازی ویرایش' : 'ورود به حالت ویرایش'}</span>
            </button>
          </form>
        )}

        <div className="pt-2 border-t border-[#D4AF37]/20 flex justify-between items-center text-[11px] text-[#5B6472]">
          <span>ورود امن با رمزنگاری سرور</span>
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenFullAdmin();
            }}
            className="text-[#8A6D1B] hover:text-[#0F2042] font-semibold cursor-pointer"
          >
            رفتن به پنل کامل
          </button>
        </div>
      </div>
    </div>
  );
}
