import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { WEBSITE_COPY } from '../i18n/websiteCopy';

export default function PrivacyPolicyModal({
  open,
  onClose,
  copy = WEBSITE_COPY.en.privacy,
  hasBottomNav = false,
}) {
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
      className={`fixed inset-x-0 top-0 z-50 flex items-end justify-center bg-slate-900/50 p-3 backdrop-blur-xs sm:items-center sm:p-6 ${
        hasBottomNav ? 'bottom-[calc(3.5rem+env(safe-area-inset-bottom))]' : 'bottom-0'
      }`}
    >
      <div className="absolute inset-0" onClick={onClose} />

      <div
        className={`relative z-10 w-full max-w-lg overflow-y-auto rounded-3xl border border-slate-200 bg-white p-5 shadow-2xl sm:p-6 ${
          hasBottomNav
            ? 'max-h-[calc(100dvh-5.5rem-env(safe-area-inset-bottom))] pb-5'
            : 'max-h-[88dvh] pb-[max(1.25rem,env(safe-area-inset-bottom))]'
        }`}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="privacy-modal-title" className="text-base font-semibold text-slate-900 sm:text-lg">
              {copy.title}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              {copy.effectiveDate}
            </p>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label={copy.closeAria}
            className="flex h-9 w-9 shrink-0 touch-manipulation items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 active:scale-90"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 space-y-4 text-xs leading-relaxed text-slate-700 sm:text-sm">
          <section className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <h3 className="text-sm font-semibold text-slate-900">{copy.s1Title}</h3>
            <p className="mt-1.5 text-slate-600">{copy.s1Body}</p>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <h3 className="text-sm font-semibold text-slate-900">{copy.s2Title}</h3>
            <p className="mt-1.5 text-slate-600">
              {copy.s2BeforeCode}
              <code className="rounded bg-emerald-50 px-1 py-0.5 font-semibold text-emerald-700">INTERNET</code>
              {copy.s2AfterCode}
            </p>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <h3 className="text-sm font-semibold text-slate-900">{copy.s3Title}</h3>
            <p className="mt-1.5 text-slate-600">{copy.s3Body}</p>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <h3 className="text-sm font-semibold text-slate-900">{copy.s4Title}</h3>
            <p className="mt-1.5 text-slate-600">{copy.s4Body}</p>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <h3 className="text-sm font-semibold text-slate-900">{copy.s5Title}</h3>
            <ul className="mt-1.5 list-disc space-y-1 pl-4 text-slate-600">
              {copy.s5Items.map((item) => (
                <li key={item.label}>
                  <strong className="text-slate-900">{item.label}</strong> {item.text}
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <h3 className="text-sm font-semibold text-slate-900">{copy.s6Title}</h3>
            <p className="mt-1.5 text-slate-600">
              {copy.s6BeforeBrand}
              <strong className="text-slate-900">SabeelLock</strong>
              {copy.s6AfterBrand}
              {copy.s6Email && (
                <a
                  href={`mailto:${copy.s6Email}`}
                  className="font-medium text-emerald-700 underline decoration-emerald-500/50 underline-offset-2 hover:text-emerald-800"
                >
                  {copy.s6Email}
                </a>
              )}
              .
            </p>
          </section>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-5 inline-flex min-h-11 w-full touch-manipulation items-center justify-center rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-700 active:scale-[0.98]"
        >
          {copy.closeButton}
        </button>
      </div>
    </div>
  );
}
