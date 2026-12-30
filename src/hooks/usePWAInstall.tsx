import { useEffect, useState } from 'react';
import { Check, Download, Share, WifiOff, X } from 'lucide-react';
import type { Locale } from '../types/cms';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

let deferredPrompt: BeforeInstallPromptEvent | null = null;

export function useOnlineStatus() {
  const [online, setOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  useEffect(() => {
    const up = () => setOnline(true);
    const down = () => setOnline(false);
    window.addEventListener('online', up);
    window.addEventListener('offline', down);
    return () => {
      window.removeEventListener('online', up);
      window.removeEventListener('offline', down);
    };
  }, []);
  return online;
}

export function usePWAInstall() {
  const [canInstall, setCanInstall] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
    setIsInstalled(standalone);

    const ua = window.navigator.userAgent;
    const iosDevice = /iPad|iPhone|iPod/.test(ua);
    const isSafari = /Safari/.test(ua) && !/CriOS|FxiOS/.test(ua);
    setIsIOS(iosDevice && isSafari && !standalone);

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      deferredPrompt = e as BeforeInstallPromptEvent;
      setCanInstall(true);
    };
    const onInstalled = () => {
      setIsInstalled(true);
      setCanInstall(false);
      deferredPrompt = null;
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  const install = async () => {
    if (!deferredPrompt) return false;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    deferredPrompt = null;
    setCanInstall(false);
    return outcome === 'accepted';
  };

  return { canInstall, isInstalled, isIOS, install };
}

export function PWAInstallButton({ locale }: { locale: Locale }) {
  const { canInstall, isInstalled, isIOS, install } = usePWAInstall();
  const [showIosGuide, setShowIosGuide] = useState(false);

  if (isInstalled) {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs opacity-70">
        <Check className="w-3.5 h-3.5" />
        <span>{locale === 'fa' ? 'نصب‌شده روی دستگاه' : 'Installed as app'}</span>
      </span>
    );
  }

  if (!canInstall && !isIOS) return null;

  return (
    <>
      <button
        type="button"
        onClick={() => (isIOS ? setShowIosGuide(true) : void install())}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border text-xs font-medium cursor-pointer hover:opacity-100 opacity-85 transition-opacity"
        style={{ borderColor: 'rgba(255,255,255,0.22)' }}
      >
        <Download className="w-3.5 h-3.5" />
        <span>{locale === 'fa' ? 'نصب وب‌اپ MOK' : 'Install MOK App'}</span>
      </button>

      {showIosGuide && (
        <div
          className="mok-modal-backdrop fixed inset-0 z-[60] bg-black/70 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setShowIosGuide(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={locale === 'fa' ? 'افزودن به صفحه اصلی (iOS)' : 'Install on iPhone / iPad'}
            className="mok-modal-panel w-full max-w-sm rounded-2xl p-6 space-y-4 border"
            style={{ backgroundColor: '#0B172A', borderColor: 'rgba(255,255,255,0.14)', color: '#F8FAFC' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">
                {locale === 'fa' ? 'افزودن به صفحه اصلی (iOS)' : 'Install on iPhone / iPad'}
              </h3>
              <button
                type="button"
                onClick={() => setShowIosGuide(false)}
                className="p-1.5 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs leading-6 opacity-80">
              {locale === 'fa'
                ? 'در مرورگر Safari دکمه اشتراک‌گذاری (Share) را لمس کنید و گزینه «Add to Home Screen» را انتخاب نمایید.'
                : 'Tap the Share button in Safari, then choose "Add to Home Screen" to install MOK.'}
            </p>
            <div className="flex items-center gap-2 text-xs opacity-75">
              <Share className="w-4 h-4" />
              <span>Share → Add to Home Screen</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export function OfflineIndicator({ locale }: { locale: Locale }) {
  const online = useOnlineStatus();
  if (online) return null;
  return (
    <div
      className="px-4 py-2 text-xs flex items-center justify-center gap-2 border-b"
      style={{
        backgroundColor: '#1E293B',
        color: '#F8FAFC',
        borderColor: 'rgba(255,255,255,0.12)',
      }}
    >
      <WifiOff className="w-3.5 h-3.5" />
      <span>
        {locale === 'fa'
          ? 'اتصال اینترنت قطع است — محتوای ذخیره‌شده نمایش داده می‌شود.'
          : 'You are currently offline — showing cached content.'}
      </span>
    </div>
  );
}
