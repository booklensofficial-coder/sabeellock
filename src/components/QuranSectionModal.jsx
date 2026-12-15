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
  light: {
    label: 'Light',
    bg: 'bg-slate-50',
    card: 'border-slate-200 bg-white',
    activeCard: 'border-emerald-300 bg-emerald-50/60',
    bismillah: 'border-emerald-200 bg-emerald-50/70',
  },
  warm: {
    label: 'Warm',
    bg: 'bg-[#fdf8f0]',
    card: 'border-amber-200/80 bg-[#fffcf7]',
    activeCard: 'border-amber-300 bg-amber-50/70',
    bismillah: 'border-amber-200 bg-amber-50/60',
  },
  dark: {
    label: 'Dark',
    bg: 'bg-[#0b0c0e]',
    card: 'border-zinc-800 bg-[#14161a]',
    activeCard: 'border-emerald-400/60 bg-[#131d19]',
    bismillah: 'border-emerald-500/20 bg-[#121916]',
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

  const [prefs, setPrefs] = useState(() => {
    const saved = loadJsonStorage(READER_PREFS_KEY, {});
    const normalizedTheme =
      saved.theme === 'warm' ? 'warm' : saved.theme === 'dark' ? 'dark' : 'light';
    return {
      arabicScale: 28,
      showTranslit: true,
      showHinglish: true,
      readerMode: 'focus', // 'focus' | 'list'
      ...saved,
      theme: normalizedTheme, // 'light' | 'warm' | 'dark'
    };
  });

  const readerScrollRef = useRef(null);
  const pendingScrollAyahRef = useRef(null);
  const translationFontSize = Math.max(11, Math.round(14 + (prefs.arabicScale - 28) * 0.5));
  const activeThemeId = READER_THEMES[prefs.theme] ? prefs.theme : 'light';
  const themeStyle = READER_THEMES[activeThemeId];
  const isNight = activeThemeId === 'dark';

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
      } ${activeSurah ? themeStyle.bg : 'bg-slate-50'}`}
    >
      {/* Top Bar */}
      <header
        className={`flex shrink-0 items-center justify-between gap-2 border-b px-4 py-3 pt-[max(0.75rem,env(safe-area-inset-top))] ${
          activeSurah && isNight
            ? 'border-zinc-800 bg-[#111317]'
            : 'border-slate-200 bg-white'
        }`}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          {activeSurah ? (
            <button
              type="button"
              onClick={() => setSelectedSurahNum(null)}
              aria-label="Back to Surah list"
              className={`flex h-10 w-10 shrink-0 touch-manipulation items-center justify-center rounded-full border transition active:scale-90 ${
                isNight
                  ? 'border-zinc-700 bg-[#1d2026] text-zinc-100 hover:bg-[#272b33]'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
              }`}
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
          ) : (
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-emerald-200 bg-emerald-50 text-emerald-700">
              <BookOpen className="h-5 w-5" />
            </div>
          )}

          <div className="min-w-0">
            <h2
              id="quran-section-title"
              className={`text-sm font-semibold leading-tight sm:text-base ${
                activeSurah && isNight ? 'text-white' : 'text-slate-900'
              }`}
            >
              {activeSurah ? `${activeSurah.n}. ${activeSurah.name}` : 'Al-Quran Al-Kareem'}
            </h2>
            <p
              className={`mt-0.5 text-[11px] leading-snug sm:text-xs ${
                activeSurah && isNight ? 'text-zinc-300' : 'text-slate-600'
              }`}
            >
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
          className={`flex h-10 w-10 shrink-0 touch-manipulation items-center justify-center rounded-full border transition active:scale-90 ${
            activeSurah && isNight
              ? 'border-zinc-700 bg-[#1d2026] text-zinc-100 hover:bg-[#272b33]'
              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
          }`}
        >
          <X className="h-5 w-5" />
        </button>
      </header>

      {loading ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-emerald-600 border-t-transparent" />
          <p className="text-sm font-medium text-slate-700">Loading complete offline Quran...</p>
        </div>
      ) : !quran || surahs.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-2 px-6 text-center">
          <p className="text-sm font-semibold text-rose-700">Could not load Quran dataset.</p>
          <p className="text-xs text-slate-600">Please reopen the app and try again.</p>
        </div>
      ) : activeSurah ? (
        /* SURAH READER VIEW */
        <div className="flex min-h-0 flex-1 flex-col">
          {/* Reader Toolbar */}
          <div
            className={`flex shrink-0 flex-col gap-2 border-b px-4 py-2.5 ${
              isNight ? 'border-zinc-800 bg-[#14161a]' : 'border-slate-200 bg-white'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              {/* Reading Mode Switcher */}
              <div
                className={`flex items-center gap-1 rounded-xl border p-0.5 ${
                  isNight ? 'border-zinc-700 bg-[#1b1f25]' : 'border-slate-200 bg-slate-100'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setPrefs((p) => ({ ...p, readerMode: 'focus' }))}
                  className={`inline-flex min-h-7 items-center gap-1 rounded-lg px-2.5 text-[11px] font-semibold transition ${
                    prefs.readerMode === 'focus'
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : isNight
                        ? 'text-zinc-300'
                        : 'text-slate-600'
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
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : isNight
                        ? 'text-zinc-300'
                        : 'text-slate-600'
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
                  className={`flex h-8 w-8 items-center justify-center rounded-lg border ${
                    isNight
                      ? 'border-zinc-700 bg-[#1b1f25] text-zinc-200'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span
                  className={`min-w-7 text-center text-[11px] font-semibold ${
                    isNight ? 'text-zinc-300' : 'text-slate-700'
                  }`}
                >
                  {prefs.arabicScale}
                </span>
                <button
                  type="button"
                  aria-label="Increase font size"
                  onClick={() =>
                    setPrefs((p) => ({ ...p, arabicScale: Math.min(44, p.arabicScale + 2) }))
                  }
                  className={`flex h-8 w-8 items-center justify-center rounded-lg border ${
                    isNight
                      ? 'border-zinc-700 bg-[#1b1f25] text-zinc-200'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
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
                  className={`min-h-8 rounded-lg border px-2 text-xs ${
                    isNight
                      ? 'border-zinc-700 bg-[#1b1f25] text-zinc-100'
                      : 'border-slate-200 bg-slate-50 text-slate-800'
                  }`}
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
                      ? isNight
                        ? 'border-emerald-400/60 bg-[#162922] text-emerald-100'
                        : 'border-emerald-200 bg-emerald-50 text-emerald-800'
                      : isNight
                        ? 'border-zinc-700 bg-[#1b1f25] text-zinc-400'
                        : 'border-slate-200 bg-slate-50 text-slate-600'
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
                      ? isNight
                        ? 'border-emerald-400/60 bg-[#162922] text-emerald-100'
                        : 'border-emerald-200 bg-emerald-50 text-emerald-800'
                      : isNight
                        ? 'border-zinc-700 bg-[#1b1f25] text-zinc-400'
                        : 'border-slate-200 bg-slate-50 text-slate-600'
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
                      activeThemeId === id
                        ? isNight
                          ? 'border-amber-400/60 bg-amber-500/15 text-amber-200'
                          : 'border-amber-300 bg-amber-50 text-amber-900'
                        : isNight
                          ? 'border-zinc-700 bg-[#1b1f25] text-zinc-400'
                          : 'border-slate-200 bg-slate-50 text-slate-600'
                    }`}
                  >
                    {cfg.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Surah & Daily Progress Mini Bar */}
            <div
              className={`flex items-center gap-2 text-[11px] ${
                isNight ? 'text-zinc-300' : 'text-slate-600'
              }`}
            >
              <span
                className={`shrink-0 font-medium ${
                  isNight ? 'text-emerald-300' : 'text-emerald-700'
                }`}
              >
                Surah: {activeSurahRead}/{activeSurah.count}
              </span>
              <div
                className={`h-1.5 flex-1 overflow-hidden rounded-full ${
                  isNight ? 'bg-zinc-800' : 'bg-slate-200'
                }`}
              >
                <div
                  className="h-full rounded-full bg-emerald-600 transition-all duration-300"
                  style={{ width: `${activeSurahPercent}%` }}
                />
              </div>
              <span
                className={`shrink-0 font-medium ${
                  isNight ? 'text-amber-300' : 'text-amber-700'
                }`}
              >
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
                  <div className={`rounded-2xl border px-4 py-4 text-center shadow-sm ${themeStyle.bismillah}`}>
                    <p
                      dir="rtl"
                      lang="ar"
                      className={`font-arabic leading-relaxed ${
                        isNight ? 'text-white' : 'text-slate-900'
                      }`}
                      style={{ fontSize: `${Math.max(20, prefs.arabicScale - 2)}px` }}
                    >
                      {BISMILLAH_ARABIC}
                    </p>
                    {prefs.showTranslit && (
                      <p
                        className={`mt-1.5 italic ${
                          isNight ? 'text-emerald-200' : 'text-emerald-800'
                        }`}
                        style={{ fontSize: `${translationFontSize}px` }}
                      >
                        {BISMILLAH_TRANSLIT}
                      </p>
                    )}
                    {prefs.showHinglish && (
                      <p
                        className={`mt-1 ${isNight ? 'text-zinc-300' : 'text-slate-600'}`}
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
                  <div
                    className={`flex flex-col items-center gap-4 rounded-3xl border p-6 text-center shadow-sm ${
                      isNight
                        ? 'border-emerald-400/40 bg-[#131d19]'
                        : 'border-emerald-200 bg-emerald-50/70'
                    }`}
                  >
                    <Award className={`h-12 w-12 ${isNight ? 'text-emerald-400' : 'text-emerald-600'}`} />
                    <div>
                      <h3 className={`text-lg font-bold ${isNight ? 'text-white' : 'text-slate-900'}`}>
                        MashaAllah! Completed Surah {activeSurah.name}
                      </h3>
                      <p className={`mt-1 text-xs ${isNight ? 'text-zinc-300' : 'text-slate-600'}`}>
                        You read through all {activeSurah.count} ayahs &middot; Today&apos;s count:{' '}
                        {progress.todayCount}/{progress.dailyGoal}
                      </p>
                    </div>
                    <div className="flex w-full max-w-xs flex-col gap-2">
                      {activeSurah.n < 114 && (
                        <button
                          type="button"
                          onClick={() => openSurahAt(activeSurah.n + 1)}
                          className="min-h-11 w-full rounded-xl bg-emerald-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 active:scale-[0.98]"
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
                        className={`min-h-10 w-full rounded-xl border px-4 text-xs font-semibold ${
                          isNight
                            ? 'border-zinc-700 bg-[#1b1f25] text-zinc-200'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        Read Surah Again
                      </button>
                    </div>
                  </div>
                ) : (
                  focusAyah && (
                    <div className="flex flex-col gap-3">
                      <article
                        className={`rounded-3xl border p-5 shadow-sm transition ${
                          readSet.has(`${activeSurah.n}:${focusAyah.v}`)
                            ? themeStyle.activeCard
                            : themeStyle.card
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className={`rounded-full border px-3 py-0.5 text-xs font-semibold ${
                                isNight
                                  ? 'border-emerald-400/40 bg-[#162922] text-emerald-200'
                                  : 'border-emerald-200 bg-emerald-50 text-emerald-800'
                              }`}
                            >
                              {activeSurah.n}:{focusAyah.v} of {activeSurah.count}
                            </span>
                            <span className={`text-[11px] ${isNight ? 'text-zinc-400' : 'text-slate-500'}`}>
                              Juz {focusAyah.j} &middot; Page {focusAyah.p}
                            </span>
                            {focusAyah.s && (
                              <span
                                className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                                  isNight
                                    ? 'border-amber-400/40 bg-amber-500/15 text-amber-200'
                                    : 'border-amber-200 bg-amber-50 text-amber-800'
                                }`}
                              >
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
                                  ? isNight
                                    ? 'border-amber-400/60 bg-amber-500/20 text-amber-300'
                                    : 'border-amber-300 bg-amber-50 text-amber-700'
                                  : isNight
                                    ? 'border-zinc-700 bg-[#1a1d22] text-zinc-300'
                                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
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
                              className={`flex h-9 w-9 items-center justify-center rounded-xl border transition active:scale-90 ${
                                isNight
                                  ? 'border-zinc-700 bg-[#1a1d22] text-zinc-200'
                                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                              }`}
                            >
                              {copiedKey === `${activeSurah.n}:${focusAyah.v}` ? (
                                <Check className="h-4 w-4 text-emerald-600" />
                              ) : (
                                <Copy className="h-4 w-4" />
                              )}
                            </button>
                          </div>
                        </div>

                        <p
                          dir="rtl"
                          lang="ar"
                          className={`font-arabic my-6 text-right leading-[2.1] ${
                            isNight ? 'text-white' : 'text-slate-900'
                          }`}
                          style={{ fontSize: `${prefs.arabicScale}px` }}
                        >
                          {focusAyah.a}{' '}
                          <span className={isNight ? 'text-emerald-300' : 'text-emerald-700'}>
                            &#xFD3F;{toArabicIndicNumber(focusAyah.v)}&#xFD3E;
                          </span>
                        </p>

                        {prefs.showTranslit && (
                          <div className={`border-t pt-3 ${isNight ? 'border-zinc-800/80' : 'border-slate-200'}`}>
                            <p
                              className={`text-[10px] font-semibold uppercase tracking-wider ${
                                isNight ? 'text-emerald-300/80' : 'text-emerald-700'
                              }`}
                            >
                              Transliteration
                            </p>
                            <p
                              className={`mt-1 leading-relaxed ${
                                isNight ? 'text-emerald-100' : 'text-slate-800'
                              }`}
                              style={{ fontSize: `${translationFontSize}px` }}
                            >
                              {focusAyah.t}
                            </p>
                          </div>
                        )}

                        {prefs.showHinglish && (
                          <div className={`mt-3 border-t pt-3 ${isNight ? 'border-zinc-800/60' : 'border-slate-100'}`}>
                            <p
                              className={`text-[10px] font-semibold uppercase tracking-wider ${
                                isNight ? 'text-amber-300/80' : 'text-amber-700'
                              }`}
                            >
                              Hinglish Meaning
                            </p>
                            <p
                              className={`mt-1 leading-relaxed ${
                                isNight ? 'text-zinc-200' : 'text-slate-700'
                              }`}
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
                          className={`inline-flex min-h-12 items-center justify-center gap-1 rounded-2xl border px-4 text-xs font-semibold transition active:scale-95 disabled:opacity-40 ${
                            isNight
                              ? 'border-zinc-700 bg-[#14161a] text-zinc-100'
                              : 'border-slate-200 bg-white text-slate-700 shadow-sm hover:bg-slate-100'
                          }`}
                        >
                          <ChevronLeft className="h-4 w-4" />
                          Prev
                        </button>

                        <button
                          type="button"
                          onClick={handleFocusNext}
                          className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 active:scale-[0.98]"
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
                    <Search
                      className={`pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 ${
                        isNight ? 'text-zinc-400' : 'text-slate-400'
                      }`}
                    />
                    <input
                      type="search"
                      value={ayahQuery}
                      onChange={(e) => setAyahQuery(e.target.value)}
                      placeholder="Filter ayahs in this Surah by number or keyword..."
                      className={`min-h-9 w-full rounded-xl border pl-8 pr-3 text-xs focus:border-emerald-500 focus:outline-none ${
                        isNight
                          ? 'border-zinc-700 bg-[#14161a] text-white placeholder:text-zinc-400'
                          : 'border-slate-200 bg-white text-slate-900 placeholder:text-slate-400'
                      }`}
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
                        className={`rounded-2xl border p-4 shadow-sm transition ${
                          isRead ? themeStyle.activeCard : themeStyle.card
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                                isNight
                                  ? 'border-emerald-400/40 bg-[#162922] text-emerald-200'
                                  : 'border-emerald-200 bg-emerald-50 text-emerald-800'
                              }`}
                            >
                              {activeSurah.n}:{ayah.v}
                            </span>
                            <span className={`text-[11px] ${isNight ? 'text-zinc-400' : 'text-slate-500'}`}>
                              Juz {ayah.j} &middot; Page {ayah.p}
                            </span>
                            {ayah.s && (
                              <span
                                className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                                  isNight
                                    ? 'border-amber-400/40 bg-amber-500/15 text-amber-200'
                                    : 'border-amber-200 bg-amber-50 text-amber-800'
                                }`}
                              >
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
                                  ? 'border-emerald-600 bg-emerald-600 text-white'
                                  : isNight
                                    ? 'border-zinc-700 bg-[#1a1d22] text-zinc-300 hover:border-zinc-500'
                                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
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
                                  ? isNight
                                    ? 'border-amber-400/60 bg-amber-500/20 text-amber-300'
                                    : 'border-amber-300 bg-amber-50 text-amber-700'
                                  : isNight
                                    ? 'border-zinc-700 bg-[#1a1d22] text-zinc-300'
                                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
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
                              className={`flex h-8 w-8 items-center justify-center rounded-lg border transition active:scale-90 ${
                                isNight
                                  ? 'border-zinc-700 bg-[#1a1d22] text-zinc-200'
                                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                              }`}
                            >
                              {copiedKey === key ? (
                                <Check className="h-3.5 w-3.5 text-emerald-600" />
                              ) : (
                                <Copy className="h-3.5 w-3.5" />
                              )}
                            </button>
                          </div>
                        </div>

                        <p
                          dir="rtl"
                          lang="ar"
                          className={`font-arabic mt-4 text-right leading-[2.05] ${
                            isNight ? 'text-white' : 'text-slate-900'
                          }`}
                          style={{ fontSize: `${prefs.arabicScale}px` }}
                        >
                          {ayah.a}{' '}
                          <span className={isNight ? 'text-emerald-300' : 'text-emerald-700'}>
                            &#xFD3F;{toArabicIndicNumber(ayah.v)}&#xFD3E;
                          </span>
                        </p>

                        {prefs.showTranslit && (
                          <div className={`mt-3 border-t pt-2.5 ${isNight ? 'border-zinc-800/80' : 'border-slate-200'}`}>
                            <p
                              className={`text-[10px] font-semibold uppercase tracking-wider ${
                                isNight ? 'text-emerald-300/80' : 'text-emerald-700'
                              }`}
                            >
                              Transliteration
                            </p>
                            <p
                              className={`mt-0.5 leading-relaxed ${
                                isNight ? 'text-emerald-100' : 'text-slate-800'
                              }`}
                              style={{ fontSize: `${translationFontSize}px` }}
                            >
                              {ayah.t}
                            </p>
                          </div>
                        )}

                        {prefs.showHinglish && (
                          <div className={`mt-2.5 border-t pt-2.5 ${isNight ? 'border-zinc-800/60' : 'border-slate-100'}`}>
                            <p
                              className={`text-[10px] font-semibold uppercase tracking-wider ${
                                isNight ? 'text-amber-300/80' : 'text-amber-700'
                              }`}
                            >
                              Hinglish Meaning
                            </p>
                            <p
                              className={`mt-0.5 leading-relaxed ${
                                isNight ? 'text-zinc-200' : 'text-slate-700'
                              }`}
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
                    <div
                      className={`rounded-2xl border p-6 text-center text-xs ${
                        isNight
                          ? 'border-zinc-800 bg-[#14161a] text-zinc-400'
                          : 'border-slate-200 bg-white text-slate-500'
                      }`}
                    >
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
                  className={`inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-xl border px-3 text-xs font-semibold disabled:opacity-40 ${
                    isNight
                      ? 'border-zinc-700 bg-[#14161a] text-zinc-100'
                      : 'border-slate-200 bg-white text-slate-700 shadow-sm hover:bg-slate-100'
                  }`}
                >
                  <ChevronLeft className="h-4 w-4" />
                  Previous Surah
                </button>

                <button
                  type="button"
                  disabled={activeSurah.n >= 114}
                  onClick={() => openSurahAt(activeSurah.n + 1)}
                  className={`inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-xl border px-3 text-xs font-semibold disabled:opacity-40 ${
                    isNight
                      ? 'border-emerald-500/40 bg-[#162922] text-emerald-100'
                      : 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                  }`}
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
            <section className="rounded-3xl border border-emerald-200 bg-gradient-to-br from-emerald-50 via-white to-white p-4 shadow-sm">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-amber-200 bg-amber-50 text-amber-700">
                    <Flame className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-900">
                      {progress.streak > 0
                        ? `${progress.streak}-Day Reading Streak`
                        : 'Start Your Quran Habit'}
                    </p>
                    <p className="text-[11px] text-slate-600">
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
                  className="min-h-8 rounded-xl border border-slate-200 bg-white px-2.5 text-[11px] font-semibold text-emerald-800"
                >
                  {DAILY_GOAL_OPTIONS.map((g) => (
                    <option key={g} value={g}>
                      Goal: {g}/day
                    </option>
                  ))}
                </select>
              </div>

              {/* Today's Progress Bar */}
              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    goalReached ? 'bg-amber-500' : 'bg-emerald-600'
                  }`}
                  style={{ width: `${dailyPercent}%` }}
                />
              </div>

              <div className="mt-2.5 flex items-center justify-between text-[11px] text-slate-600">
                <span>
                  Quran Progress: {progress.readAyahs.length.toLocaleString()} / 6,236 ({totalReadPercent}%)
                </span>
                {lastReadSurah && (
                  <button
                    type="button"
                    onClick={() => openSurahAt(lastRead.surah, lastRead.ayah)}
                    className="font-semibold text-emerald-700 hover:text-emerald-800"
                  >
                    Resume {lastReadSurah.n}:{lastRead.ayah} &rarr;
                  </button>
                )}
              </div>
            </section>

            {/* Quick-Pick Beloved Surahs */}
            <div>
              <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Quick Read
              </p>
              <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
                {QUICK_PICKS.map((pick) => (
                  <button
                    key={`${pick.surah}:${pick.ayah}`}
                    type="button"
                    onClick={() => openSurahAt(pick.surah, pick.ayah)}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 shadow-sm transition hover:border-emerald-300 hover:bg-emerald-50 active:scale-95"
                  >
                    <span className="text-emerald-700">{pick.sub}</span>
                    <span>{pick.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Verse of the Day Card */}
            {dailyAyah && !searchQuery.trim() && indexTab === 'all' && selectedJuz === 0 && (
              <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-amber-700">
                    <Sparkles className="h-3.5 w-3.5" />
                    Ayah of the Day &middot; {dailyAyah.surah.name} ({dailyAyah.surah.n}:
                    {dailyAyah.ayah.v})
                  </span>
                  <button
                    type="button"
                    onClick={() => openSurahAt(dailyAyah.surah.n, dailyAyah.ayah.v)}
                    className="rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-800 transition hover:bg-emerald-100"
                  >
                    Read in Surah
                  </button>
                </div>
                <p dir="rtl" lang="ar" className="font-arabic mt-3 text-right text-xl leading-relaxed text-slate-900">
                  {dailyAyah.ayah.a}
                </p>
                <p className="mt-2 text-xs italic text-emerald-800">{dailyAyah.ayah.t}</p>
                <p className="mt-1 text-xs text-slate-600">{dailyAyah.ayah.h}</p>
              </section>
            )}

            {/* Search & Juz Picker */}
            <div className="flex flex-col gap-2 sm:flex-row">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search Surah name, number (1-114), or English meaning..."
                  className="min-h-10 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none sm:text-sm"
                />
              </div>

              <select
                aria-label="Filter by Juz"
                value={selectedJuz}
                onChange={(e) => setSelectedJuz(Number(e.target.value))}
                className="min-h-10 rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium text-slate-800"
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
                      ? 'border-emerald-600 bg-emerald-600 text-white shadow-sm'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* Saved Ayahs Tab vs 114 Surahs List */}
            {indexTab === 'saved' ? (
              savedEntries.length === 0 ? (
                <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-xs text-slate-600 shadow-sm">
                  No bookmarked ayahs yet. Open any Surah and tap the bookmark icon on an ayah to save it here.
                </div>
              ) : (
                <div className="flex flex-col gap-2.5">
                  {savedEntries.map(({ key, surah, ayah }) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => openSurahAt(surah.n, ayah.v)}
                      className="flex flex-col gap-1.5 rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm transition hover:border-emerald-300 active:scale-[0.99]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-emerald-700">
                          {surah.name} ({surah.n}:{ayah.v})
                        </span>
                        <span className="text-[11px] text-slate-500">Tap to open</span>
                      </div>
                      <p dir="rtl" lang="ar" className="font-arabic text-right text-lg text-slate-900">
                        {ayah.a}
                      </p>
                      <p className="line-clamp-2 text-xs text-slate-600">{ayah.h}</p>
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
                      className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-left shadow-sm transition hover:border-emerald-300 hover:bg-emerald-50/40 active:scale-[0.99]"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border text-xs font-bold ${
                            isSurahDone
                              ? 'border-emerald-600 bg-emerald-600 text-white'
                              : 'border-emerald-200 bg-emerald-50 text-emerald-800'
                          }`}
                        >
                          {isSurahDone ? <Check className="h-4 w-4" /> : surah.n}
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="truncate text-sm font-semibold text-slate-900">
                              {surah.name}
                            </p>
                            {readInSurah > 0 && !isSurahDone && (
                              <span className="shrink-0 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                                {readInSurah}/{surah.count}
                              </span>
                            )}
                          </div>
                          <p className="truncate text-xs text-slate-500">
                            {surah.en} &middot; {surah.rev} &middot; {surah.count} Ayahs
                          </p>
                        </div>
                      </div>

                      <p
                        dir="rtl"
                        lang="ar"
                        className="font-arabic shrink-0 text-lg text-emerald-800"
                      >
                        {surah.ar}
                      </p>
                    </button>
                  );
                })}

                {filteredSurahs.length === 0 && (
                  <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-xs text-slate-500 shadow-sm">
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
