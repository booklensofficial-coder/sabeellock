import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

export default function PrivacyPolicyModal({ open, onClose }) {
  const closeButtonRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();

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
      aria-labelledby="privacy-modal-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/85 p-3 sm:items-center sm:p-6"
    >
      <div className="absolute inset-0" onClick={onClose} />

      <div className="relative z-10 max-h-[88dvh] w-full max-w-lg overflow-y-auto rounded-3xl border border-zinc-700 bg-[#14161a] p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="privacy-modal-title" className="text-base font-semibold text-white sm:text-lg">
              Privacy Policy and Licenses
            </h2>
            <p className="mt-0.5 text-xs text-zinc-300">
              Effective December 1, 2026 | SabeelLock
            </p>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close privacy policy and licenses"
            className="flex h-9 w-9 shrink-0 touch-manipulation items-center justify-center rounded-full border border-zinc-700 bg-[#1d2026] text-zinc-200 transition hover:bg-[#272b33] hover:text-white active:scale-90"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 space-y-4 text-xs leading-relaxed text-zinc-200 sm:text-sm">
          <section className="rounded-2xl border border-zinc-700 bg-[#1a1d22] p-4">
            <h3 className="text-sm font-semibold text-white">1. Zero Data Collection</h3>
            <p className="mt-1.5 text-zinc-300">
              SabeelLock does not collect, store, track, sell, or transmit any personal
              information, analytics, device identifiers, or crash reports. There are no user
              accounts, email lists, or backend servers.
            </p>
          </section>

          <section className="rounded-2xl border border-zinc-700 bg-[#1a1d22] p-4">
            <h3 className="text-sm font-semibold text-white">2. Offline Storage and Photos</h3>
            <p className="mt-1.5 text-zinc-300">
              The Android app removes the <code className="text-emerald-300">INTERNET</code>{' '}
              permission completely. Any photo or custom text you select stays strictly on your
              device and is saved only in local app storage if you choose to apply it to your
              lock screen.
            </p>
          </section>

          <section className="rounded-2xl border border-zinc-700 bg-[#1a1d22] p-4">
            <h3 className="text-sm font-semibold text-white">3. Children&apos;s Privacy</h3>
            <p className="mt-1.5 text-zinc-300">
              Because this app collects no personal data from any user, no data is collected from
              children under 13 (or any applicable minimum age in your region).
            </p>
          </section>

          <section className="rounded-2xl border border-zinc-700 bg-[#1a1d22] p-4">
            <h3 className="text-sm font-semibold text-white">4. Optional Support</h3>
            <p className="mt-1.5 text-zinc-300">
              All features in SabeelLock are free with no hidden fees or subscriptions.
              Donations via the optional QR modal are completely voluntary and handled externally
              by your own UPI app.
            </p>
          </section>

          <section className="rounded-2xl border border-zinc-700 bg-[#1a1d22] p-4">
            <h3 className="text-sm font-semibold text-white">5. Font and Asset Licenses</h3>
            <ul className="mt-1.5 list-disc space-y-1 pl-4 text-zinc-300">
              <li>
                <strong className="text-white">Amiri Arabic Font:</strong> SIL Open Font License
                1.1 (OFL-1.1).
              </li>
              <li>
                <strong className="text-white">Outfit Display Font:</strong> SIL Open Font License
                1.1 (OFL-1.1).
              </li>
              <li>
                <strong className="text-white">Wallpapers and App Icon:</strong> Original assets
                created for this personal project.
              </li>
              <li>
                <strong className="text-white">Third-Party SDKs:</strong> React, Capacitor, and
                Lucide Icons only (MIT / ISC licenses). No ad or analytics SDKs.
              </li>
            </ul>
          </section>

          <section className="rounded-2xl border border-zinc-700 bg-[#1a1d22] p-4">
            <h3 className="text-sm font-semibold text-white">6. Publisher Information</h3>
            <p className="mt-1.5 text-zinc-300">
              Published as a personal open/offline project (<strong className="text-white">SabeelLock</strong>).
              Before distributing on Google Play Store, add your publisher name and public support
              contact email here.
            </p>
          </section>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-5 inline-flex min-h-11 w-full touch-manipulation items-center justify-center rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-emerald-400 active:scale-[0.98]"
        >
          Close
        </button>
      </div>
    </div>
  );
}
