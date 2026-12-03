import { useState } from 'react';

function WallpaperCard({ wallpaper, index, onSelect }) {
  const [loaded, setLoaded] = useState(false);

  return (
    <button
      type="button"
      onClick={() => onSelect(wallpaper)}
      aria-label={`Preview ${wallpaper.title} on lock screen`}
      className="group relative aspect-[9/16] w-full touch-manipulation overflow-hidden rounded-2xl border border-zinc-700/80 bg-[#14161a] text-left shadow-lg shadow-black/50 transition-transform duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 active:scale-[0.97] sm:rounded-3xl"
    >
      {!loaded && (
        <div className="absolute inset-0 animate-pulse bg-[#1a1d22]" />
      )}

      <img
        src={wallpaper.image}
        alt={`${wallpaper.title} (${wallpaper.category} 9:16 lock screen wallpaper)`}
        loading={index < 4 ? 'eager' : 'lazy'}
        decoding="async"
        onLoad={() => setLoaded(true)}
        className={`h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03] ${
          loaded ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Solid high-contrast bottom scrim for readable title and category */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black via-black/75 to-transparent" />

      <div className="absolute inset-x-0 bottom-0 flex flex-col gap-1 p-3 sm:p-4">
        <span className="inline-flex w-fit items-center rounded-md border border-zinc-600 bg-[#14161a] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-200">
          {wallpaper.category}
        </span>
        <h2 className="truncate text-sm font-medium text-white sm:text-[15px]">
          {wallpaper.title}
        </h2>
      </div>
    </button>
  );
}

export default function WallpaperGrid({
  wallpapers,
  onSelect,
  emptyTitle = 'No wallpapers in this category',
  emptySubtitle = 'Select another filter tab to browse your collection.',
}) {
  if (wallpapers.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-zinc-700 bg-[#14161a] px-6 py-16 text-center">
        <p className="text-base font-medium text-white">{emptyTitle}</p>
        <p className="mt-1 text-sm text-zinc-300">{emptySubtitle}</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 lg:gap-5">
      {wallpapers.map((wallpaper, index) => (
        <WallpaperCard
          key={wallpaper.id}
          wallpaper={wallpaper}
          index={index}
          onSelect={onSelect}
        />
      ))}
    </div>
  );
}
