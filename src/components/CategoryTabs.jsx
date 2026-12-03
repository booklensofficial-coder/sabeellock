import { useRef } from 'react';

export default function CategoryTabs({
  categories,
  activeCategory,
  onSelect,
  counts,
  allLabel = 'All',
}) {
  const tabRefs = useRef([]);

  const handleKeyDown = (event, index) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    const delta = event.key === 'ArrowRight' ? 1 : -1;
    const nextIndex = (index + delta + categories.length) % categories.length;
    onSelect(categories[nextIndex]);
    tabRefs.current[nextIndex]?.focus();
  };

  return (
    <nav
      aria-label="Wallpaper categories"
      className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1 pt-0.5"
    >
      {categories.map((category, index) => {
        const isActive = category === activeCategory;
        return (
          <button
            key={category}
            ref={(el) => {
              tabRefs.current[index] = el;
            }}
            type="button"
            onClick={() => onSelect(category)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            aria-pressed={isActive}
            className={`group inline-flex min-h-10 shrink-0 touch-manipulation items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors active:scale-95 ${
              isActive
                ? 'bg-white text-zinc-950'
                : 'border border-zinc-700 bg-[#14161a] text-zinc-200 hover:border-zinc-500 hover:bg-[#1c1f24] hover:text-white'
            }`}
          >
            <span>{category === 'All' ? allLabel : category}</span>
            <span
              className={`rounded-full px-1.5 py-0.5 text-[11px] font-semibold tabular-nums ${
                isActive
                  ? 'bg-zinc-950/15 text-zinc-900'
                  : 'bg-[#22262c] text-zinc-300'
              }`}
            >
              {counts[category] ?? 0}
            </span>
          </button>
        );
      })}
    </nav>
  );
}
