const PROGRESS_KEY = 'sabeellock_quran_progress_v1';

export const DAILY_GOAL_OPTIONS = [5, 10, 20, 30, 50];

// Curated verified (surah, ayah) pairs for the daily inspiration card
const DAILY_AYAH_LIST = [
  [1, 1],
  [2, 152],
  [2, 186],
  [2, 255],
  [2, 286],
  [3, 139],
  [3, 173],
  [13, 28],
  [14, 7],
  [16, 97],
  [24, 35],
  [29, 69],
  [39, 53],
  [55, 13],
  [65, 3],
  [93, 5],
  [94, 5],
  [112, 1],
];

export function getLocalDateKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getPreviousDateKey(date = new Date()) {
  const prev = new Date(date);
  prev.setDate(prev.getDate() - 1);
  return getLocalDateKey(prev);
}

export function getDefaultProgress() {
  return {
    dailyGoal: 10,
    todayDate: getLocalDateKey(),
    todayCount: 0,
    streak: 0,
    lastActiveDate: '',
    readAyahs: [], // array of "surah:ayah" strings
  };
}

export function loadQuranProgress() {
  const today = getLocalDateKey();
  const yesterday = getPreviousDateKey();
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) return getDefaultProgress();
    const parsed = JSON.parse(raw);
    const sameDay = parsed.todayDate === today;
    const streakAlive =
      parsed.lastActiveDate === today || parsed.lastActiveDate === yesterday;

    return {
      dailyGoal: DAILY_GOAL_OPTIONS.includes(Number(parsed.dailyGoal))
        ? Number(parsed.dailyGoal)
        : 10,
      todayDate: today,
      todayCount: sameDay ? Math.max(0, Number(parsed.todayCount) || 0) : 0,
      streak: streakAlive ? Math.max(0, Number(parsed.streak) || 0) : 0,
      lastActiveDate: typeof parsed.lastActiveDate === 'string' ? parsed.lastActiveDate : '',
      readAyahs: Array.isArray(parsed.readAyahs)
        ? parsed.readAyahs.filter((x) => typeof x === 'string')
        : [],
    };
  } catch {
    return getDefaultProgress();
  }
}

export function saveQuranProgress(progress) {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage limits
  }
}

export function recordAyahRead(current, surahNum, ayahNum, markOnly = true) {
  const today = getLocalDateKey();
  const yesterday = getPreviousDateKey();
  const key = `${surahNum}:${ayahNum}`;
  const base = current.todayDate === today ? current : { ...current, todayDate: today, todayCount: 0 };

  const alreadyRead = base.readAyahs.includes(key);
  if (!markOnly && alreadyRead) {
    return {
      ...base,
      readAyahs: base.readAyahs.filter((item) => item !== key),
    };
  }

  let nextStreak = base.streak;
  if (base.lastActiveDate !== today) {
    nextStreak = base.lastActiveDate === yesterday ? base.streak + 1 : 1;
  }

  return {
    ...base,
    todayDate: today,
    todayCount: base.todayCount + 1,
    streak: Math.max(1, nextStreak),
    lastActiveDate: today,
    readAyahs: alreadyRead ? base.readAyahs : [...base.readAyahs, key],
  };
}

export function getDailyAyahCoordinates(date = new Date()) {
  const start = new Date(date.getFullYear(), 0, 0);
  const diff = date - start;
  const dayOfYear = Math.floor(diff / (1000 * 60 * 60 * 24));
  const [surah, ayah] = DAILY_AYAH_LIST[dayOfYear % DAILY_AYAH_LIST.length];
  return { surah, ayah };
}
