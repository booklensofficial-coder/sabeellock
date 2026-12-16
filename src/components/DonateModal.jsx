import { useEffect } from 'react';
import { X } from 'lucide-react';
import { DONATE_QR_IMAGE } from '../config';

export default function DonateModal({ open, onClose }) {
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
      aria-labelledby="donate-modal-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-3 backdrop-blur-xs sm:items-center sm:p-6"
    >
      <div className="absolute inset-0" onClick={onClose} />

      <div className="relative z-10 w-full max-w-sm rounded-3xl border border-slate-200 bg-white p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="donate-modal-title" className="text-base font-semibold text-slate-900">
              Support and Donate
            </h2>
            <p className="mt-0.5 text-xs text-slate-600">
              Optional voluntary support. Scan with any UPI app.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close donate modal"
            className="flex h-9 w-9 shrink-0 touch-manipulation items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 active:scale-90"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 flex justify-center">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-2 shadow-sm">
            <img
              src={DONATE_QR_IMAGE}
              alt="Scannable UPI QR code for voluntary support"
              className="h-60 w-60 rounded-xl object-contain sm:h-64 sm:w-64"
            />
          </div>
        </div>

        <p className="mt-4 text-center text-xs text-slate-600">
          Scan using any UPI or QR scanner
        </p>

        <p className="mt-2 rounded-xl border border-amber-200 bg-amber-50/70 px-3 py-2 text-center text-[11px] leading-relaxed text-amber-900">
          Goal: ₹11,700 needed. Every donation is listed on the Donation page, and every supporter&apos;s name + Instagram @username is included in the app.
        </p>

        <button
          type="button"
          onClick={onClose}
          className="mt-4 inline-flex min-h-11 w-full touch-manipulation items-center justify-center rounded-xl border border-slate-200 bg-slate-100 px-4 py-2.5 text-sm font-medium text-slate-800 transition hover:bg-slate-200 active:scale-[0.98]"
        >
          Close
        </button>
      </div>
    </div>
  );
}
