import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bookmark,
  Download,
  FileText,
  HelpCircle,
  Newspaper,
  Play,
  Search,
  X,
} from 'lucide-react';
import type { CmsState, Locale, VideoItem } from '../../types/cms';
import { t } from '../../lib/utils';

export interface VisitorBookmarks {
  newsIds: string[];
  videoIds: string[];
}

interface GlobalSearchModalProps {
  open: boolean;
  state: CmsState;
  locale: Locale;
  bookmarks: VisitorBookmarks;
  onClose: () => void;
  onNavigate: (path: string) => void;
  onPlayVideo: (video: VideoItem) => void;
}

export function GlobalSearchModal({
  open,
  state,
  locale,
  bookmarks,
  onClose,
  onNavigate,
  onPlayVideo,
}: GlobalSearchModalProps) {
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState<'search' | 'saved'>('search');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    setTimeout(() => inputRef.current?.focus(), 40);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const publishedNews = state.news.filter((n) => n.status === 'published');
    const publishedVideos = state.videos.filter((v) => v.status === 'published');
    const publishedFaqs = state.faqs.filter((f) => f.status === 'published');
    const publishedApks = state.apks.filter((a) => a.status === 'published');

    const matchText = (...parts: (string | undefined)[]) =>
      !q || parts.some((p) => (p || '').toLowerCase().includes(q));

    return {
      news: publishedNews.filter((n) =>
        matchText(n.title.fa, n.title.en, n.excerpt.fa, n.excerpt.en, n.category.fa, n.category.en)
      ),
      videos: publishedVideos.filter((v) =>
        matchText(
          v.title.fa,
          v.title.en,
          v.description.fa,
          v.description.en,
          v.category.fa,
          v.category.en,
          v.tags.join(' ')
        )
      ),
      faqs: publishedFaqs.filter((f) =>
        matchText(f.question.fa, f.question.en, f.answer.fa, f.answer.en)
      ),
      apks: publishedApks.filter((a) =>
        matchText(a.version, a.releaseNotes.fa, a.releaseNotes.en, 'apk', 'download', 'دانلود')
      ),
      pages: state.pages.filter((p) =>
        matchText(p.title.fa, p.title.en, p.subtitle.fa, p.subtitle.en, p.slug)
      ),
    };
  }, [query, state]);

  const savedNews = state.news.filter(
    (n) => n.status === 'published' && bookmarks.newsIds.includes(n.id)
  );
  const savedVideos = state.videos.filter(
    (v) => v.status === 'published' && bookmarks.videoIds.includes(v.id)
  );

  if (!open) return null;

  const go = (path: string) => {
    onNavigate(path);
    onClose();
  };

  return (
    <div
      className="mok-modal-backdrop fixed inset-0 z-[60] bg-black/60 backdrop-blur-xs flex items-start justify-center pt-[10vh] px-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={locale === 'fa' ? 'جستجو در وب‌سایت' : 'Site search'}
        className="mok-modal-panel w-full max-w-2xl rounded-2xl border overflow-hidden flex flex-col max-h-[76vh]"
        style={{
          backgroundColor: 'var(--mok-card-bg)',
          borderColor: 'var(--mok-border)',
          color: 'var(--mok-text)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="flex items-center gap-3 px-4 py-3.5 border-b"
          style={{ borderColor: 'var(--mok-border)' }}
        >
          <Search className="w-4 h-4 opacity-55 shrink-0" />
          <input
            ref={inputRef}
            type="search"
            aria-label={locale === 'fa' ? 'عبارت جستجو' : 'Search query'}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              if (tab !== 'search') setTab('search');
            }}
            placeholder={
              locale === 'fa'
                ? 'جستجو در اخبار، ویدیوها، سوالات و نسخه‌ها...'
                : 'Search news, videos, FAQs, pages, and APK releases...'
            }
            className="flex-1 bg-transparent text-sm focus:outline-none"
          />
          <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 text-[10px] font-mono-tabular opacity-50 border rounded" style={{ borderColor: 'var(--mok-border)' }}>
            Esc
          </kbd>
          <button
            type="button"
            onClick={onClose}
            className="mok-btn-ghost w-8 h-8 p-0 opacity-70 hover:opacity-100"
            aria-label={locale === 'fa' ? 'بستن جستجو' : 'Close search'}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div
          role="tablist"
          className="flex items-center gap-5 px-4 pt-2.5 border-b text-xs font-medium"
          style={{ borderColor: 'var(--mok-border)', backgroundColor: 'var(--mok-surface-subtle)' }}
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'search'}
            onClick={() => setTab('search')}
            className={`pb-2.5 border-b-2 cursor-pointer transition-colors ${
              tab === 'search' ? 'opacity-100 font-semibold' : 'opacity-60 hover:opacity-90 border-transparent'
            }`}
            style={{ borderColor: tab === 'search' ? 'var(--mok-accent)' : 'transparent' }}
          >
            {locale === 'fa' ? 'نتایج جستجو' : 'Results'}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'saved'}
            onClick={() => setTab('saved')}
            className={`pb-2.5 border-b-2 inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
              tab === 'saved' ? 'opacity-100 font-semibold' : 'opacity-60 hover:opacity-90 border-transparent'
            }`}
            style={{ borderColor: tab === 'saved' ? 'var(--mok-accent)' : 'transparent' }}
          >
            <Bookmark className="w-3.5 h-3.5" />
            <span>
              {locale === 'fa' ? 'ذخیره‌شده‌ها' : 'Saved'} ({savedNews.length + savedVideos.length})
            </span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-4">
          {tab === 'saved' ? (
            savedNews.length === 0 && savedVideos.length === 0 ? (
              <p className="py-12 text-center text-sm opacity-60">
                {locale === 'fa'
                  ? 'هنوز هیچ مقاله یا ویدیویی را ذخیره نکرده‌اید.'
                  : 'You have not bookmarked any articles or videos yet.'}
              </p>
            ) : (
              <>
                {savedVideos.length > 0 && (
                  <div className="space-y-1">
                    <p className="px-2 text-xs font-semibold opacity-55">
                      {locale === 'fa' ? 'ویدیوهای ذخیره‌شده' : 'Saved Videos'}
                    </p>
                    {savedVideos.map((v) => (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => {
                          onPlayVideo(v);
                          onClose();
                        }}
                        className="w-full px-3 py-2.5 rounded-lg flex items-center gap-3 text-start hover:bg-[var(--mok-surface-subtle)] transition-colors cursor-pointer"
                      >
                        <Play className="w-4 h-4 shrink-0" style={{ color: 'var(--mok-accent)' }} />
                        <div className="min-w-0">
                          <p className="text-sm font-medium truncate">{t(v.title, locale)}</p>
                          <p className="text-xs opacity-60 truncate">{v.duration}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
                {savedNews.length > 0 && (
                  <div className="space-y-1">
                    <p className="px-2 text-xs font-semibold opacity-55">
                      {locale === 'fa' ? 'اخبار ذخیره‌شده' : 'Saved Articles'}
                    </p>
                    {savedNews.map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => go(`/news/${n.slug}`)}
                        className="w-full px-3 py-2.5 rounded-lg flex items-center gap-3 text-start hover:bg-[var(--mok-surface-subtle)] transition-colors cursor-pointer"
                      >
                        <Newspaper className="w-4 h-4 shrink-0" style={{ color: 'var(--mok-accent)' }} />
                        <div className="min-w-0">
                          <p className="text-sm font-medium truncate">{t(n.title, locale)}</p>
                          <p className="text-xs opacity-60 truncate">{n.publishedAt}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </>
            )
          ) : (
            <>
              {results.apks.length > 0 && (
                <div className="space-y-1">
                  <p className="px-2 text-xs font-semibold opacity-55">
                    {locale === 'fa' ? 'نسخه‌های اندروید' : 'Android Releases'}
                  </p>
                  {results.apks.slice(0, 3).map((a) => (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => go('/download')}
                      className="w-full px-3 py-2.5 rounded-lg flex items-center gap-3 text-start hover:bg-[var(--mok-surface-subtle)] transition-colors cursor-pointer"
                    >
                      <Download className="w-4 h-4 shrink-0" style={{ color: 'var(--mok-accent)' }} />
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate">
                          MOK Android v{a.version}
                        </p>
                        <p className="text-xs opacity-60 truncate">
                          {a.fileSize} · {a.minAndroid}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {results.videos.length > 0 && (
                <div className="space-y-1">
                  <p className="px-2 text-xs font-semibold opacity-55">
                    {locale === 'fa' ? 'ویدیوها' : 'Videos'}
                  </p>
                  {results.videos.slice(0, 4).map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => {
                        onPlayVideo(v);
                        onClose();
                      }}
                      className="w-full px-3 py-2.5 rounded-lg flex items-center gap-3 text-start hover:bg-[var(--mok-surface-subtle)] transition-colors cursor-pointer"
                    >
                      <Play className="w-4 h-4 shrink-0" style={{ color: 'var(--mok-accent)' }} />
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate">{t(v.title, locale)}</p>
                        <p className="text-xs opacity-60 truncate">
                          {t(v.category, locale)} · {v.duration}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {results.news.length > 0 && (
                <div className="space-y-1">
                  <p className="px-2 text-xs font-semibold opacity-55">
                    {locale === 'fa' ? 'اخبار و اطلاعیه‌ها' : 'News & Announcements'}
                  </p>
                  {results.news.slice(0, 4).map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => go(`/news/${n.slug}`)}
                      className="w-full px-3 py-2.5 rounded-lg flex items-center gap-3 text-start hover:bg-[var(--mok-surface-subtle)] transition-colors cursor-pointer"
                    >
                      <Newspaper className="w-4 h-4 shrink-0" style={{ color: 'var(--mok-accent)' }} />
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate">{t(n.title, locale)}</p>
                        <p className="text-xs opacity-60 truncate">{t(n.excerpt, locale)}</p>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {results.faqs.length > 0 && (
                <div className="space-y-1">
                  <p className="px-2 text-xs font-semibold opacity-55">
                    {locale === 'fa' ? 'پرسش‌های متداول' : 'FAQ'}
                  </p>
                  {results.faqs.slice(0, 4).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => go('/faq')}
                      className="w-full px-3 py-2.5 rounded-lg flex items-center gap-3 text-start hover:bg-[var(--mok-surface-subtle)] transition-colors cursor-pointer"
                    >
                      <HelpCircle className="w-4 h-4 shrink-0 opacity-70" />
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate">{t(f.question, locale)}</p>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {results.pages.length > 0 && (
                <div className="space-y-1">
                  <p className="px-2 text-xs font-semibold opacity-55">
                    {locale === 'fa' ? 'صفحات' : 'Pages'}
                  </p>
                  {results.pages.slice(0, 4).map((p) => (
                    <button
                      key={p.slug}
                      type="button"
                      onClick={() => go(p.slug === 'home' ? '/' : `/${p.slug}`)}
                      className="w-full px-3 py-2 rounded-lg flex items-center gap-3 text-start hover:bg-[var(--mok-surface-subtle)] transition-colors cursor-pointer"
                    >
                      <FileText className="w-4 h-4 shrink-0 opacity-60" />
                      <span className="text-sm font-medium">{t(p.title, locale)}</span>
                    </button>
                  ))}
                </div>
              )}

              {results.apks.length === 0 &&
                results.videos.length === 0 &&
                results.news.length === 0 &&
                results.faqs.length === 0 &&
                results.pages.length === 0 && (
                  <p className="py-12 text-center text-sm opacity-60">
                    {locale === 'fa' ? 'نتیجه‌ای برای این عبارت یافت نشد.' : 'No matching items found.'}
                  </p>
                )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
