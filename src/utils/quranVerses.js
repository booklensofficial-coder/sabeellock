import { useEffect, useState } from 'react';

let cachedVerses = null;
let pendingPromise = null;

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

export function useQuranVerses() {
  const [verses, setVerses] = useState(() => cachedVerses ?? []);

  useEffect(() => {
    if (cachedVerses) return;
    let active = true;
    loadQuranVerses().then((data) => {
      if (active) setVerses(data);
    });
    return () => {
      active = false;
    };
  }, []);

  return verses;
}
