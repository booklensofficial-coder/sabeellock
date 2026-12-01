import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { Menu, X } from 'lucide-react';
import wallpapersData from './data/wallpapers.json';
import { APK_DOWNLOAD_URL } from './config';
import { isMobileWebBrowser, isStandaloneApp } from './utils/platform';
import { loadSavedQuranStyle, saveQuranStyleLocally } from './utils/quranStyle';
import LockWallpaper from './plugins/lockWallpaper';
import CategoryTabs from './components/CategoryTabs';
import WallpaperGrid from './components/WallpaperGrid';
import LockScreenPreviewModal from './components/LockScreenPreviewModal';
import CustomWallpaperEditorModal from './components/CustomWallpaperEditorModal';
import DonateModal from './components/DonateModal';
import PrivacyPolicyModal from './components/PrivacyPolicyModal';
import ApkInstallBanner from './components/ApkInstallBanner';
import ApkInstallGuideModal from './components/ApkInstallGuideModal';
import NotFoundPage from './components/NotFoundPage';
import StatusToast from './components/StatusToast';

const CATEGORIES = ['All', 'Minimal', 'Amoled', 'Nature', 'Abstract'];
const QURAN_TOGGLE_STORAGE_KEY = 'quran_auto_lock_enabled';

function isKnownRoute(pathname) {
  return pathname === '/' || pathname === '/index.html';
}

export default function App() {
  const [activeCategory, setActiveCategory] = useState('All');
  const [selectedWallpaperId, setSelectedWallpaperId] = useState(null);
  const [showCustomEditor, setShowCustomEditor] = useState(false);
  const [showDonateModal, setShowDonateModal] = useState(false);
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isNotFound, setIsNotFound] = useState(() => !isKnownRoute(window.location.pathname));
  const [quranStyle, setQuranStyle] = useState(() => loadSavedQuranStyle());
  const [deferredPrompt, setDeferredPrompt] = useState(() =>
    typeof window !== 'undefined' ? window.__sabeelInstallPrompt || null : null
  );
  const [showApkBanner, setShowApkBanner] = useState(() => isMobileWebBrowser());
  const [showApkGuide, setShowApkGuide] = useState(false);
  const [apkAvailable, setApkAvailable] = useState(false);
  const [quranAutoEnabled, setQuranAutoEnabled] = useState(() => {
    if (Capacitor.isNativePlatform()) return false;
    try {
      const stored = localStorage.getItem(QURAN_TOGGLE_STORAGE_KEY);
      return stored === null ? true : stored === 'true';
    } catch {
      return true;
    }
  });
  const [nativeQuranStatus, setNativeQuranStatus] = useState({
    notificationsGranted: true,
    batteryOptimizationIgnored: true,
    hasSavedBackground: false,
  });
  const [togglingQuran, setTogglingQuran] = useState(false);
  const [appToast, setAppToast] = useState(null);
  const toastTimerRef = useRef(null);
  const isNative = Capacitor.isNativePlatform();

  const showAppToast = (type, message) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setAppToast({ type, message });
    toastTimerRef.current = setTimeout(() => setAppToast(null), 3200);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const syncNativeQuranStatus = useCallback(async () => {
    if (!isNative) return;
    try {
      const status = await LockWallpaper.getQuranLockStatus();
      setQuranAutoEnabled(Boolean(status.enabled));
      setNativeQuranStatus({
        notificationsGranted: Boolean(status.notificationsGranted),
        batteryOptimizationIgnored: Boolean(status.batteryOptimizationIgnored),
        hasSavedBackground: Boolean(status.hasSavedBackground),
      });
    } catch {
      // Ignore if status query is unavailable
    }
  }, [isNative]);

  useEffect(() => {
    syncNativeQuranStatus();

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        syncNativeQuranStatus();
      }
    };

    window.addEventListener('focus', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);
    return () => {
      window.removeEventListener('focus', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
    };
  }, [syncNativeQuranStatus]);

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
      });

      if (nextValue) {
        showAppToast(
          'success',
          status.notificationsGranted
            ? 'Quran on Every Lock activated'
            : 'Service started. Please allow notifications.'
        );
      } else {
        showAppToast('success', 'Quran on Every Lock paused');
      }
    } catch (error) {
      showAppToast('error', error?.message || 'Could not update Quran Lock Service');
    } finally {
      setTogglingQuran(false);
    }
  };

  const handleRequestBatteryExemption = async () => {
    try {
      const status = await LockWallpaper.requestBatteryOptimizationExemption();
      setNativeQuranStatus((prev) => ({
        ...prev,
        batteryOptimizationIgnored: Boolean(status.batteryOptimizationIgnored),
      }));
    } catch (error) {
      showAppToast('error', error?.message || 'Could not open battery settings');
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

  useEffect(() => {
    if (isStandaloneApp()) return undefined;

    if (window.__sabeelInstallPrompt) {
      setDeferredPrompt(window.__sabeelInstallPrompt);
      setShowApkBanner(true);
    }

    const handleBeforeInstallPrompt = (event) => {
      event.preventDefault();
      window.__sabeelInstallPrompt = event;
      setDeferredPrompt(event);
      setShowApkBanner(true);
    };

    const handleAppInstalled = () => {
      window.__sabeelInstallPrompt = null;
      setDeferredPrompt(null);
      setShowApkBanner(false);
      setShowApkGuide(false);
      showAppToast('success', 'SabeelLock installed to your home screen');
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    fetch(APK_DOWNLOAD_URL, { method: 'HEAD' })
      .then((res) => {
        const contentType = res.headers.get('content-type') || '';
        if (res.ok && !contentType.includes('text/html')) {
          setApkAvailable(true);
        }
      })
      .catch(() => {});

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const triggerApkDownload = () => {
    const link = document.createElement('a');
    link.href = APK_DOWNLOAD_URL;
    link.download = APK_DOWNLOAD_URL.split('/').pop() || 'sabeellock.apk';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    link.remove();
    showAppToast('success', 'APK download started');
  };

  const triggerNativeBrowserInstall = async () => {
    const promptEvent = deferredPrompt || window.__sabeelInstallPrompt;
    if (!promptEvent) return false;
    promptEvent.prompt();
    const choice = await promptEvent.userChoice;
    window.__sabeelInstallPrompt = null;
    setDeferredPrompt(null);
    if (choice?.outcome === 'accepted') {
      setShowApkBanner(false);
      setShowApkGuide(false);
      showAppToast('success', 'Installing SabeelLock');
      return true;
    }
    return false;
  };

  const handleInstallApk = async () => {
    if (deferredPrompt || window.__sabeelInstallPrompt) {
      await triggerNativeBrowserInstall();
      return;
    }
    setShowApkGuide(true);
  };

  const handleGoHome = () => {
    if (isNotFound) {
      window.history.pushState({}, '', '/');
      setIsNotFound(false);
    }
    setActiveCategory('All');
    setSelectedWallpaperId(null);
    setShowCustomEditor(false);
    setShowDonateModal(false);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    const handlePopState = () => {
      setIsNotFound(!isKnownRoute(window.location.pathname));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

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
    } else if (showDonateModal) {
      document.title = 'Support and Donate | SabeelLock';
    } else if (selectedWallpaper) {
      document.title = `${selectedWallpaper.title} | SabeelLock`;
    } else if (activeCategory !== 'All') {
      document.title = `${activeCategory} Wallpapers | SabeelLock`;
    } else {
      document.title = 'SabeelLock: Every click leads to the way of Allah';
    }
  }, [isNotFound, showPrivacyModal, showCustomEditor, showDonateModal, selectedWallpaper, activeCategory]);

  return (
    <div className="min-h-dvh overflow-x-clip bg-[#0b0c0e] text-zinc-100">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-emerald-500 focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-zinc-950"
      >
        Skip to content
      </a>
      {/* Sticky header and filter bar */}
      <header className="sticky top-0 z-30 border-b border-zinc-800 bg-[#111317]">
        <div className="mx-auto flex max-w-7xl flex-col gap-3.5 px-4 pb-4 pt-[max(1rem,env(safe-area-inset-top))] sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-3">
            {/* Clickable Logo */}
            <button
              type="button"
              onClick={handleGoHome}
              className="flex min-w-0 touch-manipulation items-center gap-3 rounded-xl p-1 text-left transition hover:bg-[#1a1d22] active:scale-[0.98]"
            >
              <img
                src="/favicon.svg"
                alt=""
                aria-hidden="true"
                className="h-9 w-9 shrink-0 rounded-xl border border-zinc-700"
              />
              <div className="min-w-0">
                <h1 className="truncate text-base font-semibold tracking-tight text-white sm:text-lg">
                  SabeelLock
                </h1>
                <p className="truncate text-xs text-zinc-300">
                  Every click leads to the way of Allah
                </p>
              </div>
            </button>

            {/* Desktop/Tablet Primary Actions */}
            <div className="hidden shrink-0 items-center gap-2.5 sm:flex">
              <button
                type="button"
                onClick={() => setShowDonateModal(true)}
                className="inline-flex min-h-10 touch-manipulation items-center whitespace-nowrap rounded-full border border-rose-400/50 bg-[#2a171e] px-4 py-2 text-xs font-semibold text-rose-100 transition hover:bg-[#381e27] active:scale-95 sm:text-sm"
              >
                Donate
              </button>

              <button
                type="button"
                onClick={() => setShowCustomEditor(true)}
                className="inline-flex min-h-10 touch-manipulation items-center whitespace-nowrap rounded-full bg-emerald-500 px-4 py-2 text-xs font-semibold text-zinc-950 transition hover:bg-emerald-400 active:scale-95 sm:text-sm"
              >
                + Create Custom
              </button>
            </div>

            {/* Mobile Compact Action + Hamburger Menu */}
            <div className="flex shrink-0 items-center gap-2 sm:hidden">
              <button
                type="button"
                onClick={() => setShowCustomEditor(true)}
                className="inline-flex min-h-10 touch-manipulation items-center whitespace-nowrap rounded-full bg-emerald-500 px-3.5 py-2 text-xs font-semibold text-zinc-950 transition hover:bg-emerald-400 active:scale-95"
              >
                + Custom
              </button>

              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                aria-expanded={mobileMenuOpen}
                aria-label="Toggle navigation menu"
                className="flex h-10 w-10 touch-manipulation items-center justify-center rounded-full border border-zinc-700 bg-[#1a1d22] text-zinc-100 transition hover:bg-[#23272e] active:scale-90"
              >
                {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </div>

          {/* Mobile Drawer Menu */}
          {mobileMenuOpen && (
            <nav
              aria-label="Mobile menu"
              className="grid grid-cols-2 gap-2 rounded-2xl border border-zinc-700 bg-[#16191e] p-2.5 sm:hidden"
            >
              <button
                type="button"
                onClick={handleGoHome}
                className="flex min-h-10 touch-manipulation items-center justify-center rounded-xl border border-zinc-700 bg-[#1d2026] px-3 py-2 text-xs font-medium text-white active:scale-95"
              >
                Gallery ({wallpapersData.length})
              </button>

              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setShowCustomEditor(true);
                }}
                className="flex min-h-10 touch-manipulation items-center justify-center rounded-xl border border-emerald-500/50 bg-[#162922] px-3 py-2 text-xs font-semibold text-emerald-100 active:scale-95"
              >
                + Create Custom
              </button>

              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setShowDonateModal(true);
                }}
                className="flex min-h-10 touch-manipulation items-center justify-center rounded-xl border border-rose-400/50 bg-[#2a171e] px-3 py-2 text-xs font-semibold text-rose-100 active:scale-95"
              >
                Donate
              </button>

              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleToggleQuranAuto();
                }}
                className="flex min-h-10 touch-manipulation items-center justify-center rounded-xl border border-zinc-700 bg-[#1d2026] px-3 py-2 text-xs font-medium text-white active:scale-95"
              >
                Quran Auto: {quranAutoEnabled ? 'On' : 'Off'}
              </button>

              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setShowPrivacyModal(true);
                }}
                className="col-span-2 flex min-h-10 touch-manipulation items-center justify-center rounded-xl border border-zinc-700 bg-[#1d2026] px-3 py-2 text-xs font-medium text-zinc-200 active:scale-95"
              >
                Privacy Policy and Licenses
              </button>
            </nav>
          )}

          {!isNotFound && (
            <>
              <CategoryTabs
                categories={CATEGORIES}
                activeCategory={activeCategory}
                onSelect={setActiveCategory}
                counts={categoryCounts}
              />

              {/* Auto-Change Quran Verse on Every Lock bar */}
              <div className="flex flex-col gap-2 rounded-2xl border border-zinc-700 bg-[#16191e] px-4 py-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-white sm:text-sm">
                      Auto-Change Quran Verse on Every Lock
                    </p>
                    <p className="truncate text-xs text-zinc-300">
                      {quranAutoEnabled
                        ? isNative
                          ? nativeQuranStatus.hasSavedBackground
                            ? 'Active. Using your saved Quran lock background.'
                            : 'Active. Using default dark theme.'
                          : apkAvailable
                            ? 'Install the Android APK below for automatic verse rotation on lock.'
                            : 'Preview active. Auto-lock updates run in the Android APK.'
                        : 'Shows a new 2-line Arabic verse and transliteration each lock.'}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    {!isNative && apkAvailable && (
                      <button
                        type="button"
                        onClick={triggerApkDownload}
                        className="inline-flex min-h-8 touch-manipulation items-center rounded-lg border border-emerald-400/50 bg-[#162922] px-2.5 py-1 text-xs font-semibold text-emerald-100 transition hover:bg-[#1e382e] active:scale-95"
                      >
                        Get APK
                      </button>
                    )}

                    <button
                      type="button"
                      role="switch"
                      aria-checked={quranAutoEnabled}
                      aria-label="Auto-Change Quran Verse on Every Lock"
                      disabled={togglingQuran}
                      onClick={handleToggleQuranAuto}
                      className={`relative inline-flex h-7 w-12 shrink-0 touch-manipulation items-center rounded-full transition-colors disabled:bg-zinc-700 ${quranAutoEnabled ? 'bg-emerald-500' : 'bg-zinc-600'
                        }`}
                    >
                      <span
                        className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${quranAutoEnabled ? 'translate-x-6' : 'translate-x-1'
                          }`}
                      />
                    </button>
                  </div>
                </div>

                {isNative &&
                  quranAutoEnabled &&
                  (!nativeQuranStatus.notificationsGranted ||
                    !nativeQuranStatus.batteryOptimizationIgnored) && (
                    <div className="flex flex-wrap items-center gap-2 border-t border-zinc-700 pt-2">
                      {!nativeQuranStatus.notificationsGranted && (
                        <button
                          type="button"
                          onClick={() => LockWallpaper.startQuranLockService().then(syncNativeQuranStatus)}
                          className="inline-flex min-h-9 touch-manipulation items-center rounded-lg border border-amber-400/50 bg-amber-950/60 px-3 py-1 text-xs font-medium text-amber-100 transition hover:bg-amber-900/70 active:scale-95"
                        >
                          Allow Notifications
                        </button>
                      )}

                      {!nativeQuranStatus.batteryOptimizationIgnored && (
                        <button
                          type="button"
                          onClick={handleRequestBatteryExemption}
                          className="inline-flex min-h-9 touch-manipulation items-center rounded-lg border border-emerald-400/50 bg-[#162922] px-3 py-1 text-xs font-medium text-emerald-100 transition hover:bg-[#1e382e] active:scale-95"
                        >
                          Exempt Battery Optimization
                        </button>
                      )}
                    </div>
                  )}
              </div>
            </>
          )}
        </div>
      </header>

      <div className="pointer-events-none fixed inset-x-4 top-24 z-40 flex justify-center">
        <StatusToast toast={appToast} />
      </div>

      {/* Main Content or 404 Page */}
      {isNotFound ? (
        <div id="main-content">
          <NotFoundPage onGoHome={handleGoHome} />
        </div>
      ) : (
        <main id="main-content" className="relative mx-auto max-w-7xl px-4 pb-10 pt-6 sm:px-6 lg:px-8">
          <WallpaperGrid
            wallpapers={filteredWallpapers}
            onSelect={(wallpaper) => setSelectedWallpaperId(wallpaper.id)}
          />
        </main>
      )}

      {/* Mobile-Optimized Footer */}
      <footer
        className={`border-t border-zinc-800 bg-[#111317] px-4 py-6 sm:px-6 lg:px-8 ${showApkBanner ? 'pb-28' : 'pb-8'
          }`}
      >
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
          <div>
            <button
              type="button"
              onClick={handleGoHome}
              className="text-sm font-semibold text-white transition hover:text-emerald-300"
            >
              SabeelLock
            </button>
            <p className="mt-1 text-xs text-zinc-300">
              &copy; {new Date().getFullYear()} SabeelLock
            </p>
          </div>

          <nav aria-label="Footer navigation" className="flex flex-wrap items-center justify-center gap-3 text-xs font-medium text-zinc-200">
            <button
              type="button"
              onClick={handleGoHome}
              className="min-h-10 touch-manipulation px-2 transition hover:text-emerald-300"
            >
              Gallery
            </button>
            <button
              type="button"
              onClick={() => setShowCustomEditor(true)}
              className="min-h-10 touch-manipulation px-2 transition hover:text-emerald-300"
            >
              Create Custom
            </button>
            <button
              type="button"
              onClick={() => setShowDonateModal(true)}
              className="min-h-10 touch-manipulation px-2 transition hover:text-rose-300"
            >
              Donate
            </button>
            <button
              type="button"
              onClick={() => setShowPrivacyModal(true)}
              className="min-h-10 touch-manipulation px-2 transition hover:text-emerald-300"
            >
              Privacy &amp; Licenses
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
      />

      {/* Offline Custom Wallpaper Editor Modal */}
      <CustomWallpaperEditorModal
        open={showCustomEditor}
        onClose={() => setShowCustomEditor(false)}
        quranStyle={quranStyle}
        onChangeQuranStyle={(nextStyle) => {
          setQuranStyle(nextStyle);
          saveQuranStyleLocally(nextStyle);
          if (isNative) {
            LockWallpaper.saveQuranStyle(nextStyle).catch(() => { });
          }
        }}
        onBackgroundSaved={syncNativeQuranStatus}
      />

      {/* Donate UPI QR Modal */}
      <DonateModal
        open={showDonateModal}
        onClose={() => setShowDonateModal(false)}
      />

      {/* Privacy Policy and Licenses Modal */}
      <PrivacyPolicyModal
        open={showPrivacyModal}
        onClose={() => setShowPrivacyModal(false)}
      />

      {/* Android mobile browser APK install prompt */}
      {showApkBanner &&
        !selectedWallpaper &&
        !showCustomEditor &&
        !showDonateModal &&
        !showPrivacyModal && (
          <ApkInstallBanner
            onInstall={handleInstallApk}
            onDismiss={() => setShowApkBanner(false)}
          />
        )}

      {/* Browser Install instructions modal */}
      <ApkInstallGuideModal
        open={showApkGuide}
        onClose={() => setShowApkGuide(false)}
        canNativePrompt={Boolean(deferredPrompt)}
        onTriggerNativePrompt={triggerNativeBrowserInstall}
        apkAvailable={apkAvailable}
        onDownloadApk={triggerApkDownload}
      />
    </div>
  );
}
