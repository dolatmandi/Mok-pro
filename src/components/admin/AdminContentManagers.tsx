import { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Plus,
  Trash2,
} from 'lucide-react';
import type {
  CmsState,
  FaqItem,
  Locale,
  NavItem,
  NewsItem,
  StaticPage,
} from '../../types/cms';
import { makeId, slugify, t } from '../../lib/utils';
import { LocalizedField, MediaPickerModal, RichTextEditor } from './AdminShared';
import { SafeImage } from '../shared/MokBrandMark';

export function PageManagerModule({
  draft,
  locale,
  onUpdateDraft,
  onUploadMedia,
}: {
  draft: CmsState;
  locale: Locale;
  onUpdateDraft: (next: CmsState) => void;
  onUploadMedia: (files: File[], folder: string) => Promise<void>;
}) {
  const [selectedSlug, setSelectedSlug] = useState<StaticPage['slug']>('about');
  const [pickerOpen, setPickerOpen] = useState(false);

  const page = draft.pages.find((p) => p.slug === selectedSlug) || draft.pages[0];

  const updatePage = (patch: Partial<StaticPage>) => {
    onUpdateDraft({
      ...draft,
      pages: draft.pages.map((p) =>
        p.slug === page.slug ? { ...p, ...patch, updatedAt: new Date().toISOString() } : p
      ),
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold tracking-tight">
          {locale === 'fa' ? 'مدیریت متن‌ها و صفحات' : 'Page & Text Manager'}
        </h2>
        <p className="text-xs text-slate-500 mt-1">
          {locale === 'fa'
            ? 'ویرایش محتوای فارسی و انگلیسی تمامی صفحات ثابت با ویرایشگر بلوکی امن.'
            : 'Edit bilingual headings, paragraphs, lists, links, and images for every static page.'}
        </p>
      </div>

      <div className="flex flex-wrap gap-1.5 p-1 rounded-lg bg-slate-100 dark:bg-slate-800 w-fit">
        {draft.pages.map((p) => (
          <button
            key={p.slug}
            type="button"
            onClick={() => setSelectedSlug(p.slug)}
            className={`px-3.5 py-2 rounded-md text-xs font-medium cursor-pointer ${
              selectedSlug === p.slug ? 'bg-white dark:bg-slate-900 shadow-sm' : 'text-slate-500'
            }`}
          >
            {t(p.title, locale)}
          </button>
        ))}
      </div>

      <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-5">
        <LocalizedField
          label={locale === 'fa' ? 'عنوان صفحه' : 'Page Title'}
          value={page.title}
          onChange={(next) => updatePage({ title: next })}
        />
        <LocalizedField
          label={locale === 'fa' ? 'زیرعنوان' : 'Subtitle'}
          value={page.subtitle}
          multiline
          rows={2}
          onChange={(next) => updatePage({ subtitle: next })}
        />
        <LocalizedField
          label={locale === 'fa' ? 'توضیحات متای SEO' : 'Meta Description'}
          value={page.metaDescription}
          multiline
          rows={2}
          onChange={(next) => updatePage({ metaDescription: next })}
        />

        <div className="space-y-2">
          <p className="text-xs font-medium text-slate-500">
            {locale === 'fa' ? 'تصویر شاخص صفحه (اختیاری)' : 'Page Hero Image (optional)'}
          </p>
          <div className="flex items-center gap-3">
            {page.heroImage && (
              <SafeImage src={page.heroImage} alt="hero" className="w-32 h-20 object-cover rounded-lg border border-slate-200" />
            )}
            <button
              type="button"
              onClick={() => setPickerOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs cursor-pointer"
            >
              <ImageIcon className="w-3.5 h-3.5" />
              <span>{locale === 'fa' ? 'انتخاب تصویر' : 'Select Image'}</span>
            </button>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2">
          <h3 className="text-sm font-semibold">
            {locale === 'fa' ? 'محتوای اصلی صفحه (ویرایشگر متنی)' : 'Page Body Editor'}
          </h3>
          <RichTextEditor
            blocks={page.blocks}
            locale={locale}
            media={draft.media}
            onUploadMedia={onUploadMedia}
            onChange={(nextBlocks) => updatePage({ blocks: nextBlocks })}
          />
        </div>
      </div>

      <MediaPickerModal
        open={pickerOpen}
        media={draft.media}
        locale={locale}
        onClose={() => setPickerOpen(false)}
        onUploadFiles={onUploadMedia}
        onSelect={(item) => updatePage({ heroImage: item.url })}
      />
    </div>
  );
}

export function NewsManagerModule({
  draft,
  locale,
  onUpdateDraft,
  onUploadMedia,
}: {
  draft: CmsState;
  locale: Locale;
  onUpdateDraft: (next: CmsState) => void;
  onUploadMedia: (files: File[], folder: string) => Promise<void>;
}) {
  const [selectedId, setSelectedId] = useState<string | null>(draft.news[0]?.id || null);
  const [pickerOpen, setPickerOpen] = useState(false);

  const selected = draft.news.find((n) => n.id === selectedId) || null;

  const addArticle = () => {
    const newItem: NewsItem = {
      id: makeId('news'),
      slug: `article-${Date.now()}`,
      title: { fa: 'خبر یا اطلاعیه جدید', en: 'New Announcement' },
      excerpt: { fa: '', en: '' },
      category: { fa: 'اطلاعیه', en: 'Announcement' },
      featuredImage: draft.media[0]?.url || '',
      author: 'MOK Team',
      publishedAt: new Date().toISOString().slice(0, 10),
      status: 'draft',
      blocks: [
        { id: makeId('blk'), type: 'paragraph', text: { fa: '', en: '' }, align: 'start', spacing: 'normal' },
      ],
    };
    onUpdateDraft({ ...draft, news: [newItem, ...draft.news] });
    setSelectedId(newItem.id);
  };

  const updateSelected = (patch: Partial<NewsItem>) => {
    if (!selected) return;
    onUpdateDraft({
      ...draft,
      news: draft.news.map((n) => (n.id === selected.id ? { ...n, ...patch } : n)),
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight">
            {locale === 'fa' ? 'مدیریت اخبار و اطلاعیه‌ها' : 'News Manager'}
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            {locale === 'fa'
              ? 'نگارش پیش‌نویس، انتخاب تصویر شاخص و انتشار مستقیم مقالات دوزبانه.'
              : 'Draft, illustrate, categorize, and publish bilingual announcements.'}
          </p>
        </div>
        <button
          type="button"
          onClick={addArticle}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-[#B88E38] text-[#0B172A] cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{locale === 'fa' ? 'افزودن خبر جدید' : 'Add Article'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-4 space-y-2.5">
          {draft.news.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => setSelectedId(n.id)}
              className={`w-full p-3.5 rounded-xl border text-start bg-white dark:bg-slate-900 cursor-pointer ${
                selectedId === n.id ? 'border-[#B88E38]' : 'border-slate-200 dark:border-slate-800'
              }`}
            >
              <p className="text-sm font-semibold line-clamp-1">{t(n.title, locale)}</p>
              <p className="text-[11px] text-slate-500 mt-1 tabular-nums">
                {n.status === 'published' ? (locale === 'fa' ? 'منتشرشده' : 'Published') : locale === 'fa' ? 'پیش‌نویس' : 'Draft'} · {n.publishedAt}
              </p>
            </button>
          ))}
        </div>

        <div className="lg:col-span-8 p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
          {!selected ? (
            <p className="text-sm text-slate-500 text-center py-10">
              {locale === 'fa' ? 'مطلبی انتخاب نشده است.' : 'Select an article to edit.'}
            </p>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
                <select
                  value={selected.status}
                  onChange={(e) => updateSelected({ status: e.target.value as 'draft' | 'published' })}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                >
                  <option value="draft">{locale === 'fa' ? 'پیش‌نویس' : 'Draft'}</option>
                  <option value="published">{locale === 'fa' ? 'منتشرشده' : 'Published'}</option>
                </select>
                <button
                  type="button"
                  onClick={() => {
                    onUpdateDraft({ ...draft, news: draft.news.filter((x) => x.id !== selected.id) });
                    setSelectedId(null);
                  }}
                  className="inline-flex items-center gap-1 text-xs text-red-600 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{locale === 'fa' ? 'حذف مقاله' : 'Delete'}</span>
                </button>
              </div>

              <LocalizedField
                label={locale === 'fa' ? 'عنوان خبر' : 'Article Title'}
                value={selected.title}
                onChange={(next) =>
                  updateSelected({
                    title: next,
                    slug: selected.slug.startsWith('article-') && next.en ? slugify(next.en) : selected.slug,
                  })
                }
              />
              <LocalizedField
                label={locale === 'fa' ? 'چکیده کوتاه' : 'Excerpt'}
                value={selected.excerpt}
                multiline
                rows={2}
                onChange={(next) => updateSelected({ excerpt: next })}
              />
              <LocalizedField
                label={locale === 'fa' ? 'دسته‌بندی' : 'Category'}
                value={selected.category}
                onChange={(next) => updateSelected({ category: next })}
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <label className="text-xs space-y-1 block">
                  <span className="text-slate-500">Slug</span>
                  <input
                    type="text"
                    dir="ltr"
                    value={selected.slug}
                    onChange={(e) => updateSelected({ slug: slugify(e.target.value) })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent font-mono-tabular"
                  />
                </label>
                <label className="text-xs space-y-1 block">
                  <span className="text-slate-500">{locale === 'fa' ? 'تاریخ انتشار' : 'Date'}</span>
                  <input
                    type="date"
                    dir="ltr"
                    value={selected.publishedAt}
                    onChange={(e) => updateSelected({ publishedAt: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent font-mono-tabular"
                  />
                </label>
                <label className="text-xs space-y-1 block">
                  <span className="text-slate-500">{locale === 'fa' ? 'زمان‌بندی انتشار (اختیاری)' : 'Schedule Publish (optional)'}</span>
                  <input
                    type="datetime-local"
                    dir="ltr"
                    value={selected.scheduledAt ? selected.scheduledAt.slice(0, 16) : ''}
                    onChange={(e) =>
                      updateSelected({
                        scheduledAt: e.target.value ? new Date(e.target.value).toISOString() : undefined,
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent font-mono-tabular"
                  />
                </label>
                <label className="text-xs space-y-1 block">
                  <span className="text-slate-500">{locale === 'fa' ? 'نویسنده' : 'Author'}</span>
                  <input
                    type="text"
                    value={selected.author}
                    onChange={(e) => updateSelected({ author: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent"
                  />
                </label>
              </div>
              <div className="flex items-center gap-3">
                {selected.featuredImage && (
                  <SafeImage src={selected.featuredImage} alt="cover" className="w-28 h-20 object-cover rounded-lg border border-slate-200" />
                )}
                <button
                  type="button"
                  onClick={() => setPickerOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs cursor-pointer"
                >
                  <ImageIcon className="w-3.5 h-3.5" />
                  <span>{locale === 'fa' ? 'انتخاب تصویر شاخص' : 'Choose Featured Image'}</span>
                </button>
              </div>
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                <RichTextEditor
                  blocks={selected.blocks}
                  locale={locale}
                  media={draft.media}
                  onUploadMedia={onUploadMedia}
                  onChange={(nextBlocks) => updateSelected({ blocks: nextBlocks })}
                />
              </div>
            </>
          )}
        </div>
      </div>

      <MediaPickerModal
        open={pickerOpen}
        media={draft.media}
        locale={locale}
        onClose={() => setPickerOpen(false)}
        onUploadFiles={onUploadMedia}
        onSelect={(item) => updateSelected({ featuredImage: item.url })}
      />
    </div>
  );
}

export function FaqManagerModule({
  draft,
  locale,
  onUpdateDraft,
}: {
  draft: CmsState;
  locale: Locale;
  onUpdateDraft: (next: CmsState) => void;
}) {
  const faqs = [...draft.faqs].sort((a, b) => a.order - b.order);

  const commit = (next: FaqItem[]) => {
    onUpdateDraft({ ...draft, faqs: next.map((f, i) => ({ ...f, order: i })) });
  };

  const addFaq = () => {
    commit([
      ...faqs,
      {
        id: makeId('faq'),
        question: { fa: 'پرسش جدید', en: 'New Question' },
        answer: { fa: 'پاسخ را اینجا بنویسید.', en: 'Write the answer here.' },
        category: { fa: 'عمومی', en: 'General' },
        order: faqs.length,
        status: 'published',
      },
    ]);
  };

  const move = (idx: number, delta: number) => {
    const target = idx + delta;
    if (target < 0 || target >= faqs.length) return;
    const copy = [...faqs];
    const [item] = copy.splice(idx, 1);
    copy.splice(target, 0, item);
    commit(copy);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight">
            {locale === 'fa' ? 'مدیریت پرسش‌های متداول (FAQ)' : 'FAQ Manager'}
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            {locale === 'fa' ? 'افزودن، ویرایش، دسته‌بندی و مرتب‌سازی سوالات متداول.' : 'Add, edit, categorize, publish, and reorder FAQ entries.'}
          </p>
        </div>
        <button
          type="button"
          onClick={addFaq}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-[#B88E38] text-[#0B172A] cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{locale === 'fa' ? 'افزودن سوال' : 'Add Question'}</span>
        </button>
      </div>

      <div className="space-y-4">
        {faqs.map((faq, idx) => (
          <div key={faq.id} className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3">
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
              <select
                value={faq.status}
                onChange={(e) =>
                  commit(faqs.map((f) => (f.id === faq.id ? { ...f, status: e.target.value as 'draft' | 'published' } : f)))
                }
                className="px-2.5 py-1 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
              >
                <option value="published">{locale === 'fa' ? 'منتشرشده' : 'Published'}</option>
                <option value="draft">{locale === 'fa' ? 'پیش‌نویس' : 'Draft'}</option>
              </select>
              <div className="flex items-center gap-1">
                <button type="button" onClick={() => move(idx, -1)} className="p-1.5 text-slate-400 hover:text-slate-700 cursor-pointer">
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button type="button" onClick={() => move(idx, 1)} className="p-1.5 text-slate-400 hover:text-slate-700 cursor-pointer">
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <button type="button" onClick={() => commit(faqs.filter((f) => f.id !== faq.id))} className="p-1.5 text-red-500 cursor-pointer">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            <LocalizedField
              label={locale === 'fa' ? 'دسته‌بندی' : 'Category'}
              value={faq.category}
              onChange={(next) => commit(faqs.map((f) => (f.id === faq.id ? { ...f, category: next } : f)))}
            />
            <LocalizedField
              label={locale === 'fa' ? 'پرسش' : 'Question'}
              value={faq.question}
              onChange={(next) => commit(faqs.map((f) => (f.id === faq.id ? { ...f, question: next } : f)))}
            />
            <LocalizedField
              label={locale === 'fa' ? 'پاسخ' : 'Answer'}
              value={faq.answer}
              multiline
              rows={2}
              onChange={(next) => commit(faqs.map((f) => (f.id === faq.id ? { ...f, answer: next } : f)))}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

export function NavigationManagerModule({
  draft,
  locale,
  onUpdateDraft,
}: {
  draft: CmsState;
  locale: Locale;
  onUpdateDraft: (next: CmsState) => void;
}) {
  const nav = [...draft.navigation].sort((a, b) => a.order - b.order);

  const commit = (next: NavItem[]) => {
    onUpdateDraft({ ...draft, navigation: next.map((n, i) => ({ ...n, order: i })) });
  };

  const addItem = () => {
    commit([
      ...nav,
      {
        id: makeId('nav'),
        label: { fa: 'لینک جدید', en: 'New Link' },
        href: '/about',
        isExternal: false,
        hidden: false,
        order: nav.length,
        children: [],
      },
    ]);
  };

  const move = (idx: number, delta: number) => {
    const target = idx + delta;
    if (target < 0 || target >= nav.length) return;
    const copy = [...nav];
    const [item] = copy.splice(idx, 1);
    copy.splice(target, 0, item);
    commit(copy);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight">
            {locale === 'fa' ? 'مدیریت منو و ناوبری' : 'Navigation Manager'}
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            {locale === 'fa'
              ? 'مدیریت آیتم‌های منوی بالا، زیرمنوهای کشویی، لینک‌های خارجی و ترتیب نمایش.'
              : 'Configure header links, dropdown sub-menus, external URLs, visibility, and order.'}
          </p>
        </div>
        <button
          type="button"
          onClick={addItem}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-[#B88E38] text-[#0B172A] cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{locale === 'fa' ? 'افزودن آیتم منو' : 'Add Menu Item'}</span>
        </button>
      </div>

      <div className="space-y-4">
        {nav.map((item, idx) => (
          <div key={item.id} className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3">
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-3 text-xs">
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={item.isExternal}
                    onChange={(e) =>
                      commit(nav.map((n) => (n.id === item.id ? { ...n, isExternal: e.target.checked } : n)))
                    }
                  />
                  <span>{locale === 'fa' ? 'لینک خارجی' : 'External link'}</span>
                </label>
              </div>
              <div className="flex items-center gap-1">
                <button type="button" onClick={() => move(idx, -1)} className="p-1.5 text-slate-400 cursor-pointer">
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button type="button" onClick={() => move(idx, 1)} className="p-1.5 text-slate-400 cursor-pointer">
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => commit(nav.map((n) => (n.id === item.id ? { ...n, hidden: !n.hidden } : n)))}
                  className="p-1.5 text-slate-400 cursor-pointer"
                >
                  {item.hidden ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
                <button type="button" onClick={() => commit(nav.filter((n) => n.id !== item.id))} className="p-1.5 text-red-500 cursor-pointer">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <LocalizedField
              label={locale === 'fa' ? 'عنوان منو' : 'Menu Label'}
              value={item.label}
              onChange={(next) => commit(nav.map((n) => (n.id === item.id ? { ...n, label: next } : n)))}
            />
            <label className="block space-y-1 text-xs">
              <span className="text-slate-500">URL / Route</span>
              <input
                type="text"
                dir="ltr"
                value={item.href}
                onChange={(e) => commit(nav.map((n) => (n.id === item.id ? { ...n, href: e.target.value } : n)))}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent font-mono-tabular"
              />
            </label>

            {/* Dropdown children */}
            <div className="pt-2 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500">{locale === 'fa' ? 'زیرمنوهای کشویی' : 'Dropdown Sub-items'}</span>
                <button
                  type="button"
                  onClick={() =>
                    commit(
                      nav.map((n) =>
                        n.id === item.id
                          ? {
                              ...n,
                              children: [
                                ...(n.children || []),
                                { id: makeId('sub'), label: { fa: 'زیرمنو', en: 'Sub Item' }, href: '/faq', isExternal: false },
                              ],
                            }
                          : n
                      )
                    )
                  }
                  className="text-xs text-[#B88E38] cursor-pointer"
                >
                  + {locale === 'fa' ? 'افزودن زیرمنو' : 'Add Sub-item'}
                </button>
              </div>
              {(item.children || []).map((child) => (
                <div key={child.id} className="grid grid-cols-1 md:grid-cols-12 gap-2 items-center p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/60">
                  <div className="md:col-span-4">
                    <input
                      type="text"
                      dir="rtl"
                      value={child.label.fa}
                      placeholder="فارسی"
                      onChange={(e) =>
                        commit(
                          nav.map((n) =>
                            n.id === item.id
                              ? {
                                  ...n,
                                  children: (n.children || []).map((c) =>
                                    c.id === child.id ? { ...c, label: { ...c.label, fa: e.target.value } } : c
                                  ),
                                }
                              : n
                          )
                        )
                      }
                      className="w-full px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                    />
                  </div>
                  <div className="md:col-span-3">
                    <input
                      type="text"
                      dir="ltr"
                      value={child.label.en}
                      placeholder="English"
                      onChange={(e) =>
                        commit(
                          nav.map((n) =>
                            n.id === item.id
                              ? {
                                  ...n,
                                  children: (n.children || []).map((c) =>
                                    c.id === child.id ? { ...c, label: { ...c.label, en: e.target.value } } : c
                                  ),
                                }
                              : n
                          )
                        )
                      }
                      className="w-full px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                    />
                  </div>
                  <div className="md:col-span-4">
                    <input
                      type="text"
                      dir="ltr"
                      value={child.href}
                      onChange={(e) =>
                        commit(
                          nav.map((n) =>
                            n.id === item.id
                              ? {
                                  ...n,
                                  children: (n.children || []).map((c) =>
                                    c.id === child.id ? { ...c, href: e.target.value } : c
                                  ),
                                }
                              : n
                          )
                        )
                      }
                      className="w-full px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-mono-tabular"
                    />
                  </div>
                  <div className="md:col-span-1 text-end">
                    <button
                      type="button"
                      onClick={() =>
                        commit(
                          nav.map((n) =>
                            n.id === item.id
                              ? { ...n, children: (n.children || []).filter((c) => c.id !== child.id) }
                              : n
                          )
                        )
                      }
                      className="p-1.5 text-red-500 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function FooterManagerModule({
  draft,
  locale,
  onUpdateDraft,
  onUploadMedia,
}: {
  draft: CmsState;
  locale: Locale;
  onUpdateDraft: (next: CmsState) => void;
  onUploadMedia: (files: File[], folder: string) => Promise<void>;
}) {
  const [logoPickerOpen, setLogoPickerOpen] = useState(false);
  const f = draft.footer;

  const updateFooter = (patch: Partial<CmsState['footer']>) => {
    onUpdateDraft({ ...draft, footer: { ...f, ...patch } });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold tracking-tight">
          {locale === 'fa' ? 'مدیریت فوتر' : 'Footer Manager'}
        </h2>
        <p className="text-xs text-slate-500 mt-1">
          {locale === 'fa'
            ? 'سفارشی‌سازی لوگو، توضیحات، شبکه‌های اجتماعی، اطلاعات تماس، کپی‌رایت و رنگ‌های فوتر.'
            : 'Customize footer branding, contact details, social links, copyright text, and colors.'}
        </p>
      </div>

      <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
          <label className="text-xs space-y-1 block">
            <span className="text-slate-500">{locale === 'fa' ? 'عنوان برند فوتر' : 'Brand Title'}</span>
            <input
              type="text"
              value={f.brandTitle}
              onChange={(e) => updateFooter({ brandTitle: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent text-sm"
            />
          </label>
          <label className="text-xs space-y-1 block">
            <span className="text-slate-500">{locale === 'fa' ? 'رنگ پس‌زمینه فوتر' : 'Background Color'}</span>
            <input
              type="color"
              value={f.bgColor || '#091221'}
              onChange={(e) => updateFooter({ bgColor: e.target.value })}
              className="w-full h-9 rounded-lg border border-slate-200 cursor-pointer"
            />
          </label>
          <label className="text-xs space-y-1 block">
            <span className="text-slate-500">{locale === 'fa' ? 'رنگ متن فوتر' : 'Text Color'}</span>
            <input
              type="color"
              value={f.textColor || '#E2E8F0'}
              onChange={(e) => updateFooter({ textColor: e.target.value })}
              className="w-full h-9 rounded-lg border border-slate-200 cursor-pointer"
            />
          </label>
        </div>

        <button
          type="button"
          onClick={() => setLogoPickerOpen(true)}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs cursor-pointer"
        >
          <ImageIcon className="w-3.5 h-3.5" />
          <span>{locale === 'fa' ? 'انتخاب لوگوی فوتر' : 'Select Footer Logo'}</span>
        </button>

        <LocalizedField
          label={locale === 'fa' ? 'توضیحات فوتر' : 'Footer Description'}
          value={f.description}
          multiline
          rows={2}
          onChange={(next) => updateFooter({ description: next })}
        />
        <LocalizedField
          label={locale === 'fa' ? 'متن کپی‌رایت' : 'Copyright Text'}
          value={f.copyright}
          onChange={(next) => updateFooter({ copyright: next })}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="text-xs space-y-1 block">
            <span className="text-slate-500">{locale === 'fa' ? 'ایمیل تماس' : 'Contact Email'}</span>
            <input
              type="email"
              dir="ltr"
              value={f.contactEmail}
              onChange={(e) => updateFooter({ contactEmail: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent text-sm"
            />
          </label>
          <label className="text-xs space-y-1 block">
            <span className="text-slate-500">{locale === 'fa' ? 'تلفن' : 'Phone'}</span>
            <input
              type="text"
              dir="ltr"
              value={f.contactPhone}
              onChange={(e) => updateFooter({ contactPhone: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent text-sm font-mono-tabular"
            />
          </label>
        </div>

        <LocalizedField
          label={locale === 'fa' ? 'نشانی' : 'Address'}
          value={f.contactAddress}
          onChange={(next) => updateFooter({ contactAddress: next })}
        />

        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold">{locale === 'fa' ? 'لینک شبکه‌های اجتماعی' : 'Social Links'}</h3>
            <button
              type="button"
              onClick={() =>
                updateFooter({
                  socialLinks: [...f.socialLinks, { id: makeId('soc'), platform: 'custom', label: 'Website', url: 'https://' }],
                })
              }
              className="text-xs text-[#B88E38] cursor-pointer"
            >
              + {locale === 'fa' ? 'افزودن' : 'Add Link'}
            </button>
          </div>
          {f.socialLinks.map((soc) => (
            <div key={soc.id} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
              <input
                type="text"
                value={soc.label}
                onChange={(e) =>
                  updateFooter({
                    socialLinks: f.socialLinks.map((s) => (s.id === soc.id ? { ...s, label: e.target.value } : s)),
                  })
                }
                className="sm:col-span-4 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent text-xs"
              />
              <input
                type="url"
                dir="ltr"
                value={soc.url}
                onChange={(e) =>
                  updateFooter({
                    socialLinks: f.socialLinks.map((s) => (s.id === soc.id ? { ...s, url: e.target.value } : s)),
                  })
                }
                className="sm:col-span-7 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent text-xs font-mono-tabular"
              />
              <button
                type="button"
                onClick={() => updateFooter({ socialLinks: f.socialLinks.filter((s) => s.id !== soc.id) })}
                className="sm:col-span-1 p-2 text-red-500 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      <MediaPickerModal
        open={logoPickerOpen}
        media={draft.media}
        locale={locale}
        onClose={() => setLogoPickerOpen(false)}
        onUploadFiles={onUploadMedia}
        onSelect={(item) => updateFooter({ logoUrl: item.url })}
      />
    </div>
  );
}
