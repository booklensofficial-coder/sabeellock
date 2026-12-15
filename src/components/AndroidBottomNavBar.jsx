import { ArrowLeft, BookOpen, CircleDot, Heart, Home } from 'lucide-react';

export default function AndroidBottomNavBar({
  activeTab,
  canGoBack,
  onBack,
  onHome,
  onQuran,
  onTasbeeh,
  onDonate,
}) {
  const items = [
    {
      id: 'back',
      label: 'Back',
      icon: ArrowLeft,
      onClick: onBack,
      disabled: !canGoBack,
      active: false,
    },
    {
      id: 'home',
      label: 'Home',
      icon: Home,
      onClick: onHome,
      disabled: false,
      active: activeTab === 'home',
    },
    {
      id: 'quran',
      label: 'Quran',
      icon: BookOpen,
      onClick: onQuran,
      disabled: false,
      active: activeTab === 'quran',
    },
    {
      id: 'tasbeeh',
      label: 'Tasbeeh',
      icon: CircleDot,
      onClick: onTasbeeh,
      disabled: false,
      active: activeTab === 'tasbeeh',
    },
    {
      id: 'donate',
      label: 'Donate',
      icon: Heart,
      onClick: onDonate,
      disabled: false,
      active: activeTab === 'donate',
    },
  ];

  return (
    <nav
      aria-label="App bottom navigation"
      className="fixed inset-x-0 bottom-0 z-[60] border-t border-slate-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur"
    >
      <div className="mx-auto grid h-14 max-w-xl grid-cols-5 items-center px-1">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              disabled={item.disabled}
              onClick={item.onClick}
              aria-label={item.label}
              aria-current={item.active ? 'page' : undefined}
              className={`flex h-full touch-manipulation flex-col items-center justify-center gap-0.5 rounded-xl transition active:scale-90 disabled:opacity-35 ${
                item.active
                  ? 'text-emerald-700'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span className="text-[10px] font-medium leading-none">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
