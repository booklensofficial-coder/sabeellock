import { BookOpen, ChevronRight, CircleDot } from 'lucide-react';

export default function AndroidHomeSections({
  quranProgress,
  tasbeehCount,
  onOpenQuran,
  onOpenTasbeeh,
}) {
  const streak = quranProgress?.streak || 0;
  const todayCount = quranProgress?.todayCount || 0;
  const dailyGoal = quranProgress?.dailyGoal || 10;

  let quranSubtitle = '114 Surahs · Read Daily';
  if (streak > 0 || todayCount > 0) {
    quranSubtitle =
      streak > 0
        ? `${streak}d streak · ${todayCount}/${dailyGoal} today`
        : `${todayCount}/${dailyGoal} ayahs today`;
  }

  return (
    <section aria-label="Islamic tools" className="flex flex-col gap-2.5">
      {/* 1. Quran */}
      <button
        type="button"
        onClick={onOpenQuran}
        className="flex w-full items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-white px-4 py-3.5 text-left shadow-2xs transition hover:border-emerald-300 hover:bg-emerald-50/40 active:scale-[0.985]"
      >
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-700">
            <BookOpen className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-slate-900">Quran</p>
            <p className="truncate text-xs text-slate-600">{quranSubtitle}</p>
          </div>
        </div>
        <ChevronRight className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
      </button>

      {/* 2. Tasbeeh */}
      <button
        type="button"
        onClick={onOpenTasbeeh}
        className="flex w-full items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-white px-4 py-3.5 text-left shadow-2xs transition hover:border-amber-300 hover:bg-amber-50/40 active:scale-[0.985]"
      >
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-amber-200 bg-amber-50 text-amber-700">
            <CircleDot className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-slate-900">Tasbeeh</p>
            <p className="truncate text-xs text-slate-600">
              {tasbeehCount > 0 ? `${tasbeehCount} Total` : 'Dhikr Counter'}
            </p>
          </div>
        </div>
        <ChevronRight className="h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
      </button>
    </section>
  );
}
