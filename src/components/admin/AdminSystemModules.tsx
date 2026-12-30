import React, { useState } from 'react';
import QRCode from 'qrcode';
import {
  Building2,
  Download,
  History,
  Mail,
  Phone,
  Plus,
  RotateCcw,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import type {
  AdminDashboardPayload,
  AdminRole,
  CmsState,
  ContactInfo,
  Locale,
} from '../../types/cms';
import { api } from '../../lib/api';
import { formatBytes } from '../../lib/utils';
import { LocalizedField } from './AdminShared';
import { ImageReplaceControl, type DirectImageReplaceResult } from './ImageReplaceControl';

export function BrandIdentityModule({
  draft,
  locale,
  onUpdateDraft,
  onUploadMedia,
  onServerMediaUploaded,
}: {
  draft: CmsState;
  locale: Locale;
  onUpdateDraft: (next: CmsState) => void;
  onUploadMedia: (files: File[], folder: string) => Promise<void>;
  onServerMediaUploaded?: (res: DirectImageReplaceResult) => void;
}) {
  const s = draft.settings;
  const updateSettings = (patch: Partial<CmsState['settings']>) => {
    onUpdateDraft({ ...draft, settings: { ...s, ...patch } });
  };
  const updateSeo = (patch: Partial<CmsState['seo']>) => {
    onUpdateDraft({ ...draft, seo: { ...draft.seo, ...patch } });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold tracking-tight flex items-center gap-2">
          <Building2 className="w-5 h-5 text-[#7138F5] dark:text-[#BCA4FF]" />
          <span>{locale === 'fa' ? 'هویت بصری و اطلاعات برند' : 'Brand Identity & Logos'}</span>
        </h2>
        <p className="text-xs text-slate-500 mt-1">
          {locale === 'fa'
            ? 'مدیریت نام برند، لوگوهای رسمی (بدون برش و کشیدگی)، آیکون سایت، شعار و معرفی کامل.'
            : 'Manage brand name, preserved primary & alternate logos, favicon, tagline, and descriptions.'}
        </p>
      </div>

      <div className="p-6 mok-admin-card space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="text-xs space-y-1 block">
            <span className="text-slate-500">{locale === 'fa' ? 'نام رسمی برند' : 'Brand Name'}</span>
            <input
              type="text"
              value={s.siteName}
              onChange={(e) => updateSettings({ siteName: e.target.value })}
              className="mok-admin-input"
            />
          </label>
          <label className="text-xs space-y-1 block">
            <span className="text-slate-500">{locale === 'fa' ? 'دامنه رسمی' : 'Official Domain'}</span>
            <input
              type="text"
              dir="ltr"
              value={s.domain}
              onChange={(e) => updateSettings({ domain: e.target.value })}
              className="mok-admin-input font-mono-tabular"
            />
          </label>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
          <ImageReplaceControl
            label={locale === 'fa' ? 'لوگوی رسمی اصلی' : 'Primary Official Logo'}
            hint={locale === 'fa' ? 'نسبت اصلی حفظ می‌شود' : 'Aspect ratio preserved'}
            value={s.logoUrl}
            folder="branding"
            locale={locale}
            media={draft.media}
            objectContain
            allowReplaceAllRefs
            onChange={(url) => updateSettings({ logoUrl: url })}
            onServerMediaUploaded={onServerMediaUploaded}
            onUploadLibraryFiles={onUploadMedia}
          />
          <ImageReplaceControl
            label={locale === 'fa' ? 'لوگوی جایگزین (اختیاری)' : 'Alternate Logo (optional)'}
            value={s.altLogoUrl}
            folder="branding"
            locale={locale}
            media={draft.media}
            objectContain
            onChange={(url) => updateSettings({ altLogoUrl: url })}
            onServerMediaUploaded={onServerMediaUploaded}
            onUploadLibraryFiles={onUploadMedia}
          />
          <ImageReplaceControl
            label={locale === 'fa' ? 'آیکون مرورگر (Favicon)' : 'Site Favicon'}
            value={draft.seo.faviconUrl}
            folder="branding"
            locale={locale}
            media={draft.media}
            objectContain
            onChange={(url) => updateSeo({ faviconUrl: url })}
            onServerMediaUploaded={onServerMediaUploaded}
            onUploadLibraryFiles={onUploadMedia}
          />
        </div>

        <LocalizedField
          label={locale === 'fa' ? 'شعار برند (Tagline)' : 'Brand Tagline'}
          value={s.tagline}
          onChange={(next) => updateSettings({ tagline: next })}
        />
        <LocalizedField
          label={locale === 'fa' ? 'معرفی کوتاه' : 'Short Description'}
          value={s.shortDescription || { fa: '', en: '' }}
          multiline
          rows={2}
          onChange={(next) => updateSettings({ shortDescription: next })}
        />
        <LocalizedField
          label={locale === 'fa' ? 'معرفی کامل پلتفرم' : 'Full Description'}
          value={s.fullDescription || { fa: '', en: '' }}
          multiline
          rows={4}
          onChange={(next) => updateSettings({ fullDescription: next })}
        />
      </div>
    </div>
  );
}

const EMPTY_CONTACT: ContactInfo = {
  primaryPhone: '',
  secondaryPhone: '',
  supportPhone: '',
  whatsappNumber: '',
  primaryEmail: '',
  supportEmail: '',
  address: { fa: '', en: '' },
  postalCode: '',
  cityProvince: { fa: '', en: '' },
  googleMapsUrl: '',
  telegramUrl: '',
  instagramUrl: '',
  youtubeUrl: '',
};

export function ContactSettingsModule({
  draft,
  locale,
  onUpdateDraft,
}: {
  draft: CmsState;
  locale: Locale;
  onUpdateDraft: (next: CmsState) => void;
}) {
  const c: ContactInfo = { ...EMPTY_CONTACT, ...(draft.settings.contactInfo || {}) };

  const updateContact = (patch: Partial<ContactInfo>) => {
    const nextContact: ContactInfo = { ...c, ...patch };
    onUpdateDraft({
      ...draft,
      settings: {
        ...draft.settings,
        supportEmail: nextContact.supportEmail || draft.settings.supportEmail,
        contactInfo: nextContact,
      },
      footer: {
        ...draft.footer,
        contactEmail: nextContact.primaryEmail || draft.footer.contactEmail,
        contactPhone: nextContact.primaryPhone || draft.footer.contactPhone,
        contactAddress: nextContact.address || draft.footer.contactAddress,
      },
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold tracking-tight flex items-center gap-2">
          <Phone className="w-5 h-5 text-[#7138F5] dark:text-[#BCA4FF]" />
          <span>{locale === 'fa' ? 'اطلاعات تماس و شبکه‌های اجتماعی' : 'Contact Info (Single Source of Truth)'}</span>
        </h2>
        <p className="text-xs text-slate-500 mt-1">
          {locale === 'fa'
            ? 'تمام تغییرات این بخش به‌صورت خودکار در صفحه تماس و فوتر وب‌سایت همگام‌سازی می‌شوند.'
            : 'Changes made here automatically sync across both the Contact page and global Footer.'}
        </p>
      </div>

      <div className="p-6 mok-admin-card space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <label className="text-xs space-y-1 block">
            <span className="text-slate-500">{locale === 'fa' ? 'تلفن اصلی' : 'Primary Phone'}</span>
            <input dir="ltr" value={c.primaryPhone} onChange={(e) => updateContact({ primaryPhone: e.target.value })} className="mok-admin-input font-mono-tabular" />
          </label>
          <label className="text-xs space-y-1 block">
            <span className="text-slate-500">{locale === 'fa' ? 'تلفن دوم' : 'Secondary Phone'}</span>
            <input dir="ltr" value={c.secondaryPhone} onChange={(e) => updateContact({ secondaryPhone: e.target.value })} className="mok-admin-input font-mono-tabular" />
          </label>
          <label className="text-xs space-y-1 block">
            <span className="text-slate-500">{locale === 'fa' ? 'تلفن پشتیبانی' : 'Support Phone'}</span>
            <input dir="ltr" value={c.supportPhone} onChange={(e) => updateContact({ supportPhone: e.target.value })} className="mok-admin-input font-mono-tabular" />
          </label>
          <label className="text-xs space-y-1 block">
            <span className="text-slate-500">{locale === 'fa' ? 'شماره واتساپ' : 'WhatsApp'}</span>
            <input dir="ltr" value={c.whatsappNumber} onChange={(e) => updateContact({ whatsappNumber: e.target.value })} className="mok-admin-input font-mono-tabular" />
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="text-xs space-y-1 block">
            <span className="text-slate-500">{locale === 'fa' ? 'ایمیل اصلی' : 'Primary Email'}</span>
            <input type="email" dir="ltr" value={c.primaryEmail} onChange={(e) => updateContact({ primaryEmail: e.target.value })} className="mok-admin-input font-mono-tabular" />
          </label>
          <label className="text-xs space-y-1 block">
            <span className="text-slate-500">{locale === 'fa' ? 'ایمیل پشتیبانی' : 'Support Email'}</span>
            <input type="email" dir="ltr" value={c.supportEmail} onChange={(e) => updateContact({ supportEmail: e.target.value })} className="mok-admin-input font-mono-tabular" />
          </label>
        </div>

        <LocalizedField
          label={locale === 'fa' ? 'نشانی دقیق' : 'Street Address'}
          value={c.address}
          onChange={(next) => updateContact({ address: next })}
        />

        <LocalizedField
          label={locale === 'fa' ? 'شهر و استان' : 'City & Province'}
          value={c.cityProvince}
          onChange={(next) => updateContact({ cityProvince: next })}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="text-xs space-y-1 block">
            <span className="text-slate-500">{locale === 'fa' ? 'کد پستی' : 'Postal Code'}</span>
            <input dir="ltr" value={c.postalCode} onChange={(e) => updateContact({ postalCode: e.target.value })} className="mok-admin-input font-mono-tabular" />
          </label>
          <label className="text-xs space-y-1 block">
            <span className="text-slate-500">{locale === 'fa' ? 'لینک نقشه گوگل' : 'Google Maps URL'}</span>
            <input type="url" dir="ltr" value={c.googleMapsUrl} onChange={(e) => updateContact({ googleMapsUrl: e.target.value })} className="mok-admin-input font-mono-tabular" />
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3 border-t border-slate-100 dark:border-[#BCA4FF]/15">
          <label className="text-xs space-y-1 block">
            <span className="text-slate-500">Telegram URL</span>
            <input type="url" dir="ltr" value={c.telegramUrl} onChange={(e) => updateContact({ telegramUrl: e.target.value })} className="mok-admin-input font-mono-tabular" />
          </label>
          <label className="text-xs space-y-1 block">
            <span className="text-slate-500">Instagram URL</span>
            <input type="url" dir="ltr" value={c.instagramUrl} onChange={(e) => updateContact({ instagramUrl: e.target.value })} className="mok-admin-input font-mono-tabular" />
          </label>
          <label className="text-xs space-y-1 block">
            <span className="text-slate-500">YouTube URL</span>
            <input type="url" dir="ltr" value={c.youtubeUrl} onChange={(e) => updateContact({ youtubeUrl: e.target.value })} className="mok-admin-input font-mono-tabular" />
          </label>
        </div>
      </div>
    </div>
  );
}

export function SeoSettingsModule({
  draft,
  locale,
  onUpdateDraft,
  onUploadMedia,
  onServerMediaUploaded,
}: {
  draft: CmsState;
  locale: Locale;
  onUpdateDraft: (next: CmsState) => void;
  onUploadMedia: (files: File[], folder: string) => Promise<void>;
  onServerMediaUploaded?: (res: DirectImageReplaceResult) => void;
}) {
  const seo = draft.seo;
  const updateSeo = (patch: Partial<CmsState['seo']>) => {
    onUpdateDraft({ ...draft, seo: { ...seo, ...patch } });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold tracking-tight">
          {locale === 'fa' ? 'تنظیمات سئو (SEO)' : 'SEO Settings'}
        </h2>
        <p className="text-xs text-slate-500 mt-1">
          {locale === 'fa'
            ? 'مدیریت عنوان، متادیسکریپشن، تصویر Open Graph، نقشه سایت و robots.txt.'
            : 'Configure titles, descriptions, social preview metadata, canonical URL, sitemap, and robots.txt.'}
        </p>
      </div>

      <div className="p-6 mok-admin-card space-y-5">
        <LocalizedField label={locale === 'fa' ? 'عنوان وب‌سایت' : 'Site Title'} value={seo.siteTitle} onChange={(next) => updateSeo({ siteTitle: next })} />
        <LocalizedField label={locale === 'fa' ? 'توضیحات متا' : 'Meta Description'} value={seo.metaDescription} multiline rows={2} onChange={(next) => updateSeo({ metaDescription: next })} />
        <LocalizedField label={locale === 'fa' ? 'کلمات کلیدی' : 'Keywords'} value={seo.keywords} onChange={(next) => updateSeo({ keywords: next })} />

        <label className="text-xs space-y-1 block max-w-md">
          <span className="text-slate-500">Canonical URL</span>
          <input
            type="url"
            dir="ltr"
            value={seo.canonicalUrl}
            onChange={(e) => updateSeo({ canonicalUrl: e.target.value })}
            className="mok-admin-input font-mono-tabular"
          />
        </label>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          <ImageReplaceControl
            label={locale === 'fa' ? 'تصویر Open Graph' : 'Open Graph Image'}
            value={seo.ogImage}
            folder="branding"
            locale={locale}
            media={draft.media}
            onChange={(url) => updateSeo({ ogImage: url })}
            onServerMediaUploaded={onServerMediaUploaded}
            onUploadLibraryFiles={onUploadMedia}
          />
          <ImageReplaceControl
            label="Favicon"
            value={seo.faviconUrl}
            folder="branding"
            locale={locale}
            media={draft.media}
            objectContain
            onChange={(url) => updateSeo({ faviconUrl: url })}
            onServerMediaUploaded={onServerMediaUploaded}
            onUploadLibraryFiles={onUploadMedia}
          />
        </div>

        <div className="flex flex-wrap gap-6">
          <label className="flex items-center gap-2 text-xs cursor-pointer">
            <input
              type="checkbox"
              checked={seo.sitemapEnabled}
              onChange={(e) => updateSeo({ sitemapEnabled: e.target.checked })}
            />
            <span>{locale === 'fa' ? 'فعال‌سازی نقشه سایت داینامیک (/sitemap.xml)' : 'Enable dynamic XML Sitemap (/sitemap.xml)'}</span>
          </label>
          <label className="flex items-center gap-2 text-xs cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(seo.noIndex)}
              onChange={(e) => updateSeo({ noIndex: e.target.checked })}
            />
            <span>{locale === 'fa' ? 'جلوگیری از ایندکس شدن (NoIndex / NoFollow)' : 'Search Engine NoIndex / NoFollow'}</span>
          </label>
        </div>

        <label className="block space-y-1 text-xs">
          <span className="text-slate-500">robots.txt</span>
          <textarea
            dir="ltr"
            rows={5}
            value={seo.robotsTxt}
            onChange={(e) => updateSeo({ robotsTxt: e.target.value })}
            className="mok-admin-input font-mono-tabular text-xs"
          />
        </label>

        <div className="flex items-center gap-4 text-xs text-[#7138F5] dark:text-[#BCA4FF]">
          <a href="/sitemap.xml" target="_blank" rel="noopener noreferrer" className="underline">
            /sitemap.xml
          </a>
          <a href="/robots.txt" target="_blank" rel="noopener noreferrer" className="underline">
            /robots.txt
          </a>
        </div>
      </div>
    </div>
  );
}

export function UsersManagerModule({
  payload,
  locale,
  onPayload,
  onNotify,
  isSuperAdmin,
  currentUserId,
}: {
  payload: AdminDashboardPayload;
  locale: Locale;
  onPayload: (p: AdminDashboardPayload) => void;
  onNotify: (msg: string, isError?: boolean) => void;
  isSuperAdmin: boolean;
  currentUserId: string;
}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<AdminRole>('editor');
  const [creating, setCreating] = useState(false);

  const [totpSetup, setTotpSetup] = useState<{ secret: string; qrDataUrl: string } | null>(null);
  const [totpVerifyCode, setTotpVerifyCode] = useState('');
  const [totpDisableCode, setTotpDisableCode] = useState('');
  const [recoveryCodes, setRecoveryCodes] = useState<string[]>([]);
  const [totpBusy, setTotpBusy] = useState(false);

  const currentUser = payload.users.find((u) => u.id === currentUserId);
  const isTotpEnabled = Boolean(currentUser?.totpEnabled);

  const handleStartTotp = async () => {
    setTotpBusy(true);
    try {
      const res = await api.setupTotp();
      const qrDataUrl = await QRCode.toDataURL(res.otpAuthUri, { width: 180, margin: 1 });
      setTotpSetup({ secret: res.secret, qrDataUrl });
      setRecoveryCodes([]);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Unable to start 2FA setup', true);
    } finally {
      setTotpBusy(false);
    }
  };

  const handleEnableTotp = async () => {
    if (!totpVerifyCode.trim()) return;
    setTotpBusy(true);
    try {
      const res = await api.enableTotp(totpVerifyCode.trim());
      setRecoveryCodes(res.recoveryCodes);
      setTotpSetup(null);
      setTotpVerifyCode('');
      const refreshed = await api.getAdminState();
      onPayload(refreshed);
      onNotify(locale === 'fa' ? 'احراز هویت دومرحله‌ای فعال شد.' : 'Two-factor authentication enabled.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Invalid verification code', true);
    } finally {
      setTotpBusy(false);
    }
  };

  const handleDisableTotp = async () => {
    if (!totpDisableCode.trim()) return;
    setTotpBusy(true);
    try {
      await api.disableTotp(totpDisableCode.trim());
      setTotpDisableCode('');
      const refreshed = await api.getAdminState();
      onPayload(refreshed);
      onNotify(locale === 'fa' ? 'احراز هویت دومرحله‌ای غیرفعال شد.' : 'Two-factor authentication disabled.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Invalid code', true);
    } finally {
      setTotpBusy(false);
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await api.createUser({ name, email, password, role });
      onPayload(res);
      setName('');
      setEmail('');
      setPassword('');
      onNotify(locale === 'fa' ? 'حساب مدیر جدید اضافه شد.' : 'Administrator account created.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to create user', true);
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await api.deleteUser(id);
      onPayload(res);
      onNotify(locale === 'fa' ? 'حساب حذف شد.' : 'Administrator removed.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to delete user', true);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold tracking-tight">
          {locale === 'fa' ? 'مدیریت کاربران و مدیران' : 'Users & Administrators'}
        </h2>
        <p className="text-xs text-slate-500 mt-1">
          {locale === 'fa'
            ? 'تعریف سطوح دسترسی (مدیر ارشد، ویرایشگر، مشاهده‌گر) با رمزنگاری scrypt.'
            : 'Role-based accounts hashed with scrypt on the server.'}
        </p>
      </div>

      {isSuperAdmin && (
        <form onSubmit={handleAdd} className="p-5 mok-admin-card grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
          <label className="sm:col-span-3 text-xs space-y-1 block">
            <span className="text-slate-500">{locale === 'fa' ? 'نام' : 'Name'}</span>
            <input required value={name} onChange={(e) => setName(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent text-xs" />
          </label>
          <label className="sm:col-span-3 text-xs space-y-1 block">
            <span className="text-slate-500">{locale === 'fa' ? 'ایمیل' : 'Email'}</span>
            <input type="email" required dir="ltr" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent text-xs" />
          </label>
          <label className="sm:col-span-2 text-xs space-y-1 block">
            <span className="text-slate-500">{locale === 'fa' ? 'رمز عبور (۸+)' : 'Password (8+)'}</span>
            <input type="password" required minLength={8} dir="ltr" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent text-xs" />
          </label>
          <label className="sm:col-span-2 text-xs space-y-1 block">
            <span className="text-slate-500">{locale === 'fa' ? 'نقش' : 'Role'}</span>
            <select value={role} onChange={(e) => setRole(e.target.value as AdminRole)} className="w-full px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs">
              <option value="editor">Editor</option>
              <option value="viewer">Viewer</option>
              <option value="super_admin">Super Admin</option>
            </select>
          </label>
          <button type="submit" disabled={creating} className="sm:col-span-2 inline-flex items-center justify-center gap-1 py-2 px-3 rounded-lg bg-[#7138F5] hover:bg-[#963BFF] text-white text-xs font-semibold cursor-pointer">
            <Plus className="w-3.5 h-3.5" />
            <span>{locale === 'fa' ? 'افزودن' : 'Add'}</span>
          </button>
        </form>
      )}

      <div className="mok-admin-card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500">
              <th className="py-3 px-4 text-start">{locale === 'fa' ? 'نام' : 'Name'}</th>
              <th className="py-3 px-4 text-start">{locale === 'fa' ? 'ایمیل' : 'Email'}</th>
              <th className="py-3 px-4 text-start">{locale === 'fa' ? 'نقش' : 'Role'}</th>
              <th className="py-3 px-4 text-start">2FA</th>
              <th className="py-3 px-4 text-start">{locale === 'fa' ? 'آخرین ورود' : 'Last Login'}</th>
              <th className="py-3 px-4 text-end">{locale === 'fa' ? 'حذف' : 'Action'}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
            {payload.users.map((u) => (
              <tr key={u.id}>
                <td className="py-3 px-4 font-medium">{u.name}</td>
                <td className="py-3 px-4 font-mono-tabular">{u.email}</td>
                <td className="py-3 px-4">{u.role}</td>
                <td className="py-3 px-4">
                  <span className={u.totpEnabled ? 'text-emerald-600 font-semibold' : 'text-slate-400'}>
                    {u.totpEnabled ? (locale === 'fa' ? 'فعال' : 'Enabled') : locale === 'fa' ? 'غیرفعال' : 'Off'}
                  </span>
                </td>
                <td className="py-3 px-4 font-mono-tabular text-slate-500">
                  {u.lastLoginAt ? u.lastLoginAt.slice(0, 16).replace('T', ' ') : '—'}
                </td>
                <td className="py-3 px-4 text-end">
                  {isSuperAdmin && (
                    <button type="button" onClick={() => handleDelete(u.id)} className="p-1.5 text-red-500 cursor-pointer">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Self-service Two-Factor Authentication (TOTP) */}
      <div className="p-6 mok-admin-card space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#7138F5] dark:text-[#BCA4FF]" />
              <span>{locale === 'fa' ? 'احراز هویت دومرحله‌ای حساب شما (TOTP)' : 'Two-Factor Authentication (TOTP)'}</span>
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              {isTotpEnabled
                ? locale === 'fa'
                  ? 'ورود دومرحله‌ای برای حساب شما فعال است.'
                  : 'Authenticator-app 2FA is active on your account.'
                : locale === 'fa'
                  ? 'با اتصال Google Authenticator یا Authy امنیت ورود خود را دو برابر کنید.'
                  : 'Protect your account using any RFC 6238 authenticator app.'}
            </p>
          </div>
          {!isTotpEnabled && !totpSetup && (
            <button
              type="button"
              disabled={totpBusy}
              onClick={handleStartTotp}
              className="px-4 py-2 rounded-lg bg-[#7138F5] hover:bg-[#963BFF] text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
            >
              {locale === 'fa' ? 'راه‌اندازی 2FA' : 'Set Up 2FA'}
            </button>
          )}
        </div>

        {totpSetup && (
          <div className="p-4 rounded-lg border border-[#7138F5]/40 bg-slate-50 dark:bg-[#05091B]/70 flex flex-wrap gap-6 items-start">
            <img src={totpSetup.qrDataUrl} alt="TOTP QR Code" className="w-44 h-44 rounded-lg bg-white p-2 border border-slate-200" />
            <div className="flex-1 min-w-[240px] space-y-3 text-xs">
              <p className="text-slate-600 dark:text-slate-300 leading-5">
                {locale === 'fa'
                  ? 'کد QR را با برنامه احراز هویت اسکن کنید یا کلید دستی زیر را وارد نمایید، سپس کد ۶ رقمی نمایش‌داده‌شده را تایید کنید.'
                  : 'Scan this QR code with your authenticator app or enter the secret manually, then enter the 6-digit code to activate.'}
              </p>
              <p className="font-mono-tabular p-2 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 break-all" dir="ltr">
                {totpSetup.secret}
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  dir="ltr"
                  value={totpVerifyCode}
                  onChange={(e) => setTotpVerifyCode(e.target.value)}
                  placeholder="123456"
                  className="w-36 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono-tabular tracking-widest"
                />
                <button
                  type="button"
                  disabled={totpBusy}
                  onClick={handleEnableTotp}
                  className="px-4 py-2 rounded-lg bg-[#7138F5] hover:bg-[#963BFF] text-white font-semibold cursor-pointer disabled:opacity-50"
                >
                  {locale === 'fa' ? 'تایید و فعال‌سازی' : 'Verify & Enable'}
                </button>
                <button
                  type="button"
                  onClick={() => setTotpSetup(null)}
                  className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer"
                >
                  {locale === 'fa' ? 'انصراف' : 'Cancel'}
                </button>
              </div>
            </div>
          </div>
        )}

        {recoveryCodes.length > 0 && (
          <div className="p-4 rounded-lg border border-emerald-500/40 bg-emerald-50/70 dark:bg-emerald-950/30 space-y-2 text-xs">
            <p className="font-semibold text-emerald-800 dark:text-emerald-200">
              {locale === 'fa'
                ? 'کدهای بازیابی یک‌بارمصرف (حتماً در جای امن ذخیره کنید):'
                : 'Single-use recovery codes (save these securely now):'}
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono-tabular" dir="ltr">
              {recoveryCodes.map((code) => (
                <div key={code} className="px-2.5 py-1.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-center">
                  {code}
                </div>
              ))}
            </div>
          </div>
        )}

        {isTotpEnabled && (
          <div className="flex flex-wrap items-center gap-2 pt-2 text-xs">
            <input
              type="text"
              dir="ltr"
              value={totpDisableCode}
              onChange={(e) => setTotpDisableCode(e.target.value)}
              placeholder={locale === 'fa' ? 'کد 2FA یا کد بازیابی' : 'TOTP or recovery code'}
              className="w-48 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent font-mono-tabular"
            />
            <button
              type="button"
              disabled={totpBusy}
              onClick={handleDisableTotp}
              className="px-4 py-2 rounded-lg border border-red-300 dark:border-red-800 text-red-600 cursor-pointer disabled:opacity-50"
            >
              {locale === 'fa' ? 'غیرفعال‌سازی 2FA' : 'Disable 2FA'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export function WebsiteSettingsModule({
  payload,
  draft,
  locale,
  onUpdateDraft,
  onUploadMedia,
  onServerMediaUploaded,
  onPayload,
}: {
  payload: AdminDashboardPayload;
  draft: CmsState;
  locale: Locale;
  onUpdateDraft: (next: CmsState) => void;
  onUploadMedia: (files: File[], folder: string) => Promise<void>;
  onServerMediaUploaded?: (res: DirectImageReplaceResult) => void;
  onPayload: (p: AdminDashboardPayload) => void;
}) {
  const s = draft.settings;
  const update = (patch: Partial<CmsState['settings']>) => {
    onUpdateDraft({ ...draft, settings: { ...s, ...patch } });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold tracking-tight">
          {locale === 'fa' ? 'تنظیمات وب‌سایت و پیام‌های دریافتی' : 'Website Settings & Inbox'}
        </h2>
      </div>

      <div className="p-6 mok-admin-card space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <label className="text-xs space-y-1 block">
            <span className="text-slate-500">{locale === 'fa' ? 'نام وب‌سایت' : 'Site Name'}</span>
            <input value={s.siteName} onChange={(e) => update({ siteName: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent text-sm" />
          </label>
          <label className="text-xs space-y-1 block">
            <span className="text-slate-500">{locale === 'fa' ? 'دامنه اصلی' : 'Primary Domain'}</span>
            <input dir="ltr" value={s.domain} onChange={(e) => update({ domain: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent text-sm font-mono-tabular" />
          </label>
          <label className="text-xs space-y-1 block">
            <span className="text-slate-500">{locale === 'fa' ? 'نام بسته اندروید' : 'Android Package'}</span>
            <input dir="ltr" value={s.appPackageName} onChange={(e) => update({ appPackageName: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent text-sm font-mono-tabular" />
          </label>
        </div>

        <LocalizedField label={locale === 'fa' ? 'شعار برند' : 'Tagline'} value={s.tagline} onChange={(next) => update({ tagline: next })} />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
          <label className="text-xs space-y-1 block">
            <span className="text-slate-500">{locale === 'fa' ? 'زبان پیش‌فرض' : 'Default Language'}</span>
            <select value={s.defaultLang} onChange={(e) => update({ defaultLang: e.target.value as Locale })} className="mok-admin-input">
              <option value="fa">فارسی (RTL)</option>
              <option value="en">English (LTR)</option>
            </select>
          </label>
          <label className="text-xs space-y-1 block">
            <span className="text-slate-500">{locale === 'fa' ? 'شناسه آنالیتیکس (اختیاری)' : 'Analytics ID (optional)'}</span>
            <input dir="ltr" value={s.analyticsId} onChange={(e) => update({ analyticsId: e.target.value })} placeholder="G-XXXXXXXXXX" className="mok-admin-input font-mono-tabular" />
          </label>
        </div>

        <ImageReplaceControl
          label={locale === 'fa' ? 'لوگوی هدر' : 'Header Logo'}
          value={s.logoUrl}
          folder="branding"
          locale={locale}
          media={draft.media}
          objectContain
          onChange={(url) => update({ logoUrl: url })}
          onServerMediaUploaded={onServerMediaUploaded}
          onUploadLibraryFiles={onUploadMedia}
        />

        <div className="flex flex-wrap gap-6 pt-2 text-xs">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={s.allowPreviousApks} onChange={(e) => update({ allowPreviousApks: e.target.checked })} />
            <span>{locale === 'fa' ? 'نمایش نسخه‌های قبلی APK در صفحه دانلود' : 'Show previous APK versions publicly'}</span>
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={s.contactFormEnabled} onChange={(e) => update({ contactFormEnabled: e.target.checked })} />
            <span>{locale === 'fa' ? 'فرم تماس فعال باشد' : 'Enable contact form'}</span>
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={s.maintenanceMode} onChange={(e) => update({ maintenanceMode: e.target.checked })} />
            <span>{locale === 'fa' ? 'حالت تعمیرات' : 'Maintenance mode'}</span>
          </label>
        </div>
      </div>

      {/* Contact Submissions Inbox */}
      <div className="p-6 mok-admin-card space-y-4">
        <h3 className="text-sm font-semibold flex items-center gap-2">
          <Mail className="w-4 h-4 text-[#7138F5] dark:text-[#BCA4FF]" />
          <span>{locale === 'fa' ? 'پیام‌های فرم تماس' : 'Contact Inbox'} ({payload.contacts.length})</span>
        </h3>
        {payload.contacts.length === 0 ? (
          <p className="text-xs text-slate-500 py-6 text-center">
            {locale === 'fa' ? 'هنوز پیامی دریافت نشده است.' : 'No contact messages yet.'}
          </p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {payload.contacts.map((msg) => (
              <div key={msg.id} className="py-4 space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-semibold">
                    {msg.subject}{' '}
                    <span className="text-xs font-normal text-slate-500">· {msg.name} ({msg.email})</span>
                  </p>
                  <div className="flex items-center gap-3 text-xs">
                    <button
                      type="button"
                      onClick={async () => onPayload(await api.markContactRead(msg.id, !msg.read))}
                      className="text-[#7138F5] dark:text-[#BCA4FF] cursor-pointer"
                    >
                      {msg.read ? (locale === 'fa' ? 'خوانده‌نشده' : 'Mark unread') : locale === 'fa' ? 'خوانده شد' : 'Mark read'}
                    </button>
                    <button
                      type="button"
                      onClick={async () => onPayload(await api.deleteContact(msg.id))}
                      className="text-rose-500 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-6">{msg.message}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function BackupRestoreModule({
  payload,
  locale,
  onPayload,
  onNotify,
  isSuperAdmin,
}: {
  payload: AdminDashboardPayload;
  locale: Locale;
  onPayload: (p: AdminDashboardPayload) => void;
  onNotify: (msg: string, isError?: boolean) => void;
  isSuperAdmin: boolean;
}) {
  const [label, setLabel] = useState('');
  const [busy, setBusy] = useState(false);

  const createBackup = async () => {
    setBusy(true);
    try {
      const res = await api.createBackup(label);
      onPayload(res);
      setLabel('');
      onNotify(locale === 'fa' ? 'نسخه پشتیبان با موفقیت ایجاد شد.' : 'Backup snapshot created.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Backup failed', true);
    } finally {
      setBusy(false);
    }
  };

  const restore = async (id: string) => {
    setBusy(true);
    try {
      const res = await api.restoreBackup(id);
      onPayload(res);
      onNotify(locale === 'fa' ? 'اطلاعات وب‌سایت از نسخه پشتیبان بازیابی شد.' : 'Site restored from backup.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Restore failed', true);
    } finally {
      setBusy(false);
    }
  };

  const rollback = async (snapId: string) => {
    setBusy(true);
    try {
      const res = await api.rollback(snapId);
      onPayload(res);
      onNotify(locale === 'fa' ? 'نسخه قبلی منتشرشده بازیابی شد.' : 'Rolled back to selected version.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Rollback failed', true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold tracking-tight">
          {locale === 'fa' ? 'پشتیبان‌گیری، بازیابی و تاریخچه نسخه‌ها' : 'Backup, Restore & Version History'}
        </h2>
        <p className="text-xs text-slate-500 mt-1">
          {locale === 'fa'
            ? 'فایل‌های پشتیبان در مسیر حفاظت‌شده سرور ذخیره می‌شوند و از دسترسی عمومی محافظت می‌گردند.'
            : 'Backups are saved in protected server storage and never exposed publicly.'}
        </p>
      </div>

      {isSuperAdmin && (
        <div className="p-5 mok-admin-card flex flex-wrap items-center gap-3">
          <input
            type="text"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder={locale === 'fa' ? 'برچسب پشتیبان (مثلاً قبل از انتشار نسخه ۲)' : 'Backup label (optional)'}
            className="flex-1 min-w-[220px] px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent text-xs"
          />
          <button
            type="button"
            disabled={busy}
            onClick={createBackup}
            className="px-4 py-2 rounded-lg bg-[#7138F5] hover:bg-[#963BFF] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
          >
            {locale === 'fa' ? 'ایجاد نسخه پشتیبان' : 'Create Backup Snapshot'}
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-5 mok-admin-card space-y-3">
          <h3 className="text-sm font-semibold">{locale === 'fa' ? 'پشتیبان‌های ذخیره‌شده' : 'Saved Backups'}</h3>
          {payload.backups.length === 0 ? (
            <p className="text-xs text-slate-500 py-6 text-center">{locale === 'fa' ? 'هنوز پشتیبانی ایجاد نشده است.' : 'No backups created yet.'}</p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {payload.backups.map((b) => (
                <div key={b.id} className="py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div>
                    <p className="font-semibold">{b.label}</p>
                    <p className="text-slate-500 font-mono-tabular">
                      {b.createdAt.slice(0, 16).replace('T', ' ')} · {formatBytes(b.sizeBytes)}
                    </p>
                  </div>
                  {isSuperAdmin && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => api.downloadBackupBlob(b.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-700 cursor-pointer"
                      >
                        <Download className="w-3 h-3" />
                        <span>JSON</span>
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => restore(b.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-[#7138F5] hover:bg-[#963BFF] text-white font-semibold cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>{locale === 'fa' ? 'بازیابی' : 'Restore'}</span>
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="p-5 mok-admin-card space-y-3">
          <h3 className="text-sm font-semibold flex items-center gap-1.5">
            <History className="w-4 h-4 text-[#7138F5] dark:text-[#BCA4FF]" />
            <span>{locale === 'fa' ? 'تاریخچه انتشار و بازگشت' : 'Published Version History'}</span>
          </h3>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {payload.history.map((snap) => (
              <div key={snap.id} className="py-3 flex items-center justify-between gap-2 text-xs">
                <div>
                  <p className="font-semibold">{snap.label}</p>
                  <p className="text-slate-500 font-mono-tabular">
                    {snap.author} · {snap.createdAt.slice(0, 16).replace('T', ' ')}
                  </p>
                </div>
                {isSuperAdmin && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => rollback(snap.id)}
                    className="px-3 py-1.5 rounded border border-slate-200 dark:border-[#BCA4FF]/25 hover:border-[#7138F5] cursor-pointer"
                  >
                    {locale === 'fa' ? 'بازگشت' : 'Rollback'}
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function ActivityLogsModule({
  payload,
  locale,
}: {
  payload: AdminDashboardPayload;
  locale: Locale;
}) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold tracking-tight">
          {locale === 'fa' ? 'گزارش فعالیت‌ها و لاگ ممیزی' : 'Activity & Audit Logs'}
        </h2>
        <p className="text-xs text-slate-500 mt-1">
          {locale === 'fa' ? 'ثبت زمان‌دار تمام ورودها، آپلودها، انتشارها و تغییرات مدیریتی.' : 'Timestamped audit trail of logins, uploads, publishes, backups, and role changes.'}
        </p>
      </div>

      <div className="mok-admin-card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500">
              <th className="py-3 px-4 text-start">{locale === 'fa' ? 'زمان' : 'Time'}</th>
              <th className="py-3 px-4 text-start">{locale === 'fa' ? 'کاربر' : 'Actor'}</th>
              <th className="py-3 px-4 text-start">{locale === 'fa' ? 'عملیات' : 'Action'}</th>
              <th className="py-3 px-4 text-start">{locale === 'fa' ? 'جزئیات' : 'Details'}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
            {payload.auditLogs.length === 0 ? (
              <tr>
                <td colSpan={4} className="py-8 text-center text-slate-500">
                  {locale === 'fa' ? 'هنوز گزارشی ثبت نشده است.' : 'No logs recorded yet.'}
                </td>
              </tr>
            ) : (
              payload.auditLogs.map((log) => (
                <tr key={log.id}>
                  <td className="py-3 px-4 font-mono-tabular whitespace-nowrap text-slate-500">
                    {log.createdAt.slice(0, 19).replace('T', ' ')}
                  </td>
                  <td className="py-3 px-4 font-mono-tabular">{log.actorEmail}</td>
                  <td className="py-3 px-4 font-medium">{log.action}</td>
                  <td className="py-3 px-4">{log.details}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
