import { useEffect, useState } from 'react';
import { RotateCcw, Vibrate, X } from 'lucide-react';

const TASBEEH_STORAGE_KEY = 'sabeellock_tasbeeh_v1';

const DHIKR_PRESETS = [
  { id: 'subhanallah', label: 'SubhanAllah', arabic: 'سُبْحَانَ اللَّهِ', meaning: 'Glory be to Allah' },
  { id: 'alhamdulillah', label: 'Alhamdulillah', arabic: 'الْحَمْدُ لِلَّهِ', meaning: 'All praise is due to Allah' },
  { id: 'allahuakbar', label: 'Allahu Akbar', arabic: 'اللَّهُ أَكْبَرُ', meaning: 'Allah is the Greatest' },
  { id: 'astaghfirullah', label: 'Astaghfirullah', arabic: 'أَسْتَغْفِرُ اللَّهَ', meaning: 'I seek forgiveness from Allah' },
  { id: 'tahlil', label: 'La ilaha illallah', arabic: 'لَا إِلَٰهَ إِلَّا اللَّهُ', meaning: 'There is no deity worthy of worship except Allah' },
];

const TARGET_OPTIONS = [33, 99, 100, 0]; // 0 = unlimited

function loadTasbeehState() {
  try {
    const raw = localStorage.getItem(TASBEEH_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export default function TasbeehSectionModal({ open, onClose, onStateChange, hasBottomNav = false }) {
  const saved = loadTasbeehState();
  const [presetId, setPresetId] = useState(saved?.presetId || DHIKR_PRESETS[0].id);
  const [count, setCount] = useState(Number(saved?.count) || 0);
  const [target, setTarget] = useState(
    saved?.target !== undefined ? Number(saved.target) : 33
  );
  const [rounds, setRounds] = useState(Number(saved?.rounds) || 0);
  const [totalCount, setTotalCount] = useState(Number(saved?.totalCount) || 0);
  const [vibrateEnabled, setVibrateEnabled] = useState(saved?.vibrateEnabled !== false);

  useEffect(() => {
    if (!open) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  useEffect(() => {
    const nextState = {
      presetId,
      count,
      target,
      rounds,
      totalCount,
      vibrateEnabled,
    };
    try {
      localStorage.setItem(TASBEEH_STORAGE_KEY, JSON.stringify(nextState));
    } catch {
      // Ignore storage errors
    }
    onStateChange?.(nextState);
  }, [presetId, count, target, rounds, totalCount, vibrateEnabled, onStateChange]);

  if (!open) return null;

  const activeDhikr =
    DHIKR_PRESETS.find((item) => item.id === presetId) ?? DHIKR_PRESETS[0];

  const handleTap = () => {
    const nextTotal = totalCount + 1;
    let nextCount = count + 1;
    let nextRounds = rounds;
    let completedRound = false;

    if (target > 0 && nextCount >= target) {
      nextCount = 0;
      nextRounds += 1;
      completedRound = true;
    }

    if (vibrateEnabled && typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(completedRound ? [35, 45, 35] : 16);
    }

    setCount(nextCount);
    setRounds(nextRounds);
    setTotalCount(nextTotal);
  };

  const handleReset = () => {
    setCount(0);
    setRounds(0);
  };

  const progressPercent = target > 0 ? Math.min(100, Math.round((count / target) * 100)) : 100;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="tasbeeh-section-title"
      className={`fixed inset-x-0 top-0 z-50 flex flex-col bg-slate-50 ${
        hasBottomNav ? 'bottom-[calc(3.5rem+env(safe-area-inset-bottom))]' : 'bottom-0'
      }`}
    >
      <header className="flex shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4 py-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
        <div className="min-w-0">
          <h2 id="tasbeeh-section-title" className="truncate text-base font-semibold text-slate-900">
            Digital Tasbeeh
          </h2>
          <p className="truncate text-xs text-slate-600">
            Total lifetime dhikr: {totalCount.toLocaleString()}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setVibrateEnabled((prev) => !prev)}
            aria-pressed={vibrateEnabled}
            aria-label="Toggle haptic feedback"
            className={`flex h-10 items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition ${
              vibrateEnabled
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : 'border-slate-200 bg-slate-100 text-slate-700'
            }`}
          >
            <Vibrate className="h-4 w-4" />
            <span>{vibrateEnabled ? 'Vibrate On' : 'Muted'}</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Tasbeeh"
            className="flex h-10 w-10 shrink-0 touch-manipulation items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-100 active:scale-90"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </header>

      <div className="flex flex-1 flex-col justify-between overflow-y-auto px-4 pb-6 pt-4">
        <div className="mx-auto flex w-full max-w-md flex-col gap-4">
          {/* Dhikr Presets */}
          <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
            {DHIKR_PRESETS.map((item) => {
              const selected = item.id === presetId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setPresetId(item.id);
                    setCount(0);
                  }}
                  className={`shrink-0 rounded-full border px-3.5 py-2 text-xs font-semibold transition active:scale-95 ${
                    selected
                      ? 'border-emerald-600 bg-emerald-600 text-white shadow-sm'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          {/* Active Dhikr Card */}
          <div className="rounded-3xl border border-slate-200 bg-white p-5 text-center shadow-sm">
            <p dir="rtl" lang="ar" className="font-arabic text-3xl leading-relaxed text-slate-900">
              {activeDhikr.arabic}
            </p>
            <p className="mt-1.5 text-sm font-semibold text-emerald-700">{activeDhikr.label}</p>
            <p className="mt-0.5 text-xs text-slate-600">{activeDhikr.meaning}</p>
          </div>

          {/* Target Selector */}
          <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
            <span className="text-xs font-medium text-slate-700">Target per round</span>
            <div className="flex items-center gap-1.5">
              {TARGET_OPTIONS.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => {
                    setTarget(opt);
                    if (opt > 0 && count >= opt) setCount(0);
                  }}
                  className={`min-h-8 rounded-lg border px-2.5 text-xs font-semibold transition ${
                    target === opt
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {opt === 0 ? '∞' : opt}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Center Big Tap Counter */}
        <div className="my-5 flex flex-col items-center justify-center gap-4">
          <button
            type="button"
            onClick={handleTap}
            aria-label={`Count ${activeDhikr.label}`}
            className="relative flex h-56 w-56 touch-manipulation select-none flex-col items-center justify-center rounded-full border-4 border-emerald-300 bg-gradient-to-b from-emerald-50 to-white shadow-[0_14px_45px_-12px_rgba(16,185,129,0.28)] transition active:scale-95"
          >
            <span className="text-6xl font-bold tabular-nums text-slate-900">{count}</span>
            <span className="mt-1 text-xs font-medium text-emerald-700">
              {target > 0 ? `of ${target}` : 'Tap to count'}
            </span>
            {target > 0 && (
              <div className="mt-3 h-1.5 w-28 overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full rounded-full bg-emerald-600 transition-all duration-150"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            )}
          </button>

          <div className="flex items-center gap-4">
            <div className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-center shadow-sm">
              <p className="text-[11px] text-slate-500">Rounds</p>
              <p className="text-sm font-semibold text-slate-900">{rounds}</p>
            </div>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-100 active:scale-95"
            >
              <RotateCcw className="h-4 w-4" />
              Reset Round
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
