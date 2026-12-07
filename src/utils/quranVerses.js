import { useCallback, useEffect, useMemo, useState } from 'react';

let cachedVerses = null;
let pendingPromise = null;

let cachedFullQuran = null;
let pendingFullQuranPromise = null;

function isValidVerseEntry(entry) {
  return (
    entry &&
    typeof entry === 'object' &&
    typeof entry.arabic === 'string' &&
    typeof entry.transliteration === 'string' &&
    typeof entry.reference === 'string' &&
    (entry.translation === undefined || typeof entry.translation === 'string')
  );
}

export async function loadQuranVerses() {
  if (cachedVerses) return cachedVerses;
  if (!pendingPromise) {
    pendingPromise = fetch('/data/quran_verses.json')
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load Quran verses');
        return res.json();
      })
      .then((data) => {
        cachedVerses = Array.isArray(data) ? data.filter(isValidVerseEntry) : [];
        return cachedVerses;
      })
      .catch(() => []);
  }
  return pendingPromise;
}

let cachedFullQuranVerses = null;

export function useQuranVerses(useFull = false) {
  const [verses, setVerses] = useState(() =>
    useFull ? cachedFullQuranVerses ?? [] : cachedVerses ?? []
  );

  useEffect(() => {
    if (useFull) {
      if (cachedFullQuranVerses) {
        setVerses(cachedFullQuranVerses);
        return undefined;
      }
      let active = true;
      loadFullQuran().then((data) => {
        if (!active) return;
        if (data?.surahs) {
          const flat = [];
          let idx = 1;
          for (const s of data.surahs) {
            for (const a of s.ayahs) {
              flat.push({
                id: idx++,
                arabic: a.a,
                transliteration: a.t,
                translation: a.h,
                reference: `Surah ${s.name} ${s.n}:${a.v}`,
              });
            }
          }
          cachedFullQuranVerses = flat;
          setVerses(flat);
        }
      });
      return () => {
        active = false;
      };
    }

    if (cachedVerses) {
      setVerses(cachedVerses);
      return undefined;
    }
    let active = true;
    loadQuranVerses().then((data) => {
      if (active) setVerses(data);
    });
    return () => {
      active = false;
    };
  }, [useFull]);

  return verses;
}

const PREVIEW_CYCLE_STORAGE_KEY = 'sabeellock_preview_quran_cycle_v1';

function mulberry32(seed) {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function buildSeededPermutation(length, seed) {
  const order = new Array(length);
  for (let i = 0; i < length; i += 1) order[i] = i;
  const rand = mulberry32(seed);
  for (let i = length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    const tmp = order[i];
    order[i] = order[j];
    order[j] = tmp;
  }
  return order;
}

function randomSeed() {
  return (Math.floor(Math.random() * 0x7ffffffe) + 1) >>> 0;
}

/**
 * Cycles through verses sequentially when `randomized` is false (website),
 * or in a non-repeating random permutation across all verses before repeating when `randomized` is true (Android app).
 */
export function useCycledVerse(verses, randomized = false) {
  const [seqIndex, setSeqIndex] = useState(0);
  const [cycle, setCycle] = useState(() => {
    if (!randomized) return { seed: 1, cursor: 0 };
    try {
      const raw = localStorage.getItem(PREVIEW_CYCLE_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Number.isInteger(parsed?.seed) && Number.isInteger(parsed?.cursor) && parsed.cursor >= 0) {
          return { seed: parsed.seed, cursor: parsed.cursor };
        }
      }
    } catch {
      // Ignore storage limits
    }
    return { seed: randomSeed(), cursor: 0 };
  });

  useEffect(() => {
    if (!randomized) return;
    try {
      localStorage.setItem(PREVIEW_CYCLE_STORAGE_KEY, JSON.stringify(cycle));
    } catch {
      // Ignore storage limits
    }
  }, [cycle, randomized]);

  const shuffledOrder = useMemo(() => {
    if (!randomized || verses.length === 0) return null;
    return buildSeededPermutation(verses.length, cycle.seed);
  }, [randomized, verses.length, cycle.seed]);

  const currentVerse = useMemo(() => {
    if (verses.length === 0) return null;
    if (!randomized || !shuffledOrder) {
      return verses[seqIndex % verses.length];
    }
    const safeCursor = cycle.cursor % verses.length;
    return verses[shuffledOrder[safeCursor]];
  }, [verses, randomized, shuffledOrder, seqIndex, cycle.cursor]);

  const cycleNext = useCallback(() => {
    if (verses.length === 0) return;
    if (!randomized) {
      setSeqIndex((prev) => (prev + 1) % verses.length);
      return;
    }
    setCycle((prev) => {
      const nextCursor = prev.cursor + 1;
      if (nextCursor >= verses.length) {
        return { seed: randomSeed(), cursor: 0 };
      }
      return { seed: prev.seed, cursor: nextCursor };
    });
  }, [verses.length, randomized]);

  return { currentVerse, cycleNext };
}

export async function loadFullQuran() {
  if (cachedFullQuran) return cachedFullQuran;
  if (!pendingFullQuranPromise) {
    pendingFullQuranPromise = fetch('/data/full_quran.json')
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load complete Quran dataset');
        return res.json();
      })
      .then((data) => {
        if (data && Array.isArray(data.surahs) && data.surahs.length === 114) {
          cachedFullQuran = data;
          return cachedFullQuran;
        }
        return null;
      })
      .catch(() => {
        pendingFullQuranPromise = null;
        return null;
      });
  }
  return pendingFullQuranPromise;
}

export function useFullQuran(enabled = true) {
  const [quran, setQuran] = useState(() => cachedFullQuran);
  const [loading, setLoading] = useState(() => enabled && !cachedFullQuran);

  useEffect(() => {
    if (!enabled) return;
    if (cachedFullQuran) {
      setQuran(cachedFullQuran);
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    loadFullQuran().then((data) => {
      if (active) {
        setQuran(data);
        setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, [enabled]);

  return { quran, loading };
}
