import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  Image as ImageIcon,
  Loader2,
  RefreshCw,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type { AdminDashboardPayload, Locale, MediaItem } from '../../types/cms';
import { api } from '../../lib/api';
import { formatBytes } from '../../lib/utils';
import { SafeImage } from '../shared/MokBrandMark';
import { MediaPickerModal } from './AdminShared';

export interface DirectImageReplaceResult extends AdminDashboardPayload {
  item: { id: string; url: string; originalName: string };
  url: string;
  oldUrl: string;
  replacedCount: number;
  syncedPublished: boolean;
}

interface ImageReplaceControlProps {
  label: string;
  hint?: string;
  value?: string;
  folder?: MediaItem['folder'];
  locale: Locale;
  media: MediaItem[];
  objectContain?: boolean;
  objectPosition?: string;
  allowClear?: boolean;
  allowReplaceAllRefs?: boolean;
  onChange: (nextUrl: string) => void;
  onServerMediaUploaded?: (res: DirectImageReplaceResult) => void;
  onUploadLibraryFiles: (files: File[], folder: string) => Promise<void>;
}

const MAX_IMAGE_BYTES = 25 * 1024 * 1024;
const ALLOWED_MIME = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/svg+xml',
]);

export function ImageReplaceControl({
  label,
  hint,
  value = '',
  folder = 'general',
  locale,
  media,
  objectContain = false,
  objectPosition,
  allowClear = true,
  allowReplaceAllRefs = false,
  onChange,
  onServerMediaUploaded,
  onUploadLibraryFiles,
}: ImageReplaceControlProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [syncPublished, setSyncPublished] = useState(true);
  const [replaceAllRefs, setReplaceAllRefs] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [pickerOpen, setPickerOpen] = useState(false);

  // Revoke object URL whenever preview changes or component unmounts
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const clearPending = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl('');
    setPendingFile(null);
    setError('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleFilePicked = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setStatusMsg('');
    setError('');

    const ext = file.name.toLowerCase().split('.').pop() || '';
    const validExt = ['jpg', 'jpeg', 'png', 'webp', 'svg'].includes(ext);
    if (!validExt && !ALLOWED_MIME.has(file.type)) {
      setError(
        locale === 'fa'
          ? 'فقط فرمت‌های JPG، PNG، WebP و SVG مجاز هستند.'
          : 'Only JPG, PNG, WebP, and SVG image files are permitted.'
      );
      e.target.value = '';
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setError(
        locale === 'fa'
          ? 'حجم تصویر نباید بیش از ۲۵ مگابایت باشد.'
          : 'Image size must be 25 MB or less.'
      );
      e.target.value = '';
      return;
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    const nextPreview = URL.createObjectURL(file);
    setPendingFile(file);
    setPreviewUrl(nextPreview);
  };

  const handleConfirmUpload = async () => {
    if (!pendingFile) return;
    setUploading(true);
    setError('');
    setStatusMsg('');
    try {
      const res = await api.directReplaceImage({
        file: pendingFile,
        folder,
        oldUrl: value || undefined,
        replaceAllRefs: allowReplaceAllRefs && replaceAllRefs,
        syncPublished,
        altFa: label,
        altEn: label,
      });
      // Only update UI state AFTER the server confirms persistence
      onChange(res.url);
      if (onServerMediaUploaded) onServerMediaUploaded(res);
      clearPending();
      setStatusMsg(
        locale === 'fa'
          ? res.syncedPublished
            ? 'تصویر جایگزین شد و روی سرور ذخیره گردید.'
            : 'تصویر در پیش‌نویس جایگزین شد.'
          : res.syncedPublished
            ? 'Image replaced and persisted on server.'
            : 'Image replaced in draft.'
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : locale === 'fa'
            ? 'خطا در بارگذاری تصویر روی سرور.'
            : 'Failed to upload replacement image.'
      );
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <span className="text-xs font-semibold text-slate-700 dark:text-[#E2E0F5]">
          {label}
        </span>
        {hint && (
          <span className="text-[11px] text-slate-500 dark:text-[#AAAAC4]">{hint}</span>
        )}
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-[#BCA4FF]/18 bg-slate-50/70 dark:bg-[#05091B]/75 p-3.5 space-y-3">
        {/* Current asset preview + actions */}
        <div className="flex flex-wrap items-center gap-3.5">
          <div
            className={`relative shrink-0 overflow-hidden rounded-lg border border-slate-200 dark:border-[#BCA4FF]/22 bg-slate-900 ${
              objectContain ? 'w-20 h-20 p-1.5 flex items-center justify-center' : 'w-28 h-20'
            }`}
          >
            {value ? (
              <SafeImage
                src={value}
                alt={label}
                objectPosition={objectPosition}
                className={`w-full h-full ${objectContain ? 'object-contain' : 'object-cover'}`}
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center text-[#AAAAC4] gap-1">
                <ImageIcon className="w-5 h-5 opacity-60" />
                <span className="text-[10px]">
                  {locale === 'fa' ? 'بدون تصویر' : 'Empty'}
                </span>
              </div>
            )}
          </div>

          <div className="flex-1 min-w-[180px] space-y-2">
            <p
              dir="ltr"
              className="text-[11px] font-mono-tabular text-slate-500 dark:text-[#AAAAC4] truncate max-w-full"
              title={value}
            >
              {value || (locale === 'fa' ? 'هنوز تصویری انتخاب نشده است' : 'No image selected')}
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={uploading}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg text-xs font-semibold bg-[#7138F5] text-white hover:bg-[#963BFF] transition-colors cursor-pointer disabled:opacity-50"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>
                  {value
                    ? locale === 'fa'
                      ? 'جایگزینی تصویر'
                      : 'Replace Image'
                    : locale === 'fa'
                      ? 'آپلود تصویر'
                      : 'Upload Image'}
                </span>
              </button>
              <button
                type="button"
                disabled={uploading}
                onClick={() => setPickerOpen(true)}
                className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg text-xs font-medium border border-slate-300 dark:border-[#BCA4FF]/25 hover:border-[#7138F5] transition-colors cursor-pointer disabled:opacity-50"
              >
                <ImageIcon className="w-3.5 h-3.5" />
                <span>{locale === 'fa' ? 'کتابخانه' : 'Library'}</span>
              </button>
              {allowClear && value && !pendingFile && (
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => {
                    onChange('');
                    setStatusMsg('');
                  }}
                  className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg text-xs text-rose-500 border border-rose-300/60 dark:border-rose-500/35 hover:bg-rose-500/10 transition-colors cursor-pointer"
                  title={locale === 'fa' ? 'حذف ارجاع تصویر' : 'Clear image'}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{locale === 'fa' ? 'حذف' : 'Clear'}</span>
                </button>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept=".jpg,.jpeg,.png,.webp,.svg"
                className="hidden"
                onChange={handleFilePicked}
              />
            </div>
          </div>
        </div>

        {/* Pending Replacement Confirmation Panel */}
        {pendingFile && previewUrl && (
          <div className="rounded-lg border border-[#7138F5]/45 bg-[#7138F5]/10 p-3 space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <div
                className={`shrink-0 overflow-hidden rounded-lg border border-[#BCA4FF]/35 bg-[#05091B] ${
                  objectContain ? 'w-16 h-16 p-1 flex items-center justify-center' : 'w-24 h-16'
                }`}
              >
                <img
                  src={previewUrl}
                  alt="Replacement preview"
                  className={`w-full h-full ${objectContain ? 'object-contain' : 'object-cover'}`}
                />
              </div>
              <div className="flex-1 min-w-[160px] space-y-1">
                <p className="text-xs font-semibold text-slate-900 dark:text-[#F8F7FF]">
                  {locale === 'fa' ? 'پیش‌نمایش تصویر جدید' : 'Preview new image'}
                </p>
                <p dir="ltr" className="text-[11px] text-slate-600 dark:text-[#AAAAC4] truncate">
                  {pendingFile.name} ({formatBytes(pendingFile.size)})
                </p>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-0.5">
                  <label className="inline-flex items-center gap-1.5 text-[11px] cursor-pointer text-slate-700 dark:text-[#E2E0F5]">
                    <input
                      type="checkbox"
                      checked={syncPublished}
                      onChange={(e) => setSyncPublished(e.target.checked)}
                    />
                    <span>
                      {locale === 'fa' ? 'انتشار فوری در سایت زنده' : 'Sync live immediately'}
                    </span>
                  </label>
                  {allowReplaceAllRefs && value && (
                    <label className="inline-flex items-center gap-1.5 text-[11px] cursor-pointer text-slate-700 dark:text-[#E2E0F5]">
                      <input
                        type="checkbox"
                        checked={replaceAllRefs}
                        onChange={(e) => setReplaceAllRefs(e.target.checked)}
                      />
                      <span>
                        {locale === 'fa'
                          ? 'جایگزینی در همه بخش‌های مرتبط'
                          : 'Update all references'}
                      </span>
                    </label>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={uploading}
                onClick={handleConfirmUpload}
                className="inline-flex items-center gap-1.5 h-8 px-3.5 rounded-lg text-xs font-semibold bg-[#7138F5] text-white hover:bg-[#963BFF] cursor-pointer disabled:opacity-60"
              >
                {uploading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : error ? (
                  <RefreshCw className="w-3.5 h-3.5" />
                ) : (
                  <Check className="w-3.5 h-3.5" />
                )}
                <span>
                  {uploading
                    ? locale === 'fa'
                      ? 'در حال آپلود...'
                      : 'Uploading...'
                    : error
                      ? locale === 'fa'
                        ? 'تلاش مجدد'
                        : 'Retry Upload'
                      : locale === 'fa'
                        ? 'تایید و ذخیره تصویر'
                        : 'Confirm Replace'}
                </span>
              </button>
              <button
                type="button"
                disabled={uploading}
                onClick={clearPending}
                className="inline-flex items-center gap-1 h-8 px-3 rounded-lg text-xs border border-slate-300 dark:border-[#BCA4FF]/25 hover:bg-white/10 cursor-pointer disabled:opacity-50"
              >
                <X className="w-3.5 h-3.5" />
                <span>{locale === 'fa' ? 'انصراف' : 'Cancel'}</span>
              </button>
            </div>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg border border-rose-500/40 bg-rose-500/12 px-3 py-2 text-xs text-rose-700 dark:text-rose-200"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {statusMsg && !error && !pendingFile && (
          <div
            role="status"
            className="flex items-center gap-2 rounded-lg border border-emerald-500/35 bg-emerald-500/10 px-3 py-1.5 text-xs text-emerald-700 dark:text-emerald-200"
          >
            <Check className="w-3.5 h-3.5 shrink-0" />
            <span>{statusMsg}</span>
          </div>
        )}
      </div>

      <MediaPickerModal
        open={pickerOpen}
        media={media}
        locale={locale}
        onClose={() => setPickerOpen(false)}
        onUploadFiles={onUploadLibraryFiles}
        onSelect={(item) => {
          onChange(item.url);
          setStatusMsg(
            locale === 'fa'
              ? 'تصویر از کتابخانه انتخاب شد. برای انتشار نهایی ذخیره کنید.'
              : 'Selected from library. Save/Publish to apply live.'
          );
        }}
      />
    </div>
  );
}
