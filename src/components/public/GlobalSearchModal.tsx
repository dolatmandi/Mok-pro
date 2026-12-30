import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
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
import {
  modalBackdropVariants,
  modalPanelVariants,
  subtleFadeUpVariants,
  tightStaggerVariants,
} from '../../lib/motion';
import { MorphIndicator, SpringButton } from '../motion/MokMotion';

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
    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 60);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', onKey);
    };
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

  const go = (path: string) => {
    onNavigate(path);
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="global-search-backdrop"
          variants={modalBackdropVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          className="fixed inset-0 z-[var(--z-modal)] flex items-start justify-center pt-[10vh] px-4 bg-[var(--color-backdrop)]"
          onClick={onClose}
        >
          <motion.div
            key="global-search-panel"
            role="dialog"
            aria-modal="true"
            aria-label={locale === 'fa' ? 'جستجو در وب‌سایت' : 'Site search'}
            variants={modalPanelVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="w-full max-w-2xl border overflow-hidden flex flex-col max-h-[76vh] shadow-[var(--shadow-lg)]"
            style={{
              backgroundColor: 'var(--color-surface-raised)',
              borderColor: 'var(--color-border-strong)',
              color: 'var(--color-text)',
              borderRadius: 'var(--radius-modal)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="flex items-center gap-3 px-4 py-3 border-b"
              style={{ borderColor: 'var(--color-border)' }}
            >
              <Search className="w-4 h-4 mok-muted shrink-0" strokeWidth={1.75} />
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
                className="flex-1 min-h-11 bg-transparent text-base text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] focus:outline-none"
              />
              <kbd
                className="hidden sm:inline-flex items-center px-2 py-1 text-xs font-mono-tabular mok-muted border rounded-lg"
                style={{ borderColor: 'var(--color-border)' }}
              >
                Esc
              </kbd>
              <SpringButton
                data-motion-spring="true"
                onClick={onClose}
                className="mok-btn-ghost w-11 h-11 p-0"
                aria-label={locale === 'fa' ? 'بستن جستجو' : 'Close search'}
              >
                <X className="w-4 h-4" strokeWidth={1.75} />
              </SpringButton>
            </div>

            <div
              role="tablist"
              className="flex items-center gap-6 px-4 border-b text-sm font-medium"
              style={{
                borderColor: 'var(--color-border)',
                backgroundColor: 'var(--color-surface-subtle)',
              }}
            >
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'search'}
                onClick={() => setTab('search')}
                className={`relative min-h-11 cursor-pointer transition-colors ${
                  tab === 'search' ? 'font-bold text-[var(--color-text)]' : 'mok-muted hover:text-[var(--color-text)]'
                }`}
              >
                {locale === 'fa' ? 'نتایج جستجو' : 'Results'}
                {tab === 'search' && (
                  <MorphIndicator
                    layoutId="search-tab-indicator"
                    className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-[var(--color-accent)]"
                  />
                )}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'saved'}
                onClick={() => setTab('saved')}
                className={`relative min-h-11 inline-flex items-center gap-2 cursor-pointer transition-colors ${
                  tab === 'saved' ? 'font-bold text-[var(--color-text)]' : 'mok-muted hover:text-[var(--color-text)]'
                }`}
              >
                <Bookmark className="w-4 h-4" strokeWidth={1.75} />
                <span>
                  {locale === 'fa' ? 'ذخیره‌شده‌ها' : 'Saved'} ({savedNews.length + savedVideos.length})
                </span>
                {tab === 'saved' && (
                  <MorphIndicator
                    layoutId="search-tab-indicator"
                    className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-[var(--color-accent)]"
                  />
                )}
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {tab === 'saved' ? (
                savedNews.length === 0 && savedVideos.length === 0 ? (
                  <p className="py-12 text-center text-sm mok-muted">
                    {locale === 'fa'
                      ? 'هنوز هیچ مقاله یا ویدیویی را ذخیره نکرده‌اید.'
                      : 'You have not bookmarked any articles or videos yet.'}
                  </p>
                ) : (
                  <motion.div
                    key="saved-tab"
                    variants={tightStaggerVariants}
                    initial="hidden"
                    animate="visible"
                    className="space-y-4"
                  >
                    {savedVideos.length > 0 && (
                      <div className="space-y-1">
                        <p className="px-3 text-xs font-bold mok-muted">
                          {locale === 'fa' ? 'ویدیوهای ذخیره‌شده' : 'Saved Videos'}
                        </p>
                        {savedVideos.map((v) => (
                          <motion.button
                            key={v.id}
                            variants={subtleFadeUpVariants}
                            type="button"
                            onClick={() => {
                              onPlayVideo(v);
                              onClose();
                            }}
                            className="w-full min-h-11 px-3 py-2 rounded-lg flex items-center gap-3 text-start hover:bg-[var(--color-surface-subtle)] transition-colors cursor-pointer"
                          >
                            <Play className="w-4 h-4 shrink-0" strokeWidth={1.75} style={{ color: 'var(--color-accent)' }} />
                            <div className="min-w-0">
                              <p className="text-sm font-medium truncate">{t(v.title, locale)}</p>
                              <p className="text-xs mok-muted truncate tabular-nums">{v.duration}</p>
                            </div>
                          </motion.button>
                        ))}
                      </div>
                    )}
                    {savedNews.length > 0 && (
                      <div className="space-y-1">
                        <p className="px-3 text-xs font-bold mok-muted">
                          {locale === 'fa' ? 'اخبار ذخیره‌شده' : 'Saved Articles'}
                        </p>
                        {savedNews.map((n) => (
                          <motion.button
                            key={n.id}
                            variants={subtleFadeUpVariants}
                            type="button"
                            onClick={() => go(`/news/${n.slug}`)}
                            className="w-full min-h-11 px-3 py-2 rounded-lg flex items-center gap-3 text-start hover:bg-[var(--color-surface-subtle)] transition-colors cursor-pointer"
                          >
                            <Newspaper className="w-4 h-4 shrink-0" strokeWidth={1.75} style={{ color: 'var(--color-accent)' }} />
                            <div className="min-w-0">
                              <p className="text-sm font-medium truncate">{t(n.title, locale)}</p>
                              <p className="text-xs mok-muted truncate tabular-nums">{n.publishedAt}</p>
                            </div>
                          </motion.button>
                        ))}
                      </div>
                    )}
                  </motion.div>
                )
              ) : (
                <motion.div
                  key={`results-${query}`}
                  variants={tightStaggerVariants}
                  initial="hidden"
                  animate="visible"
                  className="space-y-4"
                >
                  {results.apks.length > 0 && (
                    <div className="space-y-1">
                      <p className="px-3 text-xs font-bold mok-muted">
                        {locale === 'fa' ? 'نسخه‌های اندروید' : 'Android Releases'}
                      </p>
                      {results.apks.slice(0, 3).map((a) => (
                        <motion.button
                          key={a.id}
                          variants={subtleFadeUpVariants}
                          type="button"
                          onClick={() => go('/download')}
                          className="w-full min-h-11 px-3 py-2 rounded-lg flex items-center gap-3 text-start hover:bg-[var(--color-surface-subtle)] transition-colors cursor-pointer"
                        >
                          <Download className="w-4 h-4 shrink-0" strokeWidth={1.75} style={{ color: 'var(--color-accent)' }} />
                          <div className="min-w-0">
                            <p className="text-sm font-medium truncate">
                              MOK Android v{a.version}
                            </p>
                            <p className="text-xs mok-muted truncate tabular-nums">
                              {a.fileSize} · {a.minAndroid}
                            </p>
                          </div>
                        </motion.button>
                      ))}
                    </div>
                  )}

                  {results.videos.length > 0 && (
                    <div className="space-y-1">
                      <p className="px-3 text-xs font-bold mok-muted">
                        {locale === 'fa' ? 'ویدیوها' : 'Videos'}
                      </p>
                      {results.videos.slice(0, 4).map((v) => (
                        <motion.button
                          key={v.id}
                          variants={subtleFadeUpVariants}
                          type="button"
                          onClick={() => {
                            onPlayVideo(v);
                            onClose();
                          }}
                          className="w-full min-h-11 px-3 py-2 rounded-lg flex items-center gap-3 text-start hover:bg-[var(--color-surface-subtle)] transition-colors cursor-pointer"
                        >
                          <Play className="w-4 h-4 shrink-0" strokeWidth={1.75} style={{ color: 'var(--color-accent)' }} />
                          <div className="min-w-0">
                            <p className="text-sm font-medium truncate">{t(v.title, locale)}</p>
                            <p className="text-xs mok-muted truncate tabular-nums">
                              {t(v.category, locale)} · {v.duration}
                            </p>
                          </div>
                        </motion.button>
                      ))}
                    </div>
                  )}

                  {results.news.length > 0 && (
                    <div className="space-y-1">
                      <p className="px-3 text-xs font-bold mok-muted">
                        {locale === 'fa' ? 'اخبار و اطلاعیه‌ها' : 'News & Announcements'}
                      </p>
                      {results.news.slice(0, 4).map((n) => (
                        <motion.button
                          key={n.id}
                          variants={subtleFadeUpVariants}
                          type="button"
                          onClick={() => go(`/news/${n.slug}`)}
                          className="w-full min-h-11 px-3 py-2 rounded-lg flex items-center gap-3 text-start hover:bg-[var(--color-surface-subtle)] transition-colors cursor-pointer"
                        >
                          <Newspaper className="w-4 h-4 shrink-0" strokeWidth={1.75} style={{ color: 'var(--color-accent)' }} />
                          <div className="min-w-0">
                            <p className="text-sm font-medium truncate">{t(n.title, locale)}</p>
                            <p className="text-xs mok-muted truncate">{t(n.excerpt, locale)}</p>
                          </div>
                        </motion.button>
                      ))}
                    </div>
                  )}

                  {results.faqs.length > 0 && (
                    <div className="space-y-1">
                      <p className="px-3 text-xs font-bold mok-muted">
                        {locale === 'fa' ? 'پرسش‌های متداول' : 'FAQ'}
                      </p>
                      {results.faqs.slice(0, 4).map((f) => (
                        <motion.button
                          key={f.id}
                          variants={subtleFadeUpVariants}
                          type="button"
                          onClick={() => go('/faq')}
                          className="w-full min-h-11 px-3 py-2 rounded-lg flex items-center gap-3 text-start hover:bg-[var(--color-surface-subtle)] transition-colors cursor-pointer"
                        >
                          <HelpCircle className="w-4 h-4 shrink-0 mok-muted" strokeWidth={1.75} />
                          <div className="min-w-0">
                            <p className="text-sm font-medium truncate">{t(f.question, locale)}</p>
                          </div>
                        </motion.button>
                      ))}
                    </div>
                  )}

                  {results.pages.length > 0 && (
                    <div className="space-y-1">
                      <p className="px-3 text-xs font-bold mok-muted">
                        {locale === 'fa' ? 'صفحات' : 'Pages'}
                      </p>
                      {results.pages.slice(0, 4).map((p) => (
                        <motion.button
                          key={p.slug}
                          variants={subtleFadeUpVariants}
                          type="button"
                          onClick={() => go(p.slug === 'home' ? '/' : `/${p.slug}`)}
                          className="w-full min-h-11 px-3 py-2 rounded-lg flex items-center gap-3 text-start hover:bg-[var(--color-surface-subtle)] transition-colors cursor-pointer"
                        >
                          <FileText className="w-4 h-4 shrink-0 mok-muted" strokeWidth={1.75} />
                          <span className="text-sm font-medium">{t(p.title, locale)}</span>
                        </motion.button>
                      ))}
                    </div>
                  )}

                  {results.apks.length === 0 &&
                    results.videos.length === 0 &&
                    results.news.length === 0 &&
                    results.faqs.length === 0 &&
                    results.pages.length === 0 && (
                      <p className="py-12 text-center text-sm mok-muted">
                        {locale === 'fa' ? 'نتیجه‌ای برای این عبارت یافت نشد.' : 'No matching items found.'}
                      </p>
                    )}
                </motion.div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
