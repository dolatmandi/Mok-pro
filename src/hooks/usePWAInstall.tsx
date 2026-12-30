import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Download, Share, WifiOff, X } from 'lucide-react';
import type { Locale } from '../types/cms';
import { MOK_EASE, modalBackdropVariants, modalPanelVariants } from '../lib/motion';
import { SpringButton } from '../components/motion/MokMotion';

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
      <span className="inline-flex items-center gap-2 text-xs text-[var(--mok-footer-text)]">
        <Check className="w-4 h-4" strokeWidth={1.75} />
        <span>{locale === 'fa' ? 'نصب‌شده روی دستگاه' : 'Installed as app'}</span>
      </span>
    );
  }

  if (!canInstall && !isIOS) return null;

  return (
    <>
      <SpringButton
        data-motion-spring="true"
        onClick={() => (isIOS ? setShowIosGuide(true) : void install())}
        className="mok-btn-secondary px-4 text-xs"
        style={{
          backgroundColor: 'transparent',
          borderColor: 'var(--color-border-strong)',
          color: 'var(--mok-footer-text)',
        }}
      >
        <Download className="w-4 h-4" strokeWidth={1.75} />
        <span>{locale === 'fa' ? 'نصب وب‌اپ MOK' : 'Install MOK App'}</span>
      </SpringButton>

      <AnimatePresence>
        {showIosGuide && (
          <motion.div
            key="ios-guide-backdrop"
            variants={modalBackdropVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="fixed inset-0 z-[var(--z-modal)] flex items-center justify-center p-4 bg-[var(--color-backdrop)]"
            onClick={() => setShowIosGuide(false)}
          >
            <motion.div
              key="ios-guide-panel"
              role="dialog"
              aria-modal="true"
              aria-label={locale === 'fa' ? 'افزودن به صفحه اصلی (iOS)' : 'Install on iPhone / iPad'}
              variants={modalPanelVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="w-full max-w-sm p-6 space-y-4 border shadow-[var(--shadow-lg)]"
              style={{
                backgroundColor: 'var(--color-surface-raised)',
                borderColor: 'var(--color-border-strong)',
                color: 'var(--color-text)',
                borderRadius: 'var(--radius-modal)',
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between gap-4">
                <h3 className="text-base font-bold">
                  {locale === 'fa' ? 'افزودن به صفحه اصلی (iOS)' : 'Install on iPhone / iPad'}
                </h3>
                <SpringButton
                  data-motion-spring="true"
                  onClick={() => setShowIosGuide(false)}
                  className="mok-btn-ghost w-11 h-11 p-0 -me-2"
                  aria-label="Close"
                >
                  <X className="w-4 h-4" strokeWidth={1.75} />
                </SpringButton>
              </div>
              <p className="text-sm mok-body mok-muted">
                {locale === 'fa'
                  ? 'در مرورگر Safari دکمه اشتراک‌گذاری (Share) را لمس کنید و گزینه «Add to Home Screen» را انتخاب نمایید.'
                  : 'Tap the Share button in Safari, then choose "Add to Home Screen" to install MOK.'}
              </p>
              <div className="flex items-center gap-2 text-xs mok-muted">
                <Share className="w-4 h-4" strokeWidth={1.75} />
                <span>Share → Add to Home Screen</span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export function OfflineIndicator({ locale }: { locale: Locale }) {
  const online = useOnlineStatus();
  return (
    <AnimatePresence initial={false}>
      {!online && (
        <motion.div
          key="offline-bar"
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.24, ease: MOK_EASE.out }}
          className="overflow-hidden"
        >
          <div
            role="status"
            className="px-4 py-3 text-xs flex items-center justify-center gap-2 border-b"
            style={{
              backgroundColor: 'var(--color-warning-soft)',
              color: 'var(--color-text)',
              borderColor: 'var(--color-warning)',
            }}
          >
            <WifiOff className="w-4 h-4 shrink-0" strokeWidth={1.75} style={{ color: 'var(--color-warning)' }} />
            <span>
              {locale === 'fa'
                ? 'اتصال اینترنت قطع است — محتوای ذخیره‌شده نمایش داده می‌شود.'
                : 'You are currently offline — showing cached content.'}
            </span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
