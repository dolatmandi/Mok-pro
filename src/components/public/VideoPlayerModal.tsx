import { useEffect } from 'react';
import { X } from 'lucide-react';
import type { Locale, VideoItem } from '../../types/cms';
import { getEmbedIframeUrl, t } from '../../lib/utils';

interface VideoPlayerModalProps {
  video: VideoItem | null;
  locale: Locale;
  onClose: () => void;
}

export function VideoPlayerModal({ video, locale, onClose }: VideoPlayerModalProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (video) window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [video, onClose]);

  if (!video) return null;

  const embedSrc = video.sourceType === 'embed' ? getEmbedIframeUrl(video.embedUrl) : null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl rounded-xl overflow-hidden border shadow-2xl"
        style={{ backgroundColor: '#0B172A', borderColor: 'rgba(255,255,255,0.14)', color: '#F8FAFC' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10">
          <div className="min-w-0">
            <h3 className="text-base font-semibold truncate">{t(video.title, locale)}</h3>
            <p className="text-xs opacity-65">
              {t(video.category, locale)} · {video.duration}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close video"
            className="w-9 h-9 rounded-lg flex items-center justify-center hover:bg-white/10 cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="aspect-video bg-black flex items-center justify-center">
          {video.sourceType === 'upload' && video.videoUrl ? (
            <video
              controls
              autoPlay
              className="w-full h-full"
              poster={video.thumbnailUrl}
              src={video.videoUrl}
            />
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

        {t(video.description, locale) && (
          <div className="px-5 py-4 text-sm opacity-80 leading-7 border-t border-white/10">
            {t(video.description, locale)}
          </div>
        )}
      </div>
    </div>
  );
}
