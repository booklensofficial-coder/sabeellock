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
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'border border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <span>{category === 'All' ? allLabel : category}</span>
            <span
              className={`rounded-full px-1.5 py-0.5 text-[11px] font-semibold tabular-nums ${
                isActive
                  ? 'bg-white/20 text-white'
                  : 'bg-slate-200/80 text-slate-700'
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
