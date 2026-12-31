import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Calendar, CheckCircle2, Mail, MapPin, Music, UserPlus, X } from 'lucide-react';
import type { Locale } from '../../types/cms';
import type { MokArtist, MokEvent } from '../../data/mokproCatalog';
import { api } from '../../lib/api';
import { t } from '../../lib/utils';
import { modalBackdropVariants, modalPanelVariants } from '../../lib/motion';
import { FeedbackNotice } from '../shared/UiPrimitives';

export type ActiveModalType =
  | { type: 'join'; prefillRole?: string }
  | { type: 'register_org' }
  | { type: 'register_event'; event: MokEvent }
  | { type: 'artist_profile'; artist: MokArtist }
  | null;

interface NetworkModalsProps {
  modal: ActiveModalType;
  locale: Locale;
  onClose: () => void;
  onSwitchModal: (next: ActiveModalType) => void;
}

export function NetworkModals({ modal, locale, onClose, onSwitchModal }: NetworkModalsProps) {
  return (
    <AnimatePresence>
      {modal && (
        <motion.div
          key="network-modal-backdrop"
          variants={modalBackdropVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          onClick={onClose}
          className="fixed inset-0 z-[var(--z-modal)] flex items-center justify-center p-4 overflow-y-auto"
          style={{ backgroundColor: 'rgba(15, 32, 66, 0.58)', backdropFilter: 'blur(4px)' }}
        >
          <motion.div
            key={`network-modal-panel-${modal.type}`}
            variants={modalPanelVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-xl rounded-2xl bg-white border border-[#D4AF37]/45 shadow-2xl overflow-hidden my-auto"
          >
            <div className="h-1 w-full bg-gradient-to-r from-[#0F2042] via-[#D4AF37] to-[#0F2042]" />
            <button
              type="button"
              onClick={onClose}
              aria-label={locale === 'fa' ? 'بستن پنجره' : 'Close dialog'}
              className="absolute top-4 end-4 inline-flex items-center justify-center w-10 h-10 rounded-full text-[#0F2042] hover:bg-[#F7F5EF] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" strokeWidth={1.75} />
            </button>

            {modal.type === 'join' && (
              <JoinNetworkForm locale={locale} prefillRole={modal.prefillRole} onClose={onClose} />
            )}
            {modal.type === 'register_org' && (
              <RegisterOrganizationForm locale={locale} onClose={onClose} />
            )}
            {modal.type === 'register_event' && (
              <RegisterEventForm locale={locale} event={modal.event} onClose={onClose} />
            )}
            {modal.type === 'artist_profile' && (
              <ArtistProfileContent
                locale={locale}
                artist={modal.artist}
                onCollaborate={() =>
                  onSwitchModal({
                    type: 'join',
                    prefillRole: locale === 'fa' ? 'نوازنده / همکار هنری' : 'Musician / Collaborator',
                  })
                }
              />
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function JoinNetworkForm({
  locale,
  prefillRole,
  onClose,
}: {
  locale: Locale;
  prefillRole?: string;
  onClose: () => void;
}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState(
    prefillRole || (locale === 'fa' ? 'نوازنده / هنرمند' : 'Musician / Artist')
  );
  const [specialty, setSpecialty] = useState('');
  const [city, setCity] = useState(locale === 'fa' ? 'کرمانشاه' : 'Kermanshah');
  const [bio, setBio] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !phone.trim() || !city.trim()) {
      setStatus('error');
      setErrorMsg(
        locale === 'fa'
          ? 'لطفاً تمام فیلدهای ضروری را تکمیل کنید.'
          : 'Please fill in all required fields.'
      );
      return;
    }
    setStatus('loading');
    setErrorMsg('');
    try {
      await api.joinNetwork({ name, email, phone, role, specialty, city, bio });
      setStatus('success');
    } catch (err) {
      setStatus('error');
      setErrorMsg(err instanceof Error ? err.message : 'Submission failed');
    }
  };

  if (status === 'success') {
    return (
      <div className="p-8 text-center space-y-5">
        <div className="mx-auto w-14 h-14 rounded-full bg-[#F9FAF2] border border-[#D4AF37]/60 flex items-center justify-center text-[#0F2042]">
          <CheckCircle2 className="w-7 h-7 text-[#C59B27]" strokeWidth={1.75} />
        </div>
        <h3 className="text-xl font-bold text-[#0F2042]">
          {locale === 'fa' ? 'درخواست عضویت شما ثبت شد' : 'Application Received'}
        </h3>
        <p className="text-sm text-[#4B5563] max-w-md mx-auto leading-relaxed">
          {locale === 'fa'
            ? 'اطلاعات شما در سرور رسمی موک پرو ذخیره شد. تیم هماهنگی پس از بررسی با شما تماس خواهد گرفت.'
            : 'Your membership request has been stored on the MOKPRO server. Our coordination team will review and reach out shortly.'}
        </p>
        <button type="button" onClick={onClose} className="mok-btn-navy px-6">
          {locale === 'fa' ? 'بازگشت به سایت' : 'Return to Site'}
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-5 max-h-[85vh] overflow-y-auto">
      <div className="space-y-1 pe-10">
        <p className="text-xs font-medium mok-gold-text">
          {locale === 'fa' ? 'شبکه موسیقی کرمانشاه' : 'Kermanshah Music Network'}
        </p>
        <h3 className="text-2xl font-bold text-[#0F2042]">
          {locale === 'fa' ? 'عضویت در شبکه موک پرو' : 'Join the MOKPRO Network'}
        </h3>
        <p className="text-sm text-[#4B5563]">
          {locale === 'fa'
            ? 'برای هنرمندان، نوازندگان، مدرسین، پژوهشگران و علاقه‌مندان به موسیقی استان.'
            : 'Open to musicians, instructors, researchers, and cultural enthusiasts across Kermanshah.'}
        </p>
      </div>

      {status === 'error' && <FeedbackNotice tone="error">{errorMsg}</FeedbackNotice>}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label className="space-y-1.5 text-sm">
          <span className="font-medium text-[#0F2042]">
            {locale === 'fa' ? 'نام و نام خانوادگی *' : 'Full Name *'}
          </span>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mok-input"
            placeholder={locale === 'fa' ? 'نام کامل' : 'Your full name'}
          />
        </label>
        <label className="space-y-1.5 text-sm">
          <span className="font-medium text-[#0F2042]">
            {locale === 'fa' ? 'شهر / شهرستان *' : 'City *'}
          </span>
          <input
            type="text"
            required
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="mok-input"
          />
        </label>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label className="space-y-1.5 text-sm">
          <span className="font-medium text-[#0F2042]">
            {locale === 'fa' ? 'ایمیل *' : 'Email *'}
          </span>
          <input
            type="email"
            dir="ltr"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mok-input"
            placeholder="name@example.com"
          />
        </label>
        <label className="space-y-1.5 text-sm">
          <span className="font-medium text-[#0F2042]">
            {locale === 'fa' ? 'شماره تماس *' : 'Phone *'}
          </span>
          <input
            type="tel"
            dir="ltr"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="mok-input"
            placeholder="+98 912 000 0000"
          />
        </label>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label className="space-y-1.5 text-sm">
          <span className="font-medium text-[#0F2042]">
            {locale === 'fa' ? 'نقش در جامعه موسیقی' : 'Community Role'}
          </span>
          <select value={role} onChange={(e) => setRole(e.target.value)} className="mok-select">
            <option value={locale === 'fa' ? 'نوازنده / هنرمند' : 'Musician / Artist'}>
              {locale === 'fa' ? 'نوازنده / هنرمند' : 'Musician / Artist'}
            </option>
            <option value={locale === 'fa' ? 'مدرس موسیقی' : 'Music Instructor'}>
              {locale === 'fa' ? 'مدرس موسیقی' : 'Music Instructor'}
            </option>
            <option value={locale === 'fa' ? 'نماینده تشکل' : 'Organization Representative'}>
              {locale === 'fa' ? 'نماینده تشکل' : 'Organization Representative'}
            </option>
            <option value={locale === 'fa' ? 'پژوهشگر / نویسنده' : 'Researcher / Writer'}>
              {locale === 'fa' ? 'پژوهشگر / نویسنده' : 'Researcher / Writer'}
            </option>
            <option value={locale === 'fa' ? 'علاقه‌مند و حامی فرهنگ' : 'Music Enthusiast'}>
              {locale === 'fa' ? 'علاقه‌مند و حامی فرهنگ' : 'Music Enthusiast'}
            </option>
          </select>
        </label>
        <label className="space-y-1.5 text-sm">
          <span className="font-medium text-[#0F2042]">
            {locale === 'fa' ? 'ساز یا تخصص اصلی' : 'Instrument / Specialty'}
          </span>
          <input
            type="text"
            value={specialty}
            onChange={(e) => setSpecialty(e.target.value)}
            className="mok-input"
            placeholder={locale === 'fa' ? 'مثلاً تنبور، تار، آهنگسازی' : 'e.g., Tanbur, Violin, Composition'}
          />
        </label>
      </div>

      <label className="block space-y-1.5 text-sm">
        <span className="font-medium text-[#0F2042]">
          {locale === 'fa' ? 'معرفی کوتاه یا هدف از عضویت' : 'Short Bio / Goals'}
        </span>
        <textarea
          rows={3}
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          className="mok-textarea"
          placeholder={
            locale === 'fa'
              ? 'خلاصه‌ای از فعالیت‌ها یا حوزه همکاری مورد علاقه خود...'
              : 'Briefly describe your musical background or collaboration interests...'
          }
        />
      </label>

      <div className="flex flex-wrap items-center justify-end gap-3 pt-2 border-t border-[#D4AF37]/25">
        <button type="button" onClick={onClose} className="mok-btn-ghost px-4 text-[#242936]">
          {locale === 'fa' ? 'انصراف' : 'Cancel'}
        </button>
        <button type="submit" disabled={status === 'loading'} className="mok-btn-navy px-6">
          <UserPlus className="w-4 h-4" strokeWidth={1.75} />
          <span>
            {status === 'loading'
              ? locale === 'fa'
                ? 'در حال ارسال...'
                : 'Submitting...'
              : locale === 'fa'
                ? 'ارسال درخواست عضویت'
                : 'Submit Application'}
          </span>
        </button>
      </div>
    </form>
  );
}

function RegisterOrganizationForm({ locale, onClose }: { locale: Locale; onClose: () => void }) {
  const [orgName, setOrgName] = useState('');
  const [category, setCategory] = useState(
    locale === 'fa' ? 'انجمن موسیقی' : 'Music Association'
  );
  const [city, setCity] = useState(locale === 'fa' ? 'کرمانشاه' : 'Kermanshah');
  const [contactName, setContactName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [website, setWebsite] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orgName.trim() || !contactName.trim() || !email.trim() || !phone.trim() || description.trim().length < 10) {
      setStatus('error');
      setErrorMsg(
        locale === 'fa'
          ? 'لطفاً فیلدهای ستاره‌دار را تکمیل کرده و معرفی حداقل ۱۰ کاراکتر وارد کنید.'
          : 'Please fill required fields and provide at least 10 characters in the description.'
      );
      return;
    }
    setStatus('loading');
    setErrorMsg('');
    try {
      await api.registerOrganization({
        orgName,
        category,
        city,
        contactName,
        email,
        phone,
        website: website.trim() || undefined,
        description,
      });
      setStatus('success');
    } catch (err) {
      setStatus('error');
      setErrorMsg(err instanceof Error ? err.message : 'Registration failed');
    }
  };

  if (status === 'success') {
    return (
      <div className="p-8 text-center space-y-5">
        <div className="mx-auto w-14 h-14 rounded-full bg-[#F9FAF2] border border-[#D4AF37]/60 flex items-center justify-center">
          <CheckCircle2 className="w-7 h-7 text-[#C59B27]" strokeWidth={1.75} />
        </div>
        <h3 className="text-xl font-bold text-[#0F2042]">
          {locale === 'fa' ? 'درخواست ثبت تشکل دریافت شد' : 'Organization Request Submitted'}
        </h3>
        <p className="text-sm text-[#4B5563] max-w-md mx-auto leading-relaxed">
          {locale === 'fa'
            ? 'پس از احراز اصالت اطلاعات توسط دبیرخانه موک پرو، پروفایل رسمی مجموعه شما در فهرست تشکل‌ها منتشر خواهد شد.'
            : 'Once verified by the MOKPRO secretariat, your official profile will be published in the organizations directory.'}
        </p>
        <button type="button" onClick={onClose} className="mok-btn-navy px-6">
          {locale === 'fa' ? 'تأیید و بستن' : 'Done'}
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-5 max-h-[85vh] overflow-y-auto">
      <div className="space-y-1 pe-10">
        <p className="text-xs font-medium mok-gold-text">
          {locale === 'fa' ? 'ثبت رسمی تشکل و مجموعه' : 'Official Directory Submission'}
        </p>
        <h3 className="text-2xl font-bold text-[#0F2042]">
          {locale === 'fa' ? 'ثبت تشکل یا آموزشگاه موسیقی' : 'Register Your Organization'}
        </h3>
      </div>

      {status === 'error' && <FeedbackNotice tone="error">{errorMsg}</FeedbackNotice>}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label className="space-y-1.5 text-sm">
          <span className="font-medium text-[#0F2042]">
            {locale === 'fa' ? 'نام رسمی تشکل / گروه *' : 'Organization Name *'}
          </span>
          <input
            type="text"
            required
            value={orgName}
            onChange={(e) => setOrgName(e.target.value)}
            className="mok-input"
          />
        </label>
        <label className="space-y-1.5 text-sm">
          <span className="font-medium text-[#0F2042]">
            {locale === 'fa' ? 'دسته‌بندی *' : 'Category *'}
          </span>
          <select value={category} onChange={(e) => setCategory(e.target.value)} className="mok-select">
            <option value={locale === 'fa' ? 'انجمن موسیقی' : 'Music Association'}>
              {locale === 'fa' ? 'انجمن موسیقی' : 'Music Association'}
            </option>
            <option value={locale === 'fa' ? 'نهاد فرهنگی' : 'Cultural Organization'}>
              {locale === 'fa' ? 'نهاد فرهنگی' : 'Cultural Organization'}
            </option>
            <option value={locale === 'fa' ? 'آموزشگاه موسیقی' : 'Music Institute'}>
              {locale === 'fa' ? 'آموزشگاه موسیقی' : 'Music Institute'}
            </option>
            <option value={locale === 'fa' ? 'گروه موسیقی سنتی و مقامی' : 'Traditional Ensemble'}>
              {locale === 'fa' ? 'گروه موسیقی سنتی و مقامی' : 'Traditional Ensemble'}
            </option>
            <option value={locale === 'fa' ? 'گروه موسیقی معاصر' : 'Contemporary Group'}>
              {locale === 'fa' ? 'گروه موسیقی معاصر' : 'Contemporary Group'}
            </option>
            <option value={locale === 'fa' ? 'کانون دانشجویی' : 'Student Organization'}>
              {locale === 'fa' ? 'کانون دانشجویی' : 'Student Organization'}
            </option>
          </select>
        </label>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label className="space-y-1.5 text-sm">
          <span className="font-medium text-[#0F2042]">
            {locale === 'fa' ? 'نام نماینده / مسئول *' : 'Representative Name *'}
          </span>
          <input
            type="text"
            required
            value={contactName}
            onChange={(e) => setContactName(e.target.value)}
            className="mok-input"
          />
        </label>
        <label className="space-y-1.5 text-sm">
          <span className="font-medium text-[#0F2042]">
            {locale === 'fa' ? 'شهر / شهرستان *' : 'City *'}
          </span>
          <input
            type="text"
            required
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="mok-input"
          />
        </label>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label className="space-y-1.5 text-sm">
          <span className="font-medium text-[#0F2042]">
            {locale === 'fa' ? 'ایمیل رسمی *' : 'Official Email *'}
          </span>
          <input
            type="email"
            dir="ltr"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mok-input"
          />
        </label>
        <label className="space-y-1.5 text-sm">
          <span className="font-medium text-[#0F2042]">
            {locale === 'fa' ? 'شماره تماس *' : 'Phone *'}
          </span>
          <input
            type="tel"
            dir="ltr"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="mok-input"
          />
        </label>
      </div>

      <label className="block space-y-1.5 text-sm">
        <span className="font-medium text-[#0F2042]">
          {locale === 'fa' ? 'وب‌سایت یا شبکه اجتماعی (اختیاری)' : 'Website or Social Link (optional)'}
        </span>
        <input
          type="url"
          dir="ltr"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
          className="mok-input"
          placeholder="https://"
        />
      </label>

      <label className="block space-y-1.5 text-sm">
        <span className="font-medium text-[#0F2042]">
          {locale === 'fa' ? 'معرفی مجموعه و حوزه‌های فعالیت *' : 'Organization Description *'}
        </span>
        <textarea
          rows={3}
          required
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="mok-textarea"
        />
      </label>

      <div className="flex flex-wrap items-center justify-end gap-3 pt-2 border-t border-[#D4AF37]/25">
        <button type="button" onClick={onClose} className="mok-btn-ghost px-4 text-[#242936]">
          {locale === 'fa' ? 'انصراف' : 'Cancel'}
        </button>
        <button type="submit" disabled={status === 'loading'} className="mok-btn-navy px-6">
          <span>
            {status === 'loading'
              ? locale === 'fa'
                ? 'در حال ارسال...'
                : 'Submitting...'
              : locale === 'fa'
                ? 'ثبت درخواست تشکل'
                : 'Submit Registration'}
          </span>
        </button>
      </div>
    </form>
  );
}

function RegisterEventForm({
  locale,
  event,
  onClose,
}: {
  locale: Locale;
  event: MokEvent;
  onClose: () => void;
}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [guests, setGuests] = useState(1);
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !phone.trim()) {
      setStatus('error');
      setErrorMsg(
        locale === 'fa' ? 'لطفاً تمام فیلدها را کامل کنید.' : 'Please complete all fields.'
      );
      return;
    }
    setStatus('loading');
    setErrorMsg('');
    try {
      await api.registerEvent({
        eventId: event.id,
        eventTitle: event.title.en,
        name,
        email,
        phone,
        guests,
      });
      setStatus('success');
    } catch (err) {
      setStatus('error');
      setErrorMsg(err instanceof Error ? err.message : 'Unable to register');
    }
  };

  if (status === 'success') {
    return (
      <div className="p-8 text-center space-y-5">
        <div className="mx-auto w-14 h-14 rounded-full bg-[#F9FAF2] border border-[#D4AF37]/60 flex items-center justify-center">
          <CheckCircle2 className="w-7 h-7 text-[#C59B27]" strokeWidth={1.75} />
        </div>
        <h3 className="text-xl font-bold text-[#0F2042]">
          {locale === 'fa' ? 'درخواست شرکت در رویداد ثبت شد' : 'Seat Request Recorded'}
        </h3>
        <p className="text-sm text-[#4B5563] max-w-md mx-auto leading-relaxed">
          {locale === 'fa'
            ? `درخواست حضور شما در «${t(event.title, locale)}» در سیستم ثبت شد. توجه: این رویداد یک نمونه نمایشی است.`
            : `Your interest for "${t(event.title, locale)}" has been recorded. Note: this is a demonstration event listing.`}
        </p>
        <button type="button" onClick={onClose} className="mok-btn-navy px-6">
          {locale === 'fa' ? 'بستن' : 'Close'}
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-5">
      <div className="space-y-1 pe-10">
        <p className="text-xs font-medium mok-gold-text">
          {locale === 'fa' ? 'پیش‌ثبت‌نام رویداد (نمونه)' : 'Event Registration (Sample)'}
        </p>
        <h3 className="text-xl font-bold text-[#0F2042]">{t(event.title, locale)}</h3>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#4B5563] pt-1">
          <span className="inline-flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5 text-[#C59B27]" strokeWidth={1.75} />
            {t(event.displayDate, locale)}
          </span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-[#C59B27]" strokeWidth={1.75} />
            {t(event.venue, locale)}
          </span>
        </div>
      </div>

      {status === 'error' && <FeedbackNotice tone="error">{errorMsg}</FeedbackNotice>}

      <label className="block space-y-1.5 text-sm">
        <span className="font-medium text-[#0F2042]">
          {locale === 'fa' ? 'نام و نام خانوادگی *' : 'Full Name *'}
        </span>
        <input
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="mok-input"
        />
      </label>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label className="space-y-1.5 text-sm">
          <span className="font-medium text-[#0F2042]">
            {locale === 'fa' ? 'ایمیل *' : 'Email *'}
          </span>
          <input
            type="email"
            dir="ltr"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mok-input"
          />
        </label>
        <label className="space-y-1.5 text-sm">
          <span className="font-medium text-[#0F2042]">
            {locale === 'fa' ? 'شماره تماس *' : 'Phone *'}
          </span>
          <input
            type="tel"
            dir="ltr"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="mok-input"
          />
        </label>
      </div>

      <label className="block space-y-1.5 text-sm">
        <span className="font-medium text-[#0F2042]">
          {locale === 'fa' ? 'تعداد همراهان' : 'Number of Seats'}
        </span>
        <input
          type="number"
          min={1}
          max={10}
          value={guests}
          onChange={(e) => setGuests(Math.max(1, Math.min(10, Number(e.target.value) || 1)))}
          className="mok-input tabular-nums max-w-[140px]"
        />
      </label>

      <div className="flex items-center justify-end gap-3 pt-2 border-t border-[#D4AF37]/25">
        <button type="button" onClick={onClose} className="mok-btn-ghost px-4 text-[#242936]">
          {locale === 'fa' ? 'انصراف' : 'Cancel'}
        </button>
        <button type="submit" disabled={status === 'loading'} className="mok-btn-navy px-6">
          <span>
            {status === 'loading'
              ? locale === 'fa'
                ? 'در حال ثبت...'
                : 'Submitting...'
              : locale === 'fa'
                ? 'تأیید پیش‌ثبت‌نام'
                : 'Confirm Registration'}
          </span>
        </button>
      </div>
    </form>
  );
}

function ArtistProfileContent({
  locale,
  artist,
  onCollaborate,
}: {
  locale: Locale;
  artist: MokArtist;
  onCollaborate: () => void;
}) {
  return (
    <div className="p-6 sm:p-8 space-y-6">
      <div className="flex items-start gap-4 pe-8">
        <div className="w-16 h-16 rounded-full bg-[#0F2042] border-2 border-[#D4AF37] text-[#E5C158] flex items-center justify-center font-bold text-lg shrink-0">
          {artist.monogram}
        </div>
        <div className="space-y-1 min-w-0">
          <p className="text-xs font-medium mok-gold-text">
            {locale === 'fa' ? 'پروفایل نمونه هنرمند' : 'Sample Artist Profile'}
          </p>
          <h3 className="text-xl font-bold text-[#0F2042]">{t(artist.name, locale)}</h3>
          <p className="text-sm text-[#4B5563]">
            {t(artist.specialty, locale)} · {t(artist.city, locale)}
          </p>
        </div>
      </div>

      <p className="text-sm text-[#242936] leading-relaxed">{t(artist.bio, locale)}</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-[#D4AF37]/25">
        <div className="space-y-2">
          <h4 className="text-xs font-bold text-[#0F2042] flex items-center gap-1.5">
            <Music className="w-3.5 h-3.5 text-[#C59B27]" strokeWidth={1.75} />
            {locale === 'fa' ? 'سازهای تخصصی' : 'Instruments'}
          </h4>
          <p className="text-sm text-[#4B5563]">
            {artist.instruments.map((i) => t(i, locale)).join(' · ')}
          </p>
        </div>
        <div className="space-y-2">
          <h4 className="text-xs font-bold text-[#0F2042]">
            {locale === 'fa' ? 'موضوعات همکاری' : 'Collaboration Areas'}
          </h4>
          <p className="text-sm text-[#4B5563]">
            {artist.collaborationTopics.map((c) => t(c, locale)).join(' · ')}
          </p>
        </div>
      </div>

      <div className="space-y-2 pt-4 border-t border-[#D4AF37]/25">
        <h4 className="text-xs font-bold text-[#0F2042]">
          {locale === 'fa' ? 'امکانات پورتفولیو' : 'Portfolio Capabilities'}
        </h4>
        <ul className="space-y-1.5 text-sm text-[#4B5563]">
          {artist.portfolioHighlights.map((item, idx) => (
            <li key={idx} className="flex items-start gap-2">
              <span className="text-[#C59B27] font-bold">·</span>
              <span>{t(item, locale)}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#D4AF37]/25">
        <a
          href={`mailto:${artist.contactEmail}`}
          dir="ltr"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0F2042] hover:text-[#8A6D1B]"
        >
          <Mail className="w-4 h-4 text-[#C59B27]" strokeWidth={1.75} />
          {artist.contactEmail}
        </a>
        <button type="button" onClick={onCollaborate} className="mok-btn-navy px-5">
          {locale === 'fa' ? 'درخواست همکاری هنری' : 'Request Collaboration'}
        </button>
      </div>
    </div>
  );
}
