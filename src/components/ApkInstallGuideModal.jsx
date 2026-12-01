import { useEffect } from 'react';
import { X } from 'lucide-react';
import { isIOSBrowser } from '../utils/platform';

export default function ApkInstallGuideModal({
  open,
  onClose,
  canNativePrompt = false,
  onTriggerNativePrompt,
  apkAvailable = false,
  onDownloadApk,
}) {
  const isIOS = isIOSBrowser();

  useEffect(() => {
    if (!open) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="apk-guide-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/85 p-3 sm:items-center sm:p-6"
    >
      <div className="absolute inset-0" onClick={onClose} />

      <div className="relative z-10 max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-3xl border border-zinc-700 bg-[#14161a] p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="apk-guide-title" className="text-base font-semibold text-white">
              Install SabeelLock
            </h2>
            <p className="mt-0.5 text-xs text-zinc-300">
              Add SabeelLock to your home screen in 2 taps for instant offline use.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close install instructions"
            className="flex h-9 w-9 shrink-0 touch-manipulation items-center justify-center rounded-full border border-zinc-700 bg-[#1d2026] text-zinc-200 transition hover:bg-[#272b33] hover:text-white active:scale-90"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <ol className="mt-5 space-y-3">
          <li className="flex gap-3.5 rounded-2xl border border-zinc-700 bg-[#1a1d22] p-4">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 text-sm font-bold text-emerald-300">
              1
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-white">
                {isIOS ? 'Tap the Share button in Safari' : 'Open your browser menu'}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-zinc-300">
                {isIOS ? (
                  <>
                    Tap the <strong className="text-white">Share</strong> icon at the bottom of
                    Safari.
                  </>
                ) : (
                  <>
                    Tap the three-dots <strong className="text-white">Menu</strong> button in the
                    top corner of Chrome or Edge.
                  </>
                )}
              </p>
            </div>
          </li>

          <li className="flex gap-3.5 rounded-2xl border border-zinc-700 bg-[#1a1d22] p-4">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 text-sm font-bold text-emerald-300">
              2
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-white">
                {isIOS ? 'Tap "Add to Home Screen"' : 'Tap "Install app" or "Add to Home screen"'}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-zinc-300">
                Confirm <strong className="text-white">Install</strong> to add SabeelLock directly
                to your phone like a native app.
              </p>
            </div>
          </li>
        </ol>

        <div className="mt-5 flex flex-col gap-2 sm:flex-row">
          {canNativePrompt && (
            <button
              type="button"
              onClick={onTriggerNativePrompt}
              className="inline-flex min-h-11 flex-1 touch-manipulation items-center justify-center rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-semibold text-zinc-950 transition hover:bg-emerald-400 active:scale-[0.98]"
            >
              Install Now
            </button>
          )}

          {apkAvailable && (
            <button
              type="button"
              onClick={onDownloadApk}
              className="inline-flex min-h-11 flex-1 touch-manipulation items-center justify-center rounded-xl border border-zinc-700 bg-[#1d2026] px-4 py-2.5 text-xs font-medium text-white transition hover:bg-[#272b33] active:scale-[0.98]"
            >
              Download Android APK
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            className={`inline-flex min-h-11 flex-1 touch-manipulation items-center justify-center rounded-xl px-4 py-2.5 text-xs font-semibold transition active:scale-[0.98] ${
              canNativePrompt
                ? 'border border-zinc-700 bg-[#1d2026] text-white hover:bg-[#272b33]'
                : 'bg-emerald-500 text-zinc-950 hover:bg-emerald-400'
            }`}
          >
            Got It
          </button>
        </div>
      </div>
    </div>
  );
}
