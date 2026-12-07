import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Award,
  BookOpen,
  Bookmark,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  Flame,
  Layers,
  List,
  Minus,
  Plus,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { useFullQuran } from '../utils/quranVerses';
import {
  DAILY_GOAL_OPTIONS,
  getDailyAyahCoordinates,
  loadQuranProgress,
  recordAyahRead,
  saveQuranProgress,
} from '../utils/quranProgress';

const BOOKMARKS_KEY = 'sabeellock_full_quran_bookmarks_v1';
const LAST_READ_KEY = 'sabeellock_full_quran_last_read_v1';
const READER_PREFS_KEY = 'sabeellock_full_quran_prefs_v1';

const BISMILLAH_ARABIC = 'بِسۡمِ ٱللَّهِ ٱلرَّحۡمَـٰنِ ٱلرَّحِیمِ';
const BISMILLAH_TRANSLIT = "Bis'mi l-lahi l-raḥmāni l-raḥīmi";
const BISMILLAH_HINGLISH = 'Allah ke naam se jo Rehman o Raheem hai';

const ARABIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

const QUICK_PICKS = [
  { label: 'Al-Faatiha', sub: '1', surah: 1, ayah: 1 },
  { label: 'Ayat-ul-Kursi', sub: '2:255', surah: 2, ayah: 255 },
  { label: 'Al-Kahf', sub: '18', surah: 18, ayah: 1 },
  { label: 'Yaseen', sub: '36', surah: 36, ayah: 1 },
  { label: 'Ar-Rahmaan', sub: '55', surah: 55, ayah: 1 },
  { label: 'Al-Mulk', sub: '67', surah: 67, ayah: 1 },
  { label: 'Al-Ikhlaas', sub: '112', surah: 112, ayah: 1 },
];

const READER_THEMES = {
  emerald: {
    label: 'Emerald',
    bg: 'bg-[#0b0c0e]',
    card: 'border-zinc-800 bg-[#14161a]',
    activeCard: 'border-emerald-400/60 bg-[#131d19]',
    bismillah: 'border-emerald-500/20 bg-[#121916]',
  },
  amoled: {
    label: 'AMOLED',
    bg: 'bg-black',
    card: 'border-zinc-900 bg-[#070809]',
    activeCard: 'border-emerald-500/50 bg-[#08120e]',
    bismillah: 'border-emerald-500/20 bg-[#070f0c]',
  },
  warm: {
    label: 'Warm',
    bg: 'bg-[#14110d]',
    card: 'border-[#2c251c] bg-[#1c1812]',
    activeCard: 'border-amber-400/50 bg-[#231d14]',
    bismillah: 'border-amber-500/20 bg-[#1e1912]',
  },
};

function toArabicIndicNumber(num) {
  return String(num)
    .split('')
    .map((ch) => ARABIC_DIGITS[Number(ch)] ?? ch)
    .join('');
}

function loadJsonStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export default function QuranSectionModal({
  open,
  onClose,
  onProgressChange,
  selectedSurahNum: controlledSurahNum,
  onSelectSurah,
  hasBottomNav = false,
}) {
  const { quran, loading } = useFullQuran(open);
  const surahs = quran?.surahs ?? [];

  const [internalSurahNum, setInternalSurahNum] = useState(null);
  const selectedSurahNum =
    controlledSurahNum !== undefined ? controlledSurahNum : internalSurahNum;
  const setSelectedSurahNum = (val) => {
    if (onSelectSurah) {
      onSelectSurah(val);
    } else {
      setInternalSurahNum(val);
    }
  };
  const [indexTab, setIndexTab] = useState('all'); // 'all' | 'mecca' | 'madina' | 'saved'
  const [selectedJuz, setSelectedJuz] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [ayahQuery, setAyahQuery] = useState('');
  const [copiedKey, setCopiedKey] = useState(null);
  const [focusAyahNum, setFocusAyahNum] = useState(1);
  const [surahCompletedBanner, setSurahCompletedBanner] = useState(false);

  const [progress, setProgress] = useState(() => loadQuranProgress());

  const [bookmarks, setBookmarks] = useState(() => {
    const parsed = loadJsonStorage(BOOKMARKS_KEY, []);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  });

  const [lastRead, setLastRead] = useState(() =>
    loadJsonStorage(LAST_READ_KEY, { surah: 1, ayah: 1 })
  );

  const [prefs, setPrefs] = useState(() => ({
    arabicScale: 28,
    showTranslit: true,
    showHinglish: true,
    readerMode: 'focus', // 'focus' | 'list'
    theme: 'emerald', // 'emerald' | 'amoled' | 'warm'
    ...loadJsonStorage(READER_PREFS_KEY, {}),
  }));

  const readerScrollRef = useRef(null);
  const pendingScrollAyahRef = useRef(null);
  const translationFontSize = Math.max(11, Math.round(14 + (prefs.arabicScale - 28) * 0.5));
  const themeStyle = READER_THEMES[prefs.theme] ?? READER_THEMES.emerald;

  useEffect(() => {
    if (!open) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (selectedSurahNum !== null) {
          setSelectedSurahNum(null);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose, selectedSurahNum]);

  useEffect(() => {
    saveQuranProgress(progress);
    onProgressChange?.(progress);
  }, [progress, onProgressChange]);

  useEffect(() => {
    try {
      localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(bookmarks));
    } catch {
      // Ignore storage limits
    }
  }, [bookmarks]);

  useEffect(() => {
    try {
      localStorage.setItem(LAST_READ_KEY, JSON.stringify(lastRead));
    } catch {
      // Ignore storage limits
    }
  }, [lastRead]);

  useEffect(() => {
    try {
      localStorage.setItem(READER_PREFS_KEY, JSON.stringify(prefs));
    } catch {
      // Ignore storage limits
    }
  }, [prefs]);

  const readSet = useMemo(() => new Set(progress.readAyahs), [progress.readAyahs]);

  const surahReadCounts = useMemo(() => {
    const counts = new Map();
    for (const key of progress.readAyahs) {
      const sNum = Number(key.split(':')[0]);
      if (sNum) counts.set(sNum, (counts.get(sNum) || 0) + 1);
    }
    return counts;
  }, [progress.readAyahs]);

  const activeSurah = useMemo(
    () => surahs.find((s) => s.n === selectedSurahNum) ?? null,
    [surahs, selectedSurahNum]
  );

  useEffect(() => {
    if (!activeSurah) return;
    setSurahCompletedBanner(false);
    const targetAyah = pendingScrollAyahRef.current;
    pendingScrollAyahRef.current = null;
    if (targetAyah) {
      setFocusAyahNum(targetAyah);
      window.requestAnimationFrame(() => {
        const el = document.getElementById(`quran-ayah-${activeSurah.n}-${targetAyah}`);
        el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    } else {
      setFocusAyahNum(1);
      if (readerScrollRef.current) {
        readerScrollRef.current.scrollTop = 0;
      }
    }
  }, [activeSurah]);

  const dailyAyah = useMemo(() => {
    if (surahs.length === 0) return null;
    const coords = getDailyAyahCoordinates();
    const surah = surahs.find((s) => s.n === coords.surah);
    const ayah = surah?.ayahs.find((a) => a.v === coords.ayah);
    return surah && ayah ? { surah, ayah } : null;
  }, [surahs]);

  const filteredSurahs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return surahs.filter((s) => {
      if (indexTab === 'mecca' && s.rev !== 'Mecca') return false;
      if (indexTab === 'madina' && s.rev !== 'Madina') return false;
      if (selectedJuz > 0 && !s.ayahs.some((a) => a.j === selectedJuz)) return false;
      if (!q) return true;
      return (
        String(s.n) === q ||
        s.name.toLowerCase().includes(q) ||
        s.en.toLowerCase().includes(q) ||
        s.ar.includes(searchQuery.trim())
      );
    });
  }, [surahs, indexTab, selectedJuz, searchQuery]);

  const savedEntries = useMemo(() => {
    if (bookmarks.length === 0 || surahs.length === 0) return [];
    const lookup = new Map(surahs.map((s) => [s.n, s]));
    const items = [];
    for (const key of bookmarks) {
      const [sStr, vStr] = key.split(':');
      const surah = lookup.get(Number(sStr));
      const ayah = surah?.ayahs.find((a) => a.v === Number(vStr));
      if (surah && ayah) {
        items.push({ key, surah, ayah });
      }
    }
    return items;
  }, [bookmarks, surahs]);

  const filteredAyahs = useMemo(() => {
    if (!activeSurah) return [];
    const q = ayahQuery.trim().toLowerCase();
    return activeSurah.ayahs.filter((a) => {
      if (selectedJuz > 0 && a.j !== selectedJuz) return false;
      if (!q) return true;
      return (
        String(a.v) === q ||
        a.t.toLowerCase().includes(q) ||
        a.h.toLowerCase().includes(q) ||
        a.a.includes(ayahQuery.trim())
      );
    });
  }, [activeSurah, ayahQuery, selectedJuz]);

  if (!open) return null;

  const openSurahAt = (surahNumber, ayahNumber = null) => {
    setAyahQuery('');
    pendingScrollAyahRef.current = ayahNumber;
    setSelectedSurahNum(surahNumber);
    setLastRead({ surah: surahNumber, ayah: ayahNumber || 1 });
  };

  const toggleBookmark = (surahNumber, ayahNumber) => {
    const key = `${surahNumber}:${ayahNumber}`;
    setBookmarks((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]
    );
  };

  const handleMarkAyahRead = (surahNumber, ayahNumber, markOnly = true) => {
    setProgress((prev) => recordAyahRead(prev, surahNumber, ayahNumber, markOnly));
    setLastRead({ surah: surahNumber, ayah: ayahNumber });
  };

  const handleCopyAyah = async (surah, ayah) => {
    const key = `${surah.n}:${ayah.v}`;
    const lines = [
      `${ayah.a} ﴿${toArabicIndicNumber(ayah.v)}﴾`,
      '',
      ayah.t,
      ayah.h,
      `— ${surah.name} (${surah.n}:${ayah.v})`,
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedKey(key);
      setTimeout(() => setCopiedKey((cur) => (cur === key ? null : cur)), 1800);
    } catch {
      // Ignore clipboard unavailability
    }
  };

  const handleJumpToAyah = (ayahNum) => {
    setFocusAyahNum(ayahNum);
    setSurahCompletedBanner(false);
    setLastRead({ surah: activeSurah.n, ayah: ayahNum });
    const el = document.getElementById(`quran-ayah-${activeSurah.n}-${ayahNum}`);
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleFocusNext = () => {
    if (!activeSurah) return;
    handleMarkAyahRead(activeSurah.n, focusAyahNum, true);
    if (focusAyahNum < activeSurah.count) {
      const nextNum = focusAyahNum + 1;
      setFocusAyahNum(nextNum);
      setLastRead({ surah: activeSurah.n, ayah: nextNum });
      if (readerScrollRef.current) readerScrollRef.current.scrollTop = 0;
    } else {
      setSurahCompletedBanner(true);
    }
  };

  const handleFocusPrev = () => {
    if (!activeSurah || focusAyahNum <= 1) return;
    setSurahCompletedBanner(false);
    const prevNum = focusAyahNum - 1;
    setFocusAyahNum(prevNum);
    setLastRead({ surah: activeSurah.n, ayah: prevNum });
  };

  const lastReadSurah = surahs.find((s) => s.n === lastRead?.surah);
  const dailyPercent = Math.min(
    100,
    Math.round((progress.todayCount / Math.max(1, progress.dailyGoal)) * 100)
  );
  const goalReached = progress.todayCount >= progress.dailyGoal;
  const totalReadPercent = Math.min(
    100,
    Number(((progress.readAyahs.length / 6236) * 100).toFixed(1))
  );

  const activeSurahRead = activeSurah ? surahReadCounts.get(activeSurah.n) || 0 : 0;
  const activeSurahPercent = activeSurah
    ? Math.min(100, Math.round((activeSurahRead / activeSurah.count) * 100))
    : 0;
  const focusAyah =
    activeSurah?.ayahs.find((a) => a.v === focusAyahNum) ?? activeSurah?.ayahs[0] ?? null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="quran-section-title"
      className={`fixed inset-x-0 top-0 z-50 flex flex-col ${
        hasBottomNav ? 'bottom-[calc(3.5rem+env(safe-area-inset-bottom))]' : 'bottom-0'
      } ${activeSurah ? themeStyle.bg : 'bg-[#0b0c0e]'}`}
    >
      {/* Top Bar */}
      <header className="flex shrink-0 items-center justify-between gap-2 border-b border-zinc-800 bg-[#111317] px-4 py-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
        <div className="flex min-w-0 items-center gap-2.5">
          {activeSurah ? (
            <button
              type="button"
              onClick={() => setSelectedSurahNum(null)}
              aria-label="Back to Surah list"
              className="flex h-10 w-10 shrink-0 touch-manipulation items-center justify-center rounded-full border border-zinc-700 bg-[#1d2026] text-zinc-100 transition hover:bg-[#272b33] active:scale-90"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
          ) : (
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-emerald-400/30 bg-[#162922] text-emerald-300">
              <BookOpen className="h-5 w-5" />
            </div>
          )}

          <div className="min-w-0">
            <h2 id="quran-section-title" className="text-sm font-semibold leading-tight text-white sm:text-base">
              {activeSurah ? `${activeSurah.n}. ${activeSurah.name}` : 'Al-Quran Al-Kareem'}
            </h2>
            <p className="mt-0.5 text-[11px] leading-snug text-zinc-300 sm:text-xs">
              {activeSurah
                ? `${activeSurah.en} · ${activeSurah.rev} · ${activeSurah.count} Ayahs`
                : 'Complete 114 Surahs · 6,236 Ayahs · Arabic, Transliteration & Hinglish'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close Quran"
          className="flex h-10 w-10 shrink-0 touch-manipulation items-center justify-center rounded-full border border-zinc-700 bg-[#1d2026] text-zinc-100 transition hover:bg-[#272b33] active:scale-90"
        >
          <X className="h-5 w-5" />
        </button>
      </header>

      {loading ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-emerald-400 border-t-transparent" />
          <p className="text-sm font-medium text-zinc-200">Loading complete offline Quran...</p>
        </div>
      ) : !quran || surahs.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-2 px-6 text-center">
          <p className="text-sm font-semibold text-rose-300">Could not load Quran dataset.</p>
          <p className="text-xs text-zinc-400">Please reopen the app and try again.</p>
        </div>
      ) : activeSurah ? (
        /* SURAH READER VIEW */
        <div className="flex min-h-0 flex-1 flex-col">
          {/* Reader Toolbar */}
          <div className="flex shrink-0 flex-col gap-2 border-b border-zinc-800 bg-[#14161a] px-4 py-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              {/* Reading Mode Switcher */}
              <div className="flex items-center gap-1 rounded-xl border border-zinc-700 bg-[#1b1f25] p-0.5">
                <button
                  type="button"
                  onClick={() => setPrefs((p) => ({ ...p, readerMode: 'focus' }))}
                  className={`inline-flex min-h-7 items-center gap-1 rounded-lg px-2.5 text-[11px] font-semibold transition ${
                    prefs.readerMode === 'focus'
                      ? 'bg-emerald-500 text-zinc-950'
                      : 'text-zinc-300'
                  }`}
                >
                  <Layers className="h-3 w-3" />
                  Focus
                </button>
                <button
                  type="button"
                  onClick={() => setPrefs((p) => ({ ...p, readerMode: 'list' }))}
                  className={`inline-flex min-h-7 items-center gap-1 rounded-lg px-2.5 text-[11px] font-semibold transition ${
                    prefs.readerMode === 'list'
                      ? 'bg-emerald-500 text-zinc-950'
                      : 'text-zinc-300'
                  }`}
                >
                  <List className="h-3 w-3" />
                  List
                </button>
              </div>

              {/* Reader Font Size + Jump */}
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  aria-label="Decrease font size"
                  onClick={() =>
                    setPrefs((p) => ({ ...p, arabicScale: Math.max(20, p.arabicScale - 2) }))
                  }
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-700 bg-[#1b1f25] text-zinc-200"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="min-w-7 text-center text-[11px] font-semibold text-zinc-300">
                  {prefs.arabicScale}
                </span>
                <button
                  type="button"
                  aria-label="Increase font size"
                  onClick={() =>
                    setPrefs((p) => ({ ...p, arabicScale: Math.min(44, p.arabicScale + 2) }))
                  }
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-700 bg-[#1b1f25] text-zinc-200"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>

                <select
                  aria-label="Jump to Ayah"
                  value={prefs.readerMode === 'focus' ? focusAyahNum : ''}
                  onChange={(e) => {
                    const num = Number(e.target.value);
                    if (num) handleJumpToAyah(num);
                  }}
                  className="min-h-8 rounded-lg border border-zinc-700 bg-[#1b1f25] px-2 text-xs text-zinc-100"
                >
                  <option value="">Ayah #</option>
                  {activeSurah.ayahs.map((a) => (
                    <option key={a.v} value={a.v}>
                      Ayah {a.v}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Second Toolbar Row: Toggles + Reading Theme + Surah Progress */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setPrefs((p) => ({ ...p, showTranslit: !p.showTranslit }))}
                  aria-pressed={prefs.showTranslit}
                  className={`min-h-7 rounded-lg border px-2 text-[11px] font-semibold transition ${
                    prefs.showTranslit
                      ? 'border-emerald-400/60 bg-[#162922] text-emerald-100'
                      : 'border-zinc-700 bg-[#1b1f25] text-zinc-400'
                  }`}
                >
                  Translit
                </button>
                <button
                  type="button"
                  onClick={() => setPrefs((p) => ({ ...p, showHinglish: !p.showHinglish }))}
                  aria-pressed={prefs.showHinglish}
                  className={`min-h-7 rounded-lg border px-2 text-[11px] font-semibold transition ${
                    prefs.showHinglish
                      ? 'border-emerald-400/60 bg-[#162922] text-emerald-100'
                      : 'border-zinc-700 bg-[#1b1f25] text-zinc-400'
                  }`}
                >
                  Hinglish
                </button>
              </div>

              {/* Theme Switcher */}
              <div className="flex items-center gap-1">
                {Object.entries(READER_THEMES).map(([id, cfg]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setPrefs((p) => ({ ...p, theme: id }))}
                    className={`min-h-7 rounded-lg border px-2 text-[10px] font-semibold transition ${
                      prefs.theme === id
                        ? 'border-amber-400/60 bg-amber-500/15 text-amber-200'
                        : 'border-zinc-700 bg-[#1b1f25] text-zinc-400'
                    }`}
                  >
                    {cfg.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Surah & Daily Progress Mini Bar */}
            <div className="flex items-center gap-2 text-[11px] text-zinc-300">
              <span className="shrink-0 font-medium text-emerald-300">
                Surah: {activeSurahRead}/{activeSurah.count}
              </span>
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-zinc-800">
                <div
                  className="h-full rounded-full bg-emerald-400 transition-all duration-300"
                  style={{ width: `${activeSurahPercent}%` }}
                />
              </div>
              <span className="shrink-0 text-amber-300">
                Today: {progress.todayCount}/{progress.dailyGoal}
              </span>
            </div>
          </div>

          <div
            ref={readerScrollRef}
            className="flex-1 overflow-y-auto px-4 pb-8 pt-4"
          >
            <div className="mx-auto flex max-w-2xl flex-col gap-3.5">
              {/* Authentic Bismillah Header */}
              {activeSurah.n !== 1 &&
                activeSurah.n !== 9 &&
                !ayahQuery.trim() &&
                (prefs.readerMode === 'list' || focusAyahNum === 1) && (
                  <div className={`rounded-2xl border px-4 py-4 text-center ${themeStyle.bismillah}`}>
                    <p
                      dir="rtl"
                      lang="ar"
                      className="font-arabic leading-relaxed text-white"
                      style={{ fontSize: `${Math.max(20, prefs.arabicScale - 2)}px` }}
                    >
                      {BISMILLAH_ARABIC}
                    </p>
                    {prefs.showTranslit && (
                      <p
                        className="mt-1.5 italic text-emerald-200"
                        style={{ fontSize: `${translationFontSize}px` }}
                      >
                        {BISMILLAH_TRANSLIT}
                      </p>
                    )}
                    {prefs.showHinglish && (
                      <p
                        className="mt-1 text-zinc-300"
                        style={{ fontSize: `${translationFontSize}px` }}
                      >
                        {BISMILLAH_HINGLISH}
                      </p>
                    )}
                  </div>
                )}

              {prefs.readerMode === 'focus' ? (
                /* FOCUS READ MODE (ONE AYAH AT A TIME) */
                surahCompletedBanner ? (
                  <div className="flex flex-col items-center gap-4 rounded-3xl border border-emerald-400/40 bg-[#131d19] p-6 text-center">
                    <Award className="h-12 w-12 text-emerald-400" />
                    <div>
                      <h3 className="text-lg font-bold text-white">
                        MashaAllah! Completed Surah {activeSurah.name}
                      </h3>
                      <p className="mt-1 text-xs text-zinc-300">
                        You read through all {activeSurah.count} ayahs &middot; Today&apos;s count:{' '}
                        {progress.todayCount}/{progress.dailyGoal}
                      </p>
                    </div>
                    <div className="flex w-full max-w-xs flex-col gap-2">
                      {activeSurah.n < 114 && (
                        <button
                          type="button"
                          onClick={() => openSurahAt(activeSurah.n + 1)}
                          className="min-h-11 w-full rounded-xl bg-emerald-500 px-4 text-sm font-semibold text-zinc-950 transition hover:bg-emerald-400 active:scale-[0.98]"
                        >
                          Continue to Surah {activeSurah.n + 1} &rarr;
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setSurahCompletedBanner(false);
                          setFocusAyahNum(1);
                        }}
                        className="min-h-10 w-full rounded-xl border border-zinc-700 bg-[#1b1f25] px-4 text-xs font-semibold text-zinc-200"
                      >
                        Read Surah Again
                      </button>
                    </div>
                  </div>
                ) : (
                  focusAyah && (
                    <div className="flex flex-col gap-3">
                      <article
                        className={`rounded-3xl border p-5 shadow-xl transition ${
                          readSet.has(`${activeSurah.n}:${focusAyah.v}`)
                            ? themeStyle.activeCard
                            : themeStyle.card
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="rounded-full border border-emerald-400/40 bg-[#162922] px-3 py-0.5 text-xs font-semibold text-emerald-200">
                              {activeSurah.n}:{focusAyah.v} of {activeSurah.count}
                            </span>
                            <span className="text-[11px] text-zinc-400">
                              Juz {focusAyah.j} &middot; Page {focusAyah.p}
                            </span>
                            {focusAyah.s && (
                              <span className="rounded-full border border-amber-400/40 bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold text-amber-200">
                                Sajdah ({focusAyah.s === 'obligatory' ? 'Wajib' : 'Recommended'})
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => toggleBookmark(activeSurah.n, focusAyah.v)}
                              aria-label="Bookmark ayah"
                              className={`flex h-9 w-9 items-center justify-center rounded-xl border transition active:scale-90 ${
                                bookmarks.includes(`${activeSurah.n}:${focusAyah.v}`)
                                  ? 'border-amber-400/60 bg-amber-500/20 text-amber-300'
                                  : 'border-zinc-700 bg-[#1a1d22] text-zinc-300'
                              }`}
                            >
                              <Bookmark
                                className="h-4 w-4"
                                fill={
                                  bookmarks.includes(`${activeSurah.n}:${focusAyah.v}`)
                                    ? 'currentColor'
                                    : 'none'
                                }
                              />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleCopyAyah(activeSurah, focusAyah)}
                              aria-label="Copy ayah"
                              className="flex h-9 w-9 items-center justify-center rounded-xl border border-zinc-700 bg-[#1a1d22] text-zinc-200 transition active:scale-90"
                            >
                              {copiedKey === `${activeSurah.n}:${focusAyah.v}` ? (
                                <Check className="h-4 w-4 text-emerald-400" />
                              ) : (
                                <Copy className="h-4 w-4" />
                              )}
                            </button>
                          </div>
                        </div>

                        <p
                          dir="rtl"
                          lang="ar"
                          className="font-arabic my-6 text-right leading-[2.1] text-white"
                          style={{ fontSize: `${prefs.arabicScale}px` }}
                        >
                          {focusAyah.a}{' '}
                          <span className="text-emerald-300">
                            &#xFD3F;{toArabicIndicNumber(focusAyah.v)}&#xFD3E;
                          </span>
                        </p>

                        {prefs.showTranslit && (
                          <div className="border-t border-zinc-800/80 pt-3">
                            <p className="text-[10px] font-semibold uppercase tracking-wider text-emerald-300/80">
                              Transliteration
                            </p>
                            <p
                              className="mt-1 leading-relaxed text-emerald-100"
                              style={{ fontSize: `${translationFontSize}px` }}
                            >
                              {focusAyah.t}
                            </p>
                          </div>
                        )}

                        {prefs.showHinglish && (
                          <div className="mt-3 border-t border-zinc-800/60 pt-3">
                            <p className="text-[10px] font-semibold uppercase tracking-wider text-amber-300/80">
                              Hinglish Meaning
                            </p>
                            <p
                              className="mt-1 leading-relaxed text-zinc-200"
                              style={{ fontSize: `${translationFontSize}px` }}
                            >
                              {focusAyah.h}
                            </p>
                          </div>
                        )}
                      </article>

                      {/* Focus Action Bar */}
                      <div className="flex items-center gap-2.5">
                        <button
                          type="button"
                          disabled={focusAyahNum <= 1}
                          onClick={handleFocusPrev}
                          className="inline-flex min-h-12 items-center justify-center gap-1 rounded-2xl border border-zinc-700 bg-[#14161a] px-4 text-xs font-semibold text-zinc-100 transition active:scale-95 disabled:opacity-40"
                        >
                          <ChevronLeft className="h-4 w-4" />
                          Prev
                        </button>

                        <button
                          type="button"
                          onClick={handleFocusNext}
                          className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-2xl bg-emerald-500 px-4 text-sm font-semibold text-zinc-950 shadow-lg transition hover:bg-emerald-400 active:scale-[0.98]"
                        >
                          <CheckCircle2 className="h-4 w-4" />
                          {focusAyahNum >= activeSurah.count
                            ? 'Complete Surah'
                            : 'Mark Read & Next Ayah'}
                        </button>
                      </div>
                    </div>
                  )
                )
              ) : (
                /* FULL LIST MODE */
                <>
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
                    <input
                      type="search"
                      value={ayahQuery}
                      onChange={(e) => setAyahQuery(e.target.value)}
                      placeholder="Filter ayahs in this Surah by number or keyword..."
                      className="min-h-9 w-full rounded-xl border border-zinc-700 bg-[#14161a] pl-8 pr-3 text-xs text-white placeholder:text-zinc-400 focus:border-emerald-400 focus:outline-none"
                    />
                  </div>

                  {filteredAyahs.map((ayah) => {
                    const key = `${activeSurah.n}:${ayah.v}`;
                    const isSaved = bookmarks.includes(key);
                    const isRead = readSet.has(key);

                    return (
                      <article
                        key={ayah.v}
                        id={`quran-ayah-${activeSurah.n}-${ayah.v}`}
                        className={`rounded-2xl border p-4 transition ${
                          isRead ? themeStyle.activeCard : themeStyle.card
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="rounded-full border border-emerald-400/40 bg-[#162922] px-2.5 py-0.5 text-[11px] font-semibold text-emerald-200">
                              {activeSurah.n}:{ayah.v}
                            </span>
                            <span className="text-[11px] text-zinc-400">
                              Juz {ayah.j} &middot; Page {ayah.p}
                            </span>
                            {ayah.s && (
                              <span className="rounded-full border border-amber-400/40 bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold text-amber-200">
                                Sajdah ({ayah.s === 'obligatory' ? 'Wajib' : 'Recommended'})
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleMarkAyahRead(activeSurah.n, ayah.v, false)}
                              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[10px] font-semibold transition active:scale-95 ${
                                isRead
                                  ? 'border-emerald-400 bg-emerald-500 text-zinc-950'
                                  : 'border-zinc-700 bg-[#1a1d22] text-zinc-300 hover:border-zinc-500'
                              }`}
                            >
                              <Check className="h-3 w-3" />
                              {isRead ? 'Read' : 'Mark Read'}
                            </button>

                            <button
                              type="button"
                              onClick={() => toggleBookmark(activeSurah.n, ayah.v)}
                              aria-label={isSaved ? 'Remove bookmark' : 'Bookmark ayah'}
                              className={`flex h-8 w-8 items-center justify-center rounded-lg border transition active:scale-90 ${
                                isSaved
                                  ? 'border-amber-400/60 bg-amber-500/20 text-amber-300'
                                  : 'border-zinc-700 bg-[#1a1d22] text-zinc-300'
                              }`}
                            >
                              <Bookmark
                                className="h-3.5 w-3.5"
                                fill={isSaved ? 'currentColor' : 'none'}
                              />
                            </button>

                            <button
                              type="button"
                              onClick={() => handleCopyAyah(activeSurah, ayah)}
                              aria-label="Copy ayah"
                              className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-700 bg-[#1a1d22] text-zinc-200 transition active:scale-90"
                            >
                              {copiedKey === key ? (
                                <Check className="h-3.5 w-3.5 text-emerald-400" />
                              ) : (
                                <Copy className="h-3.5 w-3.5" />
                              )}
                            </button>
                          </div>
                        </div>

                        <p
                          dir="rtl"
                          lang="ar"
                          className="font-arabic mt-4 text-right leading-[2.05] text-white"
                          style={{ fontSize: `${prefs.arabicScale}px` }}
                        >
                          {ayah.a}{' '}
                          <span className="text-emerald-300">
                            &#xFD3F;{toArabicIndicNumber(ayah.v)}&#xFD3E;
                          </span>
                        </p>

                        {prefs.showTranslit && (
                          <div className="mt-3 border-t border-zinc-800/80 pt-2.5">
                            <p className="text-[10px] font-semibold uppercase tracking-wider text-emerald-300/80">
                              Transliteration
                            </p>
                            <p
                              className="mt-0.5 leading-relaxed text-emerald-100"
                              style={{ fontSize: `${translationFontSize}px` }}
                            >
                              {ayah.t}
                            </p>
                          </div>
                        )}

                        {prefs.showHinglish && (
                          <div className="mt-2.5 border-t border-zinc-800/60 pt-2.5">
                            <p className="text-[10px] font-semibold uppercase tracking-wider text-amber-300/80">
                              Hinglish Meaning
                            </p>
                            <p
                              className="mt-0.5 leading-relaxed text-zinc-200"
                              style={{ fontSize: `${translationFontSize}px` }}
                            >
                              {ayah.h}
                            </p>
                          </div>
                        )}
                      </article>
                    );
                  })}

                  {filteredAyahs.length === 0 && (
                    <div className="rounded-2xl border border-zinc-800 bg-[#14161a] p-6 text-center text-xs text-zinc-400">
                      No ayahs matched your filter in this Surah.
                    </div>
                  )}
                </>
              )}

              {/* Previous / Next Surah Footer */}
              <div className="mt-2 flex items-center justify-between gap-3">
                <button
                  type="button"
                  disabled={activeSurah.n <= 1}
                  onClick={() => openSurahAt(activeSurah.n - 1)}
                  className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-xl border border-zinc-700 bg-[#14161a] px-3 text-xs font-semibold text-zinc-100 disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Previous Surah
                </button>

                <button
                  type="button"
                  disabled={activeSurah.n >= 114}
                  onClick={() => openSurahAt(activeSurah.n + 1)}
                  className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-xl border border-emerald-500/40 bg-[#162922] px-3 text-xs font-semibold text-emerald-100 disabled:opacity-40"
                >
                  Next Surah
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* 114 SURAH INDEX & DAILY COMPANION VIEW */
        <div className="flex-1 overflow-y-auto px-4 pb-8 pt-4">
          <div className="mx-auto flex max-w-2xl flex-col gap-3.5">
            {/* Daily Habit / Streak & Goal Companion */}
            <section className="rounded-3xl border border-emerald-500/30 bg-gradient-to-br from-[#14231d] via-[#121917] to-[#111317] p-4 shadow-lg">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-amber-400/40 bg-amber-500/15 text-amber-300">
                    <Flame className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-white">
                      {progress.streak > 0
                        ? `${progress.streak}-Day Reading Streak`
                        : 'Start Your Quran Habit'}
                    </p>
                    <p className="text-[11px] text-zinc-300">
                      {goalReached
                        ? `MashaAllah! Daily goal (${progress.dailyGoal} ayahs) complete`
                        : `Today: ${progress.todayCount} / ${progress.dailyGoal} ayahs`}
                    </p>
                  </div>
                </div>

                <select
                  aria-label="Daily Ayah Goal"
                  value={progress.dailyGoal}
                  onChange={(e) =>
                    setProgress((prev) => ({
                      ...prev,
                      dailyGoal: Number(e.target.value),
                    }))
                  }
                  className="min-h-8 rounded-xl border border-zinc-700 bg-[#181c22] px-2.5 text-[11px] font-semibold text-emerald-200"
                >
                  {DAILY_GOAL_OPTIONS.map((g) => (
                    <option key={g} value={g}>
                      Goal: {g}/day
                    </option>
                  ))}
                </select>
              </div>

              {/* Today's Progress Bar */}
              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-zinc-800">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    goalReached ? 'bg-amber-400' : 'bg-emerald-400'
                  }`}
                  style={{ width: `${dailyPercent}%` }}
                />
              </div>

              <div className="mt-2.5 flex items-center justify-between text-[11px] text-zinc-400">
                <span>
                  Quran Progress: {progress.readAyahs.length.toLocaleString()} / 6,236 ({totalReadPercent}%)
                </span>
                {lastReadSurah && (
                  <button
                    type="button"
                    onClick={() => openSurahAt(lastRead.surah, lastRead.ayah)}
                    className="font-semibold text-emerald-300 hover:text-emerald-200"
                  >
                    Resume {lastReadSurah.n}:{lastRead.ayah} &rarr;
                  </button>
                )}
              </div>
            </section>

            {/* Quick-Pick Beloved Surahs */}
            <div>
              <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                Quick Read
              </p>
              <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
                {QUICK_PICKS.map((pick) => (
                  <button
                    key={`${pick.surah}:${pick.ayah}`}
                    type="button"
                    onClick={() => openSurahAt(pick.surah, pick.ayah)}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-zinc-700 bg-[#14161a] px-3 py-1.5 text-xs font-medium text-zinc-100 transition hover:border-emerald-400/50 hover:bg-[#162922] active:scale-95"
                  >
                    <span className="text-emerald-300">{pick.sub}</span>
                    <span>{pick.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Verse of the Day Card */}
            {dailyAyah && !searchQuery.trim() && indexTab === 'all' && selectedJuz === 0 && (
              <section className="rounded-2xl border border-zinc-800 bg-[#14161a] p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-amber-300">
                    <Sparkles className="h-3.5 w-3.5" />
                    Ayah of the Day &middot; {dailyAyah.surah.name} ({dailyAyah.surah.n}:
                    {dailyAyah.ayah.v})
                  </span>
                  <button
                    type="button"
                    onClick={() => openSurahAt(dailyAyah.surah.n, dailyAyah.ayah.v)}
                    className="rounded-lg border border-emerald-500/40 bg-[#162922] px-2.5 py-1 text-[11px] font-semibold text-emerald-200 transition hover:bg-[#1e382e]"
                  >
                    Read in Surah
                  </button>
                </div>
                <p dir="rtl" lang="ar" className="font-arabic mt-3 text-right text-xl leading-relaxed text-white">
                  {dailyAyah.ayah.a}
                </p>
                <p className="mt-2 text-xs italic text-emerald-200">{dailyAyah.ayah.t}</p>
                <p className="mt-1 text-xs text-zinc-300">{dailyAyah.ayah.h}</p>
              </section>
            )}

            {/* Search & Juz Picker */}
            <div className="flex flex-col gap-2 sm:flex-row">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search Surah name, number (1-114), or English meaning..."
                  className="min-h-10 w-full rounded-xl border border-zinc-700 bg-[#14161a] pl-9 pr-3 text-xs text-white placeholder:text-zinc-400 focus:border-emerald-400 focus:outline-none sm:text-sm"
                />
              </div>

              <select
                aria-label="Filter by Juz"
                value={selectedJuz}
                onChange={(e) => setSelectedJuz(Number(e.target.value))}
                className="min-h-10 rounded-xl border border-zinc-700 bg-[#14161a] px-3 text-xs font-medium text-zinc-100"
              >
                <option value={0}>All 30 Juz</option>
                {Array.from({ length: 30 }, (_, idx) => idx + 1).map((juzNum) => (
                  <option key={juzNum} value={juzNum}>
                    Juz {juzNum}
                  </option>
                ))}
              </select>
            </div>

            {/* Filter Tabs */}
            <div className="no-scrollbar flex gap-2 overflow-x-auto pb-0.5">
              {[
                { id: 'all', label: 'All (114)' },
                { id: 'mecca', label: 'Meccan' },
                { id: 'madina', label: 'Medinan' },
                { id: 'saved', label: `Saved (${bookmarks.length})` },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setIndexTab(t.id)}
                  className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                    indexTab === t.id
                      ? 'border-emerald-400 bg-emerald-500 text-zinc-950'
                      : 'border-zinc-700 bg-[#14161a] text-zinc-200'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* Saved Ayahs Tab vs 114 Surahs List */}
            {indexTab === 'saved' ? (
              savedEntries.length === 0 ? (
                <div className="rounded-2xl border border-zinc-800 bg-[#14161a] p-6 text-center text-xs text-zinc-300">
                  No bookmarked ayahs yet. Open any Surah and tap the bookmark icon on an ayah to save it here.
                </div>
              ) : (
                <div className="flex flex-col gap-2.5">
                  {savedEntries.map(({ key, surah, ayah }) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => openSurahAt(surah.n, ayah.v)}
                      className="flex flex-col gap-1.5 rounded-2xl border border-zinc-800 bg-[#14161a] p-4 text-left transition hover:border-emerald-400/50 active:scale-[0.99]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-emerald-300">
                          {surah.name} ({surah.n}:{ayah.v})
                        </span>
                        <span className="text-[11px] text-zinc-400">Tap to open</span>
                      </div>
                      <p dir="rtl" lang="ar" className="font-arabic text-right text-lg text-white">
                        {ayah.a}
                      </p>
                      <p className="line-clamp-2 text-xs text-zinc-300">{ayah.h}</p>
                    </button>
                  ))}
                </div>
              )
            ) : (
              <div className="flex flex-col gap-2">
                {filteredSurahs.map((surah) => {
                  const readInSurah = surahReadCounts.get(surah.n) || 0;
                  const isSurahDone = readInSurah >= surah.count;

                  return (
                    <button
                      key={surah.n}
                      type="button"
                      onClick={() => openSurahAt(surah.n)}
                      className="flex items-center justify-between gap-3 rounded-2xl border border-zinc-800 bg-[#14161a] px-4 py-3 text-left transition hover:border-emerald-400/50 hover:bg-[#171b20] active:scale-[0.99]"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border text-xs font-bold ${
                            isSurahDone
                              ? 'border-emerald-400 bg-emerald-500 text-zinc-950'
                              : 'border-emerald-400/30 bg-[#162922] text-emerald-200'
                          }`}
                        >
                          {isSurahDone ? <Check className="h-4 w-4" /> : surah.n}
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="truncate text-sm font-semibold text-white">
                              {surah.name}
                            </p>
                            {readInSurah > 0 && !isSurahDone && (
                              <span className="shrink-0 rounded-full bg-[#162922] px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                                {readInSurah}/{surah.count}
                              </span>
                            )}
                          </div>
                          <p className="truncate text-xs text-zinc-400">
                            {surah.en} &middot; {surah.rev} &middot; {surah.count} Ayahs
                          </p>
                        </div>
                      </div>

                      <p
                        dir="rtl"
                        lang="ar"
                        className="font-arabic shrink-0 text-lg text-emerald-200"
                      >
                        {surah.ar}
                      </p>
                    </button>
                  );
                })}

                {filteredSurahs.length === 0 && (
                  <div className="rounded-2xl border border-zinc-800 bg-[#14161a] p-6 text-center text-xs text-zinc-400">
                    No Surahs matched your search.
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
