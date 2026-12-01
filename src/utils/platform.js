import { Capacitor } from '@capacitor/core';

export function isStandaloneApp() {
  if (typeof window === 'undefined') return false;
  if (Capacitor.isNativePlatform() || window.Capacitor?.isNativePlatform?.()) {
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
