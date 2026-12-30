import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ArrowDown,
  ArrowUp,
  Bold,
  Image as ImageIcon,
  Italic,
  Link2,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type {
  Locale,
  LocalizedText,
  MediaItem,
  RichBlock,
  RichBlockType,
} from '../../types/cms';
import { formatBytes, makeId, t } from '../../lib/utils';
import { modalBackdropVariants, modalPanelVariants } from '../../lib/motion';
import { SafeImage } from '../shared/MokBrandMark';

export function LocalizedField({
  label,
  value,
  onChange,
  multiline = false,
  rows = 3,
}: {
  label: string;
  value: LocalizedText;
  onChange: (next: LocalizedText) => void;
  multiline?: boolean;
  rows?: number;
}) {
  return (
    <div className="space-y-1.5">
      <span className="block text-xs font-medium text-slate-600 dark:text-slate-300">{label}</span>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
        {multiline ? (
          <>
            <textarea
              dir="rtl"
              rows={rows}
              value={value.fa}
              placeholder="فارسی"
              onChange={(e) => onChange({ ...value, fa: e.target.value })}
              className="mok-admin-input leading-relaxed"
            />
            <textarea
              dir="ltr"
              rows={rows}
              value={value.en}
              placeholder="English"
              onChange={(e) => onChange({ ...value, en: e.target.value })}
              className="mok-admin-input leading-relaxed"
            />
          </>
        ) : (
          <>
            <input
              type="text"
              dir="rtl"
              value={value.fa}
              placeholder="فارسی"
              onChange={(e) => onChange({ ...value, fa: e.target.value })}
              className="mok-admin-input"
            />
            <input
              type="text"
              dir="ltr"
              value={value.en}
              placeholder="English"
              onChange={(e) => onChange({ ...value, en: e.target.value })}
              className="mok-admin-input"
            />
          </>
        )}
      </div>
    </div>
  );
}

export function MediaPickerModal({
  open,
  media,
  locale,
  onClose,
  onSelect,
  onUploadFiles,
}: {
  open: boolean;
  media: MediaItem[];
  locale: Locale;
  onClose: () => void;
  onSelect: (item: MediaItem) => void;
  onUploadFiles: (files: File[], folder: string) => Promise<void>;
}) {
  const [query, setQuery] = useState('');
  const [uploading, setUploading] = useState(false);

  const filtered = media.filter((m) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      m.originalName.toLowerCase().includes(q) ||
      m.folder.toLowerCase().includes(q) ||
      t(m.alt, locale).toLowerCase().includes(q)
    );
  });

  const handleFileInput = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploading(true);
    try {
      await onUploadFiles(files, 'general');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="media-picker-backdrop"
          variants={modalBackdropVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.div
            key="media-picker-panel"
            role="dialog"
            aria-modal="true"
            aria-label={locale === 'fa' ? 'انتخاب تصویر از کتابخانه رسانه' : 'Select Image from Media Library'}
            variants={modalPanelVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="w-full max-w-4xl max-h-[85vh] flex flex-col rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 overflow-hidden text-slate-900 dark:text-slate-100 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
          <h3 className="font-semibold text-base">
            {locale === 'fa' ? 'انتخاب تصویر از کتابخانه رسانه' : 'Select Image from Media Library'}
          </h3>
          <button
            type="button"
            aria-label={locale === 'fa' ? 'بستن' : 'Close'}
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-5 py-3 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 absolute top-1/2 -translate-y-1/2 start-3 text-slate-400 pointer-events-none" />
            <input
              type="search"
              aria-label={locale === 'fa' ? 'جستجو در نام فایل' : 'Search filename'}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={locale === 'fa' ? 'جستجو در نام فایل...' : 'Search filename...'}
              className="mok-admin-input ps-9 pe-3"
            />
          </div>
              <label className="inline-flex items-center gap-2 h-9 px-4 rounded-lg text-xs font-semibold bg-[#7138F5] text-white cursor-pointer hover:bg-[#963BFF] transition-colors shrink-0">
            <Upload className="w-3.5 h-3.5" />
            <span>{uploading ? (locale === 'fa' ? 'در حال آپلود...' : 'Uploading...') : locale === 'fa' ? 'آپلود تصویر جدید' : 'Upload New'}</span>
            <input type="file" accept=".jpg,.jpeg,.png,.webp,.svg" multiple onChange={handleFileInput} className="hidden" />
          </label>
        </div>

        <div className="p-5 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {filtered.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelect(item);
                onClose();
              }}
              className="group text-start rounded-xl border border-slate-200 dark:border-[#BCA4FF]/20 overflow-hidden hover:border-[#7138F5] transition-colors cursor-pointer bg-slate-50 dark:bg-[#05091B]"
            >
              <div className="aspect-[4/3] overflow-hidden">
                <SafeImage src={item.url} alt={t(item.alt, locale)} className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-105" />
              </div>
              <div className="p-2.5">
                <p className="text-xs font-medium truncate">{item.originalName}</p>
                <p className="text-[11px] text-slate-500 tabular-nums">
                  {item.folder} · {formatBytes(item.size)}
                </p>
              </div>
            </button>
          ))}
        </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function RichTextEditor({
  blocks,
  onChange,
  locale,
  media,
  onUploadMedia,
}: {
  blocks: RichBlock[];
  onChange: (next: RichBlock[]) => void;
  locale: Locale;
  media: MediaItem[];
  onUploadMedia: (files: File[], folder: string) => Promise<void>;
}) {
  const [pickerBlockId, setPickerBlockId] = useState<string | null>(null);

  const addBlock = (type: RichBlockType) => {
    const newBlock: RichBlock = {
      id: makeId('blk'),
      type,
      text: type === 'divider' || type === 'image' ? undefined : { fa: '', en: '' },
      items:
        type === 'bullet_list' || type === 'numbered_list'
          ? [{ fa: '', en: '' }]
          : undefined,
      align: 'start',
      spacing: 'normal',
      imageUrl: type === 'image' ? '' : undefined,
      imageAlt: type === 'image' ? { fa: '', en: '' } : undefined,
    };
    onChange([...blocks, newBlock]);
  };

  const updateBlock = (id: string, patch: Partial<RichBlock>) => {
    onChange(blocks.map((b) => (b.id === id ? { ...b, ...patch } : b)));
  };

  const moveBlock = (index: number, delta: number) => {
    const target = index + delta;
    if (target < 0 || target >= blocks.length) return;
    const copy = [...blocks];
    const [item] = copy.splice(index, 1);
    copy.splice(target, 0, item);
    onChange(copy);
  };

  const removeBlock = (id: string) => {
    onChange(blocks.filter((b) => b.id !== id));
  };

  const blockLabels: Record<RichBlockType, string> = {
    heading2: locale === 'fa' ? 'تیتر اصلی (H2)' : 'Heading 2',
    heading3: locale === 'fa' ? 'زیرتیتر (H3)' : 'Heading 3',
    paragraph: locale === 'fa' ? 'پاراگراف' : 'Paragraph',
    bullet_list: locale === 'fa' ? 'فهرست نقطه‌ای' : 'Bullet List',
    numbered_list: locale === 'fa' ? 'فهرست عددی' : 'Numbered List',
    quote: locale === 'fa' ? 'نقل‌قول' : 'Quote',
    image: locale === 'fa' ? 'تصویر' : 'Image',
    divider: locale === 'fa' ? 'جداکننده' : 'Divider',
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-1.5 p-2 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
        {(Object.keys(blockLabels) as RichBlockType[]).map((type) => (
          <button
            key={type}
            type="button"
            onClick={() => addBlock(type)}
            className="inline-flex items-center gap-1 h-8 px-2.5 text-xs font-medium rounded-lg bg-white dark:bg-[#05091B] border border-slate-200 dark:border-[#BCA4FF]/20 hover:border-[#7138F5] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3 h-3" />
            <span>{blockLabels[type]}</span>
          </button>
        ))}
      </div>

      {blocks.length === 0 ? (
        <div className="p-8 text-center rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-xs text-slate-500">
          {locale === 'fa' ? 'برای شروع، یک بلوک از نوار بالا اضافه کنید.' : 'Add a content block from the toolbar above to begin.'}
        </div>
      ) : (
        <div className="space-y-3">
          {blocks.map((block, idx) => (
            <div
              key={block.id}
              className="mok-admin-card p-4 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  {blockLabels[block.type]}
                </span>
                <div className="flex items-center gap-1">
                  {block.type !== 'divider' && block.type !== 'image' && (
                    <>
                      <button
                        type="button"
                        onClick={() => updateBlock(block.id, { bold: !block.bold })}
                        title="Bold"
                        className={`p-1.5 rounded cursor-pointer ${block.bold ? 'bg-[#B88E38]/20 text-[#9A7225]' : 'text-slate-400 hover:text-slate-700'}`}
                      >
                        <Bold className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => updateBlock(block.id, { italic: !block.italic })}
                        title="Italic"
                        className={`p-1.5 rounded cursor-pointer ${block.italic ? 'bg-[#B88E38]/20 text-[#9A7225]' : 'text-slate-400 hover:text-slate-700'}`}
                      >
                        <Italic className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => updateBlock(block.id, { align: 'start' })}
                        className={`p-1.5 rounded cursor-pointer ${block.align === 'start' ? 'bg-slate-200 dark:bg-slate-700' : 'text-slate-400'}`}
                      >
                        <AlignRight className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => updateBlock(block.id, { align: 'center' })}
                        className={`p-1.5 rounded cursor-pointer ${block.align === 'center' ? 'bg-slate-200 dark:bg-slate-700' : 'text-slate-400'}`}
                      >
                        <AlignCenter className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => updateBlock(block.id, { align: 'end' })}
                        className={`p-1.5 rounded cursor-pointer ${block.align === 'end' ? 'bg-slate-200 dark:bg-slate-700' : 'text-slate-400'}`}
                      >
                        <AlignLeft className="w-3.5 h-3.5" />
                      </button>
                      <input
                        type="color"
                        value={block.color || '#0f172a'}
                        onChange={(e) => updateBlock(block.id, { color: e.target.value })}
                        title="Text color"
                        className="w-6 h-6 rounded border-0 cursor-pointer bg-transparent"
                      />
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => moveBlock(idx, -1)}
                    disabled={idx === 0}
                    className="p-1.5 rounded text-slate-400 hover:text-slate-700 disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveBlock(idx, 1)}
                    disabled={idx === blocks.length - 1}
                    className="p-1.5 rounded text-slate-400 hover:text-slate-700 disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeBlock(block.id)}
                    className="p-1.5 rounded text-red-500 hover:bg-red-50 dark:hover:bg-red-950 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {(block.type === 'heading2' || block.type === 'heading3' || block.type === 'quote') && block.text && (
                <LocalizedField
                  label={blockLabels[block.type]}
                  value={block.text}
                  multiline={block.type === 'quote'}
                  rows={2}
                  onChange={(next) => updateBlock(block.id, { text: next })}
                />
              )}

              {block.type === 'paragraph' && block.text && (
                <div className="space-y-3">
                  <LocalizedField
                    label={locale === 'fa' ? 'متن پاراگراف' : 'Paragraph text'}
                    value={block.text}
                    multiline
                    rows={3}
                    onChange={(next) => updateBlock(block.id, { text: next })}
                  />
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 items-end">
                    <label className="text-xs space-y-1 block">
                      <span className="text-slate-500 flex items-center gap-1">
                        <Link2 className="w-3 h-3" /> URL
                      </span>
                      <input
                        type="text"
                        dir="ltr"
                        value={block.linkUrl || ''}
                        placeholder="https://mokpro.ir/..."
                        onChange={(e) => updateBlock(block.id, { linkUrl: e.target.value })}
                        className="w-full px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-transparent text-xs"
                      />
                    </label>
                    <label className="text-xs space-y-1 block">
                      <span className="text-slate-500">{locale === 'fa' ? 'متن لینک (FA/EN)' : 'Link Label (FA)'}</span>
                      <input
                        type="text"
                        value={block.linkLabel?.fa || ''}
                        onChange={(e) =>
                          updateBlock(block.id, {
                            linkLabel: { fa: e.target.value, en: block.linkLabel?.en || '' },
                          })
                        }
                        className="w-full px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-transparent text-xs"
                      />
                    </label>
                    <label className="text-xs space-y-1 block">
                      <span className="text-slate-500">{locale === 'fa' ? 'فاصله' : 'Spacing'}</span>
                      <select
                        value={block.spacing || 'normal'}
                        onChange={(e) =>
                          updateBlock(block.id, { spacing: e.target.value as 'compact' | 'normal' | 'relaxed' })
                        }
                        className="w-full px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                      >
                        <option value="compact">{locale === 'fa' ? 'فشرده' : 'Compact'}</option>
                        <option value="normal">{locale === 'fa' ? 'معمولی' : 'Normal'}</option>
                        <option value="relaxed">{locale === 'fa' ? 'باز' : 'Relaxed'}</option>
                      </select>
                    </label>
                  </div>
                </div>
              )}

              {(block.type === 'bullet_list' || block.type === 'numbered_list') && (
                <div className="space-y-2">
                  {(block.items || []).map((item, itemIdx) => (
                    <div key={itemIdx} className="flex items-start gap-2">
                      <div className="flex-1">
                        <LocalizedField
                          label={`${locale === 'fa' ? 'مورد' : 'Item'} ${itemIdx + 1}`}
                          value={item}
                          onChange={(next) => {
                            const updated = [...(block.items || [])];
                            updated[itemIdx] = next;
                            updateBlock(block.id, { items: updated });
                          }}
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const updated = (block.items || []).filter((_, i) => i !== itemIdx);
                          updateBlock(block.id, { items: updated });
                        }}
                        className="mt-6 p-2 text-red-500 hover:bg-red-50 rounded cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => updateBlock(block.id, { items: [...(block.items || []), { fa: '', en: '' }] })}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#7138F5] dark:text-[#BCA4FF] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{locale === 'fa' ? 'افزودن مورد جدید' : 'Add list item'}</span>
                  </button>
                </div>
              )}

              {block.type === 'image' && (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-3">
                    {block.imageUrl && (
                      <SafeImage
                        src={block.imageUrl}
                        alt={t(block.imageAlt, locale)}
                        className="w-28 h-20 object-cover rounded border border-slate-200 dark:border-[#BCA4FF]/20"
                      />
                    )}
                    <button
                      type="button"
                      onClick={() => setPickerBlockId(block.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-[#BCA4FF]/25 hover:border-[#7138F5] cursor-pointer"
                    >
                      <ImageIcon className="w-3.5 h-3.5" />
                      <span>{locale === 'fa' ? 'انتخاب تصویر' : 'Choose Image'}</span>
                    </button>
                  </div>
                  <LocalizedField
                    label={locale === 'fa' ? 'متن جایگزین (Alt)' : 'Alt Text'}
                    value={block.imageAlt || { fa: '', en: '' }}
                    onChange={(next) => updateBlock(block.id, { imageAlt: next })}
                  />
                </div>
              )}

              {block.type === 'divider' && <hr className="border-slate-200 dark:border-slate-700" />}
            </div>
          ))}
        </div>
      )}

      <MediaPickerModal
        open={Boolean(pickerBlockId)}
        media={media}
        locale={locale}
        onClose={() => setPickerBlockId(null)}
        onUploadFiles={onUploadMedia}
        onSelect={(item) => {
          if (pickerBlockId) {
            updateBlock(pickerBlockId, { imageUrl: item.url, imageAlt: item.alt });
          }
        }}
      />
    </div>
  );
}
