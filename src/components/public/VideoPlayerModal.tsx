import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Bookmark, Eye, Play, X } from 'lucide-react';
import type { Locale, VideoItem } from '../../types/cms';
import { api } from '../../lib/api';
import { formatNumber, getEmbedIframeUrl, t } from '../../lib/utils';
import {
  modalBackdropVariants,
  modalPanelVariants,
  subtleFadeUpVariants,
  tightStaggerVariants,
} from '../../lib/motion';
import { MorphIndicator, SpringButton } from '../motion/MokMotion';
import { SafeImage } from '../shared/MokBrandMark';

interface VideoPlayerModalProps {
  video: VideoItem | null;
  allVideos?: VideoItem[];
  locale: Locale;
  isBookmarked?: boolean;
  onToggleBookmark?: (videoId: string) => void;
  onSelectVideo?: (video: VideoItem) => void;
  onClose: () => void;
}

const SPEEDS = [0.75, 1, 1.25, 1.5, 2];

export function VideoPlayerModal({
  video,
  allVideos = [],
  locale,
  isBookmarked = false,
  onToggleBookmark,
  onSelectVideo,
  onClose,
}: VideoPlayerModalProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [speed, setSpeed] = useState(1);
  const [views, setViews] = useState<number>(0);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (video) window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [video, onClose]);

  useEffect(() => {
    if (!video) return;
    setSpeed(1);
    setViews(video.viewCount || 0);
    api.trackVideoView(video.id).then((res) => {
      if (res && typeof res.views === 'number') setViews(res.views);
    });
  }, [video]);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.playbackRate = speed;
    }
  }, [speed]);

  const storageKey = video ? `mok_vid_pos_${video.id}` : '';
  const embedSrc = video && video.sourceType === 'embed' ? getEmbedIframeUrl(video.embedUrl) : null;
  const related = video
    ? allVideos.filter((v) => v.status === 'published' && v.id !== video.id).slice(0, 3)
    : [];

  const handleLoadedMetadata = () => {
    if (!videoRef.current || !storageKey) return;
    try {
      const saved = Number(localStorage.getItem(storageKey) || '0');
      if (saved > 5 && saved < videoRef.current.duration - 5) {
        videoRef.current.currentTime = saved;
      }
    } catch {
      // ignore storage errors
    }
  };

  const handleTimeUpdate = () => {
    if (!videoRef.current || !storageKey) return;
    try {
      localStorage.setItem(storageKey, String(Math.floor(videoRef.current.currentTime)));
    } catch {
      // ignore storage errors
    }
  };

  return (
    <AnimatePresence>
      {video && (
        <motion.div
          key="video-modal-backdrop"
          variants={modalBackdropVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          className="fixed inset-0 z-[var(--z-modal)] flex items-center justify-center p-4 overflow-y-auto bg-[var(--color-backdrop)]"
          onClick={onClose}
        >
          <motion.div
            key="video-modal-panel"
            role="dialog"
            aria-modal="true"
            aria-label={t(video.title, locale)}
            variants={modalPanelVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="w-full max-w-4xl overflow-hidden border my-auto shadow-[var(--shadow-lg)]"
            style={{
              backgroundColor: 'var(--color-surface-raised)',
              borderColor: 'var(--color-border-strong)',
              color: 'var(--color-text)',
              borderRadius: 'var(--radius-modal)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="flex items-center justify-between gap-4 px-6 py-4 border-b"
              style={{ borderColor: 'var(--color-border)' }}
            >
              <div className="min-w-0">
                <h3 className="text-base font-bold truncate">{t(video.title, locale)}</h3>
                <p className="text-xs mok-muted flex items-center gap-2 tabular-nums mt-1">
                  <span>{t(video.category, locale)}</span>
                  <span aria-hidden="true">·</span>
                  <span>{video.duration}</span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1">
                    <Eye className="w-3.5 h-3.5" strokeWidth={1.75} />
                    {formatNumber(views, locale)}
                  </span>
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {onToggleBookmark && (
                  <SpringButton
                    data-motion-spring="true"
                    onClick={() => onToggleBookmark(video.id)}
                    aria-label={locale === 'fa' ? 'ذخیره ویدیو' : 'Bookmark video'}
                    className="mok-btn-secondary px-3 text-xs"
                    style={{
                      color: isBookmarked ? 'var(--color-accent)' : 'var(--color-text)',
                      borderColor: isBookmarked ? 'var(--color-accent)' : 'var(--color-border-strong)',
                    }}
                  >
                    <Bookmark
                      className={`w-4 h-4 ${isBookmarked ? 'fill-current' : ''}`}
                      strokeWidth={1.75}
                    />
                    <span className="hidden sm:inline">
                      {isBookmarked
                        ? locale === 'fa'
                          ? 'ذخیره شد'
                          : 'Saved'
                        : locale === 'fa'
                          ? 'ذخیره'
                          : 'Save'}
                    </span>
                  </SpringButton>
                )}
                <SpringButton
                  data-motion-spring="true"
                  onClick={onClose}
                  aria-label={locale === 'fa' ? 'بستن ویدیو' : 'Close video'}
                  className="mok-btn-ghost w-11 h-11 p-0"
                >
                  <X className="w-5 h-5" strokeWidth={1.75} />
                </SpringButton>
              </div>
            </div>

            <div className="aspect-video bg-black flex items-center justify-center">
              {video.sourceType === 'upload' && video.videoUrl ? (
                <video
                  ref={videoRef}
                  controls
                  autoPlay
                  className="w-full h-full"
                  poster={video.thumbnailUrl}
                  src={video.videoUrl}
                  onLoadedMetadata={handleLoadedMetadata}
                  onTimeUpdate={handleTimeUpdate}
                >
                  {video.subtitleUrl && (
                    <track
                      kind="subtitles"
                      src={video.subtitleUrl}
                      srcLang={locale}
                      label={locale === 'fa' ? 'زیرنویس فارسی' : 'English'}
                      default
                    />
                  )}
                </video>
              ) : embedSrc ? (
                <iframe
                  src={embedSrc}
                  title={t(video.title, locale)}
                  className="w-full h-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <div className="p-8 text-center space-y-2 max-w-md text-[#f8f7ff]">
                  <p className="text-sm font-medium">
                    {locale === 'fa'
                      ? 'هنوز فایل ویدیویی یا لینک پخش معتبری برای این مورد تنظیم نشده است.'
                      : 'No video file or supported embed URL has been attached yet.'}
                  </p>
                  <p className="text-xs text-[#b8b8d6]">
                    {locale === 'fa'
                      ? 'مدیر سایت می‌تواند فایل MP4/WebM یا لینک آپارات، یوتیوب یا Vimeo را از بخش مدیریت ویدیوها اضافه کند.'
                      : 'Administrators can upload an MP4/WebM file or paste a YouTube, Aparat, or Vimeo URL in Video Manager.'}
                  </p>
                </div>
              )}
            </div>

            {video.sourceType === 'upload' && video.videoUrl && (
              <div
                className="px-6 py-3 border-t flex items-center justify-between gap-4 text-xs"
                style={{ borderColor: 'var(--color-border)' }}
              >
                <span className="mok-muted">
                  {locale === 'fa' ? 'سرعت پخش:' : 'Playback speed:'}
                </span>
                <div className="flex items-center gap-1">
                  {SPEEDS.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSpeed(s)}
                      className="relative min-h-11 min-w-11 px-3 rounded-lg cursor-pointer tabular-nums font-medium transition-colors"
                      style={{
                        color: speed === s ? 'var(--color-primary-text)' : 'var(--color-text-muted)',
                      }}
                    >
                      {speed === s && (
                        <MorphIndicator
                          layoutId="video-speed-pill"
                          className="absolute inset-0 rounded-lg bg-[var(--color-primary)] -z-10"
                        />
                      )}
                      <span className="relative z-10">{s}x</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {t(video.description, locale) && (
              <div
                className="px-6 py-4 text-sm mok-body mok-muted border-t"
                style={{ borderColor: 'var(--color-border)' }}
              >
                {t(video.description, locale)}
              </div>
            )}

            {related.length > 0 && onSelectVideo && (
              <div
                className="px-6 py-4 border-t space-y-3"
                style={{ borderColor: 'var(--color-border)' }}
              >
                <p className="text-xs font-bold mok-muted">
                  {locale === 'fa' ? 'ویدیوهای مرتبط' : 'Related Videos'}
                </p>
                <motion.div
                  variants={tightStaggerVariants}
                  initial="hidden"
                  animate="visible"
                  className="grid grid-cols-1 sm:grid-cols-3 gap-4"
                >
                  {related.map((rv) => (
                    <motion.button
                      key={rv.id}
                      variants={subtleFadeUpVariants}
                      type="button"
                      onClick={() => onSelectVideo(rv)}
                      className="flex items-center gap-3 p-2 rounded-lg border hover:bg-[var(--color-surface-subtle)] transition-colors text-start cursor-pointer"
                      style={{ borderColor: 'var(--color-border)' }}
                    >
                      <div
                        className="relative w-16 h-10 rounded overflow-hidden shrink-0"
                        style={{ backgroundColor: 'var(--color-media-base)' }}
                      >
                        <SafeImage
                          src={rv.thumbnailUrl}
                          alt={t(rv.title, locale)}
                          className="w-full h-full object-cover"
                        />
                        <span className="absolute inset-0 flex items-center justify-center bg-black/35 text-white">
                          <Play className="w-3 h-3 fill-current" strokeWidth={1.75} />
                        </span>
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-medium truncate">{t(rv.title, locale)}</p>
                        <p className="text-xs mok-muted tabular-nums">{rv.duration}</p>
                      </div>
                    </motion.button>
                  ))}
                </motion.div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
