import { useEffect, useRef, useState } from 'react';
import { Bookmark, Eye, Play, X } from 'lucide-react';
import type { Locale, VideoItem } from '../../types/cms';
import { api } from '../../lib/api';
import { formatNumber, getEmbedIframeUrl, t } from '../../lib/utils';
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

  if (!video) return null;

  const storageKey = `mok_vid_pos_${video.id}`;
  const embedSrc = video.sourceType === 'embed' ? getEmbedIframeUrl(video.embedUrl) : null;
  const related = allVideos
    .filter((v) => v.status === 'published' && v.id !== video.id)
    .slice(0, 3);

  const handleLoadedMetadata = () => {
    if (!videoRef.current) return;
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
    if (!videoRef.current) return;
    try {
      localStorage.setItem(storageKey, String(Math.floor(videoRef.current.currentTime)));
    } catch {
      // ignore storage errors
    }
  };

  return (
    <div
      className="mok-modal-backdrop fixed inset-0 z-[60] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t(video.title, locale)}
        className="mok-modal-panel w-full max-w-4xl rounded-2xl overflow-hidden border my-auto"
        style={{ backgroundColor: '#0B172A', borderColor: 'rgba(255,255,255,0.14)', color: '#F8FAFC' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-white/10">
          <div className="min-w-0">
            <h3 className="text-base font-semibold truncate">{t(video.title, locale)}</h3>
            <p className="text-xs opacity-65 flex items-center gap-2 tabular-nums">
              <span>{t(video.category, locale)}</span>
              <span>·</span>
              <span>{video.duration}</span>
              <span>·</span>
              <span className="inline-flex items-center gap-1">
                <Eye className="w-3 h-3" />
                {formatNumber(views, locale)}
              </span>
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {onToggleBookmark && (
              <button
                type="button"
                onClick={() => onToggleBookmark(video.id)}
                aria-label="Bookmark video"
                className="px-2.5 h-9 rounded-lg border border-white/15 flex items-center gap-1.5 text-xs hover:bg-white/10 cursor-pointer"
                style={{ color: isBookmarked ? '#C9A24B' : '#F8FAFC' }}
              >
                <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-current' : ''}`} />
                <span className="hidden sm:inline">
                  {isBookmarked
                    ? locale === 'fa'
                      ? 'ذخیره شد'
                      : 'Saved'
                    : locale === 'fa'
                      ? 'ذخیره'
                      : 'Save'}
                </span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close video"
              className="w-9 h-9 rounded-lg flex items-center justify-center hover:bg-white/10 cursor-pointer shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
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
            <div className="p-8 text-center space-y-2 max-w-md">
              <p className="text-sm font-medium">
                {locale === 'fa'
                  ? 'هنوز فایل ویدیویی یا لینک پخش معتبری برای این مورد تنظیم نشده است.'
                  : 'No video file or supported embed URL has been attached yet.'}
              </p>
              <p className="text-xs opacity-65">
                {locale === 'fa'
                  ? 'مدیر سایت می‌تواند فایل MP4/WebM یا لینک آپارات، یوتیوب یا Vimeo را از بخش مدیریت ویدیوها اضافه کند.'
                  : 'Administrators can upload an MP4/WebM file or paste a YouTube, Aparat, or Vimeo URL in Video Manager.'}
              </p>
            </div>
          )}
        </div>

        {video.sourceType === 'upload' && video.videoUrl && (
          <div className="px-5 py-2.5 border-t border-white/10 flex items-center justify-between gap-4 text-xs">
            <span className="opacity-65">
              {locale === 'fa' ? 'سرعت پخش:' : 'Playback speed:'}
            </span>
            <div className="flex items-center gap-1">
              {SPEEDS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSpeed(s)}
                  className={`px-2.5 py-1 rounded-md cursor-pointer tabular-nums transition-colors ${
                    speed === s ? 'bg-[#C9A24B] text-[#0B172A] font-semibold' : 'opacity-75 hover:bg-white/10 hover:opacity-100'
                  }`}
                >
                  {s}x
                </button>
              ))}
            </div>
          </div>
        )}

        {t(video.description, locale) && (
          <div className="px-5 py-4 text-sm opacity-80 mok-body border-t border-white/10">
            {t(video.description, locale)}
          </div>
        )}

        {related.length > 0 && onSelectVideo && (
          <div className="px-5 py-4 border-t border-white/10 space-y-3">
            <p className="text-xs font-semibold opacity-65">
              {locale === 'fa' ? 'ویدیوهای مرتبط' : 'Related Videos'}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {related.map((rv) => (
                <button
                  key={rv.id}
                  type="button"
                  onClick={() => onSelectVideo(rv)}
                  className="flex items-center gap-2.5 p-2 rounded-lg border border-white/10 hover:bg-white/5 hover:border-white/20 transition-colors text-start cursor-pointer"
                >
                  <div className="relative w-16 h-10 rounded overflow-hidden shrink-0 bg-slate-900">
                    <SafeImage
                      src={rv.thumbnailUrl}
                      alt={t(rv.title, locale)}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute inset-0 flex items-center justify-center bg-black/30">
                      <Play className="w-3 h-3 fill-current" />
                    </span>
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-medium truncate">{t(rv.title, locale)}</p>
                    <p className="text-[11px] opacity-60 tabular-nums">{rv.duration}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
