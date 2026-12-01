import { useEffect } from 'react';
import { X } from 'lucide-react';

export default function ApkInstallGuideModal({
  open,
  onClose,
  onRetryDownload,
  downloadError = '',
}) {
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
              Installing the Android App
            </h2>
            <p className="mt-0.5 text-xs text-zinc-300">
              {downloadError
                ? 'APK download check'
                : 'Your APK download has started. Follow 2 quick steps:'}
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

        {downloadError && (
          <div className="mt-4 rounded-2xl border border-amber-400/50 bg-[#2b1f0b] p-3 text-xs text-amber-100">
            {downloadError}
          </div>
        )}

        <ol className="mt-5 space-y-3">
          <li className="flex gap-3.5 rounded-2xl border border-zinc-700 bg-[#1a1d22] p-4">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 text-sm font-bold text-emerald-300">
              1
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-white">
                Tap &ldquo;Open&rdquo; on the downloaded APK
              </p>
              <p className="mt-1 text-xs leading-relaxed text-zinc-300">
                Once the download completes, tap <strong className="text-white">Open</strong> in
                your browser banner or notification shade.
              </p>
            </div>
          </li>

          <li className="flex gap-3.5 rounded-2xl border border-zinc-700 bg-[#1a1d22] p-4">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 text-sm font-bold text-emerald-300">
              2
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-white">
                Allow &ldquo;Install unknown apps&rdquo;
              </p>
              <p className="mt-1 text-xs leading-relaxed text-zinc-300">
                If Android asks for permission, tap <strong className="text-white">Settings</strong>,
                enable <strong className="text-white">Allow from this source</strong>, then tap{' '}
                <strong className="text-white">Install</strong>.
              </p>
            </div>
          </li>
        </ol>

        <div className="mt-5 flex flex-col gap-2 sm:flex-row">
          <button
            type="button"
            onClick={onRetryDownload}
            className="inline-flex min-h-11 flex-1 touch-manipulation items-center justify-center rounded-xl border border-zinc-700 bg-[#1d2026] px-4 py-2.5 text-xs font-medium text-white transition hover:bg-[#272b33] active:scale-[0.98]"
          >
            Retry Download
          </button>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-11 flex-1 touch-manipulation items-center justify-center rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-semibold text-zinc-950 transition hover:bg-emerald-400 active:scale-[0.98]"
          >
            Got It
          </button>
        </div>
      </div>
    </div>
  );
}
