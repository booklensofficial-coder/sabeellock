import { ArrowRight, BookOpen, Download, Heart, Languages, ShieldCheck } from 'lucide-react';
import { APK_DOWNLOAD_URL } from '../config';
import { WEBSITE_COPY } from '../i18n/websiteCopy';

const UPCOMING_ICONS = [BookOpen, Languages, ShieldCheck];

export default function SupportMissionSection({
  onDonate,
  onDownloadApk,
  copy = WEBSITE_COPY.en.mission,
}) {
  return (
    <div className="space-y-6">
      <section
        aria-labelledby="support-mission-heading"
        className="overflow-hidden rounded-3xl border border-zinc-700 bg-[#14161a] p-6 sm:p-8"
      >
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.35fr_0.95fr] lg:items-center">
          {/* Left column: Mission & Hadith */}
          <div className="space-y-4">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-[#162922] px-3 py-1 text-xs font-semibold text-emerald-200">
              <Heart className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{copy.badge}</span>
            </span>

            <h2
              id="support-mission-heading"
              className="text-xl font-semibold tracking-tight text-white sm:text-2xl"
            >
              {copy.heading}
            </h2>

            <p className="text-sm leading-relaxed text-zinc-200">
              {copy.introBeforeBold}
              <strong className="font-semibold text-white">{copy.introBold}</strong>
              {copy.introAfterBold}
            </p>

            <blockquote className="rounded-2xl border border-zinc-700 border-l-4 border-l-emerald-400 bg-[#111317] px-4 py-3.5 text-xs leading-relaxed text-zinc-200 sm:text-sm">
              <p className="font-medium text-emerald-200">{copy.hadithIntro}</p>
              <p className="mt-1 text-zinc-100">{copy.hadithQuote}</p>
            </blockquote>

            <p className="text-sm leading-relaxed text-zinc-300">
              {copy.bodyAfterHadith}
            </p>

            <div className="rounded-2xl border border-emerald-400/30 bg-[#111317] p-4 sm:flex sm:items-center sm:justify-between sm:gap-4">
              <div className="space-y-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
                  {copy.apkLabel}
                </p>
                <p className="text-xs leading-relaxed text-zinc-200 sm:text-sm">
                  {copy.apkText}
                </p>
              </div>

              <a
                href={APK_DOWNLOAD_URL}
                download="sabeellock.apk"
                onClick={onDownloadApk}
                className="mt-3 inline-flex min-h-11 shrink-0 touch-manipulation items-center justify-center gap-2 rounded-xl border border-emerald-400/50 bg-[#162922] px-4 py-2.5 text-xs font-semibold text-emerald-100 transition hover:bg-[#1e382e] active:scale-[0.98] sm:mt-0 sm:text-sm"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>{copy.apkCta}</span>
              </a>
            </div>
          </div>

          {/* Right column: Balanced modern Sadaqah action panel */}
          <div className="flex flex-col justify-between rounded-2xl border border-zinc-700 bg-[#1a1d22] p-5 sm:p-6">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
                  {copy.sadaqahEyebrow}
                </span>
                <span className="rounded-full border border-zinc-700 bg-[#111317] px-2.5 py-0.5 text-[11px] font-medium text-zinc-200">
                  {copy.sadaqahPill}
                </span>
              </div>

              <h3 className="mt-2.5 text-base font-semibold text-white sm:text-lg">
                {copy.sadaqahHeading}
              </h3>

              <ul className="mt-4 space-y-2.5 text-xs text-zinc-200 sm:text-sm">
                {copy.sadaqahHighlights.map((point) => (
                  <li key={point} className="flex items-start gap-2.5">
                    <span
                      className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400"
                      aria-hidden="true"
                    />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 space-y-2.5 border-t border-zinc-700 pt-5">
              <button
                type="button"
                onClick={onDonate}
                className="inline-flex min-h-12 w-full touch-manipulation items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-zinc-950 transition hover:bg-emerald-400 active:scale-[0.98]"
              >
                <span>{copy.sadaqahCta}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <p className="text-center text-xs text-zinc-300">
                {copy.sadaqahSubtext}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="coming-next-heading"
        className="rounded-3xl border border-zinc-700 bg-[#14161a] p-6 sm:p-8"
      >
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex items-center rounded-full border border-emerald-400/40 bg-[#162922] px-3 py-1 text-xs font-semibold text-emerald-200">
              {copy.roadmapBadge}
            </span>

            <h2
              id="coming-next-heading"
              className="mt-3 text-lg font-semibold tracking-tight text-white sm:text-xl"
            >
              {copy.roadmapHeading}
            </h2>
          </div>

          <p className="text-xs text-zinc-300 sm:text-sm">{copy.roadmapSubtitle}</p>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
          {copy.upcomingFeatures.map((item, idx) => {
            const IconComponent = UPCOMING_ICONS[idx] || BookOpen;
            return (
              <div
                key={item.title}
                className="flex flex-col rounded-2xl border border-zinc-700 bg-[#1a1d22] p-5 transition hover:border-zinc-600"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-400/30 bg-[#162922] text-emerald-300">
                  <IconComponent className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-3.5 text-sm font-semibold text-white">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-zinc-300 sm:text-sm">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
