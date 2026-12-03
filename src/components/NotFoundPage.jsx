import { WEBSITE_COPY } from '../i18n/websiteCopy';

export default function NotFoundPage({ onGoHome, copy = WEBSITE_COPY.en.notFound }) {
  return (
    <main className="mx-auto flex min-h-[65dvh] max-w-xl flex-col items-center justify-center px-4 py-16 text-center">
      <p className="text-xs font-semibold uppercase tracking-widest text-emerald-400">
        {copy.eyebrow}
      </p>
      <h2 className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
        {copy.heading}
      </h2>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-zinc-300">
        {copy.body}
      </p>

      <button
        type="button"
        onClick={onGoHome}
        className="mt-6 inline-flex min-h-11 touch-manipulation items-center rounded-full bg-emerald-500 px-6 py-3 text-sm font-semibold text-zinc-950 transition hover:bg-emerald-400 active:scale-95"
      >
        {copy.cta}
      </button>
    </main>
  );
}
