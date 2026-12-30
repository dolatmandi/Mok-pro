import { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  BookmarkPlus,
  Copy,
  Eye,
  EyeOff,
  GripVertical,
  Image as ImageIcon,
  Plus,
  Trash2,
} from 'lucide-react';
import type {
  CmsState,
  Locale,
  PageSection,
  SectionTemplate,
  SectionType,
  ThemeConfig,
} from '../../types/cms';
import { makeId, t } from '../../lib/utils';
import { LocalizedField, MediaPickerModal } from './AdminShared';
import { SafeImage } from '../shared/MokBrandMark';

const SECTION_CATALOG: { type: SectionType; labelFa: string; labelEn: string }[] = [
  { type: 'hero', labelFa: 'بخش هدر اصلی (Hero)', labelEn: 'Hero Banner' },
  { type: 'features', labelFa: 'ویژگی‌ها و امکانات', labelEn: 'Features Grid' },
  { type: 'showcase', labelFa: 'نمایش اپلیکیشن', labelEn: 'App Showcase' },
  { type: 'video', labelFa: 'ویدیوهای برگزیده', labelEn: 'Featured Videos' },
  { type: 'news', labelFa: 'آخرین اخبار', labelEn: 'Latest News' },
  { type: 'faq', labelFa: 'پرسش‌های متداول', labelEn: 'FAQ Preview' },
  { type: 'download_cta', labelFa: 'دعوت به دانلود (CTA)', labelEn: 'Download CTA' },
  { type: 'text_block', labelFa: 'بلوک متنی و تصویری سفارشی', labelEn: 'Custom Text & Image' },
];

export function VisualBuilderModule({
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
  const [selectedId, setSelectedId] = useState<string | null>(
    draft.homeSections[0]?.id || null
  );
  const [addMenuOpen, setAddMenuOpen] = useState(false);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [pickerTarget, setPickerTarget] = useState<'bgImage' | 'foregroundImage' | null>(null);

  const sections = [...draft.homeSections].sort((a, b) => a.order - b.order);
  const selected = sections.find((s) => s.id === selectedId) || null;

  const commitSections = (nextList: PageSection[]) => {
    const normalized = nextList.map((s, idx) => ({ ...s, order: idx }));
    onUpdateDraft({ ...draft, homeSections: normalized });
  };

  const addSection = (type: SectionType) => {
    const newSec: PageSection = {
      id: makeId('sec'),
      type,
      title: {
        fa: SECTION_CATALOG.find((c) => c.type === type)?.labelFa || 'بخش جدید',
        en: SECTION_CATALOG.find((c) => c.type === type)?.labelEn || 'New Section',
      },
      subtitle: {
        fa: 'توضیحات این بخش را اینجا ویرایش کنید.',
        en: 'Edit the description for this section here.',
      },
      body: { fa: '', en: '' },
      ctaLabel: { fa: 'اطلاعات بیشتر', en: 'Learn More' },
      ctaUrl: '/download',
      layout: type === 'features' ? 'bento' : type === 'hero' || type === 'showcase' ? 'split' : 'centered',
      align: type === 'download_cta' ? 'center' : 'start',
      bgColor: type === 'hero' || type === 'download_cta' ? '#0B172A' : '',
      textColor: type === 'hero' || type === 'download_cta' ? '#F8FAFC' : '',
      paddingY: 80,
      hidden: false,
      order: sections.length,
      decorativeAccent: true,
      items:
        type === 'features'
          ? [
              {
                id: makeId('feat'),
                title: { fa: '۰۱. ویژگی جدید', en: '01. New Feature' },
                description: { fa: 'شرح کوتاه ویژگی.', en: 'Short feature description.' },
                meta: { fa: 'معرفی', en: 'Highlight' },
              },
            ]
          : undefined,
    };
    commitSections([...sections, newSec]);
    setSelectedId(newSec.id);
    setAddMenuOpen(false);
  };

  const updateSelected = (patch: Partial<PageSection>) => {
    if (!selected) return;
    commitSections(sections.map((s) => (s.id === selected.id ? { ...s, ...patch } : s)));
  };

  const moveSection = (from: number, to: number) => {
    if (to < 0 || to >= sections.length || from === to) return;
    const copy = [...sections];
    const [moved] = copy.splice(from, 1);
    copy.splice(to, 0, moved);
    commitSections(copy);
  };

  const duplicateSection = (sec: PageSection) => {
    const clone: PageSection = {
      ...structuredClone(sec),
      id: makeId('sec'),
      title: { fa: `${sec.title.fa} (کپی)`, en: `${sec.title.en} (Copy)` },
    };
    const idx = sections.findIndex((s) => s.id === sec.id);
    const copy = [...sections];
    copy.splice(idx + 1, 0, clone);
    commitSections(copy);
    setSelectedId(clone.id);
  };

  const removeSection = (id: string) => {
    const next = sections.filter((s) => s.id !== id);
    commitSections(next);
    if (selectedId === id) setSelectedId(next[0]?.id || null);
  };

  const savedTemplates = draft.sectionTemplates || [];

  const saveAsTemplate = (sec: PageSection) => {
    const tpl: SectionTemplate = {
      id: makeId('tpl'),
      name: {
        fa: sec.title.fa || sec.type,
        en: sec.title.en || sec.type,
      },
      section: structuredClone(sec),
      createdAt: new Date().toISOString(),
    };
    onUpdateDraft({
      ...draft,
      sectionTemplates: [...savedTemplates, tpl],
    });
  };

  const insertTemplate = (tpl: SectionTemplate) => {
    const cloned = structuredClone(tpl.section);
    cloned.id = makeId('sec');
    cloned.order = sections.length;
    if (cloned.items) {
      cloned.items = cloned.items.map((item) => ({ ...item, id: makeId('feat') }));
    }
    commitSections([...sections, cloned]);
    setSelectedId(cloned.id);
    setAddMenuOpen(false);
  };

  const deleteTemplate = (id: string) => {
    onUpdateDraft({
      ...draft,
      sectionTemplates: savedTemplates.filter((tpl) => tpl.id !== id),
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight">
            {locale === 'fa' ? 'سازنده بصری صفحه اصلی' : 'Visual Website Builder'}
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            {locale === 'fa'
              ? 'بخش‌ها را با کشیدن و رها کردن (Drag & Drop) مرتب، پنهان، تکثیر یا ویرایش کنید.'
              : 'Drag and drop sections to reorder, toggle visibility, duplicate, or customize styling and copy.'}
          </p>
        </div>

        <div className="relative">
          <button
            type="button"
            onClick={() => setAddMenuOpen((v) => !v)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold bg-[#B88E38] text-[#0B172A] hover:bg-[#C9A24B] cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{locale === 'fa' ? 'افزودن بخش جدید' : 'Add Section'}</span>
          </button>
          {addMenuOpen && (
            <div className="absolute end-0 mt-2 w-72 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-xl py-2 z-30 max-h-96 overflow-y-auto">
              {SECTION_CATALOG.map((item) => (
                <button
                  key={item.type}
                  type="button"
                  onClick={() => addSection(item.type)}
                  className="w-full px-4 py-2 text-start text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  {locale === 'fa' ? item.labelFa : item.labelEn}
                </button>
              ))}
              {savedTemplates.length > 0 && (
                <div className="mt-2 pt-2 border-t border-slate-200 dark:border-slate-700">
                  <p className="px-4 py-1 text-[11px] font-semibold text-slate-400">
                    {locale === 'fa' ? 'قالب‌های ذخیره‌شده' : 'Saved Templates'}
                  </p>
                  {savedTemplates.map((tpl) => (
                    <div
                      key={tpl.id}
                      className="flex items-center justify-between gap-1 px-4 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      <button
                        type="button"
                        onClick={() => insertTemplate(tpl)}
                        className="text-start text-xs font-medium truncate flex-1 cursor-pointer"
                      >
                        {t(tpl.name, locale)}
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteTemplate(tpl.id)}
                        className="p-1 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40 rounded cursor-pointer"
                        title={locale === 'fa' ? 'حذف قالب' : 'Delete template'}
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Section List */}
        <div className="lg:col-span-5 space-y-2.5">
          {sections.map((sec, idx) => {
            const isSelected = sec.id === selectedId;
            return (
              <div
                key={sec.id}
                draggable
                onDragStart={() => setDragIndex(idx)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => {
                  if (dragIndex !== null) moveSection(dragIndex, idx);
                  setDragIndex(null);
                }}
                onClick={() => setSelectedId(sec.id)}
                className={`p-3.5 rounded-xl border transition-colors cursor-pointer bg-white dark:bg-slate-900 ${
                  isSelected
                    ? 'border-[#B88E38] ring-1 ring-[#B88E38]/40'
                    : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'
                } ${sec.hidden ? 'opacity-60' : ''}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <GripVertical className="w-4 h-4 text-slate-400 shrink-0 cursor-grab" />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold truncate">{t(sec.title, locale)}</p>
                      <p className="text-[11px] text-slate-500">
                        {sec.type} {sec.hidden ? (locale === 'fa' ? '· پنهان' : '· Hidden') : ''}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-0.5 shrink-0" onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      onClick={() => moveSection(idx, idx - 1)}
                      disabled={idx === 0}
                      className="p-1.5 text-slate-400 hover:text-slate-800 disabled:opacity-30 cursor-pointer"
                      title="Move up"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveSection(idx, idx + 1)}
                      disabled={idx === sections.length - 1}
                      className="p-1.5 text-slate-400 hover:text-slate-800 disabled:opacity-30 cursor-pointer"
                      title="Move down"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        commitSections(sections.map((s) => (s.id === sec.id ? { ...s, hidden: !s.hidden } : s)))
                      }
                      className="p-1.5 text-slate-400 hover:text-slate-800 cursor-pointer"
                      title="Toggle visibility"
                    >
                      {sec.hidden ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => duplicateSection(sec)}
                      className="p-1.5 text-slate-400 hover:text-slate-800 cursor-pointer"
                      title="Duplicate"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeSection(sec.id)}
                      className="p-1.5 text-red-500 hover:bg-red-50 rounded cursor-pointer"
                      title="Remove"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Section Inspector */}
        <div className="lg:col-span-7 p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-5">
          {!selected ? (
            <p className="text-sm text-slate-500 text-center py-12">
              {locale === 'fa' ? 'یک بخش را برای ویرایش انتخاب کنید.' : 'Select a section to edit its properties.'}
            </p>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
                <h3 className="font-semibold text-base">
                  {locale === 'fa' ? 'ویرایش تنظیمات بخش' : 'Section Settings'} ({selected.type})
                </h3>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => saveAsTemplate(selected)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-[11px] font-medium hover:border-[#B88E38] cursor-pointer"
                  >
                    <BookmarkPlus className="w-3.5 h-3.5 text-[#B88E38]" />
                    <span>{locale === 'fa' ? 'ذخیره به عنوان قالب' : 'Save as Template'}</span>
                  </button>
                  <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selected.decorativeAccent}
                      onChange={(e) => updateSelected({ decorativeAccent: e.target.checked })}
                    />
                    <span>{locale === 'fa' ? 'جزئیات طلایی' : 'Gold Accent Frame'}</span>
                  </label>
                </div>
              </div>

              <LocalizedField
                label={locale === 'fa' ? 'عنوان بخش' : 'Section Title'}
                value={selected.title}
                onChange={(next) => updateSelected({ title: next })}
              />
              <LocalizedField
                label={locale === 'fa' ? 'توضیح کوتاه' : 'Subtitle / Description'}
                value={selected.subtitle}
                multiline
                rows={2}
                onChange={(next) => updateSelected({ subtitle: next })}
              />
              {(selected.type === 'showcase' || selected.type === 'text_block' || selected.type === 'about') && (
                <LocalizedField
                  label={locale === 'fa' ? 'متن تکمیلی' : 'Body Copy'}
                  value={selected.body || { fa: '', en: '' }}
                  multiline
                  rows={3}
                  onChange={(next) => updateSelected({ body: next })}
                />
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <LocalizedField
                  label={locale === 'fa' ? 'متن دکمه اصلی' : 'Primary Button Label'}
                  value={selected.ctaLabel || { fa: '', en: '' }}
                  onChange={(next) => updateSelected({ ctaLabel: next })}
                />
                <label className="space-y-1.5 block text-xs">
                  <span className="font-medium text-slate-600 dark:text-slate-300">
                    {locale === 'fa' ? 'لینک دکمه' : 'Button URL'}
                  </span>
                  <input
                    type="text"
                    dir="ltr"
                    value={selected.ctaUrl || ''}
                    onChange={(e) => updateSelected({ ctaUrl: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent text-sm"
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                <label className="space-y-1 block text-xs">
                  <span className="text-slate-500">{locale === 'fa' ? 'چیدمان' : 'Layout'}</span>
                  <select
                    value={selected.layout}
                    onChange={(e) => updateSelected({ layout: e.target.value as PageSection['layout'] })}
                    className="w-full px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                  >
                    <option value="split">Split</option>
                    <option value="centered">Centered</option>
                    <option value="bento">Bento</option>
                    <option value="grid">Grid</option>
                    <option value="wide">Wide</option>
                  </select>
                </label>
                <label className="space-y-1 block text-xs">
                  <span className="text-slate-500">{locale === 'fa' ? 'تراز' : 'Align'}</span>
                  <select
                    value={selected.align}
                    onChange={(e) => updateSelected({ align: e.target.value as PageSection['align'] })}
                    className="w-full px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                  >
                    <option value="start">{locale === 'fa' ? 'شروع' : 'Start'}</option>
                    <option value="center">{locale === 'fa' ? 'وسط' : 'Center'}</option>
                    <option value="end">{locale === 'fa' ? 'پایان' : 'End'}</option>
                  </select>
                </label>
                <label className="space-y-1 block text-xs">
                  <span className="text-slate-500">{locale === 'fa' ? 'رنگ پس‌زمینه' : 'Background'}</span>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="color"
                      value={selected.bgColor || '#ffffff'}
                      onChange={(e) => updateSelected({ bgColor: e.target.value })}
                      className="w-9 h-8 rounded border border-slate-200 cursor-pointer"
                    />
                    <button
                      type="button"
                      onClick={() => updateSelected({ bgColor: '' })}
                      className="text-[11px] text-slate-500 hover:underline cursor-pointer"
                    >
                      Reset
                    </button>
                  </div>
                </label>
                <label className="space-y-1 block text-xs">
                  <span className="text-slate-500">{locale === 'fa' ? 'رنگ متن' : 'Text Color'}</span>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="color"
                      value={selected.textColor || '#0f172a'}
                      onChange={(e) => updateSelected({ textColor: e.target.value })}
                      className="w-9 h-8 rounded border border-slate-200 cursor-pointer"
                    />
                    <button
                      type="button"
                      onClick={() => updateSelected({ textColor: '' })}
                      className="text-[11px] text-slate-500 hover:underline cursor-pointer"
                    >
                      Reset
                    </button>
                  </div>
                </label>
              </div>

              <label className="block space-y-1 text-xs">
                <span className="text-slate-500 tabular-nums">
                  {locale === 'fa' ? `فاصله عمودی: ${selected.paddingY}px` : `Vertical Padding: ${selected.paddingY}px`}
                </span>
                <input
                  type="range"
                  min={32}
                  max={140}
                  step={4}
                  value={selected.paddingY}
                  onChange={(e) => updateSelected({ paddingY: Number(e.target.value) })}
                  className="w-full accent-[#B88E38]"
                />
              </label>

              {/* Images */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100 dark:border-slate-800">
                <div className="space-y-2">
                  <p className="text-xs font-medium text-slate-500">
                    {locale === 'fa' ? 'تصویر پس‌زمینه' : 'Background Image'}
                  </p>
                  {selected.bgImage && (
                    <SafeImage src={selected.bgImage} alt="bg" className="w-full h-24 object-cover rounded-lg border border-slate-200" />
                  )}
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setPickerTarget('bgImage')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer"
                    >
                      <ImageIcon className="w-3.5 h-3.5" />
                      <span>{locale === 'fa' ? 'انتخاب' : 'Choose'}</span>
                    </button>
                    {selected.bgImage && (
                      <button
                        type="button"
                        onClick={() => updateSelected({ bgImage: '' })}
                        className="text-xs text-red-500 cursor-pointer"
                      >
                        {locale === 'fa' ? 'حذف' : 'Clear'}
                      </button>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-medium text-slate-500">
                    {locale === 'fa' ? 'تصویر اصلی بخش' : 'Feature Image'}
                  </p>
                  {selected.foregroundImage && (
                    <SafeImage src={selected.foregroundImage} alt="fg" className="w-full h-24 object-cover rounded-lg border border-slate-200" />
                  )}
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setPickerTarget('foregroundImage')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer"
                    >
                      <ImageIcon className="w-3.5 h-3.5" />
                      <span>{locale === 'fa' ? 'انتخاب' : 'Choose'}</span>
                    </button>
                    {selected.foregroundImage && (
                      <button
                        type="button"
                        onClick={() => updateSelected({ foregroundImage: '' })}
                        className="text-xs text-red-500 cursor-pointer"
                      >
                        {locale === 'fa' ? 'حذف' : 'Clear'}
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {selected.type === 'hero' && (
                <label className="block space-y-1 text-xs pt-2 border-t border-slate-100 dark:border-slate-800">
                  <span className="text-slate-500">
                    {locale === 'fa'
                      ? 'آدرس ویدیوی پس‌زمینه هدر (اختیاری — MP4/WebM)'
                      : 'Hero Background Video URL (optional — MP4/WebM)'}
                  </span>
                  <input
                    type="text"
                    dir="ltr"
                    value={selected.bgVideoUrl || ''}
                    onChange={(e) => updateSelected({ bgVideoUrl: e.target.value })}
                    placeholder="https://... or /api/videos/stream/..."
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent text-xs font-mono-tabular"
                  />
                </label>
              )}

              {/* Feature cards list editing */}
              {selected.type === 'features' && (
                <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-semibold">{locale === 'fa' ? 'کارت‌های ویژگی' : 'Feature Cards'}</h4>
                    <button
                      type="button"
                      onClick={() =>
                        updateSelected({
                          items: [
                            ...(selected.items || []),
                            {
                              id: makeId('feat'),
                              title: { fa: 'ویژگی جدید', en: 'New Capability' },
                              description: { fa: '', en: '' },
                              meta: { fa: '', en: '' },
                            },
                          ],
                        })
                      }
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#B88E38] cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>{locale === 'fa' ? 'افزودن کارت' : 'Add Card'}</span>
                    </button>
                  </div>
                  {(selected.items || []).map((card) => (
                    <div key={card.id} className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 space-y-2.5">
                      <LocalizedField
                        label={locale === 'fa' ? 'عنوان کارت' : 'Card Title'}
                        value={card.title}
                        onChange={(next) =>
                          updateSelected({
                            items: (selected.items || []).map((c) => (c.id === card.id ? { ...c, title: next } : c)),
                          })
                        }
                      />
                      <LocalizedField
                        label={locale === 'fa' ? 'توضیح' : 'Description'}
                        value={card.description}
                        multiline
                        rows={2}
                        onChange={(next) =>
                          updateSelected({
                            items: (selected.items || []).map((c) =>
                              c.id === card.id ? { ...c, description: next } : c
                            ),
                          })
                        }
                      />
                      <button
                        type="button"
                        onClick={() =>
                          updateSelected({ items: (selected.items || []).filter((c) => c.id !== card.id) })
                        }
                        className="text-xs text-red-500 cursor-pointer"
                      >
                        {locale === 'fa' ? 'حذف کارت' : 'Remove Card'}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>

      <MediaPickerModal
        open={Boolean(pickerTarget)}
        media={draft.media}
        locale={locale}
        onClose={() => setPickerTarget(null)}
        onUploadFiles={onUploadMedia}
        onSelect={(item) => {
          if (pickerTarget) updateSelected({ [pickerTarget]: item.url });
        }}
      />
    </div>
  );
}

const COLOR_FIELDS: { key: keyof ThemeConfig['colors']; labelFa: string; labelEn: string }[] = [
  { key: 'primary', labelFa: 'رنگ اصلی برند', labelEn: 'Primary Brand' },
  { key: 'secondary', labelFa: 'رنگ ثانویه', labelEn: 'Secondary Brand' },
  { key: 'accent', labelFa: 'رنگ تاکیدی (طلایی)', labelEn: 'Accent Color' },
  { key: 'background', labelFa: 'پس‌زمینه صفحه', labelEn: 'Page Background' },
  { key: 'surface', labelFa: 'سطح بخش‌ها', labelEn: 'Section Surface' },
  { key: 'cardBg', labelFa: 'پس‌زمینه کارت‌ها', labelEn: 'Card Background' },
  { key: 'text', labelFa: 'رنگ متن اصلی', labelEn: 'Primary Text' },
  { key: 'mutedText', labelFa: 'رنگ متن فرعی', labelEn: 'Muted Text' },
  { key: 'border', labelFa: 'رنگ خطوط و کادر', labelEn: 'Borders' },
  { key: 'buttonBg', labelFa: 'پس‌زمینه دکمه', labelEn: 'Button Background' },
  { key: 'buttonText', labelFa: 'متن دکمه', labelEn: 'Button Text' },
  { key: 'buttonHover', labelFa: 'هاور دکمه', labelEn: 'Button Hover' },
  { key: 'navBg', labelFa: 'پس‌زمینه منو', labelEn: 'Navigation Background' },
  { key: 'navText', labelFa: 'متن منو', labelEn: 'Navigation Text' },
  { key: 'footerBg', labelFa: 'پس‌زمینه فوتر', labelEn: 'Footer Background' },
  { key: 'footerText', labelFa: 'متن فوتر', labelEn: 'Footer Text' },
  { key: 'gradientStart', labelFa: 'شروع گرادیان', labelEn: 'Gradient Start' },
  { key: 'gradientEnd', labelFa: 'پایان گرادیان', labelEn: 'Gradient End' },
];

export function ThemeManagerModule({
  draft,
  locale,
  onUpdateDraft,
}: {
  draft: CmsState;
  locale: Locale;
  onUpdateDraft: (next: CmsState) => void;
}) {
  const activeTheme =
    draft.themes.find((th) => th.id === draft.activeThemeId) || draft.themes[0];

  const updateActiveTheme = (updater: (theme: ThemeConfig) => ThemeConfig) => {
    const updatedThemes = draft.themes.map((th) =>
      th.id === activeTheme.id ? updater(structuredClone(th)) : th
    );
    onUpdateDraft({ ...draft, themes: updatedThemes });
  };

  const createCustomTheme = () => {
    const id = makeId('theme');
    const copy: ThemeConfig = {
      ...structuredClone(activeTheme),
      id,
      name: { fa: 'قالب جدید', en: 'New Custom Theme' },
      mode: 'custom',
    };
    onUpdateDraft({
      ...draft,
      activeThemeId: id,
      themes: [...draft.themes, copy],
    });
  };

  const safeHex = (val: string) => (/^#[0-9a-fA-F]{6}$/.test(val) ? val : '#0B172A');

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight">
            {locale === 'fa' ? 'مدیریت جامع قالب و رنگ‌بندی' : 'Theme Manager'}
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            {locale === 'fa'
              ? 'با تغییر هر رنگ یا فونت، سیستم متغیرهای CSS کل وب‌سایت به‌صورت یکپارچه به‌روزرسانی می‌شود.'
              : 'Every setting updates the global CSS variable design system across the entire site.'}
          </p>
        </div>
        <button
          type="button"
          onClick={createCustomTheme}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-[#B88E38] text-[#0B172A] cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{locale === 'fa' ? 'ایجاد قالب سفارشی جدید' : 'Create Custom Theme'}</span>
        </button>
      </div>

      {/* Theme Switcher Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {draft.themes.map((th) => {
          const isActive = th.id === activeTheme.id;
          return (
            <button
              key={th.id}
              type="button"
              onClick={() => onUpdateDraft({ ...draft, activeThemeId: th.id })}
              className={`p-4 rounded-xl border text-start transition-colors cursor-pointer bg-white dark:bg-slate-900 ${
                isActive ? 'border-[#B88E38] ring-1 ring-[#B88E38]' : 'border-slate-200 dark:border-slate-800'
              }`}
            >
              <div className="flex items-center gap-1.5 mb-3">
                <span className="w-6 h-6 rounded-full border border-slate-200" style={{ backgroundColor: th.colors.primary }} />
                <span className="w-6 h-6 rounded-full border border-slate-200" style={{ backgroundColor: th.colors.accent }} />
                <span className="w-6 h-6 rounded-full border border-slate-200" style={{ backgroundColor: th.colors.background }} />
                <span className="w-6 h-6 rounded-full border border-slate-200" style={{ backgroundColor: th.colors.text }} />
              </div>
              <p className="text-sm font-semibold">{t(th.name, locale)}</p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                {isActive ? (locale === 'fa' ? 'قالب فعال' : 'Active') : th.mode}
              </p>
            </button>
          );
        })}
      </div>

      {/* Colors */}
      <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-5">
        <LocalizedField
          label={locale === 'fa' ? 'نام قالب فعال' : 'Active Theme Name'}
          value={activeTheme.name}
          onChange={(next) => updateActiveTheme((th) => ({ ...th, name: next }))}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
          {COLOR_FIELDS.map((field) => (
            <label
              key={field.key}
              className="flex items-center justify-between gap-3 p-3 rounded-lg border border-slate-200 dark:border-slate-800 text-xs"
            >
              <span className="font-medium truncate">{locale === 'fa' ? field.labelFa : field.labelEn}</span>
              <div className="flex items-center gap-2 shrink-0">
                <input
                  type="text"
                  dir="ltr"
                  value={activeTheme.colors[field.key]}
                  onChange={(e) =>
                    updateActiveTheme((th) => ({
                      ...th,
                      colors: { ...th.colors, [field.key]: e.target.value },
                    }))
                  }
                  className="w-24 px-2 py-1 rounded border border-slate-200 dark:border-slate-700 bg-transparent font-mono-tabular text-[11px]"
                />
                <input
                  type="color"
                  value={safeHex(activeTheme.colors[field.key])}
                  onChange={(e) =>
                    updateActiveTheme((th) => ({
                      ...th,
                      colors: { ...th.colors, [field.key]: e.target.value },
                    }))
                  }
                  className="w-8 h-8 rounded cursor-pointer border-0 bg-transparent"
                />
              </div>
            </label>
          ))}
        </div>
      </div>

      {/* Typography & Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
          <h3 className="text-sm font-semibold">{locale === 'fa' ? 'تایپوگرافی و فونت' : 'Typography'}</h3>
          <label className="block space-y-1 text-xs">
            <span className="text-slate-500">{locale === 'fa' ? 'فونت فارسی' : 'Persian Font'}</span>
            <select
              value={activeTheme.typography.fontFa}
              onChange={(e) =>
                updateActiveTheme((th) => ({ ...th, typography: { ...th.typography, fontFa: e.target.value } }))
              }
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
            >
              <option value="Vazirmatn">Vazirmatn</option>
              <option value="Tahoma">Tahoma</option>
            </select>
          </label>
          <label className="block space-y-1 text-xs">
            <span className="text-slate-500">{locale === 'fa' ? 'فونت انگلیسی' : 'English Font'}</span>
            <select
              value={activeTheme.typography.fontEn}
              onChange={(e) =>
                updateActiveTheme((th) => ({ ...th, typography: { ...th.typography, fontEn: e.target.value } }))
              }
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
            >
              <option value="Plus Jakarta Sans">Plus Jakarta Sans</option>
              <option value="Manrope">Manrope</option>
            </select>
          </label>
          <label className="block space-y-1 text-xs">
            <span className="text-slate-500 tabular-nums">
              {locale === 'fa' ? `اندازه پایه متن: ${activeTheme.typography.baseSize}px` : `Base Font Size: ${activeTheme.typography.baseSize}px`}
            </span>
            <input
              type="range"
              min={14}
              max={19}
              value={activeTheme.typography.baseSize}
              onChange={(e) =>
                updateActiveTheme((th) => ({ ...th, typography: { ...th.typography, baseSize: Number(e.target.value) } }))
              }
              className="w-full accent-[#B88E38]"
            />
          </label>
        </div>

        <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
          <h3 className="text-sm font-semibold">{locale === 'fa' ? 'شکل دکمه‌ها، انحنا و فاصله‌ها' : 'Shapes, Radius & Spacing'}</h3>
          <div className="grid grid-cols-2 gap-3">
            <label className="block space-y-1 text-xs">
              <span className="text-slate-500">{locale === 'fa' ? 'فرم دکمه‌ها' : 'Button Shape'}</span>
              <select
                value={activeTheme.layout.buttonShape}
                onChange={(e) =>
                  updateActiveTheme((th) => ({
                    ...th,
                    layout: { ...th.layout, buttonShape: e.target.value as ThemeConfig['layout']['buttonShape'] },
                  }))
                }
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
              >
                <option value="sharp">{locale === 'fa' ? 'تیز' : 'Sharp'}</option>
                <option value="rounded">{locale === 'fa' ? 'گرد متعادل' : 'Rounded'}</option>
                <option value="soft">{locale === 'fa' ? 'نرم' : 'Soft'}</option>
              </select>
            </label>
            <label className="block space-y-1 text-xs">
              <span className="text-slate-500">{locale === 'fa' ? 'سایه کارت‌ها' : 'Card Shadow'}</span>
              <select
                value={activeTheme.layout.shadowMode}
                onChange={(e) =>
                  updateActiveTheme((th) => ({
                    ...th,
                    layout: { ...th.layout, shadowMode: e.target.value as ThemeConfig['layout']['shadowMode'] },
                  }))
                }
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
              >
                <option value="none">{locale === 'fa' ? 'بدون سایه' : 'None'}</option>
                <option value="subtle">{locale === 'fa' ? 'ظریف' : 'Subtle'}</option>
                <option value="elevated">{locale === 'fa' ? 'برجسته' : 'Elevated'}</option>
              </select>
            </label>
          </div>
          <label className="block space-y-1 text-xs">
            <span className="text-slate-500 tabular-nums">
              {locale === 'fa' ? `انحنای کارت‌ها: ${activeTheme.layout.radiusLg}px` : `Card Border Radius: ${activeTheme.layout.radiusLg}px`}
            </span>
            <input
              type="range"
              min={0}
              max={28}
              value={activeTheme.layout.radiusLg}
              onChange={(e) =>
                updateActiveTheme((th) => ({ ...th, layout: { ...th.layout, radiusLg: Number(e.target.value) } }))
              }
              className="w-full accent-[#B88E38]"
            />
          </label>
          <label className="block space-y-1 text-xs">
            <span className="text-slate-500 tabular-nums">
              {locale === 'fa' ? `فاصله پیش‌فرض بخش‌ها: ${activeTheme.layout.sectionSpacing}px` : `Section Spacing: ${activeTheme.layout.sectionSpacing}px`}
            </span>
            <input
              type="range"
              min={48}
              max={132}
              step={4}
              value={activeTheme.layout.sectionSpacing}
              onChange={(e) =>
                updateActiveTheme((th) => ({ ...th, layout: { ...th.layout, sectionSpacing: Number(e.target.value) } }))
              }
              className="w-full accent-[#B88E38]"
            />
          </label>
        </div>
      </div>
    </div>
  );
}
