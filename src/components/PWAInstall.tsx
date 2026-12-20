import { useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  Laptop,
  Smartphone,
  WifiOff,
  X,
} from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

type PlatformTab = 'laptop' | 'android' | 'ios';

interface InstallGuideModalProps {
  open: boolean;
  onClose: () => void;
  isInstallable: boolean;
  isIOS: boolean;
  isAndroid: boolean;
  isInIframe: boolean;
  onInstall: () => Promise<'accepted' | 'dismissed' | 'unavailable'>;
}

export function InstallGuideModal({
  open,
  onClose,
  isInstallable,
  isIOS,
  isAndroid,
  isInIframe,
  onInstall,
}: InstallGuideModalProps) {
  const defaultTab: PlatformTab = isIOS ? 'ios' : isAndroid ? 'android' : 'laptop';
  const [tab, setTab] = useState<PlatformTab>(defaultTab);
  const [copiedUrl, setCopiedUrl] = useState(false);

  if (!open) return null;

  const appUrl = typeof window !== 'undefined' ? window.location.origin : '';

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(appUrl);
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2000);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  return (
    <div
      className="no-print fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Install Word App"
    >
      <div className="w-full max-w-md rounded-lg bg-white dark:bg-[#1E2129] border border-[#D9DDE3] dark:border-[#2A2F3A] shadow-2xl overflow-hidden text-[#252525] dark:text-[#ECEEF2]">
        {/* Header */}
        <div className="bg-[#8B0000] dark:bg-[#5E0000] text-white px-5 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src="/pwa-192x192.png"
              alt="Word app icon"
              className="w-10 h-10 rounded-lg shadow-sm shrink-0 bg-white/10"
            />
            <div className="min-w-0">
              <h2 className="text-[15px] font-semibold leading-tight">Install Word App</h2>
              <p className="text-[12px] text-white/80 truncate">
                Runs offline in its own window on laptop & mobile
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close install guide"
            onClick={onClose}
            className="w-8 h-8 rounded-[4px] inline-flex items-center justify-center hover:bg-[#A61919] transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {/* Native 1-click install CTA when browser exposes beforeinstallprompt */}
          {isInstallable && (
            <button
              type="button"
              onClick={async () => {
                const outcome = await onInstall();
                if (outcome === 'accepted') onClose();
              }}
              className="w-full h-11 rounded-[6px] bg-[#1565C0] hover:bg-[#2878C7] text-white text-[13.5px] font-semibold inline-flex items-center justify-center gap-2 shadow-sm transition-colors"
            >
              <Download className="w-4 h-4" />
              Install Now (1-Click)
            </button>
          )}

          {/* Embedded preview notice */}
          {isInIframe && !isInstallable && (
            <div className="p-3 rounded-[6px] bg-[#FFF4CC] dark:bg-[#3A2E05] border border-[#FFC107] text-[12px] text-[#252525] dark:text-[#FDE68A] space-y-2">
              <p className="leading-relaxed">
                You&apos;re viewing inside a preview frame. To install as software on your device,
                first publish/share the app and open its direct link in Chrome or Edge.
              </p>
              {appUrl && (
                <button
                  type="button"
                  onClick={handleCopyUrl}
                  className="h-7 px-2.5 rounded-[4px] bg-white dark:bg-[#1E2129] border border-[#D9DDE3] dark:border-[#524312] text-[11.5px] font-medium inline-flex items-center gap-1.5 text-[#252525] dark:text-[#ECEEF2] hover:bg-[#F3F4F6]"
                >
                  {copiedUrl ? <Check className="w-3.5 h-3.5 text-[#15803D]" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedUrl ? 'Link copied' : 'Copy app link'}
                </button>
              )}
            </div>
          )}

          {/* Platform tabs */}
          <div className="grid grid-cols-3 border-b border-[#D9DDE3] dark:border-[#2A2F3A] text-[12.5px] font-medium">
            <button
              type="button"
              onClick={() => setTab('laptop')}
              className={`pb-2.5 inline-flex items-center justify-center gap-1.5 border-b-2 transition-colors ${
                tab === 'laptop'
                  ? 'border-[#8B0000] text-[#8B0000] dark:text-[#FCA5A5]'
                  : 'border-transparent text-[#666666] dark:text-[#9AA3B2] hover:text-[#252525] dark:hover:text-white'
              }`}
            >
              <Laptop className="w-3.5 h-3.5" />
              Laptop
            </button>
            <button
              type="button"
              onClick={() => setTab('android')}
              className={`pb-2.5 inline-flex items-center justify-center gap-1.5 border-b-2 transition-colors ${
                tab === 'android'
                  ? 'border-[#8B0000] text-[#8B0000] dark:text-[#FCA5A5]'
                  : 'border-transparent text-[#666666] dark:text-[#9AA3B2] hover:text-[#252525] dark:hover:text-white'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              Android
            </button>
            <button
              type="button"
              onClick={() => setTab('ios')}
              className={`pb-2.5 inline-flex items-center justify-center gap-1.5 border-b-2 transition-colors ${
                tab === 'ios'
                  ? 'border-[#8B0000] text-[#8B0000] dark:text-[#FCA5A5]'
                  : 'border-transparent text-[#666666] dark:text-[#9AA3B2] hover:text-[#252525] dark:hover:text-white'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              iPhone / iPad
            </button>
          </div>

          {/* Step-by-step instructions */}
          {tab === 'laptop' && (
            <ol className="space-y-2.5 text-[12.5px] text-[#252525] dark:text-[#D5D9E2] leading-relaxed">
              <li className="flex gap-2.5">
                <span className="w-5 h-5 rounded-full bg-[#FBEAEA] dark:bg-[#3A1919] text-[#8B0000] dark:text-[#FCA5A5] text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                  1
                </span>
                <span>Open this app&apos;s published link in <strong>Google Chrome</strong> or <strong>Microsoft Edge</strong> on Windows, macOS, Linux, or ChromeOS.</span>
              </li>
              <li className="flex gap-2.5">
                <span className="w-5 h-5 rounded-full bg-[#FBEAEA] dark:bg-[#3A1919] text-[#8B0000] dark:text-[#FCA5A5] text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                  2
                </span>
                <span>Click the <strong>Install</strong> icon inside the right side of the browser address bar (or menu <strong>⋮ → Cast, save, and share → Install Word</strong>).</span>
              </li>
              <li className="flex gap-2.5">
                <span className="w-5 h-5 rounded-full bg-[#FBEAEA] dark:bg-[#3A1919] text-[#8B0000] dark:text-[#FCA5A5] text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                  3
                </span>
                <span>Click <strong>Install</strong>. It launches as its own desktop window with taskbar/Dock icon and works completely offline.</span>
              </li>
            </ol>
          )}

          {tab === 'android' && (
            <ol className="space-y-2.5 text-[12.5px] text-[#252525] dark:text-[#D5D9E2] leading-relaxed">
              <li className="flex gap-2.5">
                <span className="w-5 h-5 rounded-full bg-[#EAF3FC] dark:bg-[#162235] text-[#1565C0] dark:text-[#93C5FD] text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                  1
                </span>
                <span>Open this app&apos;s published link in <strong>Chrome</strong> (or Edge/Samsung Internet) on your Android phone or tablet.</span>
              </li>
              <li className="flex gap-2.5">
                <span className="w-5 h-5 rounded-full bg-[#EAF3FC] dark:bg-[#162235] text-[#1565C0] dark:text-[#93C5FD] text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                  2
                </span>
                <span>Tap the <strong>⋮ Menu</strong> button at the top-right corner of Chrome.</span>
              </li>
              <li className="flex gap-2.5">
                <span className="w-5 h-5 rounded-full bg-[#EAF3FC] dark:bg-[#162235] text-[#1565C0] dark:text-[#93C5FD] text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                  3
                </span>
                <span>Tap <strong>Install app</strong> (or <strong>Add to Home screen</strong>) and confirm. Word appears in your app drawer and runs full-screen offline.</span>
              </li>
              <li className="p-2.5 rounded-[4px] bg-[#FFF4CC] dark:bg-[#3A2E05] border border-[#FFC107]/70 text-[11.5px] text-[#252525] dark:text-[#FDE68A]">
                Note: If Chrome says &ldquo;This app cannot be installed&rdquo; on a preview link, publish the app first and open the public URL in Chrome—preview links require sign-in, which blocks Android&apos;s app installer and logo check.
              </li>
            </ol>
          )}

          {tab === 'ios' && (
            <ol className="space-y-2.5 text-[12.5px] text-[#252525] dark:text-[#D5D9E2] leading-relaxed">
              <li className="flex gap-2.5">
                <span className="w-5 h-5 rounded-full bg-[#F3F4F6] dark:bg-[#262B36] text-[#252525] dark:text-[#ECEEF2] text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                  1
                </span>
                <span>Open this app&apos;s published link in <strong>Safari</strong> on iPhone or iPad.</span>
              </li>
              <li className="flex gap-2.5">
                <span className="w-5 h-5 rounded-full bg-[#F3F4F6] dark:bg-[#262B36] text-[#252525] dark:text-[#ECEEF2] text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                  2
                </span>
                <span>Tap the <strong>Share</strong> button in the Safari toolbar.</span>
              </li>
              <li className="flex gap-2.5">
                <span className="w-5 h-5 rounded-full bg-[#F3F4F6] dark:bg-[#262B36] text-[#252525] dark:text-[#ECEEF2] text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                  3
                </span>
                <span>Scroll down and tap <strong>Add to Home Screen</strong>, then tap <strong>Add</strong>.</span>
              </li>
            </ol>
          )}

          <div className="pt-2 flex justify-end">
            <button
              type="button"
              onClick={onClose}
              className="h-8 px-4 rounded-[4px] border border-[#D9DDE3] dark:border-[#2A2F3A] text-[12.5px] font-medium hover:bg-[#F3F4F6] dark:hover:bg-[#262B36] transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Compact header button mounted in TopBar.
 * Automatically hides when already running as an installed standalone app.
 */
export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, isAndroid, isInIframe, install } = usePWAInstall();
  const [guideOpen, setGuideOpen] = useState(false);

  if (isInstalled) return null;

  const handleClick = async () => {
    if (isInstallable) {
      const outcome = await install();
      if (outcome === 'unavailable') {
        setGuideOpen(true);
      }
      return;
    }
    setGuideOpen(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        title="Install Word app on laptop or Android"
        aria-label="Install app"
        className="hidden sm:inline-flex items-center gap-1.5 h-7 px-2.5 rounded-[4px] bg-[#FFC107] hover:bg-[#FFD54F] text-[#252525] text-[12px] font-semibold transition-colors whitespace-nowrap shrink-0"
      >
        <Download className="w-3.5 h-3.5" />
        <span className="hidden xl:inline">Install App</span>
      </button>

      <InstallGuideModal
        open={guideOpen}
        onClose={() => setGuideOpen(false)}
        isInstallable={isInstallable}
        isIOS={isIOS}
        isAndroid={isAndroid}
        isInIframe={isInIframe}
        onInstall={install}
      />
    </>
  );
}

/**
 * Mobile menu row mounted in MobileMoreMenu (Android & iOS phones/tablets).
 */
export function PWAInstallMenuItem({ onOpenGuide }: { onOpenGuide: () => void }) {
  const { isInstallable, isInstalled, install } = usePWAInstall();

  if (isInstalled) return null;

  const handleClick = async () => {
    if (isInstallable) {
      const outcome = await install();
      if (outcome === 'unavailable') {
        onOpenGuide();
      }
      return;
    }
    onOpenGuide();
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className="w-full h-11 px-3 rounded-lg bg-[#FFC107] hover:bg-[#FFD54F] text-[#252525] flex items-center justify-center gap-2 text-[13px] font-semibold mb-3"
    >
      <Download className="w-4 h-4" />
      Install App on Phone / Laptop
    </button>
  );
}

/**
 * Dedicated card inside File → Account / Application Options.
 */
export function PWAInstallCard() {
  const { isInstallable, isInstalled, isIOS, isAndroid, isInIframe, install } = usePWAInstall();
  const [guideOpen, setGuideOpen] = useState(false);

  return (
    <div className="p-5 rounded-[6px] bg-white dark:bg-[#1E2129] border border-[#D9DDE3] dark:border-[#2A2F3A] flex flex-wrap items-center justify-between gap-4">
      <div className="flex items-start gap-3 min-w-0">
        <img
          src="/pwa-192x192.png"
          alt="Word app icon"
          className="w-11 h-11 rounded-lg shrink-0 border border-[#D9DDE3] dark:border-[#2A2F3A]"
        />
        <div className="min-w-0">
          <div className="text-[14px] font-semibold text-[#252525] dark:text-[#ECEEF2]">
            Install as Desktop &amp; Android App
          </div>
          <p className="text-[12.5px] text-[#666666] dark:text-[#9AA3B2] mt-0.5 leading-relaxed">
            {isInstalled
              ? 'Installed on this device. Launches in its own window and works offline.'
              : 'Add Word to your laptop taskbar/Dock or Android home screen for full-screen offline editing.'}
          </p>
        </div>
      </div>

      {isInstalled ? (
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[4px] bg-[#EAF3FC] dark:bg-[#162235] text-[#0D3B66] dark:text-[#93C5FD] text-[12px] font-semibold shrink-0">
          <CheckCircle2 className="w-4 h-4 text-[#1565C0]" />
          Installed
        </span>
      ) : (
        <div className="flex items-center gap-2 shrink-0">
          {isInstallable && (
            <button
              type="button"
              onClick={install}
              className="h-9 px-4 rounded-[4px] bg-[#8B0000] hover:bg-[#A61919] text-white text-[12.5px] font-semibold inline-flex items-center gap-1.5"
            >
              <Download className="w-4 h-4" />
              Install Now
            </button>
          )}
          <button
            type="button"
            onClick={() => setGuideOpen(true)}
            className={`h-9 px-3.5 rounded-[4px] text-[12.5px] font-medium inline-flex items-center gap-1.5 ${
              isInstallable
                ? 'border border-[#D9DDE3] dark:border-[#2A2F3A] text-[#252525] dark:text-[#ECEEF2] hover:bg-[#F3F4F6] dark:hover:bg-[#262B36]'
                : 'bg-[#1565C0] hover:bg-[#2878C7] text-white'
            }`}
          >
            <Laptop className="w-4 h-4" />
            {isInstallable ? 'Instructions' : 'Install on Laptop / Android'}
          </button>
        </div>
      )}

      <InstallGuideModal
        open={guideOpen}
        onClose={() => setGuideOpen(false)}
        isInstallable={isInstallable}
        isIOS={isIOS}
        isAndroid={isAndroid}
        isInIframe={isInIframe}
        onInstall={install}
      />
    </div>
  );
}

/**
 * Floating offline connectivity banner.
 */
export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="no-print fixed bottom-10 left-4 z-50 flex items-center gap-2 rounded-[6px] bg-[#FFC107] px-3 py-1.5 text-[12px] font-semibold text-[#252525] shadow-lg border border-[#D9A300]"
    >
      <WifiOff className="w-3.5 h-3.5 shrink-0" />
      <span>Offline Mode — Editing locally, saved on this device.</span>
    </div>
  );
}

/**
 * Controlled wrapper for opening the Install Guide modal from anywhere (e.g. Mobile menu / Command Palette).
 */
export function StandaloneInstallGuide({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { isInstallable, isIOS, isAndroid, isInIframe, install } = usePWAInstall();
  return (
    <InstallGuideModal
      open={open}
      onClose={onClose}
      isInstallable={isInstallable}
      isIOS={isIOS}
      isAndroid={isAndroid}
      isInIframe={isInIframe}
      onInstall={install}
    />
  );
}
