import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Languages, Menu, X } from 'lucide-react';
import wallpapersData from './data/wallpapers.json';
import { loadWebsiteLanguage, saveWebsiteLanguage, WEBSITE_COPY } from './i18n/websiteCopy';
import { isNativeApp } from './utils/platform';
import { loadQuranProgress } from './utils/quranProgress';
import { loadSavedQuranStyle, saveQuranStyleLocally } from './utils/quranStyle';
import LockWallpaper from './plugins/lockWallpaper';
import CategoryTabs from './components/CategoryTabs';
import WallpaperGrid from './components/WallpaperGrid';
import LockScreenPreviewModal from './components/LockScreenPreviewModal';
import CustomWallpaperEditorModal from './components/CustomWallpaperEditorModal';
import AndroidHomeSections from './components/AndroidHomeSections';
import AndroidBottomNavBar from './components/AndroidBottomNavBar';
import QuranSectionModal from './components/QuranSectionModal';
import TasbeehSectionModal from './components/TasbeehSectionModal';
import DonatePage from './components/DonatePage';
import PrivacyPolicyModal from './components/PrivacyPolicyModal';
import SupportMissionSection from './components/SupportMissionSection';
import NotFoundPage from './components/NotFoundPage';
import StatusToast from './components/StatusToast';

const CATEGORIES = ['All', 'Minimal', 'Amoled', 'Nature', 'Abstract', 'Typography'];
const QURAN_TOGGLE_STORAGE_KEY = 'quran_auto_lock_enabled';

function isDonateRoute(pathname) {
  return pathname === '/donate' || pathname === '/donate/';
}

function isWallpapersRoute(pathname) {
  return pathname === '/wallpapers' || pathname === '/wallpapers/';
}

function isKnownRoute(pathname) {
  return (
    pathname === '/' ||
    pathname === '/index.html' ||
    isDonateRoute(pathname) ||
    isWallpapersRoute(pathname)
  );
}

export default function App() {
  const [activeCategory, setActiveCategory] = useState('All');
  const [selectedWallpaperId, setSelectedWallpaperId] = useState(null);
  const [showCustomEditor, setShowCustomEditor] = useState(false);
  const [customEditorWallpaper, setCustomEditorWallpaper] = useState(null);
  const [activeToolModal, setActiveToolModal] = useState(null);
  const [quranSurahNum, setQuranSurahNum] = useState(null);
  const [isGestureNav, setIsGestureNav] = useState(() => {
    if (import.meta.env.DEV && typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('gesture') === '1') return true;
    }
    return false;
  });
  const [quranProgress, setQuranProgress] = useState(() => loadQuranProgress());
  const [tasbeehTotal, setTasbeehTotal] = useState(() => {
    try {
      const raw = localStorage.getItem('sabeellock_tasbeeh_v1');
      if (!raw) return 0;
      const parsed = JSON.parse(raw);
      return Number(parsed?.totalCount) || 0;
    } catch {
      return 0;
    }
  });
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isDonatePage, setIsDonatePage] = useState(
    () => !isNativeApp() && isDonateRoute(window.location.pathname)
  );
  const [isWallpapersPage, setIsWallpapersPage] = useState(
    () => !isNativeApp() && isWallpapersRoute(window.location.pathname)
  );
  const [isNotFound, setIsNotFound] = useState(() => !isKnownRoute(window.location.pathname));
  const [quranStyle, setQuranStyle] = useState(() => loadSavedQuranStyle());
  const [quranAutoEnabled, setQuranAutoEnabled] = useState(() => {
    if (isNativeApp()) return true;
    try {
      const stored = localStorage.getItem(QURAN_TOGGLE_STORAGE_KEY);
      return stored === null ? true : stored === 'true';
    } catch {
      return true;
    }
  });
  const [webLang, setWebLang] = useState(() =>
    loadWebsiteLanguage(isNativeApp())
  );
  const [nativeQuranStatus, setNativeQuranStatus] = useState({
    notificationsGranted: true,
    batteryOptimizationIgnored: true,
    hasSavedBackground: false,
    currentVerseNumber: 1,
    totalVerses: 6236,
    currentVerseRef: 'Surah Al-Faatiha 1:1',
  });
  const [togglingQuran, setTogglingQuran] = useState(false);
  const [appToast, setAppToast] = useState(null);
  const toastTimerRef = useRef(null);
  const isNative = isNativeApp();
  const showBottomNav = isNative && !isGestureNav;
  const copy = WEBSITE_COPY[isNative ? 'en' : webLang] || WEBSITE_COPY.en;

  const showAppToast = (type, message) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setAppToast({ type, message });
    toastTimerRef.current = setTimeout(() => setAppToast(null), 3200);
  };

  const handleToggleWebLang = () => {
    if (isNative) return;
    const nextLang = webLang === 'hinglish' ? 'en' : 'hinglish';
    setWebLang(nextLang);
    saveWebsiteLanguage(nextLang);
    showAppToast(
      'success',
      nextLang === 'hinglish'
        ? 'Website switched to Hinglish'
        : 'Website switched to English'
    );
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const didAutoStartRef = useRef(false);

  const syncNativeQuranStatus = useCallback(async () => {
    if (!isNative) return;
    try {
      let status = await LockWallpaper.getQuranLockStatus();
      if (status.enabled && !didAutoStartRef.current) {
        didAutoStartRef.current = true;
        status = await LockWallpaper.startQuranLockService().catch(() => status);
      }
      setQuranAutoEnabled(Boolean(status.enabled));
      setNativeQuranStatus({
        notificationsGranted: Boolean(status.notificationsGranted),
        batteryOptimizationIgnored: Boolean(status.batteryOptimizationIgnored),
        hasSavedBackground: Boolean(status.hasSavedBackground),
        currentVerseNumber: Number(status.currentVerseNumber) || 1,
        totalVerses: Number(status.totalVerses) || 6236,
        currentVerseRef: status.currentVerseRef || 'Surah Al-Faatiha 1:1',
      });
    } catch {
      // Ignore if status query is unavailable
    }
  }, [isNative]);

  const syncNativeNavMode = useCallback(async () => {
    if (!isNative) return;
    if (import.meta.env.DEV && typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('gesture') === '1') {
        setIsGestureNav(true);
        return;
      }
    }
    try {
      const nav = await LockWallpaper.getNavigationMode();
      if (typeof nav?.isGestureNav === 'boolean') {
        setIsGestureNav(nav.isGestureNav);
      }
    } catch {
      // Default to showing bottom navigation when unavailable
    }
  }, [isNative]);

  useEffect(() => {
    syncNativeQuranStatus();
    syncNativeNavMode();

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        syncNativeQuranStatus();
        syncNativeNavMode();
      }
    };

    window.addEventListener('focus', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);
    return () => {
      window.removeEventListener('focus', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
    };
  }, [syncNativeQuranStatus, syncNativeNavMode]);

  const handleToggleQuranAuto = async () => {
    const nextValue = !quranAutoEnabled;

    if (!isNative) {
      setQuranAutoEnabled(nextValue);
      try {
        localStorage.setItem(QURAN_TOGGLE_STORAGE_KEY, String(nextValue));
      } catch {
        // Ignore storage restrictions
      }
      showAppToast(
        'success',
        nextValue
          ? 'Quran preview enabled (auto-lock runs in the Android APK)'
          : 'Quran preview disabled'
      );
      return;
    }

    try {
      setTogglingQuran(true);
      const status = nextValue
        ? await LockWallpaper.startQuranLockService()
        : await LockWallpaper.stopQuranLockService();

      setQuranAutoEnabled(Boolean(status.enabled));
      setNativeQuranStatus({
        notificationsGranted: Boolean(status.notificationsGranted),
        batteryOptimizationIgnored: Boolean(status.batteryOptimizationIgnored),
        hasSavedBackground: Boolean(status.hasSavedBackground),
        currentVerseNumber: Number(status.currentVerseNumber) || 1,
        totalVerses: Number(status.totalVerses) || 6236,
        currentVerseRef: status.currentVerseRef || 'Surah Al-Faatiha 1:1',
      });

      if (nextValue) {
        showAppToast('success', 'Quran on Every Lock active');
      } else {
        showAppToast('success', 'Quran on Every Lock paused');
      }
    } catch (error) {
      showAppToast('error', error?.message || 'Could not update Quran Lock Service');
    } finally {
      setTogglingQuran(false);
    }
  };

  const categoryCounts = useMemo(() => {
    const counts = { All: wallpapersData.length };
    for (const category of CATEGORIES.slice(1)) {
      counts[category] = wallpapersData.filter((item) => item.category === category).length;
    }
    return counts;
  }, []);

  const filteredWallpapers = useMemo(() => {
    if (activeCategory === 'All') return wallpapersData;
    return wallpapersData.filter((item) => item.category === activeCategory);
  }, [activeCategory]);

  const selectedIndex = useMemo(
    () => filteredWallpapers.findIndex((item) => item.id === selectedWallpaperId),
    [filteredWallpapers, selectedWallpaperId]
  );

  const selectedWallpaper = selectedIndex >= 0 ? filteredWallpapers[selectedIndex] : null;

  const handlePrev = () => {
    if (filteredWallpapers.length === 0 || selectedIndex < 0) return;
    const prevIndex = (selectedIndex - 1 + filteredWallpapers.length) % filteredWallpapers.length;
    setSelectedWallpaperId(filteredWallpapers[prevIndex].id);
  };

  const handleNext = () => {
    if (filteredWallpapers.length === 0 || selectedIndex < 0) return;
    const nextIndex = (selectedIndex + 1) % filteredWallpapers.length;
    setSelectedWallpaperId(filteredWallpapers[nextIndex].id);
  };

  const handleGoHome = () => {
    if (!isNative && (isNotFound || isDonatePage || isWallpapersRoute(window.location.pathname))) {
      window.history.pushState({}, '', '/');
    }
    setIsNotFound(false);
    setIsDonatePage(false);
    setIsWallpapersPage(false);
    setActiveCategory('All');
    setSelectedWallpaperId(null);
    setShowCustomEditor(false);
    setCustomEditorWallpaper(null);
    setActiveToolModal(null);
    setQuranSurahNum(null);
    setShowPrivacyModal(false);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToWallpapersSection = useCallback(() => {
    window.requestAnimationFrame(() => {
      document.getElementById('wallpapers-section')?.scrollIntoView({ behavior: 'smooth' });
    });
  }, []);

  const handleOpenWallpapers = () => {
    if (isNative) {
      handleGoHome();
      return;
    }
    setMobileMenuOpen(false);
    setSelectedWallpaperId(null);
    setShowCustomEditor(false);
    setShowPrivacyModal(false);
    if (isDonatePage || isNotFound || !isWallpapersRoute(window.location.pathname)) {
      window.history.pushState({}, '', '/wallpapers');
    }
    setIsNotFound(false);
    setIsDonatePage(false);
    setIsWallpapersPage(true);
    scrollToWallpapersSection();
  };

  useEffect(() => {
    if (!isNative && isWallpapersPage && !isDonatePage && !isNotFound) {
      scrollToWallpapersSection();
    }
  }, [isNative, isWallpapersPage, isDonatePage, isNotFound, scrollToWallpapersSection]);

  const handleOpenDonate = () => {
    setMobileMenuOpen(false);
    setSelectedWallpaperId(null);
    setShowCustomEditor(false);
    setCustomEditorWallpaper(null);
    setActiveToolModal(null);
    setQuranSurahNum(null);
    setShowPrivacyModal(false);
    if (!isNative && !isDonateRoute(window.location.pathname)) {
      window.history.pushState({}, '', '/donate');
    }
    setIsNotFound(false);
    setIsWallpapersPage(false);
    setIsDonatePage(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenTool = (tool) => {
    setMobileMenuOpen(false);
    setSelectedWallpaperId(null);
    setShowCustomEditor(false);
    setCustomEditorWallpaper(null);
    setShowPrivacyModal(false);
    setIsDonatePage(false);
    setIsNotFound(false);
    if (tool === 'quran' && activeToolModal === 'quran') {
      setQuranSurahNum(null);
      return;
    }
    setActiveToolModal(tool);
  };

  const canGoBack = Boolean(
    showPrivacyModal ||
      showCustomEditor ||
      selectedWallpaperId ||
      activeToolModal ||
      isDonatePage ||
      isNotFound ||
      activeCategory !== 'All'
  );

  const handleBottomBack = () => {
    if (showPrivacyModal) {
      setShowPrivacyModal(false);
    } else if (showCustomEditor) {
      setShowCustomEditor(false);
      setCustomEditorWallpaper(null);
    } else if (selectedWallpaperId) {
      setSelectedWallpaperId(null);
    } else if (activeToolModal === 'quran' && quranSurahNum !== null) {
      setQuranSurahNum(null);
    } else if (activeToolModal) {
      setActiveToolModal(null);
    } else if (isDonatePage || isNotFound) {
      handleGoHome();
    } else if (activeCategory !== 'All') {
      setActiveCategory('All');
    }
  };

  const activeBottomTab =
    activeToolModal === 'quran'
      ? 'quran'
      : activeToolModal === 'tasbeeh'
        ? 'tasbeeh'
        : isDonatePage
          ? 'donate'
          : !isNotFound && !showCustomEditor && !selectedWallpaperId
            ? 'home'
            : 'other';

  useEffect(() => {
    if (isNative) return undefined;
    const handlePopState = () => {
      const path = window.location.pathname;
      setIsNotFound(!isKnownRoute(path));
      setIsDonatePage(isDonateRoute(path));
      setIsWallpapersPage(isWallpapersRoute(path));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [isNative]);

  useEffect(() => {
    if (!mobileMenuOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  useEffect(() => {
    if (isNotFound) {
      document.title = 'Page Not Found | SabeelLock';
    } else if (showPrivacyModal) {
      document.title = 'Privacy Policy and Licenses | SabeelLock';
    } else if (showCustomEditor) {
      document.title = 'Create Custom Wallpaper | SabeelLock';
    } else if (isDonatePage) {
      document.title = 'Earn Sadaqah | SabeelLock';
    } else if (selectedWallpaper) {
      document.title = `${selectedWallpaper.title} | SabeelLock`;
    } else if (!isNative && isWallpapersPage) {
      document.title =
        activeCategory !== 'All'
          ? `${activeCategory} Wallpapers | SabeelLock`
          : 'Wallpapers | SabeelLock';
    } else if (isNative && activeCategory !== 'All') {
      document.title = `${activeCategory} Wallpapers | SabeelLock`;
    } else {
      document.title = 'SabeelLock: Every click leads to the way of Allah';
    }
  }, [isNative, isNotFound, isDonatePage, isWallpapersPage, showPrivacyModal, showCustomEditor, selectedWallpaper, activeCategory]);

  return (
    <div className="min-h-dvh overflow-x-clip bg-slate-50 text-slate-900">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-emerald-600 focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-white"
      >
        {copy.skipToContent}
      </a>
      {/* Sticky header and filter bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-col gap-3.5 px-4 pb-4 pt-[max(1rem,env(safe-area-inset-top))] sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-3">
            {/* Clickable Logo */}
            <button
              type="button"
              onClick={handleGoHome}
              className="flex min-w-0 touch-manipulation items-center gap-3 rounded-xl p-1 text-left transition hover:bg-slate-100 active:scale-[0.98]"
            >
              <img
                src="/favicon.svg"
                alt=""
                aria-hidden="true"
                className="h-9 w-9 shrink-0 rounded-xl border border-slate-200 shadow-xs"
              />
              <div className="min-w-0">
                <h1 className="text-base font-semibold leading-tight tracking-tight text-slate-900 sm:text-lg">
                  SabeelLock
                </h1>
                <p className="text-[11px] leading-snug text-slate-600 sm:text-xs">
                  {copy.tagline}
                </p>
              </div>
            </button>

            {/* Desktop/Tablet Primary Actions */}
            <div className="hidden shrink-0 items-center gap-2.5 sm:flex">
              {!isNative && (
                <button
                  type="button"
                  onClick={handleToggleWebLang}
                  aria-pressed={webLang === 'hinglish'}
                  aria-label={copy.nav.langSwitchAria}
                  className={`inline-flex min-h-10 touch-manipulation items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 py-2 text-xs font-semibold transition active:scale-95 sm:text-sm ${
                    webLang === 'hinglish'
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <Languages className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                  <span>{copy.nav.langSwitchButton}</span>
                </button>
              )}

              {!isNative && (
                <button
                  type="button"
                  onClick={handleOpenWallpapers}
                  className="inline-flex min-h-10 touch-manipulation items-center whitespace-nowrap rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 active:scale-95 sm:text-sm"
                >
                  {copy.nav.wallpapers} ({wallpapersData.length})
                </button>
              )}

              <button
                type="button"
                onClick={handleOpenDonate}
                className="inline-flex min-h-10 touch-manipulation items-center whitespace-nowrap rounded-full border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 active:scale-95 sm:text-sm"
              >
                {copy.nav.donate}
              </button>

              {!isNative && (
                <button
                  type="button"
                  onClick={() => setShowCustomEditor(true)}
                  className="inline-flex min-h-10 touch-manipulation items-center whitespace-nowrap rounded-full bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-emerald-700 active:scale-95 sm:text-sm"
                >
                  {copy.nav.createCustom}
                </button>
              )}

              {isNative && (
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen((prev) => !prev)}
                  aria-expanded={mobileMenuOpen}
                  aria-label="Toggle navigation menu"
                  className="flex h-10 w-10 touch-manipulation items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-100 active:scale-90"
                >
                  {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                </button>
              )}
            </div>

            {/* Mobile Compact Action + Hamburger Menu */}
            <div className="flex shrink-0 items-center gap-2 sm:hidden">
              {!isNative && (
                <button
                  type="button"
                  onClick={handleToggleWebLang}
                  aria-pressed={webLang === 'hinglish'}
                  aria-label={copy.nav.langSwitchAria}
                  className={`inline-flex min-h-10 touch-manipulation items-center gap-1 whitespace-nowrap rounded-full border px-3 py-2 text-xs font-semibold transition active:scale-95 ${
                    webLang === 'hinglish'
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                      : 'border-slate-200 bg-white text-slate-700'
                  }`}
                >
                  <Languages className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                  <span>{copy.nav.langSwitchButton}</span>
                </button>
              )}

              {!isNative && (
                <button
                  type="button"
                  onClick={() => setShowCustomEditor(true)}
                  className="inline-flex min-h-10 touch-manipulation items-center whitespace-nowrap rounded-full bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-emerald-700 active:scale-95"
                >
                  {copy.nav.createShort}
                </button>
              )}

              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                aria-expanded={mobileMenuOpen}
                aria-label="Toggle navigation menu"
                className="flex h-10 w-10 touch-manipulation items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-100 active:scale-90"
              >
                {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </div>

          {/* Side / Hamburger Drawer Menu */}
          {mobileMenuOpen && (
            <nav
              aria-label="Mobile menu"
              className={`grid grid-cols-2 gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-2.5 ${
                isNative ? '' : 'sm:hidden'
              }`}
            >
              {!isNative && (
                <button
                  type="button"
                  onClick={handleGoHome}
                  className="flex min-h-10 touch-manipulation items-center justify-center rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 hover:bg-slate-50 active:scale-95"
                >
                  {copy.nav.home}
                </button>
              )}

              <button
                type="button"
                onClick={isNative ? handleGoHome : handleOpenWallpapers}
                className="flex min-h-10 touch-manipulation items-center justify-center rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 hover:bg-slate-50 active:scale-95"
              >
                {isNative
                  ? `${copy.nav.gallery} (${wallpapersData.length})`
                  : `${copy.nav.wallpapers} (${wallpapersData.length})`}
              </button>

              {!isNative && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setShowCustomEditor(true);
                  }}
                  className="flex min-h-10 touch-manipulation items-center justify-center rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800 active:scale-95"
                >
                  {copy.nav.createCustom}
                </button>
              )}

              <button
                type="button"
                onClick={handleOpenDonate}
                className="flex min-h-10 touch-manipulation items-center justify-center rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 active:scale-95"
              >
                {copy.nav.donate}
              </button>

              {isNative && (
                <div className="col-span-2 flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-slate-900">
                      Auto-Change Quran Verse on Every Lock
                    </p>
                    <p className="truncate text-[11px] text-slate-600">
                      {quranAutoEnabled
                        ? `${nativeQuranStatus.currentVerseRef} · ${nativeQuranStatus.currentVerseNumber.toLocaleString()}/${nativeQuranStatus.totalVerses.toLocaleString()} (No repeats)`
                        : 'Paused · Tap switch to resume'}
                    </p>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={quranAutoEnabled}
                    aria-label="Auto-Change Quran Verse on Every Lock"
                    disabled={togglingQuran}
                    onClick={handleToggleQuranAuto}
                    className={`relative inline-flex h-7 w-12 shrink-0 touch-manipulation items-center rounded-full transition-colors disabled:bg-slate-300 ${
                      quranAutoEnabled ? 'bg-emerald-600' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                        quranAutoEnabled ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setShowPrivacyModal(true);
                }}
                className="col-span-2 flex min-h-10 touch-manipulation items-center justify-center rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 active:scale-95"
              >
                {copy.nav.privacyFull}
              </button>
            </nav>
          )}
        </div>
      </header>

      <div className="pointer-events-none fixed inset-x-4 top-24 z-40 flex justify-center">
        <StatusToast toast={appToast} />
      </div>

      {/* Main Content, Donate Page, or 404 Page */}
      {isNotFound ? (
        <div id="main-content">
          <NotFoundPage onGoHome={handleGoHome} copy={copy.notFound} />
        </div>
      ) : isDonatePage ? (
        <DonatePage
          onBack={handleGoHome}
          hasBottomNav={showBottomNav}
          copy={
            isNative
              ? { ...copy.donate, backButton: 'Back to Gallery' }
              : copy.donate
          }
        />
      ) : !isNative ? (
        <main id="main-content" className="relative mx-auto max-w-7xl px-4 pb-10 pt-6 sm:px-6 lg:px-8">
          <SupportMissionSection
            onDonate={handleOpenDonate}
            onDownloadApk={() => showAppToast('success', 'APK download started')}
            copy={copy.mission}
          />

          <section
            id="wallpapers-section"
            aria-labelledby="wallpapers-section-heading"
            className="mt-6 scroll-mt-24 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8"
          >
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
              <div>
                <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                  {copy.wallpapersSection.badge}
                </span>
                <h2
                  id="wallpapers-section-heading"
                  className="mt-3 text-lg font-semibold tracking-tight text-slate-900 sm:text-xl"
                >
                  {copy.wallpapersSection.heading(wallpapersData.length)}
                </h2>
              </div>

              <p className="text-xs text-slate-600 sm:text-sm">
                {copy.wallpapersSection.subtitle}
              </p>
            </div>

            <div className="mt-5">
              <CategoryTabs
                categories={CATEGORIES}
                activeCategory={activeCategory}
                onSelect={setActiveCategory}
                counts={categoryCounts}
                allLabel={copy.wallpapersSection.allCategoryLabel}
              />
            </div>

            <div className="mt-5">
              <WallpaperGrid
                wallpapers={filteredWallpapers}
                onSelect={(wallpaper) => setSelectedWallpaperId(wallpaper.id)}
                emptyTitle={copy.wallpapersSection.emptyTitle}
                emptySubtitle={copy.wallpapersSection.emptySubtitle}
              />
            </div>
          </section>
        </main>
      ) : (
        <main id="main-content" className="relative mx-auto flex max-w-7xl flex-col gap-5 px-4 pb-10 pt-5 sm:px-6 lg:px-8">
          {/* 2 Sections above Wallpapers: Quran, Tasbeeh */}
          <AndroidHomeSections
            quranProgress={quranProgress}
            tasbeehCount={tasbeehTotal}
            onOpenQuran={() => setActiveToolModal('quran')}
            onOpenTasbeeh={() => setActiveToolModal('tasbeeh')}
          />

          {/* Wallpapers Section */}
          <section aria-labelledby="android-wallpapers-heading" className="flex flex-col gap-3.5">
            <div className="flex items-center justify-between gap-2">
              <h2 id="android-wallpapers-heading" className="text-sm font-semibold text-slate-900 sm:text-base">
                Wallpapers
              </h2>
              <span className="text-xs text-slate-500">
                Tap any wallpaper to preview or customize
              </span>
            </div>

            <CategoryTabs
              categories={CATEGORIES}
              activeCategory={activeCategory}
              onSelect={setActiveCategory}
              counts={categoryCounts}
            />

            <WallpaperGrid
              wallpapers={filteredWallpapers}
              onSelect={(wallpaper) => setSelectedWallpaperId(wallpaper.id)}
            />
          </section>
        </main>
      )}

      {/* Mobile-Optimized Footer */}
      <footer
        className={`border-t border-slate-200 bg-white px-4 py-6 sm:px-6 lg:px-8 ${
          showBottomNav ? 'pb-24' : 'pb-8'
        }`}
      >
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
          <div>
            <button
              type="button"
              onClick={handleGoHome}
              className="text-sm font-semibold text-slate-900 transition hover:text-emerald-700"
            >
              SabeelLock
            </button>
            <p className="mt-1 text-xs text-slate-500">
              &copy; {new Date().getFullYear()} SabeelLock
            </p>
          </div>

          <nav aria-label="Footer navigation" className="flex flex-wrap items-center justify-center gap-3 text-xs font-medium text-slate-600">
            <button
              type="button"
              onClick={handleGoHome}
              className="min-h-10 touch-manipulation px-2 transition hover:text-emerald-700"
            >
              {isNative ? copy.nav.gallery : copy.nav.home}
            </button>
            {!isNative && (
              <button
                type="button"
                onClick={handleOpenWallpapers}
                className="min-h-10 touch-manipulation px-2 transition hover:text-emerald-700"
              >
                {copy.nav.wallpapers}
              </button>
            )}
            {!isNative && (
              <button
                type="button"
                onClick={() => setShowCustomEditor(true)}
                className="min-h-10 touch-manipulation px-2 transition hover:text-emerald-700"
              >
                {copy.nav.createCustom.replace('+ ', '')}
              </button>
            )}
            <button
              type="button"
              onClick={handleOpenDonate}
              className="min-h-10 touch-manipulation px-2 transition hover:text-rose-600"
            >
              {copy.nav.donate}
            </button>
            <button
              type="button"
              onClick={() => setShowPrivacyModal(true)}
              className="min-h-10 touch-manipulation px-2 transition hover:text-emerald-700"
            >
              {copy.nav.privacyShort}
            </button>
          </nav>
        </div>
      </footer>

      {/* Full-screen Live Lock Screen Preview modal */}
      <LockScreenPreviewModal
        wallpaper={selectedWallpaper}
        onClose={() => setSelectedWallpaperId(null)}
        onPrev={handlePrev}
        onNext={handleNext}
        hasMultiple={filteredWallpapers.length > 1}
        quranStyle={quranStyle}
        onBackgroundSaved={syncNativeQuranStatus}
        hasBottomNav={showBottomNav}
        onCustomize={
          isNative
            ? (wp) => {
                setSelectedWallpaperId(null);
                setCustomEditorWallpaper(wp);
                setShowCustomEditor(true);
              }
            : undefined
        }
      />

      {/* Offline Custom Wallpaper Editor Modal */}
      <CustomWallpaperEditorModal
        open={showCustomEditor}
        onClose={() => {
          setShowCustomEditor(false);
          setCustomEditorWallpaper(null);
        }}
        initialWallpaper={customEditorWallpaper}
        quranStyle={quranStyle}
        hasBottomNav={showBottomNav}
        onChangeQuranStyle={(nextStyle) => {
          setQuranStyle(nextStyle);
          saveQuranStyleLocally(nextStyle);
          if (isNative) {
            LockWallpaper.saveQuranStyle(nextStyle).catch(() => { });
          }
        }}
        onBackgroundSaved={syncNativeQuranStatus}
      />

      {isNative && (
        <>
          <QuranSectionModal
            open={activeToolModal === 'quran'}
            onClose={() => {
              setActiveToolModal(null);
              setQuranSurahNum(null);
            }}
            selectedSurahNum={quranSurahNum}
            onSelectSurah={setQuranSurahNum}
            hasBottomNav={showBottomNav}
            onProgressChange={setQuranProgress}
          />
          <TasbeehSectionModal
            open={activeToolModal === 'tasbeeh'}
            onClose={() => setActiveToolModal(null)}
            hasBottomNav={showBottomNav}
            onStateChange={(state) => setTasbeehTotal(Number(state?.totalCount) || 0)}
          />
          {showBottomNav && (
            <AndroidBottomNavBar
              activeTab={activeBottomTab}
              canGoBack={canGoBack}
              onBack={handleBottomBack}
              onHome={handleGoHome}
              onQuran={() => handleOpenTool('quran')}
              onTasbeeh={() => handleOpenTool('tasbeeh')}
              onDonate={handleOpenDonate}
            />
          )}
        </>
      )}

      {/* Privacy Policy and Licenses Modal */}
      <PrivacyPolicyModal
        open={showPrivacyModal}
        onClose={() => setShowPrivacyModal(false)}
        copy={copy.privacy}
        hasBottomNav={showBottomNav}
      />
    </div>
  );
}
