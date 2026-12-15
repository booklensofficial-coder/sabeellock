import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import LockWallpaper from '../plugins/lockWallpaper';
import { isNativeApp } from '../utils/platform';
import { applyWallpaperInBrowser } from '../utils/customWallpaperCanvas';
import { useCycledVerse, useQuranVerses } from '../utils/quranVerses';
import AndroidLockOverlay from './AndroidLockOverlay';
import QuranVerseOverlay from './QuranVerseOverlay';
import StatusToast from './StatusToast';

export default function LockScreenPreviewModal({
  wallpaper,
  onClose,
  onPrev,
  onNext,
  hasMultiple,
  quranStyle,
  onBackgroundSaved,
  onCustomize,
  hasBottomNav = false,
}) {
  const [showOverlay, setShowOverlay] = useState(true);
  const [applyingTarget, setApplyingTarget] = useState(null);
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);
  const isNative = isNativeApp();
  const verses = useQuranVerses(isNative);
  const { currentVerse, cycleNext: handleCycleVerse } = useCycledVerse(verses, isNative);

  const showToastMessage = (type, message) => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    setToast({ type, message });
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
    }, 3000);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!wallpaper) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
      if (event.key === 'ArrowLeft' && hasMultiple) onPrev();
      if (event.key === 'ArrowRight' && hasMultiple) onNext();
      if (event.key.toLowerCase() === 'h') setShowOverlay((prev) => !prev);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [wallpaper, onClose, onPrev, onNext, hasMultiple]);

  if (!wallpaper) return null;

  const handleSetWallpaper = async (target) => {
    try {
      setApplyingTarget(target);
      if (!isNative) {
        const result = await applyWallpaperInBrowser({
          imageSrc: wallpaper.image,
          verse: currentVerse,
          quranStyle,
          target,
        });
        if (result.toastMessage) {
          showToastMessage('success', result.toastMessage);
        }
        return;
      }

      if (quranStyle) {
        await LockWallpaper.saveQuranStyle(quranStyle);
      }
      await LockWallpaper.setLockScreen({
        imagePath: wallpaper.image,
        target,
        withQuranVerse: true,
      });
      await LockWallpaper.startQuranLockService();
      onBackgroundSaved?.();
      showToastMessage(
        'success',
        target === 'both'
          ? 'Home and Lock set. Quran verse updates on every lock.'
          : 'Lock Screen set. Quran verse updates on every lock.'
      );
    } catch (error) {
      showToastMessage('error', error?.message || 'Could not apply wallpaper');
    } finally {
      setApplyingTarget(null);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Lock screen preview: ${wallpaper.title}`}
      className={`fixed inset-x-0 top-0 z-50 flex flex-col items-center justify-center bg-slate-900/75 backdrop-blur-sm sm:p-6 ${
        hasBottomNav ? 'bottom-[calc(3.5rem+env(safe-area-inset-bottom))]' : 'bottom-0'
      }`}
    >
      <div className="absolute inset-0 hidden sm:block" onClick={onClose} />

      {hasMultiple && (
        <>
          <button
            type="button"
            onClick={onPrev}
            aria-label="Previous wallpaper"
            className="absolute left-4 top-1/2 z-20 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-800 shadow-lg transition hover:bg-slate-100 hover:text-slate-950 lg:flex"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
          <button
            type="button"
            onClick={onNext}
            aria-label="Next wallpaper"
            className="absolute right-4 top-1/2 z-20 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-800 shadow-lg transition hover:bg-slate-100 hover:text-slate-950 lg:flex"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
        </>
      )}

      <div className="relative z-10 flex h-full w-full flex-col overflow-hidden bg-black sm:aspect-[9/16] sm:h-[min(86dvh,820px)] sm:w-auto sm:rounded-[2.75rem] sm:border-[4px] sm:border-slate-300 sm:shadow-2xl">
        <img
          src={wallpaper.image}
          alt={`${wallpaper.title} (${wallpaper.category} lock screen preview)`}
          className="absolute inset-0 h-full w-full select-none object-cover"
        />

        {/* Top modal bar */}
        <div className="relative z-30 flex items-center justify-end px-4 pt-[max(0.75rem,env(safe-area-inset-top))] sm:px-5 sm:pt-4">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close preview"
            className="flex h-10 w-10 touch-manipulation items-center justify-center rounded-full border border-slate-200 bg-white/95 text-slate-800 shadow-md transition hover:bg-white active:scale-90"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <AndroidLockOverlay
          showOverlay={showOverlay}
          bottomPaddingClass="pb-36"
        />

        <QuranVerseOverlay
          verse={currentVerse}
          onCycleVerse={handleCycleVerse}
          styleConfig={quranStyle}
        />

        <div className="pointer-events-none absolute inset-x-4 top-20 z-40 flex justify-center">
          <StatusToast toast={toast} />
        </div>

        {/* Bottom Action Bar */}
        <div
          className={`pointer-events-none absolute inset-x-0 bottom-0 z-30 flex flex-col items-center gap-2.5 px-4 ${
            hasBottomNav
              ? 'pb-4'
              : 'pb-[max(1rem,env(safe-area-inset-bottom))] sm:pb-5'
          }`}
        >
          <div className="pointer-events-auto flex w-full max-w-sm flex-col gap-1.5 rounded-2xl border border-slate-200 bg-white/95 p-1.5 shadow-2xl backdrop-blur-xs">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleSetWallpaper('lock')}
                disabled={applyingTarget !== null}
                className="flex min-h-11 flex-[1.3] touch-manipulation items-center justify-center whitespace-nowrap rounded-xl bg-emerald-600 px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-emerald-700 active:scale-[0.98] disabled:bg-slate-300 disabled:text-slate-500"
              >
                {applyingTarget === 'lock' ? 'Applying...' : 'Set as Lock Screen'}
              </button>

              <button
                type="button"
                onClick={() => handleSetWallpaper('both')}
                disabled={applyingTarget !== null}
                className="flex min-h-11 flex-1 touch-manipulation items-center justify-center whitespace-nowrap rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2.5 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100 active:scale-[0.98] disabled:bg-slate-100 disabled:text-slate-400"
              >
                {applyingTarget === 'both' ? 'Applying...' : 'Set on Both'}
              </button>
            </div>

            <div className={isNative && onCustomize ? 'grid grid-cols-2 gap-1.5' : 'flex'}>
              <button
                type="button"
                onClick={() => setShowOverlay((prev) => !prev)}
                aria-pressed={!showOverlay}
                className="flex min-h-10 w-full touch-manipulation items-center justify-center whitespace-nowrap rounded-xl bg-slate-100 px-3 py-2 text-xs font-medium text-slate-800 transition hover:bg-slate-200 active:scale-[0.98]"
              >
                {showOverlay ? 'Hide Clock' : 'Show Clock'}
              </button>

              {isNative && onCustomize && (
                <button
                  type="button"
                  onClick={() => onCustomize(wallpaper)}
                  className="flex min-h-10 w-full touch-manipulation items-center justify-center whitespace-nowrap rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100 active:scale-[0.98]"
                >
                  Create Custom
                </button>
              )}
            </div>
          </div>

          <div className="h-1 w-28 rounded-full bg-white/40" />
        </div>
      </div>
    </div>
  );
}
