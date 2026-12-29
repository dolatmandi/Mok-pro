import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Copy,
  Download,
  Image as ImageIcon,
  Play,
  Plus,
  RefreshCw,
  Search,
  Star,
  Trash2,
  Upload,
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
  const [query, setQuery] = useState('');
  const [uploadFolder, setUploadFolder] = useState('general');
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const folders = ['all', 'hero', 'app', 'videos', 'news', 'branding', 'general'];
  const filtered = draft.media.filter((m) => {
    if (folderFilter !== 'all' && m.folder !== folderFilter) return false;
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
      onNotify(locale === 'fa' ? 'تصاویر با موفقیت آپلود شدند.' : 'Images uploaded successfully.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Upload failed', true);
    } finally {
      setUploading(false);
    }
  };

  const handleReplace = async (id: string, file: File) => {
    try {
      const res = await api.replaceMedia(id, file);
      onPayload(res);
      onNotify(locale === 'fa' ? 'تصویر جایگزین شد.' : 'Image replaced.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Replace failed', true);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await api.deleteMedia(id);
      onPayload(res);
      if (editingId === id) setEditingId(null);
      onNotify(locale === 'fa' ? 'تصویر حذف شد.' : 'Image deleted.');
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

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight">
            {locale === 'fa' ? 'کتابخانه رسانه و تصاویر' : 'Media Library'}
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            {locale === 'fa'
              ? 'پشتیبانی از JPG، PNG، WebP و SVG با بررسی امنیتی فایل‌ها.'
              : 'Supports JPG, PNG, WebP, and sanitized SVG uploads stored persistently on server disk.'}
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
          </select>
          <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-[#B88E38] text-[#0B172A] cursor-pointer">
            <Plus className="w-4 h-4" />
            <span>{uploading ? (locale === 'fa' ? 'در حال آپلود...' : 'Uploading...') : locale === 'fa' ? 'آپلود تصاویر' : 'Upload Images'}</span>
            <input
              type="file"
              accept=".jpg,.jpeg,.png,.webp,.svg"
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
            ? 'فایل‌های تصویر را اینجا بکشید و رها کنید تا به‌صورت همزمان بارگذاری شوند (حداکثر ۱۲ مگابایت برای هر فایل).'
            : 'Drag and drop multiple images here to upload simultaneously (up to 12 MB per image).'}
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
        <div className="relative min-w-[220px]">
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

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {filtered.map((item) => (
          <div
            key={item.id}
            onClick={() => setEditingId(item.id)}
            className={`rounded-xl border overflow-hidden cursor-pointer bg-white dark:bg-slate-900 transition-colors ${
              editingId === item.id ? 'border-[#B88E38] ring-1 ring-[#B88E38]' : 'border-slate-200 dark:border-slate-800'
            }`}
          >
            <div className="aspect-[4/3] overflow-hidden bg-slate-100 dark:bg-slate-800">
              <SafeImage src={item.url} alt={t(item.alt, locale)} className="w-full h-full object-cover" />
            </div>
            <div className="p-3 space-y-1">
              <p className="text-xs font-semibold truncate">{item.originalName}</p>
              <p className="text-[11px] text-slate-500 tabular-nums">
                {item.folder} · {formatBytes(item.size)}
              </p>
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
            <h3 className="text-sm font-semibold truncate">{editing.originalName}</h3>
            <div className="flex items-center gap-2">
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs cursor-pointer">
                <RefreshCw className="w-3.5 h-3.5" />
                <span>{locale === 'fa' ? 'جایگزینی' : 'Replace'}</span>
                <input
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp,.svg"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleReplace(editing.id, f);
                    e.target.value = '';
                  }}
                />
              </label>
              <button
                type="button"
                onClick={() => handleDelete(editing.id)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-red-600 border border-red-200 dark:border-red-900 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{locale === 'fa' ? 'حذف' : 'Delete'}</span>
              </button>
            </div>
          </div>
          <LocalizedField
            label={locale === 'fa' ? 'متن جایگزین (Alt Text)' : 'Alt Text'}
            value={editing.alt}
            onChange={(next) => updateMediaMeta(editing.id, { alt: next })}
          />
          <LocalizedField
            label={locale === 'fa' ? 'توضیحات' : 'Description'}
            value={editing.description}
            multiline
            rows={2}
            onChange={(next) => updateMediaMeta(editing.id, { description: next })}
          />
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
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-[#B88E38] text-[#0B172A] cursor-pointer"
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
              className={`p-3 rounded-xl border bg-white dark:bg-slate-900 flex items-center gap-3 cursor-pointer ${
                selectedId === v.id ? 'border-[#B88E38]' : 'border-slate-200 dark:border-slate-800'
              }`}
            >
              <SafeImage src={v.thumbnailUrl} alt={t(v.title, locale)} className="w-20 h-14 object-cover rounded-lg shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold truncate">{t(v.title, locale)}</p>
                <p className="text-[11px] text-slate-500">
                  {v.status === 'published' ? (locale === 'fa' ? 'منتشرشده' : 'Published') : locale === 'fa' ? 'پیش‌نویس' : 'Draft'} · {v.duration}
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

        <div className="lg:col-span-7 p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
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

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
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
                  <label className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-[#0B172A] text-white cursor-pointer">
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
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-[#B88E38] text-[#0B172A] cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{locale === 'fa' ? 'آپلود نسخه جدید APK' : 'Upload APK'}</span>
        </button>
      </div>

      {showUploadForm && (
        <form
          onSubmit={handleUploadSubmit}
          className="p-6 rounded-xl border border-[#B88E38]/50 bg-white dark:bg-slate-900 space-y-4"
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
              className="px-5 py-2.5 rounded-lg text-xs font-semibold bg-[#0B172A] text-white cursor-pointer disabled:opacity-60"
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
            className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-lg font-bold font-mono-tabular">v{apk.version}</span>
                  <span className="text-xs text-slate-500 font-mono-tabular">Build {apk.versionCode}</span>
                  <span className="text-xs text-slate-500">· {apk.minAndroid}</span>
                  <span className="text-xs text-slate-500">· {apk.fileSize}</span>
                  {apk.isRecommended && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#9A7225]">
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
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#0B172A] text-white"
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
