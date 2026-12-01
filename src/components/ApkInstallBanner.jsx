import { X } from 'lucide-react';

export default function ApkInstallBanner({ onInstall, onDismiss }) {
  return (
    <aside
      aria-label="Install app banner"
      className="fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2 sm:px-4"
    >
      <div className="mx-auto flex max-w-xl items-center gap-3 rounded-2xl border border-emerald-500/40 bg-[#14161a] p-3.5 shadow-[0_-8px_30px_rgba(0,0,0,0.75)]">
        <p className="min-w-0 flex-1 text-xs font-medium leading-snug text-zinc-100 sm:text-sm">
          Install SabeelLock for offline access and one-tap home screen launch
        </p>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={onInstall}
            className="inline-flex min-h-10 touch-manipulation items-center rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-semibold text-zinc-950 transition hover:bg-emerald-400 active:scale-95"
          >
            Install App
          </button>

          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss install banner"
            className="flex h-10 w-10 touch-manipulation items-center justify-center rounded-xl text-zinc-300 transition hover:bg-[#1f2329] hover:text-white active:scale-90"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}
