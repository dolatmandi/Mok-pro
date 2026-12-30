import { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  GripVertical,
  Plus,
  Trash2,
} from 'lucide-react';
import type {
  CmsState,
  FaqItem,
  FooterLinkGroup,
  Locale,
  NavItem,
  NewsItem,
  StaticPage,
} from '../../types/cms';
import { makeId, slugify, t } from '../../lib/utils';
import { LocalizedField, RichTextEditor } from './AdminShared';
import { ImageReplaceControl, type DirectImageReplaceResult } from './ImageReplaceControl';

export function PageManagerModule({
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
  const orderedPages = [...draft.pages].sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
  const [selectedSlug, setSelectedSlug] = useState<string>(orderedPages[0]?.slug || 'about');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newSlug, setNewSlug] = useState('');
  const [newTitleFa, setNewTitleFa] = useState('');
  const [newTitleEn, setNewTitleEn] = useState('');
  const [newSubtitleFa, setNewSubtitleFa] = useState('');
  const [newSubtitleEn, setNewSubtitleEn] = useState('');
  const [newLayout, setNewLayout] = useState<'default' | 'wide' | 'split'>('default');
  const [createError, setCreateError] = useState('');

  const page = orderedPages.find((p) => p.slug === selectedSlug) || orderedPages[0];

  const commitPages = (nextList: StaticPage[]) => {
    onUpdateDraft({
      ...draft,
      pages: nextList.map((p, idx) => ({ ...p, order: idx })),
    });
  };

  const updatePage = (patch: Partial<StaticPage>) => {
    if (!page) return;
    commitPages(
      orderedPages.map((p) =>
        p.slug === page.slug ? { ...p, ...patch, updatedAt: new Date().toISOString() } : p
      )
    );
  };

  const movePage = (idx: number, delta: number) => {
    const target = idx + delta;
    if (target < 0 || target >= orderedPages.length) return;
    const copy = [...orderedPages];
    const [item] = copy.splice(idx, 1);
    copy.splice(target, 0, item);
    commitPages(copy);
  };

  const handleCreatePage = (e: React.FormEvent) => {
    e.preventDefault();
    setCreateError('');
    const normalizedSlug = slugify(newSlug || newTitleEn);
    if (!normalizedSlug || normalizedSlug.length < 2) {
      setCreateError(locale === 'fa' ? 'لطفاً یک اسلاگ معتبر انگلیسی وارد کنید.' : 'Please enter a valid URL slug.');
      return;
    }
    const reserved = new Set(['admin', 'api', 'download', 'videos', 'news', 'faq', 'contact', 'about', 'assets']);
    if (reserved.has(normalizedSlug) || orderedPages.some((p) => p.slug === normalizedSlug)) {
      setCreateError(
        locale === 'fa' ? 'این آدرس قبلاً ثبت شده یا رزرو است.' : 'This slug is already taken or reserved.'
      );
      return;
    }
    if (!newTitleFa.trim() && !newTitleEn.trim()) {
      setCreateError(locale === 'fa' ? 'عنوان صفحه الزامی است.' : 'Page title is required.');
      return;
    }
    const created: StaticPage = {
      slug: normalizedSlug,
      title: { fa: newTitleFa.trim() || newTitleEn.trim(), en: newTitleEn.trim() || newTitleFa.trim() },
      subtitle: { fa: newSubtitleFa.trim(), en: newSubtitleEn.trim() },
      metaDescription: { fa: newSubtitleFa.trim(), en: newSubtitleEn.trim() },
      seoTitle: { fa: newTitleFa.trim() || newTitleEn.trim(), en: newTitleEn.trim() || newTitleFa.trim() },
      keywords: { fa: '', en: '' },
      layout: newLayout,
      published: true,
      isCustom: true,
      order: orderedPages.length,
      imagePosition: 'center',
      blocks: [
        {
          id: makeId('blk'),
          type: 'paragraph',
          text: {
            fa: 'محتوای این صفحه جدید را با ویرایشگر زیر تکمیل کنید.',
            en: 'Add bilingual content for this new page using the block editor below.',
          },
          align: 'start',
          spacing: 'normal',
        },
      ],
      updatedAt: new Date().toISOString(),
    };
    commitPages([...orderedPages, created]);
    setSelectedSlug(created.slug);
    setShowCreateForm(false);
    setNewSlug('');
    setNewTitleFa('');
    setNewTitleEn('');
    setNewSubtitleFa('');
    setNewSubtitleEn('');
  };

  const handleDeletePage = (slug: string) => {
    const next = orderedPages.filter((p) => p.slug !== slug);
    commitPages(next);
    if (selectedSlug === slug) {
      setSelectedSlug(next[0]?.slug || 'about');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight">
            {locale === 'fa' ? 'مدیریت صفحات ثابت و سفارشی' : 'Custom Page Manager'}
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            {locale === 'fa'
              ? 'ایجاد صفحات جدید با آدرس اختصاصی، ویرایش محتوا و تنظیمات سئوی هر صفحه.'
              : 'Create custom dynamic routes, reorder pages, toggle publish status, and edit SEO and block content.'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowCreateForm((v) => !v)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-[#7138F5] text-white hover:bg-[#963BFF] cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{locale === 'fa' ? 'ایجاد صفحه جدید' : 'Create Custom Page'}</span>
        </button>
      </div>

      {showCreateForm && (
        <form onSubmit={handleCreatePage} className="p-5 mok-admin-card border-[#7138F5]/45 space-y-4">
          <h3 className="text-sm font-semibold text-[#7138F5] dark:text-[#BCA4FF]">
            {locale === 'fa' ? 'ساخت صفحه سفارشی جدید' : 'New Custom Page'}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <label className="text-xs space-y-1 block">
              <span className="text-slate-500">{locale === 'fa' ? 'عنوان فارسی' : 'Persian Title'}</span>
              <input
                type="text"
                dir="rtl"
                value={newTitleFa}
                onChange={(e) => setNewTitleFa(e.target.value)}
                className="mok-admin-input"
              />
            </label>
            <label className="text-xs space-y-1 block">
              <span className="text-slate-500">{locale === 'fa' ? 'عنوان انگلیسی' : 'English Title'}</span>
              <input
                type="text"
                dir="ltr"
                value={newTitleEn}
                onChange={(e) => {
                  setNewTitleEn(e.target.value);
                  if (!newSlug) setNewSlug(slugify(e.target.value));
                }}
                className="mok-admin-input"
              />
            </label>
            <label className="text-xs space-y-1 block">
              <span className="text-slate-500">{locale === 'fa' ? 'آدرس URL (اسلاگ)' : 'URL Slug'}</span>
              <input
                type="text"
                dir="ltr"
                placeholder="festivals"
                value={newSlug}
                onChange={(e) => setNewSlug(slugify(e.target.value))}
                className="mok-admin-input font-mono-tabular"
              />
            </label>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="text-xs space-y-1 block">
              <span className="text-slate-500">{locale === 'fa' ? 'زیرعنوان فارسی' : 'Subtitle (FA)'}</span>
              <input
                type="text"
                dir="rtl"
                value={newSubtitleFa}
                onChange={(e) => setNewSubtitleFa(e.target.value)}
                className="mok-admin-input"
              />
            </label>
            <label className="text-xs space-y-1 block">
              <span className="text-slate-500">{locale === 'fa' ? 'زیرعنوان انگلیسی' : 'Subtitle (EN)'}</span>
              <input
                type="text"
                dir="ltr"
                value={newSubtitleEn}
                onChange={(e) => setNewSubtitleEn(e.target.value)}
                className="mok-admin-input"
              />
            </label>
            <label className="text-xs space-y-1 block">
              <span className="text-slate-500">{locale === 'fa' ? 'چیدمان صفحه' : 'Layout'}</span>
              <select
                value={newLayout}
                onChange={(e) => setNewLayout(e.target.value as 'default' | 'wide' | 'split')}
                className="mok-admin-input"
              >
                <option value="default">Default</option>
                <option value="wide">Wide</option>
                <option value="split">Split</option>
              </select>
            </label>
          </div>
          {createError && <p className="text-xs text-rose-500">{createError}</p>}
          <div className="flex items-center gap-2">
            <button
              type="submit"
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#7138F5] text-white hover:bg-[#963BFF] cursor-pointer"
            >
              {locale === 'fa' ? 'افزودن صفحه' : 'Add Page'}
            </button>
            <button
              type="button"
              onClick={() => setShowCreateForm(false)}
              className="px-3 py-2 rounded-lg text-xs border border-slate-300 dark:border-[#BCA4FF]/25 cursor-pointer"
            >
              {locale === 'fa' ? 'انصراف' : 'Cancel'}
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-4 space-y-2.5">
          {orderedPages.map((p, idx) => {
            const isSelected = p.slug === page?.slug;
            const isPublished = p.published !== false;
            return (
              <div
                key={p.slug}
                onClick={() => setSelectedSlug(p.slug)}
                className={`p-3 rounded-xl border transition-colors cursor-pointer bg-white dark:bg-[#0B1230] ${
                  isSelected
                    ? 'border-[#7138F5] ring-1 ring-[#7138F5]/40'
                    : 'border-slate-200 dark:border-[#BCA4FF]/15 hover:border-[#BCA4FF]/35'
                } ${!isPublished ? 'opacity-65' : ''}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <GripVertical className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold truncate">{t(p.title, locale)}</p>
                      <p dir="ltr" className="text-[11px] font-mono-tabular text-slate-500 truncate">
                        /{p.slug} {p.isCustom ? '· Custom' : ''}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-0.5 shrink-0" onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      onClick={() => movePage(idx, -1)}
                      disabled={idx === 0}
                      className="p-1 text-slate-400 hover:text-white disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => movePage(idx, 1)}
                      disabled={idx === orderedPages.length - 1}
                      className="p-1 text-slate-400 hover:text-white disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    {p.isCustom && (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            commitPages(
                              orderedPages.map((it) =>
                                it.slug === p.slug ? { ...it, published: !(it.published !== false) } : it
                              )
                            )
                          }
                          className="p-1 text-slate-400 hover:text-white cursor-pointer"
                          title={isPublished ? 'Unpublish' : 'Publish'}
                        >
                          {isPublished ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeletePage(p.slug)}
                          className="p-1 text-rose-500 hover:bg-rose-500/10 rounded cursor-pointer"
                          title="Delete page"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {page && (
          <div className="lg:col-span-8 p-6 mok-admin-card space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-[#BCA4FF]/15">
              <div>
                <p className="text-sm font-semibold">{t(page.title, locale)}</p>
                <p dir="ltr" className="text-[11px] font-mono-tabular text-[#7138F5] dark:text-[#BCA4FF]">
                  https://{draft.settings.domain}/{page.slug}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-xs">
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={page.published !== false}
                    onChange={(e) => updatePage({ published: e.target.checked })}
                  />
                  <span>{locale === 'fa' ? 'منتشرشده' : 'Published'}</span>
                </label>
                <select
                  value={page.layout || 'default'}
                  onChange={(e) => updatePage({ layout: e.target.value as 'default' | 'wide' | 'split' })}
                  className="mok-admin-input w-auto py-1.5 text-xs"
                >
                  <option value="default">Default</option>
                  <option value="wide">Wide</option>
                  <option value="split">Split</option>
                </select>
              </div>
            </div>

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
              label={locale === 'fa' ? 'عنوان سئو (SEO Title)' : 'SEO Title'}
              value={page.seoTitle || { fa: '', en: '' }}
              onChange={(next) => updatePage({ seoTitle: next })}
            />
            <LocalizedField
              label={locale === 'fa' ? 'توضیحات متای SEO' : 'Meta Description'}
              value={page.metaDescription}
              multiline
              rows={2}
              onChange={(next) => updatePage({ metaDescription: next })}
            />
            <LocalizedField
              label={locale === 'fa' ? 'کلمات کلیدی سئو' : 'SEO Keywords'}
              value={page.keywords || { fa: '', en: '' }}
              onChange={(next) => updatePage({ keywords: next })}
            />

            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
              <div className="md:col-span-9">
                <ImageReplaceControl
                  label={locale === 'fa' ? 'تصویر شاخص صفحه (اختیاری)' : 'Page Hero Image (optional)'}
                  value={page.heroImage}
                  folder="general"
                  locale={locale}
                  media={draft.media}
                  objectPosition={page.imagePosition}
                  onChange={(url) => updatePage({ heroImage: url })}
                  onServerMediaUploaded={onServerMediaUploaded}
                  onUploadLibraryFiles={onUploadMedia}
                />
              </div>
              <label className="md:col-span-3 block space-y-1 text-xs">
                <span className="text-slate-500">{locale === 'fa' ? 'موقعیت کادر' : 'Focal Position'}</span>
                <select
                  value={page.imagePosition || 'center'}
                  onChange={(e) => updatePage({ imagePosition: e.target.value })}
                  className="mok-admin-input"
                >
                  <option value="center">Center</option>
                  <option value="top">Top</option>
                  <option value="bottom">Bottom</option>
                  <option value="left">Left</option>
                  <option value="right">Right</option>
                </select>
              </label>
            </div>

            <div className="pt-4 border-t border-slate-100 dark:border-[#BCA4FF]/15 space-y-2">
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
        )}
      </div>
    </div>
  );
}

export function NewsManagerModule({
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
  const [selectedId, setSelectedId] = useState<string | null>(draft.news[0]?.id || null);

  const selected = draft.news.find((n) => n.id === selectedId) || null;

  const addArticle = () => {
    const newItem: NewsItem = {
      id: makeId('news'),
      slug: `article-${Date.now()}`,
      title: { fa: 'خبر یا اطلاعیه جدید', en: 'New Announcement' },
      excerpt: { fa: '', en: '' },
      category: { fa: 'اطلاعیه', en: 'Announcement' },
      featuredImage: draft.media[0]?.url || '',
      author: 'MOKPRO Team',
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
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-[#7138F5] text-white hover:bg-[#963BFF] cursor-pointer"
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
              className={`w-full p-3.5 rounded-xl border text-start bg-white dark:bg-[#0B1230] cursor-pointer ${
                selectedId === n.id ? 'border-[#7138F5]' : 'border-slate-200 dark:border-[#BCA4FF]/15'
              }`}
            >
              <p className="text-sm font-semibold line-clamp-1">{t(n.title, locale)}</p>
              <p className="text-[11px] text-slate-500 mt-1 tabular-nums">
                {n.status === 'published' ? (locale === 'fa' ? 'منتشرشده' : 'Published') : locale === 'fa' ? 'پیش‌نویس' : 'Draft'} · {n.publishedAt}
              </p>
            </button>
          ))}
        </div>

        <div className="lg:col-span-8 p-6 mok-admin-card space-y-4">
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
              <ImageReplaceControl
                label={locale === 'fa' ? 'تصویر شاخص خبر' : 'Featured Image'}
                value={selected.featuredImage}
                folder="news"
                locale={locale}
                media={draft.media}
                onChange={(url) => updateSelected({ featuredImage: url })}
                onServerMediaUploaded={onServerMediaUploaded}
                onUploadLibraryFiles={onUploadMedia}
              />
              <div className="pt-4 border-t border-slate-100 dark:border-[#BCA4FF]/15">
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
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-[#7138F5] text-white hover:bg-[#963BFF] cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{locale === 'fa' ? 'افزودن سوال' : 'Add Question'}</span>
        </button>
      </div>

      <div className="space-y-4">
        {faqs.map((faq, idx) => (
          <div key={faq.id} className="p-5 mok-admin-card space-y-3">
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
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-[#7138F5] text-white hover:bg-[#963BFF] cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{locale === 'fa' ? 'افزودن آیتم منو' : 'Add Menu Item'}</span>
        </button>
      </div>

      <div className="space-y-4">
        {nav.map((item, idx) => (
          <div key={item.id} className="p-5 mok-admin-card space-y-3">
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
                  className="text-xs font-semibold text-[#7138F5] dark:text-[#BCA4FF] cursor-pointer"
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
  onServerMediaUploaded,
}: {
  draft: CmsState;
  locale: Locale;
  onUpdateDraft: (next: CmsState) => void;
  onUploadMedia: (files: File[], folder: string) => Promise<void>;
  onServerMediaUploaded?: (res: DirectImageReplaceResult) => void;
}) {
  const f = draft.footer;
  const linkGroups = f.linkGroups || [];

  const updateFooter = (patch: Partial<CmsState['footer']>) => {
    onUpdateDraft({ ...draft, footer: { ...f, ...patch } });
  };

  const commitGroups = (nextGroups: FooterLinkGroup[]) => {
    updateFooter({ linkGroups: nextGroups });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold tracking-tight">
          {locale === 'fa' ? 'مدیریت فوتر و ستون‌های لینک' : 'Footer Manager'}
        </h2>
        <p className="text-xs text-slate-500 mt-1">
          {locale === 'fa'
            ? 'سفارشی‌سازی لوگوها، پس‌زمینه، ستون‌های لینک، شبکه‌های اجتماعی و کپی‌رایت فوتر.'
            : 'Customize footer logos, background, dynamic link groups, social profiles, and copyright.'}
        </p>
      </div>

      <div className="p-6 mok-admin-card space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
          <label className="text-xs space-y-1 block">
            <span className="text-slate-500">{locale === 'fa' ? 'عنوان برند فوتر' : 'Brand Title'}</span>
            <input
              type="text"
              value={f.brandTitle}
              onChange={(e) => updateFooter({ brandTitle: e.target.value })}
              className="mok-admin-input"
            />
          </label>
          <label className="text-xs space-y-1 block">
            <span className="text-slate-500">{locale === 'fa' ? 'رنگ پس‌زمینه فوتر' : 'Background Color'}</span>
            <input
              type="color"
              value={f.bgColor || '#040716'}
              onChange={(e) => updateFooter({ bgColor: e.target.value })}
              className="w-full h-9 rounded-lg border border-slate-200 dark:border-[#BCA4FF]/20 cursor-pointer"
            />
          </label>
          <label className="text-xs space-y-1 block">
            <span className="text-slate-500">{locale === 'fa' ? 'رنگ متن فوتر' : 'Text Color'}</span>
            <input
              type="color"
              value={f.textColor || '#E2E0F5'}
              onChange={(e) => updateFooter({ textColor: e.target.value })}
              className="w-full h-9 rounded-lg border border-slate-200 dark:border-[#BCA4FF]/20 cursor-pointer"
            />
          </label>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          <ImageReplaceControl
            label={locale === 'fa' ? 'لوگوی اصلی فوتر' : 'Primary Footer Logo'}
            value={f.logoUrl}
            folder="branding"
            locale={locale}
            media={draft.media}
            objectContain
            onChange={(url) => updateFooter({ logoUrl: url })}
            onServerMediaUploaded={onServerMediaUploaded}
            onUploadLibraryFiles={onUploadMedia}
          />
          <ImageReplaceControl
            label={locale === 'fa' ? 'لوگوی ثانویه یا نماد همکار (اختیاری)' : 'Secondary Footer Logo (optional)'}
            value={f.secondaryLogoUrl}
            folder="branding"
            locale={locale}
            media={draft.media}
            objectContain
            onChange={(url) => updateFooter({ secondaryLogoUrl: url })}
            onServerMediaUploaded={onServerMediaUploaded}
            onUploadLibraryFiles={onUploadMedia}
          />
        </div>

        <ImageReplaceControl
          label={locale === 'fa' ? 'تصویر پس‌زمینه فوتر (اختیاری)' : 'Footer Background Image (optional)'}
          value={f.bgImage}
          folder="general"
          locale={locale}
          media={draft.media}
          onChange={(url) => updateFooter({ bgImage: url })}
          onServerMediaUploaded={onServerMediaUploaded}
          onUploadLibraryFiles={onUploadMedia}
        />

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

        <div className="rounded-lg border border-[#7138F5]/25 bg-[#7138F5]/8 px-3.5 py-2.5 text-xs text-slate-600 dark:text-[#BCA4FF]">
          {locale === 'fa'
            ? 'اطلاعات تماس نمایش‌داده‌شده در فوتر به صورت یکپارچه از بخش «اطلاعات تماس» خوانده می‌شود.'
            : 'Contact details displayed in the footer are synchronized from the Contact Info settings.'}
        </div>

        {/* Dynamic Footer Link Groups */}
        <div className="pt-4 border-t border-slate-100 dark:border-[#BCA4FF]/15 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold">
              {locale === 'fa' ? 'ستون‌های لینک فوتر' : 'Footer Link Groups'}
            </h3>
            <button
              type="button"
              onClick={() =>
                commitGroups([
                  ...linkGroups,
                  {
                    id: makeId('fg'),
                    title: { fa: 'ستون جدید', en: 'New Group' },
                    links: [
                      {
                        id: makeId('fl'),
                        label: { fa: 'لینک نمونه', en: 'Sample Link' },
                        href: '/about',
                        isExternal: false,
                      },
                    ],
                  },
                ])
              }
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#7138F5] dark:text-[#BCA4FF] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{locale === 'fa' ? 'افزودن ستون' : 'Add Group'}</span>
            </button>
          </div>

          <div className="space-y-4">
            {linkGroups.map((group) => (
              <div
                key={group.id}
                className="p-4 rounded-xl border border-slate-200 dark:border-[#BCA4FF]/15 bg-slate-50/70 dark:bg-[#05091B]/60 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold">{t(group.title, locale)}</span>
                  <button
                    type="button"
                    onClick={() => commitGroups(linkGroups.filter((g) => g.id !== group.id))}
                    className="text-xs text-rose-500 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{locale === 'fa' ? 'حذف ستون' : 'Remove'}</span>
                  </button>
                </div>
                <LocalizedField
                  label={locale === 'fa' ? 'عنوان ستون' : 'Group Title'}
                  value={group.title}
                  onChange={(next) =>
                    commitGroups(linkGroups.map((g) => (g.id === group.id ? { ...g, title: next } : g)))
                  }
                />
                <div className="space-y-2">
                  {group.links.map((ln) => (
                    <div key={ln.id} className="grid grid-cols-1 md:grid-cols-12 gap-2 items-center">
                      <input
                        type="text"
                        dir="rtl"
                        placeholder="فارسی"
                        value={ln.label.fa}
                        onChange={(e) =>
                          commitGroups(
                            linkGroups.map((g) =>
                              g.id === group.id
                                ? {
                                    ...g,
                                    links: g.links.map((it) =>
                                      it.id === ln.id ? { ...it, label: { ...it.label, fa: e.target.value } } : it
                                    ),
                                  }
                                : g
                            )
                          )
                        }
                        className="md:col-span-3 mok-admin-input py-1.5 text-xs"
                      />
                      <input
                        type="text"
                        dir="ltr"
                        placeholder="English"
                        value={ln.label.en}
                        onChange={(e) =>
                          commitGroups(
                            linkGroups.map((g) =>
                              g.id === group.id
                                ? {
                                    ...g,
                                    links: g.links.map((it) =>
                                      it.id === ln.id ? { ...it, label: { ...it.label, en: e.target.value } } : it
                                    ),
                                  }
                                : g
                            )
                          )
                        }
                        className="md:col-span-3 mok-admin-input py-1.5 text-xs"
                      />
                      <input
                        type="text"
                        dir="ltr"
                        placeholder="/route"
                        value={ln.href}
                        onChange={(e) =>
                          commitGroups(
                            linkGroups.map((g) =>
                              g.id === group.id
                                ? {
                                    ...g,
                                    links: g.links.map((it) =>
                                      it.id === ln.id ? { ...it, href: e.target.value } : it
                                    ),
                                  }
                                : g
                            )
                          )
                        }
                        className="md:col-span-4 mok-admin-input py-1.5 text-xs font-mono-tabular"
                      />
                      <label className="md:col-span-1 inline-flex items-center gap-1 text-[11px] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean(ln.isExternal)}
                          onChange={(e) =>
                            commitGroups(
                              linkGroups.map((g) =>
                                g.id === group.id
                                  ? {
                                      ...g,
                                      links: g.links.map((it) =>
                                        it.id === ln.id ? { ...it, isExternal: e.target.checked } : it
                                      ),
                                    }
                                  : g
                              )
                            )
                          }
                        />
                        <span>Ext</span>
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          commitGroups(
                            linkGroups.map((g) =>
                              g.id === group.id ? { ...g, links: g.links.filter((it) => it.id !== ln.id) } : g
                            )
                          )
                        }
                        className="md:col-span-1 p-1.5 text-rose-500 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() =>
                      commitGroups(
                        linkGroups.map((g) =>
                          g.id === group.id
                            ? {
                                ...g,
                                links: [
                                  ...g.links,
                                  { id: makeId('fl'), label: { fa: 'لینک جدید', en: 'New Link' }, href: '/', isExternal: false },
                                ],
                              }
                            : g
                        )
                      )
                    }
                    className="text-xs font-semibold text-[#7138F5] dark:text-[#BCA4FF] cursor-pointer"
                  >
                    + {locale === 'fa' ? 'افزودن لینک به این ستون' : 'Add Link'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="pt-3 border-t border-slate-100 dark:border-[#BCA4FF]/15 space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold">{locale === 'fa' ? 'لینک شبکه‌های اجتماعی' : 'Social Links'}</h3>
            <button
              type="button"
              onClick={() =>
                updateFooter({
                  socialLinks: [...f.socialLinks, { id: makeId('soc'), platform: 'custom', label: 'Website', url: 'https://' }],
                })
              }
              className="text-xs font-semibold text-[#7138F5] dark:text-[#BCA4FF] cursor-pointer"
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
                className="sm:col-span-4 mok-admin-input py-2 text-xs"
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
                className="sm:col-span-7 mok-admin-input py-2 text-xs font-mono-tabular"
              />
              <button
                type="button"
                onClick={() => updateFooter({ socialLinks: f.socialLinks.filter((s) => s.id !== soc.id) })}
                className="sm:col-span-1 p-2 text-rose-500 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
