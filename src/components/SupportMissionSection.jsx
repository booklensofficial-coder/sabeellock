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
        className="overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8"
      >
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.35fr_0.95fr] lg:items-center">
          {/* Left column: Mission & Hadith */}
          <div className="space-y-4">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
              <Heart className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{copy.badge}</span>
            </span>

            <h2
              id="support-mission-heading"
              className="text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl"
            >
              {copy.heading}
            </h2>

            <p className="text-sm leading-relaxed text-slate-700">
              {copy.introBeforeBold}
              <strong className="font-semibold text-slate-900">{copy.introBold}</strong>
              {copy.introAfterBold}
            </p>

            <blockquote className="rounded-2xl border border-slate-200 border-l-4 border-l-emerald-500 bg-slate-50 px-4 py-3.5 text-xs leading-relaxed text-slate-700 sm:text-sm">
              <p className="font-semibold text-emerald-700">{copy.hadithIntro}</p>
              <p className="mt-1 text-slate-800">{copy.hadithQuote}</p>
            </blockquote>

            <p className="text-sm leading-relaxed text-slate-600">
              {copy.bodyAfterHadith}
            </p>

            {copy.goalStatementBody && (
              <div className="rounded-2xl border border-amber-200 bg-amber-50/70 px-4 py-3.5 text-xs leading-relaxed text-slate-700 sm:text-sm">
                <p className="font-semibold text-amber-900">{copy.goalStatementTitle}</p>
                <p className="mt-1 text-slate-700">{copy.goalStatementBody}</p>
              </div>
            )}

            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4 sm:flex sm:items-center sm:justify-between sm:gap-4">
              <div className="space-y-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
                  {copy.apkLabel}
                </p>
                <p className="text-xs leading-relaxed text-slate-700 sm:text-sm">
                  {copy.apkText}
                </p>
              </div>

              <a
                href={APK_DOWNLOAD_URL}
                download="sabeellock.apk"
                onClick={onDownloadApk}
                className="mt-3 inline-flex min-h-11 shrink-0 touch-manipulation items-center justify-center gap-2 rounded-xl border border-emerald-300 bg-white px-4 py-2.5 text-xs font-semibold text-emerald-800 shadow-2xs transition hover:bg-emerald-50 active:scale-[0.98] sm:mt-0 sm:text-sm"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>{copy.apkCta}</span>
              </a>
            </div>
          </div>

          {/* Right column: Balanced modern Sadaqah action panel */}
          <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50 p-5 sm:p-6">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
                  {copy.sadaqahEyebrow}
                </span>
                <span className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
                  {copy.sadaqahPill}
                </span>
              </div>

              <h3 className="mt-2.5 text-base font-semibold text-slate-900 sm:text-lg">
                {copy.sadaqahHeading}
              </h3>

              <ul className="mt-4 space-y-2.5 text-xs text-slate-700 sm:text-sm">
                {copy.sadaqahHighlights.map((point) => (
                  <li key={point} className="flex items-start gap-2.5">
                    <span
                      className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-600"
                      aria-hidden="true"
                    />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 space-y-2.5 border-t border-slate-200 pt-5">
              <button
                type="button"
                onClick={onDonate}
                className="inline-flex min-h-12 w-full touch-manipulation items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-700 active:scale-[0.98]"
              >
                <span>{copy.sadaqahCta}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <p className="text-center text-xs text-slate-600">
                {copy.sadaqahSubtext}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="coming-next-heading"
        className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8"
      >
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
              {copy.roadmapBadge}
            </span>

            <h2
              id="coming-next-heading"
              className="mt-3 text-lg font-semibold tracking-tight text-slate-900 sm:text-xl"
            >
              {copy.roadmapHeading}
            </h2>
          </div>

          <p className="text-xs text-slate-600 sm:text-sm">{copy.roadmapSubtitle}</p>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
          {copy.upcomingFeatures.map((item, idx) => {
            const IconComponent = UPCOMING_ICONS[idx] || BookOpen;
            return (
              <div
                key={item.title}
                className="flex flex-col rounded-2xl border border-slate-200 bg-slate-50 p-5 transition hover:border-slate-300"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-700">
                  <IconComponent className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-3.5 text-sm font-semibold text-slate-900">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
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
