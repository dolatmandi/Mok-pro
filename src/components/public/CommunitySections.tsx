import React, { useState } from 'react';
import {
  Bell,
  ChevronDown,
  MessageSquare,
  Pin,
  Plus,
  Send,
  ShieldCheck,
  X,
} from 'lucide-react';
import type {
  CmsState,
  CommunityFeedbackPublic,
  OfficialAnnouncement,
} from '../../types/cms';
import { api } from '../../lib/api';
import { t } from '../../lib/utils';
import { useInlineCms } from '../inline/InlineCmsContext';
import { CardEditControls, SectionEditControls } from '../inline/InlineEditorUI';
import { toFaDigits } from '../../lib/jalali';

interface AnnouncementsStripProps {
  announcements: OfficialAnnouncement[];
  onNavigate: (path: string) => void;
  onDelete: (id: string) => void;
  onToggleStatus: (id: string) => void;
}

export function AnnouncementsStrip({
  announcements,
  onNavigate,
  onDelete,
  onToggleStatus,
}: AnnouncementsStripProps) {
  const { editMode, openEditor } = useInlineCms();
  const [dismissedIds, setDismissedIds] = useState<string[]>([]);

  const visible = announcements
    .filter((a) => (editMode ? true : a.status === 'published' && !dismissedIds.includes(a.id)))
    .sort((a, b) => {
      const rank = { pinned: 0, important: 1, normal: 2 };
      return rank[a.priority] - rank[b.priority] || a.order - b.order;
    });

  if (visible.length === 0 && !editMode) return null;

  const handleLink = (url?: string) => {
    if (!url) return;
    if (url.startsWith('http')) window.open(url, '_blank', 'noopener,noreferrer');
    else onNavigate(url);
  };

  return (
    <section id="announcements" className="max-w-7xl mx-auto px-4 sm:px-6 pt-8">
      <SectionEditControls
        sectionKey="announcements"
        sectionLabel="اطلاعیه‌های رسمی"
        onAdd={() => openEditor({ kind: 'announcement', id: 'new' })}
        addLabel="افزودن اطلاعیه"
      />
      <div className="space-y-3">
        {visible.map((ann) => {
          const isPinned = ann.priority === 'pinned';
          const isImportant = ann.priority === 'important';
          return (
            <div
              key={ann.id}
              className={`relative rounded-xl border px-4 sm:px-5 py-3.5 flex flex-wrap items-start justify-between gap-3 transition ${
                isPinned
                  ? 'bg-[#0F2042] text-[#F8F5EC] border-[#D4AF37]/50 shadow-sm'
                  : isImportant
                    ? 'bg-[#FFFDF5] text-[#0F2042] border-[#D4AF37]/55'
                    : 'bg-white text-[#0F2042] border-[#D4AF37]/25'
              }`}
            >
              <CardEditControls
                onEdit={() => openEditor({ kind: 'announcement', id: ann.id })}
                onToggleHide={() => onToggleStatus(ann.id)}
                isHidden={ann.status === 'draft'}
                onDelete={() => onDelete(ann.id)}
                compact
              />
              <div className="flex items-start gap-3 min-w-0 flex-1">
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                    isPinned
                      ? 'bg-[#D4AF37]/20 text-[#E5C158]'
                      : 'bg-[#F8F5EC] text-[#8A6D1B] border border-[#D4AF37]/30'
                  }`}
                >
                  {isPinned ? <Pin className="w-4 h-4" /> : <Bell className="w-4 h-4" />}
                </div>
                <div className="space-y-0.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className={`text-sm font-extrabold ${isPinned ? 'text-[#E5C158]' : 'text-[#0F2042]'}`}>
                      {ann.title}
                    </h3>
                    {ann.date && (
                      <span className={`text-[11px] ${isPinned ? 'text-[#F8F5EC]/65' : 'text-[#6B7280]'}`}>
                        · {toFaDigits(ann.date)}
                      </span>
                    )}
                    {editMode && ann.status === 'draft' && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-200 text-amber-900">پیش‌نویس</span>
                    )}
                  </div>
                  <p className={`text-xs leading-6 ${isPinned ? 'text-[#F8F5EC]/85' : 'text-[#374151]'}`}>
                    {ann.description}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {ann.linkUrl && (
                  <button
                    type="button"
                    onClick={() => handleLink(ann.linkUrl)}
                    className={`h-8 px-3 rounded-lg text-xs font-bold cursor-pointer transition whitespace-nowrap ${
                      isPinned
                        ? 'bg-[#D4AF37] text-[#0B1530] hover:bg-[#E5C158]'
                        : 'bg-[#0F2042] text-[#E5C158] hover:bg-[#152B52]'
                    }`}
                  >
                    {ann.linkLabel || 'مشاهده'}
                  </button>
                )}
                {ann.dismissible && !editMode && (
                  <button
                    type="button"
                    aria-label="بستن اعلان"
                    onClick={() => setDismissedIds((p) => [...p, ann.id])}
                    className={`w-7 h-7 rounded-lg inline-flex items-center justify-center cursor-pointer ${
                      isPinned ? 'text-white/60 hover:bg-white/10' : 'text-[#6B7280] hover:bg-[#F8F5EC]'
                    }`}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

interface CommunityFeedbackSectionProps {
  title: string;
  subtitle: string;
  approvedFeedback: CommunityFeedbackPublic[];
}

export function CommunityFeedbackSection({
  title,
  subtitle,
  approvedFeedback,
}: CommunityFeedbackSectionProps) {
  const { editMode, openEditor, pendingCount } = useInlineCms();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState(''); // Honeypot
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ text: string; isError?: boolean } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setResult(null);
    setBusy(true);
    try {
      await api.submitFeedback({ name, phone, message, website });
      setResult({
        text: 'دیدگاه شما با موفقیت ثبت شد و پس از بررسی و تأیید مدیریت، به‌صورت عمومی نمایش داده می‌شود.',
      });
      setName('');
      setPhone('');
      setMessage('');
    } catch (err) {
      setResult({
        text: err instanceof Error ? err.message : 'خطا در ارسال دیدگاه. لطفاً دوباره تلاش کنید.',
        isError: true,
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <section id="feedback" className="max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-16">
      <SectionEditControls
        sectionKey="feedback"
        sectionLabel="دیدگاه اعضای جامعه موسیقی"
        onEditHeader={() => openEditor({ kind: 'section_meta', sectionKey: 'feedback', label: 'دیدگاه اعضا' })}
        extraButtons={
          <button
            type="button"
            onClick={() => openEditor({ kind: 'feedback_moderation' })}
            className="h-7 px-2.5 rounded bg-[#0F2042] text-[#E5C158] font-bold inline-flex items-center gap-1 cursor-pointer"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>بررسی دیدگاه‌ها ({toFaDigits(pendingCount.feedback)} جدید)</span>
          </button>
        }
      />

      <div className="text-center max-w-2xl mx-auto mb-10 space-y-2.5">
        <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F2042]">{title}</h2>
        <p className="text-sm text-[#4B5563] leading-7">{subtitle}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Approved Feedback List */}
        <div className="lg:col-span-7 space-y-4">
          {approvedFeedback.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#D4AF37]/40 bg-[#F8F5EC]/50 p-8 text-center space-y-2">
              <MessageSquare className="w-7 h-7 mx-auto text-[#8A6D1B]" />
              <p className="text-sm font-bold text-[#0F2042]">
                اولین دیدگاه تأییدشده جامعه موسیقی باشید
              </p>
              <p className="text-xs text-[#5B6472] leading-6">
                دیدگاه‌های ارسالی پس از بررسی مدیریت در این بخش منتشر می‌شوند. شماره تماس شما هرگز نمایش داده نمی‌شود.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {approvedFeedback.map((item) => (
                <article
                  key={item.id}
                  className="rounded-2xl border border-[#D4AF37]/25 bg-white p-5 shadow-xs space-y-3"
                >
                  <p className="text-xs sm:text-sm leading-7 text-[#242936]">«{item.message}»</p>
                  <div className="pt-2 border-t border-[#D4AF37]/15 flex items-center justify-between text-[11px]">
                    <span className="font-bold text-[#0F2042]">{item.name}</span>
                    <span className="text-[#8A6D1B]">عضو جامعه موسیقی</span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>

        {/* Submission Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 rounded-2xl border border-[#D4AF37]/35 bg-white p-5 sm:p-6 shadow-sm space-y-4"
        >
          <div className="space-y-1">
            <h3 className="text-base font-extrabold text-[#0F2042]">ثبت دیدگاه جدید</h3>
            <p className="text-[11px] text-[#5B6472] leading-5">
              شماره تماس صرفاً برای پیگیری مدیریت ذخیره می‌شود و به‌هیچ‌وجه به‌صورت عمومی نمایش داده نخواهد شد.
            </p>
          </div>
          {/* Hidden spam honeypot */}
          <input
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            className="hidden"
            aria-hidden="true"
          />
          <label className="block space-y-1 text-xs">
            <span className="font-semibold text-[#0F2042]">نام و نام خانوادگی</span>
            <input
              type="text"
              required
              minLength={2}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="نام شما"
              className="w-full h-10 px-3 rounded-lg border border-[#D4AF37]/35 bg-[#FBFBFD] text-sm focus:outline-none focus:border-[#0F2042]"
            />
          </label>
          <label className="block space-y-1 text-xs">
            <span className="font-semibold text-[#0F2042]">شماره تماس (محرمانه)</span>
            <input
              type="tel"
              dir="ltr"
              required
              minLength={7}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="0918..."
              className="w-full h-10 px-3 rounded-lg border border-[#D4AF37]/35 bg-[#FBFBFD] text-sm focus:outline-none focus:border-[#0F2042]"
            />
          </label>
          <label className="block space-y-1 text-xs">
            <span className="font-semibold text-[#0F2042]">متن دیدگاه</span>
            <textarea
              rows={4}
              required
              minLength={5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="تجربه، پیشنهاد یا دیدگاه خود درباره اپلیکیشن MOK و جامعه موسیقی کرمانشاه را بنویسید..."
              className="w-full p-3 rounded-lg border border-[#D4AF37]/35 bg-[#FBFBFD] text-sm focus:outline-none focus:border-[#0F2042]"
            />
          </label>
          {result && (
            <div
              className={`p-3 rounded-lg text-xs leading-6 border ${
                result.isError
                  ? 'bg-red-50 border-red-200 text-red-700'
                  : 'bg-emerald-50 border-emerald-200 text-emerald-800'
              }`}
            >
              {result.text}
            </div>
          )}
          <button
            type="submit"
            disabled={busy}
            className="w-full h-11 rounded-lg bg-[#0F2042] hover:bg-[#152B52] text-[#E5C158] text-sm font-extrabold inline-flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-60"
          >
            <Send className="w-4 h-4" />
            <span>{busy ? 'در حال ارسال...' : 'ارسال دیدگاه'}</span>
          </button>
          {editMode && (
            <p className="text-[11px] text-[#8A6D1B] text-center">
              مدیر محترم: برای تأیید یا حذف دیدگاه‌ها از دکمه «بررسی دیدگاه‌ها» در بالای این بخش استفاده کنید.
            </p>
          )}
        </form>
      </div>
    </section>
  );
}

interface FaqAccordionSectionProps {
  title: string;
  subtitle: string;
  state: CmsState;
  onDeleteFaq: (id: string) => void;
}

export function FaqAccordionSection({
  title,
  subtitle,
  state,
  onDeleteFaq,
}: FaqAccordionSectionProps) {
  const { editMode, openEditor, pendingCount } = useInlineCms();
  const [openId, setOpenId] = useState<string | null>(state.faqs[0]?.id || null);
  const [showAskForm, setShowAskForm] = useState(false);
  const [qName, setQName] = useState('');
  const [qContact, setQContact] = useState('');
  const [qText, setQText] = useState('');
  const [qWebsite, setQWebsite] = useState('');
  const [qBusy, setQBusy] = useState(false);
  const [qStatus, setQStatus] = useState<{ text: string; isError?: boolean } | null>(null);

  const visibleFaqs = [...state.faqs]
    .filter((f) => (editMode ? true : f.status === 'published'))
    .sort((a, b) => a.order - b.order);

  const submitQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    setQBusy(true);
    setQStatus(null);
    try {
      await api.submitFaqQuestion({
        name: qName,
        contact: qContact,
        question: qText,
        website: qWebsite,
      });
      setQStatus({
        text: 'پرسش شما ثبت شد و پس از بررسی مدیریت همراه با پاسخ رسمی منتشر خواهد شد.',
      });
      setQName('');
      setQContact('');
      setQText('');
    } catch (err) {
      setQStatus({
        text: err instanceof Error ? err.message : 'خطا در ثبت پرسش.',
        isError: true,
      });
    } finally {
      setQBusy(false);
    }
  };

  return (
    <section id="faq" className="max-w-5xl mx-auto px-4 sm:px-6 py-14 sm:py-16">
      <SectionEditControls
        sectionKey="faq"
        sectionLabel="پرسش‌های متداول"
        onEditHeader={() => openEditor({ kind: 'section_meta', sectionKey: 'faq', label: 'پرسش‌های متداول' })}
        onAdd={() => openEditor({ kind: 'faq', id: 'new' })}
        addLabel="افزودن پرسش"
        extraButtons={
          <button
            type="button"
            onClick={() => openEditor({ kind: 'faq_moderation' })}
            className="h-7 px-2.5 rounded bg-[#0F2042] text-[#E5C158] font-bold inline-flex items-center gap-1 cursor-pointer"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>پرسش‌های ارسالی ({toFaDigits(pendingCount.faqs)} جدید)</span>
          </button>
        }
      />

      <div className="text-center max-w-2xl mx-auto mb-10 space-y-2.5">
        <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F2042]">{title}</h2>
        <p className="text-sm text-[#4B5563] leading-7">{subtitle}</p>
      </div>

      <div className="space-y-3">
        {visibleFaqs.map((faq, idx) => {
          const isOpen = openId === faq.id;
          return (
            <div
              key={faq.id}
              className="relative rounded-xl border border-[#D4AF37]/28 bg-white overflow-hidden transition"
            >
              <CardEditControls
                onEdit={() => openEditor({ kind: 'faq', id: faq.id })}
                onDelete={() => onDeleteFaq(faq.id)}
                compact
              />
              <button
                type="button"
                onClick={() => setOpenId(isOpen ? null : faq.id)}
                className="w-full px-5 py-4 flex items-center justify-between gap-4 text-right cursor-pointer hover:bg-[#F8F5EC]/50 transition"
              >
                <span className="text-sm font-bold text-[#0F2042] leading-6">
                  {toFaDigits(idx + 1)}. {t(faq.question, 'fa')}
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-[#8A6D1B] shrink-0 transition-transform duration-200 ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {isOpen && (
                <div className="px-5 pb-4 pt-1 text-xs sm:text-sm leading-8 text-[#374151] border-t border-[#D4AF37]/15">
                  {t(faq.answer, 'fa')}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* User question submission */}
      <div className="mt-8 rounded-2xl border border-[#D4AF37]/30 bg-[#F8F5EC]/60 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-extrabold text-[#0F2042]">
              پاسخ پرسش خود را پیدا نکردید؟
            </h3>
            <p className="text-xs text-[#4B5563] mt-0.5">
              پرسش خود را ثبت کنید تا پس از بررسی مدیریت پاسخ رسمی دریافت کنید.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowAskForm((p) => !p)}
            className="h-9 px-4 rounded-lg bg-[#0F2042] text-[#E5C158] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{showAskForm ? 'بستن فرم' : 'ثبت پرسش جدید'}</span>
          </button>
        </div>

        {showAskForm && (
          <form onSubmit={submitQuestion} className="mt-5 pt-5 border-t border-[#D4AF37]/25 space-y-3">
            <input type="text" tabIndex={-1} autoComplete="off" value={qWebsite} onChange={(e) => setQWebsite(e.target.value)} className="hidden" aria-hidden="true" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block space-y-1 text-xs">
                <span className="font-semibold">نام</span>
                <input type="text" required value={qName} onChange={(e) => setQName(e.target.value)} className="w-full h-10 px-3 rounded-lg border border-[#D4AF37]/35 bg-white text-sm" />
              </label>
              <label className="block space-y-1 text-xs">
                <span className="font-semibold">شماره تماس یا ایمیل (محرمانه)</span>
                <input type="text" dir="ltr" required value={qContact} onChange={(e) => setQContact(e.target.value)} className="w-full h-10 px-3 rounded-lg border border-[#D4AF37]/35 bg-white text-sm" />
              </label>
            </div>
            <label className="block space-y-1 text-xs">
              <span className="font-semibold">متن پرسش</span>
              <textarea rows={3} required value={qText} onChange={(e) => setQText(e.target.value)} className="w-full p-3 rounded-lg border border-[#D4AF37]/35 bg-white text-sm" />
            </label>
            {qStatus && (
              <div className={`p-3 rounded-lg text-xs border ${qStatus.isError ? 'bg-red-50 border-red-200 text-red-700' : 'bg-emerald-50 border-emerald-200 text-emerald-800'}`}>
                {qStatus.text}
              </div>
            )}
            <button type="submit" disabled={qBusy} className="h-10 px-5 rounded-lg bg-[#0F2042] text-[#E5C158] text-xs font-bold cursor-pointer">
              {qBusy ? 'در حال ثبت...' : 'ارسال پرسش برای بررسی'}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
