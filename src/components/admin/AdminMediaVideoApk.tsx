import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  Check,
  Copy,
  Download,
  Eye,
  FileAudio,
  FileText,
  Image as ImageIcon,
  Loader2,
  Play,
  Plus,
  RefreshCw,
  Search,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type {
  AdminDashboardPayload,
  CmsState,
  Locale,
  MediaItem,
  VideoItem,
} from '../../types/cms';
import { api } from '../../lib/api';
import { formatBytes, formatNumber, makeId, t } from '../../lib/utils';
import { LocalizedField, MediaPickerModal } from './AdminShared';
import { SafeImage } from '../shared/MokBrandMark';

export function MediaLibraryModule({
  draft,
  locale,
  onUpdateDraft,
  onPayload,
  onNotify,
}: {
  draft: CmsState;
  locale: Locale;
  onUpdateDraft: (next: CmsState) => void;
  onPayload: (payload: AdminDashboardPayload) => void;
  onNotify: (msg: string, isError?: boolean) => void;
}) {
  const [folderFilter, setFolderFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<'all' | 'image' | 'audio' | 'document'>('all');
  const [query, setQuery] = useState('');
  const [uploadFolder, setUploadFolder] = useState('general');
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [replaceFile, setReplaceFile] = useState<File | null>(null);
  const [replacePreviewUrl, setReplacePreviewUrl] = useState('');
  const [replaceSyncLive, setReplaceSyncLive] = useState(true);
  const [replacing, setReplacing] = useState(false);
  const [replaceError, setReplaceError] = useState('');

  React.useEffect(() => {
    return () => {
      if (replacePreviewUrl) URL.revokeObjectURL(replacePreviewUrl);
    };
  }, [replacePreviewUrl]);

  const clearPendingReplace = () => {
    if (replacePreviewUrl) URL.revokeObjectURL(replacePreviewUrl);
    setReplacePreviewUrl('');
    setReplaceFile(null);
    setReplaceError('');
  };

  const folders = ['all', 'hero', 'app', 'videos', 'news', 'branding', 'audio', 'documents', 'general'];
  const filtered = draft.media.filter((m) => {
    const fType = m.fileType || 'image';
    if (folderFilter !== 'all' && m.folder !== folderFilter) return false;
    if (typeFilter !== 'all' && fType !== typeFilter) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      m.originalName.toLowerCase().includes(q) ||
      t(m.alt, locale).toLowerCase().includes(q)
    );
  });

  const handleUpload = async (files: File[]) => {
    if (files.length === 0) return;
    setUploading(true);
    try {
      const res = await api.uploadMedia(files, uploadFolder);
      onPayload(res);
      if (res.duplicates && res.duplicates.length > 0) {
        const names = res.duplicates.map((d) => d.originalName).join(', ');
        onNotify(
          locale === 'fa'
            ? `آپلود انجام شد. فایل تکراری (SHA-256 مشابه) شناسایی شد: ${names}`
            : `Uploaded. Duplicate content detected (same SHA-256): ${names}`,
          true
        );
      } else {
        onNotify(locale === 'fa' ? 'فایل‌ها با موفقیت آپلود شدند.' : 'Media files uploaded successfully.');
      }
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Upload failed', true);
    } finally {
      setUploading(false);
    }
  };

  const handleConfirmReplace = async (id: string) => {
    if (!replaceFile) return;
    setReplacing(true);
    setReplaceError('');
    try {
      const res = await api.replaceMedia(id, replaceFile, replaceSyncLive);
      onPayload(res);
      clearPendingReplace();
      onNotify(
        locale === 'fa'
          ? `فایل جایگزین شد و ${res.replacedCount} ارجاع در وب‌سایت به‌روزرسانی گردید.`
          : `File replaced and ${res.replacedCount} reference(s) updated.`
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Replace failed';
      setReplaceError(msg);
      onNotify(msg, true);
    } finally {
      setReplacing(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await api.deleteMedia(id);
      onPayload(res);
      if (editingId === id) {
        setEditingId(null);
        clearPendingReplace();
      }
      onNotify(
        res.keptFileForLiveSite
          ? locale === 'fa'
            ? 'از کتابخانه حذف شد؛ اما چون هنوز در سایت زنده ارجاع دارد، فایل روی سرور نگه داشته شد.'
            : 'Removed from library. File kept on disk because it is still referenced on the live site.'
          : locale === 'fa'
            ? 'فایل با موفقیت حذف شد.'
            : 'Asset deleted.'
      );
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Delete failed', true);
    }
  };

  const editing = draft.media.find((m) => m.id === editingId) || null;
  const updateMediaMeta = (id: string, patch: Partial<MediaItem>) => {
    onUpdateDraft({
      ...draft,
      media: draft.media.map((m) => (m.id === id ? { ...m, ...patch } : m)),
    });
  };

  const stripQ = (u?: string) => (u ? u.split('?')[0] : '');
  const getMediaUsages = (url: string): string[] => {
    const base = stripQ(url);
    if (!base) return [];
    const eq = (v?: string) => Boolean(v && stripQ(v) === base);
    const uses: string[] = [];
    if (eq(draft.settings.logoUrl)) uses.push(locale === 'fa' ? 'برند: لوگوی اصلی هدر' : 'Brand: Primary Logo');
    if (eq(draft.settings.altLogoUrl)) uses.push(locale === 'fa' ? 'برند: لوگوی دوم' : 'Brand: Alternate Logo');
    if (eq(draft.footer.logoUrl)) uses.push(locale === 'fa' ? 'فوتر: لوگوی اصلی' : 'Footer: Logo');
    if (eq(draft.footer.secondaryLogoUrl)) uses.push(locale === 'fa' ? 'فوتر: لوگوی دوم' : 'Footer: Secondary Logo');
    if (eq(draft.footer.bgImage)) uses.push(locale === 'fa' ? 'فوتر: تصویر پس‌زمینه' : 'Footer: Background');
    if (eq(draft.seo.ogImage)) uses.push('SEO: OG Image');
    if (eq(draft.seo.faviconUrl)) uses.push('SEO: Favicon');
    for (const sec of draft.homeSections) {
      if (eq(sec.bgImage)) uses.push(`${locale === 'fa' ? 'بخش' : 'Section'}: ${t(sec.title, locale)} (bg)`);
      if (eq(sec.foregroundImage)) uses.push(`${locale === 'fa' ? 'بخش' : 'Section'}: ${t(sec.title, locale)} (image)`);
      if (eq(sec.heroLogoUrl)) uses.push(`${locale === 'fa' ? 'بخش هیرو: لوگو' : 'Hero Logo'}`);
      if (sec.items?.some((it) => eq(it.imageUrl))) {
        uses.push(`${locale === 'fa' ? 'کارت بخش' : 'Section Card'}: ${t(sec.title, locale)}`);
      }
    }
    for (const p of draft.pages) {
      if (eq(p.heroImage)) uses.push(`${locale === 'fa' ? 'صفحه' : 'Page'}: /${p.slug}`);
      if (p.blocks.some((b) => eq(b.imageUrl))) uses.push(`${locale === 'fa' ? 'محتوای صفحه' : 'Page Block'}: /${p.slug}`);
    }
    for (const n of draft.news) {
      if (eq(n.featuredImage) || n.blocks.some((b) => eq(b.imageUrl))) {
        uses.push(`${locale === 'fa' ? 'خبر' : 'News'}: ${t(n.title, locale)}`);
      }
    }
    for (const v of draft.videos) {
      if (eq(v.thumbnailUrl)) uses.push(`${locale === 'fa' ? 'کاور ویدیو' : 'Video Cover'}: ${t(v.title, locale)}`);
    }
    return uses;
  };
  const editingUsages = editing ? getMediaUsages(editing.url) : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight">
            {locale === 'fa' ? 'کتابخانه رسانه و تصاویر' : 'Media Library'}
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            {locale === 'fa'
              ? 'پشتیبانی از تصاویر (JPG، PNG، WebP، SVG)، فایل صوتی (MP3، WAV، OGG) و اسناد (PDF).'
              : 'Supports images (JPG, PNG, WebP, SVG), audio (MP3, WAV, OGG), and PDF documents on server disk.'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={uploadFolder}
            onChange={(e) => setUploadFolder(e.target.value)}
            className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
          >
            <option value="general">general</option>
            <option value="hero">hero</option>
            <option value="app">app</option>
            <option value="videos">videos</option>
            <option value="news">news</option>
            <option value="branding">branding</option>
            <option value="audio">audio</option>
            <option value="documents">documents</option>
          </select>
          <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-[#7138F5] hover:bg-[#963BFF] text-white cursor-pointer transition-colors">
            <Plus className="w-4 h-4" />
            <span>{uploading ? (locale === 'fa' ? 'در حال آپلود...' : 'Uploading...') : locale === 'fa' ? 'آپلود فایل' : 'Upload Media'}</span>
            <input
              type="file"
              accept=".jpg,.jpeg,.png,.webp,.svg,.mp3,.wav,.ogg,.pdf"
              multiple
              className="hidden"
              onChange={(e) => {
                handleUpload(Array.from(e.target.files || []));
                e.target.value = '';
              }}
            />
          </label>
        </div>
      </div>

      {/* Drag & drop dropzone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragActive(false);
          handleUpload(Array.from(e.dataTransfer.files || []));
        }}
        className={`p-6 rounded-xl border-2 border-dashed text-center transition-colors text-xs ${
          dragActive
            ? 'border-[#B88E38] bg-[#B88E38]/10'
            : 'border-slate-300 dark:border-slate-700 text-slate-500'
        }`}
      >
        <Upload className="w-5 h-5 mx-auto mb-2 opacity-60" />
        <p>
          {locale === 'fa'
            ? 'تصاویر، فایل‌های صوتی یا PDF را اینجا بکشید و رها کنید تا به‌صورت همزمان بارگذاری شوند.'
            : 'Drag and drop images, audio tracks, or PDF documents here to upload simultaneously.'}
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800">
          {folders.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFolderFilter(f)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                folderFilter === f ? 'bg-white dark:bg-slate-900 shadow-sm' : 'text-slate-500'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as 'all' | 'image' | 'audio' | 'document')}
            className="px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
          >
            <option value="all">{locale === 'fa' ? 'همه نوع‌ها' : 'All types'}</option>
            <option value="image">{locale === 'fa' ? 'تصاویر' : 'Images'}</option>
            <option value="audio">{locale === 'fa' ? 'صوتی' : 'Audio'}</option>
            <option value="document">{locale === 'fa' ? 'اسناد PDF' : 'Documents'}</option>
          </select>
          <div className="relative min-w-[200px]">
            <Search className="w-4 h-4 absolute top-1/2 -translate-y-1/2 start-3 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={locale === 'fa' ? 'جستجوی فایل...' : 'Search filename...'}
              className="w-full ps-9 pe-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {filtered.map((item) => {
          const fType = item.fileType || 'image';
          return (
            <div
              key={item.id}
              onClick={() => setEditingId(item.id)}
              className={`rounded-xl border overflow-hidden cursor-pointer bg-white dark:bg-slate-900 transition-colors ${
                editingId === item.id ? 'border-[#B88E38] ring-1 ring-[#B88E38]' : 'border-slate-200 dark:border-slate-800'
              }`}
            >
              <div className="aspect-[4/3] overflow-hidden bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                {fType === 'audio' ? (
                  <FileAudio className="w-10 h-10 text-[#B88E38]" />
                ) : fType === 'document' ? (
                  <FileText className="w-10 h-10 text-[#0B172A] dark:text-[#C9A24B]" />
                ) : (
                  <SafeImage src={item.url} alt={t(item.alt, locale)} className="w-full h-full object-cover" />
                )}
              </div>
              <div className="p-3 space-y-1">
                <p className="text-xs font-semibold truncate">{item.originalName}</p>
                <p className="text-[11px] text-slate-500 tabular-nums">
                  {item.folder} · {formatBytes(item.size)}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {editing && (
        <div className="p-6 mok-admin-card space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-[#BCA4FF]/15 pb-3">
            <div>
              <h3 className="text-sm font-semibold truncate">{editing.originalName}</h3>
              <p className="text-[11px] text-slate-500 tabular-nums">
                {editing.folder} · {formatBytes(editing.size)} · v{editing.version || 1}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#7138F5] hover:bg-[#963BFF] text-white text-xs font-semibold cursor-pointer transition-colors">
                <RefreshCw className="w-3.5 h-3.5" />
                <span>{locale === 'fa' ? 'جایگزینی فایل' : 'Replace File'}</span>
                <input
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp,.svg,.mp3,.wav,.ogg,.pdf"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      clearPendingReplace();
                      setReplaceFile(f);
                      if (f.type.startsWith('image/')) {
                        setReplacePreviewUrl(URL.createObjectURL(f));
                      }
                    }
                    e.target.value = '';
                  }}
                />
              </label>
              <button
                type="button"
                onClick={() => handleDelete(editing.id)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-rose-500 border border-rose-300/60 dark:border-rose-500/35 hover:bg-rose-500/10 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{locale === 'fa' ? 'حذف' : 'Delete'}</span>
              </button>
            </div>
          </div>

          {replaceFile && (
            <div className="rounded-xl border border-[#7138F5]/45 bg-[#7138F5]/10 p-4 space-y-3">
              <div className="flex flex-wrap items-center gap-3">
                {replacePreviewUrl && (
                  <img
                    src={replacePreviewUrl}
                    alt="Replacement preview"
                    className="w-24 h-16 object-cover rounded-lg border border-[#BCA4FF]/30 bg-[#05091B]"
                  />
                )}
                <div className="flex-1 min-w-[180px] space-y-1">
                  <p className="text-xs font-semibold">
                    {locale === 'fa'
                      ? 'پیش‌نمایش جایگزینی — پس از تایید، تمام ارجاعات سایت به‌روزرسانی می‌شوند.'
                      : 'Replacement preview — confirming updates every reference across the site.'}
                  </p>
                  <p dir="ltr" className="text-[11px] opacity-75 truncate">
                    {replaceFile.name} ({formatBytes(replaceFile.size)})
                  </p>
                  <label className="inline-flex items-center gap-1.5 text-[11px] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={replaceSyncLive}
                      onChange={(e) => setReplaceSyncLive(e.target.checked)}
                    />
                    <span>{locale === 'fa' ? 'انتشار فوری در سایت زنده' : 'Publish replacement live immediately'}</span>
                  </label>
                </div>
              </div>
              {replaceError && (
                <div role="alert" className="flex items-center gap-2 text-xs text-rose-600 dark:text-rose-200">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{replaceError}</span>
                </div>
              )}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={replacing}
                  onClick={() => handleConfirmReplace(editing.id)}
                  className="inline-flex items-center gap-1.5 h-8 px-4 rounded-lg text-xs font-semibold bg-[#7138F5] text-white hover:bg-[#963BFF] cursor-pointer disabled:opacity-60"
                >
                  {replacing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                  <span>
                    {replacing
                      ? locale === 'fa' ? 'در حال جایگزینی...' : 'Replacing...'
                      : replaceError
                        ? locale === 'fa' ? 'تلاش مجدد' : 'Retry'
                        : locale === 'fa' ? 'تایید جایگزینی' : 'Confirm Replace'}
                  </span>
                </button>
                <button
                  type="button"
                  disabled={replacing}
                  onClick={clearPendingReplace}
                  className="inline-flex items-center gap-1 h-8 px-3 rounded-lg text-xs border border-slate-300 dark:border-[#BCA4FF]/25 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>{locale === 'fa' ? 'انصراف' : 'Cancel'}</span>
                </button>
              </div>
            </div>
          )}

          <p className="text-[11px] font-mono-tabular text-slate-500 break-all">URL: {editing.url}</p>
          {editing.fileType === 'audio' && (
            <audio controls src={editing.url} className="w-full" />
          )}
          {editing.fileType === 'document' && (
            <a
              href={editing.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs text-[#7138F5] dark:text-[#BCA4FF] underline"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{locale === 'fa' ? 'دریافت سند PDF' : 'Download PDF Document'}</span>
            </a>
          )}
          <LocalizedField
            label={locale === 'fa' ? 'متن جایگزین (Alt Text)' : 'Alt Text'}
            value={editing.alt}
            onChange={(next) => updateMediaMeta(editing.id, { alt: next })}
          />
          <LocalizedField
            label={locale === 'fa' ? 'کپشن (Caption)' : 'Caption'}
            value={editing.caption || { fa: '', en: '' }}
            onChange={(next) => updateMediaMeta(editing.id, { caption: next })}
          />
          <LocalizedField
            label={locale === 'fa' ? 'توضیحات' : 'Description'}
            value={editing.description}
            multiline
            rows={2}
            onChange={(next) => updateMediaMeta(editing.id, { description: next })}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="text-xs space-y-1 block">
              <span className="text-slate-500">{locale === 'fa' ? 'نسبت تصویر پیش‌فرض' : 'Default Aspect Ratio'}</span>
              <select
                value={editing.aspectRatio || 'auto'}
                onChange={(e) => updateMediaMeta(editing.id, { aspectRatio: e.target.value })}
                className="mok-admin-input"
              >
                <option value="auto">Auto</option>
                <option value="16/9">16:9 (Widescreen)</option>
                <option value="4/3">4:3 (Standard)</option>
                <option value="1/1">1:1 (Square)</option>
                <option value="3/4">3:4 (Portrait)</option>
              </select>
            </label>
            <label className="text-xs space-y-1 block">
              <span className="text-slate-500">{locale === 'fa' ? 'موقعیت کادر (Object Position)' : 'Crop Position'}</span>
              <select
                value={editing.objectPosition || 'center'}
                onChange={(e) => updateMediaMeta(editing.id, { objectPosition: e.target.value })}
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
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
            <h4 className="text-xs font-semibold">
              {locale === 'fa' ? 'ردیاب محل استفاده در سایت' : 'Media Usage Tracker'} ({editingUsages.length})
            </h4>
            {editingUsages.length === 0 ? (
              <p className="text-[11px] text-slate-500">
                {locale === 'fa'
                  ? 'این فایل در حال حاضر در هیچ بخش، صفحه یا خبری ارجاع نشده است.'
                  : 'Not currently referenced in any section, page, article, video, or SEO field.'}
              </p>
            ) : (
              <ul className="space-y-1 text-[11px] text-slate-600 dark:text-slate-300 list-disc ps-5">
                {editingUsages.map((u) => (
                  <li key={u}>{u}</li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export function VideoManagerModule({
  draft,
  locale,
  onUpdateDraft,
  onUploadMedia,
  onPreviewVideo,
  onNotify,
}: {
  draft: CmsState;
  locale: Locale;
  onUpdateDraft: (next: CmsState) => void;
  onUploadMedia: (files: File[], folder: string) => Promise<void>;
  onPreviewVideo: (video: VideoItem) => void;
  onNotify: (msg: string, isError?: boolean) => void;
}) {
  const [selectedId, setSelectedId] = useState<string | null>(draft.videos[0]?.id || null);
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [thumbPickerOpen, setThumbPickerOpen] = useState(false);

  const videos = [...draft.videos].sort((a, b) => a.order - b.order);
  const selected = videos.find((v) => v.id === selectedId) || null;

  const commit = (list: VideoItem[]) => {
    onUpdateDraft({ ...draft, videos: list.map((v, i) => ({ ...v, order: i })) });
  };

  const addVideo = () => {
    const newVid: VideoItem = {
      id: makeId('vid'),
      title: { fa: 'ویدیوی جدید', en: 'New Video' },
      description: { fa: '', en: '' },
      category: { fa: 'آموزش موسیقی', en: 'Music Education' },
      tags: ['MOK'],
      collection: 'general',
      thumbnailUrl: draft.media[0]?.url || '',
      sourceType: 'embed',
      videoUrl: '',
      embedUrl: '',
      duration: '05:00',
      publishedAt: new Date().toISOString().slice(0, 10),
      status: 'draft',
      order: videos.length,
    };
    commit([...videos, newVid]);
    setSelectedId(newVid.id);
  };

  const updateSelected = (patch: Partial<VideoItem>) => {
    if (!selected) return;
    commit(videos.map((v) => (v.id === selected.id ? { ...v, ...patch } : v)));
  };

  const move = (idx: number, delta: number) => {
    const target = idx + delta;
    if (target < 0 || target >= videos.length) return;
    const copy = [...videos];
    const [item] = copy.splice(idx, 1);
    copy.splice(target, 0, item);
    commit(copy);
  };

  const handleVideoFile = async (file: File) => {
    setUploadingVideo(true);
    try {
      const res = await api.uploadVideo(file);
      updateSelected({ sourceType: 'upload', videoUrl: res.videoUrl });
      onNotify(locale === 'fa' ? 'فایل ویدیو با موفقیت روی سرور ذخیره شد.' : 'Video uploaded to server storage.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Video upload failed', true);
    } finally {
      setUploadingVideo(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight">
            {locale === 'fa' ? 'مدیریت ویدیوها' : 'Video Manager'}
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            {locale === 'fa'
              ? 'آپلود مستقیم MP4/WebM (با پخش جریانی Range) یا افزودن لینک YouTube / Aparat / Vimeo.'
              : 'Upload MP4/WebM files streamed from disk or embed HTTPS links from YouTube, Aparat, or Vimeo.'}
          </p>
        </div>
        <button
          type="button"
          onClick={addVideo}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-[#7138F5] text-white hover:bg-[#963BFF] cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{locale === 'fa' ? 'افزودن ویدیو' : 'Add Video'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 space-y-2.5">
          {videos.map((v, idx) => (
            <div
              key={v.id}
              onClick={() => setSelectedId(v.id)}
              className={`p-3 rounded-xl border bg-white dark:bg-[#0B1230] flex items-center gap-3 cursor-pointer ${
                selectedId === v.id ? 'border-[#7138F5]' : 'border-slate-200 dark:border-[#BCA4FF]/15'
              }`}
            >
              <SafeImage src={v.thumbnailUrl} alt={t(v.title, locale)} className="w-20 h-14 object-cover rounded-lg shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold truncate">{t(v.title, locale)}</p>
                <p className="text-[11px] text-slate-500 flex items-center gap-1.5">
                  <span>
                    {v.status === 'published' ? (locale === 'fa' ? 'منتشرشده' : 'Published') : locale === 'fa' ? 'پیش‌نویس' : 'Draft'} · {v.duration}
                  </span>
                  {v.featured && <Star className="w-3 h-3 text-[#7138F5] dark:text-[#BCA4FF] fill-current" />}
                  <span className="inline-flex items-center gap-0.5 font-mono-tabular">
                    · <Eye className="w-3 h-3" /> {formatNumber(v.viewCount || 0, locale)}
                  </span>
                </p>
              </div>
              <div className="flex flex-col gap-0.5" onClick={(e) => e.stopPropagation()}>
                <button type="button" onClick={() => move(idx, -1)} className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer">
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button type="button" onClick={() => move(idx, 1)} className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer">
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="lg:col-span-7 p-6 mok-admin-card space-y-4">
          {!selected ? (
            <p className="text-sm text-slate-500 text-center py-10">
              {locale === 'fa' ? 'یک ویدیو را انتخاب کنید.' : 'Select a video to edit.'}
            </p>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => onPreviewVideo(selected)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>{locale === 'fa' ? 'پیش‌نمایش پخش' : 'Preview'}</span>
                </button>
                <div className="flex items-center gap-2">
                  <select
                    value={selected.status}
                    onChange={(e) => updateSelected({ status: e.target.value as 'draft' | 'published' })}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                  >
                    <option value="draft">{locale === 'fa' ? 'پیش‌نویس' : 'Draft'}</option>
                    <option value="published">{locale === 'fa' ? 'منتشرشده' : 'Published'}</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => {
                      commit(videos.filter((x) => x.id !== selected.id));
                      setSelectedId(null);
                    }}
                    className="p-2 rounded-lg text-red-500 hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <LocalizedField
                label={locale === 'fa' ? 'عنوان ویدیو' : 'Video Title'}
                value={selected.title}
                onChange={(next) => updateSelected({ title: next })}
              />
              <LocalizedField
                label={locale === 'fa' ? 'توضیحات' : 'Description'}
                value={selected.description}
                multiline
                rows={3}
                onChange={(next) => updateSelected({ description: next })}
              />
              <LocalizedField
                label={locale === 'fa' ? 'دسته‌بندی' : 'Category'}
                value={selected.category}
                onChange={(next) => updateSelected({ category: next })}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <label className="text-xs space-y-1 block">
                  <span className="text-slate-500">{locale === 'fa' ? 'مدت زمان' : 'Duration'}</span>
                  <input
                    type="text"
                    dir="ltr"
                    value={selected.duration}
                    onChange={(e) => updateSelected({ duration: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent font-mono-tabular"
                  />
                </label>
                <label className="text-xs space-y-1 block">
                  <span className="text-slate-500">{locale === 'fa' ? 'مجموعه' : 'Collection'}</span>
                  <input
                    type="text"
                    value={selected.collection}
                    onChange={(e) => updateSelected({ collection: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent"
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
                  <span className="text-slate-500">{locale === 'fa' ? 'زمان‌بندی انتشار' : 'Schedule Publish'}</span>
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
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(selected.featured)}
                    onChange={(e) => updateSelected({ featured: e.target.checked })}
                  />
                  <span>{locale === 'fa' ? 'ویدیوی ویژه (بنر بالای صفحه ویدیوها)' : 'Featured Video Banner'}</span>
                </label>
                <span className="text-xs text-slate-500 font-mono-tabular inline-flex items-center gap-1">
                  <Eye className="w-3.5 h-3.5" />
                  {formatNumber(selected.viewCount || 0, locale)} {locale === 'fa' ? 'بازدید' : 'views'}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100 dark:border-slate-800">
                <label className="text-xs space-y-1 block">
                  <span className="text-slate-500">{locale === 'fa' ? 'منبع ویدیو' : 'Source Type'}</span>
                  <select
                    value={selected.sourceType}
                    onChange={(e) => updateSelected({ sourceType: e.target.value as 'upload' | 'embed' })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                  >
                    <option value="embed">{locale === 'fa' ? 'لینک خارجی (آپارات/یوتیوب/Vimeo)' : 'External Embed'}</option>
                    <option value="upload">{locale === 'fa' ? 'آپلود فایل MP4/WebM' : 'Direct Server Upload'}</option>
                  </select>
                </label>
                <div className="space-y-1 text-xs">
                  <span className="text-slate-500 block">{locale === 'fa' ? 'تصویر کاور' : 'Thumbnail'}</span>
                  <button
                    type="button"
                    onClick={() => setThumbPickerOpen(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer"
                  >
                    <ImageIcon className="w-3.5 h-3.5" />
                    <span>{locale === 'fa' ? 'انتخاب تصویر کاور' : 'Choose Thumbnail'}</span>
                  </button>
                </div>
              </div>

              {selected.sourceType === 'embed' ? (
                <label className="block space-y-1 text-xs">
                  <span className="text-slate-500">{locale === 'fa' ? 'آدرس HTTPS ویدیو' : 'HTTPS Embed URL'}</span>
                  <input
                    type="url"
                    dir="ltr"
                    value={selected.embedUrl}
                    placeholder="https://www.youtube.com/watch?v=... or https://www.aparat.com/v/..."
                    onChange={(e) => updateSelected({ embedUrl: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent text-xs"
                  />
                </label>
              ) : (
                <div className="p-4 rounded-lg border border-dashed border-slate-300 dark:border-slate-700 space-y-2 text-xs">
                  <p className="text-slate-600 dark:text-slate-300">
                    {selected.videoUrl
                      ? `${locale === 'fa' ? 'فایل متصل:' : 'Attached:'} ${selected.videoUrl}`
                      : locale === 'fa'
                        ? 'فایل MP4 یا WebM را بارگذاری کنید (حداکثر ۲۵۰ مگابایت).'
                        : 'Upload an MP4 or WebM video file (max 250 MB).'}
                  </p>
                  <label className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-[#7138F5] hover:bg-[#963BFF] text-white cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploadingVideo ? (locale === 'fa' ? 'در حال آپلود...' : 'Uploading...') : locale === 'fa' ? 'انتخاب فایل ویدیو' : 'Upload Video File'}</span>
                    <input
                      type="file"
                      accept=".mp4,.webm"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleVideoFile(f);
                        e.target.value = '';
                      }}
                    />
                  </label>
                </div>
              )}

              <label className="block space-y-1 text-xs">
                <span className="text-slate-500">{locale === 'fa' ? 'آدرس زیرنویس WebVTT (اختیاری)' : 'WebVTT Subtitle URL (optional)'}</span>
                <input
                  type="text"
                  dir="ltr"
                  value={selected.subtitleUrl || ''}
                  placeholder="https://... or /subtitles/video.vtt"
                  onChange={(e) => updateSelected({ subtitleUrl: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent text-xs font-mono-tabular"
                />
              </label>

              <label className="block space-y-1 text-xs">
                <span className="text-slate-500">{locale === 'fa' ? 'برچسب‌ها (با کاما جدا کنید)' : 'Tags (comma-separated)'}</span>
                <input
                  type="text"
                  value={selected.tags.join(', ')}
                  onChange={(e) =>
                    updateSelected({
                      tags: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                    })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent text-xs"
                />
              </label>
            </>
          )}
        </div>
      </div>

      <MediaPickerModal
        open={thumbPickerOpen}
        media={draft.media}
        locale={locale}
        onClose={() => setThumbPickerOpen(false)}
        onUploadFiles={onUploadMedia}
        onSelect={(item) => updateSelected({ thumbnailUrl: item.url })}
      />
    </div>
  );
}

export function ApkManagerModule({
  draft,
  locale,
  onUpdateDraft,
  onPayload,
  onNotify,
  canDelete,
}: {
  draft: CmsState;
  locale: Locale;
  onUpdateDraft: (next: CmsState) => void;
  onPayload: (payload: AdminDashboardPayload) => void;
  onNotify: (msg: string, isError?: boolean) => void;
  canDelete: boolean;
}) {
  const [showUploadForm, setShowUploadForm] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [version, setVersion] = useState('1.1.0');
  const [versionCode, setVersionCode] = useState(110);
  const [minAndroid, setMinAndroid] = useState('Android 8.0+');
  const [notesFa, setNotesFa] = useState('');
  const [notesEn, setNotesEn] = useState('');
  const [status, setStatus] = useState<'draft' | 'published'>('published');
  const [isRecommended, setIsRecommended] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      onNotify(locale === 'fa' ? 'لطفاً فایل .apk را انتخاب کنید.' : 'Please choose an .apk file.', true);
      return;
    }
    setUploading(true);
    try {
      const res = await api.uploadApk({
        file,
        version,
        versionCode,
        minAndroid,
        notesFa,
        notesEn,
        status,
        isRecommended,
      });
      onPayload(res);
      setShowUploadForm(false);
      setFile(null);
      setNotesFa('');
      setNotesEn('');
      onNotify(
        locale === 'fa'
          ? 'فایل APK بارگذاری شد. برای نمایش عمومی روی دکمه «انتشار تغییرات» کلیک کنید.'
          : 'APK uploaded. Click Publish to make it live on the public download page.'
      );
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'APK upload failed', true);
    } finally {
      setUploading(false);
    }
  };

  const handleReplaceApk = async (id: string, nextFile: File) => {
    setUploading(true);
    try {
      const res = await api.uploadApk({
        file: nextFile,
        version: draft.apks.find((a) => a.id === id)?.version || '1.0.0',
        versionCode: draft.apks.find((a) => a.id === id)?.versionCode || 1,
        minAndroid: draft.apks.find((a) => a.id === id)?.minAndroid || 'Android 8.0+',
        notesFa: '',
        notesEn: '',
        status: 'published',
        isRecommended: true,
        replaceId: id,
      });
      onPayload(res);
      onNotify(locale === 'fa' ? 'فایل APK جایگزین شد.' : 'APK binary replaced.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Replace failed', true);
    } finally {
      setUploading(false);
    }
  };

  const setRecommended = (id: string) => {
    onUpdateDraft({
      ...draft,
      apks: draft.apks.map((a) => ({ ...a, isRecommended: a.id === id })),
    });
  };

  const toggleStatus = (id: string) => {
    onUpdateDraft({
      ...draft,
      apks: draft.apks.map((a) =>
        a.id === id ? { ...a, status: a.status === 'published' ? 'draft' : 'published' } : a
      ),
    });
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await api.deleteApk(id);
      onPayload(res);
      onNotify(locale === 'fa' ? 'نسخه حذف شد.' : 'APK release deleted.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Delete failed', true);
    }
  };

  const copyLink = async (id: string) => {
    const url = `${window.location.origin}/api/apk/${encodeURIComponent(id)}/download`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight">
            {locale === 'fa' ? 'مدیریت نسخه‌ها و فایل‌های APK' : 'APK Release Manager'}
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            {locale === 'fa'
              ? 'فایل APK با بررسی پسوند و هش SHA-256 روی سرور ذخیره شده و بدون نیاز به بیلد مجدد منتشر می‌شود.'
              : 'Upload signed .apk files directly to persistent storage with automatic SHA-256 verification and instant publishing.'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowUploadForm((v) => !v)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-[#7138F5] text-white hover:bg-[#963BFF] cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{locale === 'fa' ? 'آپلود نسخه جدید APK' : 'Upload APK'}</span>
        </button>
      </div>

      {showUploadForm && (
        <form
          onSubmit={handleUploadSubmit}
          className="p-6 rounded-xl border border-[#7138F5]/45 bg-white dark:bg-[#0B1230] space-y-4"
        >
          <h3 className="text-sm font-semibold">
            {locale === 'fa' ? 'بارگذاری فایل رسمی اندروید (.apk)' : 'Upload Official Android Package (.apk)'}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="text-xs space-y-1 block">
              <span className="text-slate-500">{locale === 'fa' ? 'شماره نسخه' : 'Version Name'}</span>
              <input
                type="text"
                required
                dir="ltr"
                value={version}
                onChange={(e) => setVersion(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent font-mono-tabular"
              />
            </label>
            <label className="text-xs space-y-1 block">
              <span className="text-slate-500">{locale === 'fa' ? 'کد نسخه (Build)' : 'Version Code'}</span>
              <input
                type="number"
                required
                dir="ltr"
                value={versionCode}
                onChange={(e) => setVersionCode(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent font-mono-tabular"
              />
            </label>
            <label className="text-xs space-y-1 block">
              <span className="text-slate-500">{locale === 'fa' ? 'حداقل اندروید' : 'Min Android'}</span>
              <input
                type="text"
                dir="ltr"
                value={minAndroid}
                onChange={(e) => setMinAndroid(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent"
              />
            </label>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <textarea
              rows={3}
              dir="rtl"
              value={notesFa}
              onChange={(e) => setNotesFa(e.target.value)}
              placeholder="یادداشت انتشار (فارسی)"
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent text-xs"
            />
            <textarea
              rows={3}
              dir="ltr"
              value={notesEn}
              onChange={(e) => setNotesEn(e.target.value)}
              placeholder="Release notes (English)"
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent text-xs"
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              <span>{file ? `${file.name} (${formatBytes(file.size)})` : locale === 'fa' ? 'انتخاب فایل .apk' : 'Select .apk file'}</span>
              <input
                type="file"
                accept=".apk"
                className="hidden"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
              />
            </label>

            <div className="flex items-center gap-4 text-xs">
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as 'draft' | 'published')}
                className="px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
              >
                <option value="published">{locale === 'fa' ? 'انتشار فوری پس از ذخیره' : 'Published'}</option>
                <option value="draft">{locale === 'fa' ? 'ذخیره به عنوان پیش‌نویس' : 'Draft'}</option>
              </select>
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isRecommended}
                  onChange={(e) => setIsRecommended(e.target.checked)}
                />
                <span>{locale === 'fa' ? 'نسخه پیشنهادی' : 'Recommended'}</span>
              </label>
            </div>
          </div>
          <div className="flex items-center gap-2 pt-2">
            <button
              type="submit"
              disabled={uploading}
              className="px-5 py-2.5 rounded-lg text-xs font-semibold bg-[#7138F5] hover:bg-[#963BFF] text-white cursor-pointer disabled:opacity-60"
            >
              {uploading ? (locale === 'fa' ? 'در حال بارگذاری...' : 'Uploading...') : locale === 'fa' ? 'ثبت و بارگذاری APK' : 'Save & Upload APK'}
            </button>
            <button
              type="button"
              onClick={() => setShowUploadForm(false)}
              className="px-4 py-2.5 rounded-lg text-xs border border-slate-200 dark:border-slate-700 cursor-pointer"
            >
              {locale === 'fa' ? 'انصراف' : 'Cancel'}
            </button>
          </div>
        </form>
      )}

      <div className="space-y-4">
        {draft.apks.map((apk) => (
          <div
            key={apk.id}
            className="p-5 mok-admin-card space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-lg font-bold font-mono-tabular">v{apk.version}</span>
                  <span className="text-xs text-slate-500 font-mono-tabular">Build {apk.versionCode}</span>
                  <span className="text-xs text-slate-500">· {apk.minAndroid}</span>
                  <span className="text-xs text-slate-500">· {apk.fileSize}</span>
                  {apk.isRecommended && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#7138F5] dark:text-[#BCA4FF]">
                      <Star className="w-3.5 h-3.5 fill-current" />
                      {locale === 'fa' ? 'پیشنهادی' : 'Recommended'}
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500 tabular-nums">
                  {apk.status === 'published' ? (locale === 'fa' ? 'منتشرشده' : 'Published') : locale === 'fa' ? 'پیش‌نویس' : 'Draft'} ·{' '}
                  {apk.releaseDate} · {formatNumber(apk.downloadCount, locale)} {locale === 'fa' ? 'دانلود' : 'downloads'} ·{' '}
                  {apk.hasFile ? (locale === 'fa' ? 'فایل واقعی روی سرور موجود است' : 'Binary ready on server') : locale === 'fa' ? 'فایل APK هنوز بارگذاری نشده' : 'No binary uploaded'}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                {!apk.isRecommended && (
                  <button
                    type="button"
                    onClick={() => setRecommended(apk.id)}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer"
                  >
                    {locale === 'fa' ? 'انتخاب به عنوان پیشنهادی' : 'Set Recommended'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => toggleStatus(apk.id)}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer"
                >
                  {apk.status === 'published' ? (locale === 'fa' ? 'تبدیل به پیش‌نویس' : 'Unpublish') : locale === 'fa' ? 'انتشار' : 'Publish'}
                </button>
                <label className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer inline-flex items-center gap-1">
                  <RefreshCw className="w-3 h-3" />
                  <span>{locale === 'fa' ? 'جایگزینی فایل' : 'Replace'}</span>
                  <input
                    type="file"
                    accept=".apk"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleReplaceApk(apk.id, f);
                      e.target.value = '';
                    }}
                  />
                </label>
                {apk.hasFile && (
                  <>
                    <button
                      type="button"
                      onClick={() => copyLink(apk.id)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer"
                    >
                      {copiedId === apk.id ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                      <span>{locale === 'fa' ? 'کپی لینک' : 'Copy Link'}</span>
                    </button>
                    <a
                      href={`/api/apk/${encodeURIComponent(apk.id)}/download`}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#7138F5] hover:bg-[#963BFF] text-white"
                    >
                      <Download className="w-3 h-3" />
                      <span>{locale === 'fa' ? 'تست دانلود' : 'Download'}</span>
                    </a>
                  </>
                )}
                {canDelete && (
                  <button
                    type="button"
                    onClick={() => handleDelete(apk.id)}
                    className="p-2 text-red-500 hover:bg-red-50 rounded-lg cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {apk.sha256 && (
              <p className="text-[11px] font-mono-tabular text-slate-500 break-all">
                SHA-256: {apk.sha256}
              </p>
            )}
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-6">
              {t(apk.releaseNotes, locale)}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
