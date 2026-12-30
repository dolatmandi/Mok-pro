import { useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  FilePlus2,
  LayoutList,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import type {
  AdminDashboardPayload,
  AiTaskType,
  CmsState,
  Locale,
  NewsItem,
} from '../../types/cms';
import { api } from '../../lib/api';
import { makeId, slugify, t } from '../../lib/utils';

const AI_TASKS: {
  id: AiTaskType;
  labelFa: string;
  labelEn: string;
  hintFa: string;
  hintEn: string;
}[] = [
  {
    id: 'generate_copy',
    labelFa: 'تولید متن وب‌سایت',
    labelEn: 'Generate Website Copy',
    hintFa: 'موضوع بخش یا صفحه را بنویسید (مثلاً معرفی قابلیت تمرین ریتم در اپلیکیشن MOK).',
    hintEn: 'Describe the section or message you want written for MOK.',
  },
  {
    id: 'rewrite',
    labelFa: 'بازنویسی و بهبود متن',
    labelEn: 'Rewrite & Improve',
    hintFa: 'متن فعلی را در کادر زمینه یا درخواست قرار دهید تا حرفه‌ای‌تر و روان‌تر بازنویسی شود.',
    hintEn: 'Paste existing text to tighten tone, clarity, and rhythm.',
  },
  {
    id: 'headlines',
    labelFa: 'پیشنهاد تیترهای حرفه‌ای',
    labelEn: 'Suggest Headlines',
    hintFa: 'موضوع صفحه یا کمپین را بنویسید تا ۵ تیتر کوتاه و تاثیرگذار پیشنهاد شود.',
    hintEn: 'Describe your page or campaign to get 5 concise headline options.',
  },
  {
    id: 'seo_meta',
    labelFa: 'عنوان و توضیحات سئو',
    labelEn: 'SEO Title & Meta',
    hintFa: 'صفحه مورد نظر را توضیح دهید تا عنوان (۵۰–۶۰ کاراکتر) و توضیح متا (۱۳۰–۱۵۵ کاراکتر) تولید شود.',
    hintEn: 'Describe the target page for an SEO title and meta description.',
  },
  {
    id: 'faq_suggestions',
    labelFa: 'پیشنهاد سوالات متداول',
    labelEn: 'FAQ Suggestions',
    hintFa: 'موضوع (مثلاً نصب APK یا پخش ویدیو) را بنویسید تا پرسش و پاسخ‌های پیشنهادی ساخته شود.',
    hintEn: 'Enter a topic (e.g., APK installation or accounts) to draft Q&A pairs.',
  },
  {
    id: 'draft_news',
    labelFa: 'پیش‌نویس خبر و اطلاعیه',
    labelEn: 'Draft News Article',
    hintFa: 'نکات اصلی انتشار یا رویداد را بنویسید تا یک پیش‌نویس کامل مقاله ایجاد شود.',
    hintEn: 'Provide release notes or key facts to draft an announcement article.',
  },
  {
    id: 'alt_text',
    labelFa: 'متن جایگزین تصویر (Alt)',
    labelEn: 'Image Alt Text',
    hintFa: 'صحنه تصویر را کوتاه شرح دهید تا متن Alt دقیق و دسترس‌پذیر پیشنهاد شود.',
    hintEn: 'Briefly describe the image to generate accessible alt text.',
  },
  {
    id: 'translate',
    labelFa: 'ترجمه فارسی / انگلیسی',
    labelEn: 'Translate FA ↔ EN',
    hintFa: 'متن را وارد کنید و زبان خروجی را انتخاب نمایید تا به زبان مقابل ترجمه شود.',
    hintEn: 'Paste text and select the target output language.',
  },
  {
    id: 'homepage_audit',
    labelFa: 'بررسی و بهبود صفحه اصلی',
    labelEn: 'Homepage Audit',
    hintFa: 'برای بررسی ساختار فعلی صفحه اصلی، دکمه «بارگذاری خلاصه صفحه اصلی» را بزنید.',
    hintEn: 'Click "Load Homepage Summary" to inspect your active home sections.',
  },
  {
    id: 'explain_cms',
    labelFa: 'راهنمای امکانات پنل مدیریت',
    labelEn: 'Explain CMS Feature',
    hintFa: 'درباره هر بخش از پنل مدیریت (مثل نسخه‌ها، قالب یا بکاپ) سوال بپرسید.',
    hintEn: 'Ask how any section of the MOK CMS works.',
  },
];

export function AdminAiAssistant({
  payload,
  draft,
  locale,
  onUpdateDraft,
  onNotify,
}: {
  payload: AdminDashboardPayload;
  draft: CmsState;
  locale: Locale;
  onUpdateDraft: (next: CmsState) => void;
  onNotify: (msg: string, isError?: boolean) => void;
}) {
  const [task, setTask] = useState<AiTaskType>('generate_copy');
  const [outputLocale, setOutputLocale] = useState<Locale>(locale);
  const [prompt, setPrompt] = useState('');
  const [context, setContext] = useState('');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const selectedTask = AI_TASKS.find((item) => item.id === task) || AI_TASKS[0];

  const loadHomepageSummary = () => {
    const lines = [...draft.homeSections]
      .sort((a, b) => a.order - b.order)
      .map((sec, idx) => {
        const vis = sec.hidden ? 'hidden' : 'visible';
        return `${idx + 1}. [${sec.type} | ${vis} | layout=${sec.layout}] FA="${sec.title.fa}" / EN="${sec.title.en}" | Subtitle="${t(sec.subtitle, outputLocale)}"`;
      });
    const summary = [
      `Site: ${draft.settings.siteName} (${draft.settings.domain})`,
      `SEO Title FA: "${draft.seo.siteTitle.fa}" | EN: "${draft.seo.siteTitle.en}"`,
      `Total sections: ${draft.homeSections.length}`,
      ...lines,
    ].join('\n');
    setContext(summary);
    setTask('homepage_audit');
    if (!prompt.trim()) {
      setPrompt(
        outputLocale === 'fa'
          ? 'چیدمان، تیترها و خوانایی صفحه اصلی MOK را بررسی کن و ۵ پیشنهاد کاربردی برای بهبود آن ارائه بده.'
          : 'Review the structure, headlines, and clarity of the MOK homepage and suggest 5 practical improvements.'
      );
    }
  };

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      setError(
        locale === 'fa'
          ? 'لطفاً ابتدا درخواست خود را وارد کنید.'
          : 'Please enter a prompt before generating.'
      );
      return;
    }
    setError('');
    setLoading(true);
    try {
      const res = await api.aiAssist({
        task,
        prompt: prompt.trim(),
        context: context.trim() || undefined,
        locale: outputLocale,
      });
      setResult(res.result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'AI request failed');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      onNotify(locale === 'fa' ? 'امکان کپی در کلیپ‌بورد وجود نداشت.' : 'Unable to copy to clipboard.', true);
    }
  };

  const handleApplyAsDraftNews = () => {
    if (!result.trim()) return;
    const paragraphs = result
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter(Boolean);
    const headingCandidate = paragraphs[0]?.replace(/^#+\s*/, '').slice(0, 90) || (outputLocale === 'fa' ? 'پیش‌نویس خبر پیشنهادی' : 'Draft Announcement');
    const bodyParagraphs = paragraphs.length > 1 ? paragraphs.slice(1) : paragraphs;

    const newArticle: NewsItem = {
      id: makeId('news'),
      slug: `${slugify(headingCandidate) || 'ai-draft'}-${Date.now().toString().slice(-4)}`,
      title: {
        fa: outputLocale === 'fa' ? headingCandidate : 'پیش‌نویس خبر جدید',
        en: outputLocale === 'en' ? headingCandidate : 'New Draft Article',
      },
      excerpt: {
        fa: outputLocale === 'fa' ? (bodyParagraphs[0] || '').slice(0, 180) : '',
        en: outputLocale === 'en' ? (bodyParagraphs[0] || '').slice(0, 180) : '',
      },
      category: { fa: 'اطلاعیه', en: 'Announcement' },
      featuredImage: draft.media.find((m) => !m.fileType || m.fileType === 'image')?.url || '',
      author: 'MOK Editorial',
      publishedAt: new Date().toISOString().slice(0, 10),
      status: 'draft',
      blocks: bodyParagraphs.map((text) => ({
        id: makeId('blk'),
        type: 'paragraph' as const,
        text: {
          fa: outputLocale === 'fa' ? text : '',
          en: outputLocale === 'en' ? text : '',
        },
        align: 'start' as const,
        spacing: 'normal' as const,
      })),
    };

    onUpdateDraft({
      ...draft,
      news: [newArticle, ...draft.news],
    });
    onNotify(
      locale === 'fa'
        ? 'پیشنهاد به عنوان «پیش‌نویس» در بخش اخبار ذخیره شد. قبل از انتشار آن را بازبینی کنید.'
        : 'Saved as a Draft article in News Manager. Please review and approve before publishing.'
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#B88E38]" />
            <span>{locale === 'fa' ? 'دستیار هوشمند محتوا (AI)' : 'AI Website Assistant'}</span>
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            {locale === 'fa'
              ? 'ابزار پیشنهادی برای نگارش، ترجمه، سئو، سوالات متداول و بررسی صفحه اصلی.'
              : 'Proposal-only editorial assistant for copywriting, translation, SEO metadata, FAQs, and homepage audits.'}
          </p>
        </div>

        <button
          type="button"
          onClick={loadHomepageSummary}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium hover:border-[#B88E38] cursor-pointer"
        >
          <LayoutList className="w-3.5 h-3.5" />
          <span>{locale === 'fa' ? 'بارگذاری خلاصه صفحه اصلی' : 'Load Homepage Summary'}</span>
        </button>
      </div>

      {/* Proposal-only governance notice */}
      <div className="p-4 rounded-xl border border-[#B88E38]/40 bg-[#B88E38]/10 flex items-start gap-3 text-xs">
        <ShieldCheck className="w-4 h-4 text-[#B88E38] shrink-0 mt-0.5" />
        <p className="leading-6 text-slate-700 dark:text-slate-200">
          {locale === 'fa'
            ? 'حالت صرفاً پیشنهادی: دستیار هوش مصنوعی هرگز محتوا را منتشر نمی‌کند، داده‌ای را حذف نمی‌کند و تنظیمات حساس را بدون تأیید صریح مدیر تغییر نمی‌دهد.'
            : 'Proposal Only: The AI assistant never publishes content, deletes data, or modifies critical settings without explicit administrator approval.'}
        </p>
      </div>

      {!payload.aiConfigured && (
        <div className="p-4 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-100/80 dark:bg-slate-800/50 flex items-start gap-3 text-xs">
          <AlertCircle className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-semibold text-slate-800 dark:text-slate-100">
              {locale === 'fa'
                ? 'کلید هوش مصنوعی روی سرور تنظیم نشده است'
                : 'Server-side AI key is not configured'}
            </p>
            <p className="text-slate-600 dark:text-slate-300 leading-5">
              {locale === 'fa'
                ? 'برای فعال‌سازی دستیار هوش مصنوعی، متغیر محیطی GEMINI_API_KEY را در تنظیمات سرور تنظیم و سرویس را راه‌اندازی مجدد کنید. سایر بخش‌های CMS بدون نیاز به این کلید کاملاً فعال هستند.'
                : 'Set GEMINI_API_KEY in the server environment to enable live generation. All other CMS features continue working normally without it.'}
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block space-y-1 text-xs">
              <span className="text-slate-500">{locale === 'fa' ? 'نوع کار' : 'Task'}</span>
              <select
                value={task}
                onChange={(e) => setTask(e.target.value as AiTaskType)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
              >
                {AI_TASKS.map((item) => (
                  <option key={item.id} value={item.id}>
                    {locale === 'fa' ? item.labelFa : item.labelEn}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1 text-xs">
              <span className="text-slate-500">{locale === 'fa' ? 'زبان خروجی' : 'Output Language'}</span>
              <select
                value={outputLocale}
                onChange={(e) => setOutputLocale(e.target.value as Locale)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
              >
                <option value="fa">فارسی (Persian)</option>
                <option value="en">English</option>
              </select>
            </label>
          </div>

          <p className="text-[11px] text-slate-500 leading-5">
            {locale === 'fa' ? selectedTask.hintFa : selectedTask.hintEn}
          </p>

          <label className="block space-y-1 text-xs">
            <span className="text-slate-500">{locale === 'fa' ? 'درخواست شما' : 'Prompt'}</span>
            <textarea
              rows={4}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder={
                locale === 'fa'
                  ? 'مثلاً یک متن کوتاه و حرفه‌ای برای معرفی نسخه جدید اندروید MOK بنویس...'
                  : 'e.g., Write a concise introduction for the latest MOK Android release...'
              }
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent text-xs leading-6"
            />
          </label>

          <label className="block space-y-1 text-xs">
            <span className="text-slate-500">
              {locale === 'fa' ? 'متن زمینه یا پیش‌نویس فعلی (اختیاری)' : 'Context / Source Text (optional)'}
            </span>
            <textarea
              rows={4}
              value={context}
              onChange={(e) => setContext(e.target.value)}
              placeholder={
                locale === 'fa'
                  ? 'متنی که می‌خواهید بازنویسی، ترجمه یا بررسی شود...'
                  : 'Optional draft text, notes, or homepage structure summary...'
              }
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent text-xs leading-6"
            />
          </label>

          <button
            type="button"
            disabled={loading || !payload.aiConfigured}
            onClick={handleGenerate}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-lg text-xs font-semibold bg-[#B88E38] text-[#0B172A] hover:bg-[#C9A24B] disabled:opacity-50 cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>
              {loading
                ? locale === 'fa'
                  ? 'در حال تولید پیشنهاد...'
                  : 'Generating proposal...'
                : locale === 'fa'
                  ? 'تولید پیشنهاد'
                  : 'Generate Proposal'}
            </span>
          </button>

          {error && (
            <div className="p-3 rounded-lg border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/40 text-xs text-red-700 dark:text-red-200">
              {error}
            </div>
          )}
        </div>

        <div className="lg:col-span-7 p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
            <h3 className="text-sm font-semibold">
              {locale === 'fa' ? 'پیشنهاد تولیدشده' : 'Generated Proposal'}
            </h3>
            {result && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? (locale === 'fa' ? 'کپی شد' : 'Copied') : locale === 'fa' ? 'کپی متن' : 'Copy'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleApplyAsDraftNews}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0B172A] text-white text-xs font-medium cursor-pointer"
                >
                  <FilePlus2 className="w-3.5 h-3.5" />
                  <span>
                    {locale === 'fa' ? 'افزودن به پیش‌نویس اخبار' : 'Apply as Draft News Article'}
                  </span>
                </button>
              </div>
            )}
          </div>

          {!result ? (
            <div className="py-16 text-center text-xs text-slate-400">
              {locale === 'fa'
                ? 'خروجی پیشنهادی اینجا نمایش داده می‌شود و تا قبل از تأیید شما در سایت اعمال نخواهد شد.'
                : 'Generated suggestions appear here for review before anything is applied to your draft.'}
            </div>
          ) : (
            <pre
              dir={outputLocale === 'fa' ? 'rtl' : 'ltr'}
              className="whitespace-pre-wrap font-sans text-sm leading-7 text-slate-800 dark:text-slate-100 bg-slate-50 dark:bg-slate-950/60 p-4 rounded-lg border border-slate-200 dark:border-slate-800"
            >
              {result}
            </pre>
          )}
        </div>
      </div>
    </div>
  );
}
