import { useEffect, useState } from 'react';
import {
  Battery,
  Camera,
  Fingerprint,
  Flashlight,
  Lock,
  Signal,
  Wifi,
} from 'lucide-react';

function useLiveClock() {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  const hours = now.getHours().toString().padStart(2, '0');
  const minutes = now.getMinutes().toString().padStart(2, '0');
  const dateLabel = now.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

  return { hours, minutes, dateLabel };
}

export default function AndroidLockOverlay({
  showOverlay,
  compact = false,
  bottomPaddingClass = 'pb-24',
  topPaddingClass = 'pt-2',
  interactiveShortcuts = true,
}) {
  const [flashlightOn, setFlashlightOn] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const { hours, minutes, dateLabel } = useLiveClock();

  const handleCameraShortcut = () => {
    setCameraActive(true);
    setTimeout(() => setCameraActive(false), 350);
  };

  return (
    <>
      {flashlightOn && showOverlay && interactiveShortcuts && (
        <div className="pointer-events-none absolute inset-0 z-10 bg-amber-100/10 transition-opacity duration-300" />
      )}

      {cameraActive && showOverlay && interactiveShortcuts && (
        <div className="pointer-events-none absolute inset-0 z-30 bg-white/25 transition-opacity duration-150" />
      )}

      {/* Top subtle gradient for status bar & clock legibility */}
      <div
        className={`pointer-events-none absolute inset-x-0 top-0 z-10 bg-gradient-to-b from-black/55 via-black/20 to-transparent transition-opacity duration-300 ${
          compact ? 'h-40' : 'h-64'
        } ${showOverlay ? 'opacity-100' : 'opacity-0'}`}
      />

      {/* Bottom subtle gradient for shortcut icons */}
      <div
        className={`pointer-events-none absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-black/70 via-black/30 to-transparent transition-opacity duration-300 ${
          compact ? 'h-28' : 'h-44'
        } ${showOverlay ? 'opacity-100' : 'opacity-0'}`}
      />

      {/* Realistic Android Lock Screen Overlay */}
      <div
        className={`pointer-events-none relative z-20 flex flex-1 flex-col justify-between ${
          compact ? 'px-4' : 'px-6'
        } ${topPaddingClass} ${bottomPaddingClass} transition-all duration-300 ${
          showOverlay
            ? 'translate-y-0 opacity-100'
            : 'scale-[0.98] opacity-0'
        }`}
      >
        {/* Android status bar + lock icon + stacked clock + date */}
        <div className="flex flex-col items-center">
          <div
            className={`flex w-full items-center justify-between font-medium tracking-wide text-white/90 ${
              compact ? 'mb-2 text-[9px]' : 'mb-4 text-[11px]'
            }`}
          >
            <span>5G</span>
            <div className="hidden h-3 w-3 rounded-full bg-black/80 ring-1 ring-white/10 sm:block" />
            <div className="flex items-center gap-1">
              <Signal className={compact ? 'h-2.5 w-2.5' : 'h-3.5 w-3.5'} />
              <Wifi className={compact ? 'h-2.5 w-2.5' : 'h-3.5 w-3.5'} />
              <span className="tabular-nums">92%</span>
              <Battery className={compact ? 'h-3 w-3' : 'h-4 w-4'} />
            </div>
          </div>

          <div
            className={`flex items-center justify-center rounded-full bg-white/10 text-white/90 backdrop-blur-sm ${
              compact ? 'mb-1.5 h-5 w-5' : 'mb-3 h-7 w-7'
            }`}
          >
            <Lock className={compact ? 'h-2.5 w-2.5' : 'h-3.5 w-3.5'} />
          </div>

          <div className="flex flex-col items-center text-center drop-shadow-[0_4px_24px_rgba(0,0,0,0.45)]">
            <div
              className={`font-clock flex items-baseline gap-1 font-light leading-none tracking-tight text-white ${
                compact ? 'text-[2.75rem]' : 'text-[4.5rem] sm:text-[5rem]'
              }`}
            >
              <span className="tabular-nums">{hours}</span>
              <span className="animate-pulse text-white/80">:</span>
              <span className="tabular-nums">{minutes}</span>
            </div>

            <p
              className={`font-medium tracking-wide text-white/90 ${
                compact ? 'mt-1.5 text-[11px]' : 'mt-2.5 text-[15px]'
              }`}
            >
              {dateLabel}
            </p>

            <div
              className={`inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/25 font-normal text-white/85 backdrop-blur-md ${
                compact ? 'mt-2 px-2 py-0.5 text-[9px]' : 'mt-3 px-3 py-1 text-xs'
              }`}
            >
              <span>22°C</span>
              <span className="text-white/40">•</span>
              <span>Clear night</span>
            </div>
          </div>
        </div>

        {/* Bottom Android Fingerprint + Left/Right Lock Screen Shortcuts */}
        <div className="flex items-end justify-between pb-1">
          <button
            type="button"
            disabled={!interactiveShortcuts || !showOverlay}
            onClick={() => setFlashlightOn((prev) => !prev)}
            aria-label="Toggle simulated flashlight shortcut"
            aria-pressed={flashlightOn}
            className={`pointer-events-auto flex touch-manipulation items-center justify-center rounded-full border backdrop-blur-md transition active:scale-90 disabled:pointer-events-none ${
              compact ? 'h-8 w-8' : 'h-12 w-12'
            } ${
              flashlightOn
                ? 'border-amber-200/70 bg-amber-100 text-zinc-950 shadow-lg shadow-amber-200/20'
                : 'border-white/15 bg-zinc-900/55 text-white/90 hover:bg-zinc-900/75'
            }`}
          >
            <Flashlight className={compact ? 'h-3.5 w-3.5' : 'h-5 w-5'} />
          </button>

          <div
            className={`flex items-center justify-center rounded-full border border-white/20 bg-black/35 text-white/90 backdrop-blur-md ${
              compact ? 'h-9 w-9' : 'h-14 w-14'
            }`}
          >
            <Fingerprint className={compact ? 'h-4 w-4 stroke-[1.5]' : 'h-7 w-7 stroke-[1.5]'} />
          </div>

          <button
            type="button"
            disabled={!interactiveShortcuts || !showOverlay}
            onClick={handleCameraShortcut}
            aria-label="Test camera shortcut flash"
            className={`pointer-events-auto flex touch-manipulation items-center justify-center rounded-full border backdrop-blur-md transition active:scale-90 disabled:pointer-events-none ${
              compact ? 'h-8 w-8' : 'h-12 w-12'
            } ${
              cameraActive
                ? 'border-white/70 bg-white text-zinc-950'
                : 'border-white/15 bg-zinc-900/55 text-white/90 hover:bg-zinc-900/75'
            }`}
          >
            <Camera className={compact ? 'h-3.5 w-3.5' : 'h-5 w-5'} />
          </button>
        </div>
      </div>
    </>
  );
}
