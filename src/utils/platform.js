import { Capacitor } from '@capacitor/core';

/**
 * Returns true only when running in an Android mobile web browser
 * and NOT inside a Capacitor native Android/iOS container, iOS browser, or desktop browser.
 */
export function isAndroidMobileBrowser() {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return false;
  }

  // Hide when running inside an installed Capacitor native app
  if (Capacitor.isNativePlatform() || window.Capacitor?.isNativePlatform?.()) {
    return false;
  }

  const ua = navigator.userAgent || '';

  // Explicitly exclude iOS (including iPadOS requesting desktop sites)
  const isIOS =
    /iPhone|iPad|iPod/i.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (isIOS) {
    return false;
  }

  // Explicitly exclude Desktop OS signatures
  const isDesktop = /Windows|Macintosh|CrOS|X11;\s*Linux/i.test(ua);
  if (isDesktop) {
    return false;
  }

  const platformHint = navigator.userAgentData?.platform;
  return /Android/i.test(ua) || platformHint === 'Android';
}
