import { Capacitor } from '@capacitor/core';

function isAndroidDevPreview() {
  if (!import.meta.env.DEV || typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  return params.get('android') === '1' || params.get('mode') === 'android';
}

/**
 * Returns true on native Capacitor platforms, or in Vite dev mode when `?android=1`
 * is passed so the Android app UI can be previewed in a desktop Chrome window.
 */
export function isNativeApp() {
  return Capacitor.isNativePlatform() || isAndroidDevPreview();
}

export function isStandaloneApp() {
  if (typeof window === 'undefined') return false;
  if (isNativeApp() || window.Capacitor?.isNativePlatform?.()) {
    return true;
  }
  return (
    window.matchMedia?.('(display-mode: standalone)')?.matches === true ||
    window.navigator?.standalone === true
  );
}

export function isIOSBrowser() {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  return (
    /iPhone|iPad|iPod/i.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  );
}

/**
 * Returns true only when running in an Android mobile web browser
 * and NOT inside a Capacitor native Android/iOS container, iOS browser, or desktop browser.
 */
export function isAndroidMobileBrowser() {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return false;
  }

  if (isStandaloneApp() || isIOSBrowser()) {
    return false;
  }

  const ua = navigator.userAgent || '';
  const isDesktop = /Windows|Macintosh|CrOS|X11;\s*Linux/i.test(ua);
  if (isDesktop) {
    return false;
  }

  const platformHint = navigator.userAgentData?.platform;
  return /Android/i.test(ua) || platformHint === 'Android';
}

export function isMobileWebBrowser() {
  if (isStandaloneApp()) return false;
  return isAndroidMobileBrowser() || isIOSBrowser();
}
