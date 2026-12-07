import { Capacitor, registerPlugin } from '@capacitor/core';

let devPreviewQuranState = {
  enabled: true,
  notificationsGranted: true,
  batteryOptimizationIgnored: true,
  hasSavedBackground: false,
  currentVerseNumber: 1,
  totalVerses: 6236,
  currentVerseRef: 'Surah Al-Faatiha 1:1',
};

const devPreviewLockWallpaper = {
  async getQuranLockStatus() {
    return { ...devPreviewQuranState };
  },
  async getNavigationMode() {
    return { mode: 0, isGestureNav: false };
  },
  async startQuranLockService() {
    devPreviewQuranState = { ...devPreviewQuranState, enabled: true };
    return { ...devPreviewQuranState };
  },
  async stopQuranLockService() {
    devPreviewQuranState = { ...devPreviewQuranState, enabled: false };
    return { ...devPreviewQuranState };
  },
  async saveQuranStyle() {
    return { saved: true };
  },
  async setLockScreen() {
    devPreviewQuranState = { ...devPreviewQuranState, hasSavedBackground: true };
    return { success: true };
  },
  async setLockScreenFromBase64() {
    devPreviewQuranState = { ...devPreviewQuranState, hasSavedBackground: true };
    return { success: true };
  },
  async applyCurrentQuranWallpaper() {
    return { success: true };
  },
  async openUpiPayment() {
    throw new Error('UPI app launch is only available on an Android phone.');
  },
};

function getNativeLockWallpaper() {
  if (!globalThis.__sabeelLockWallpaperPlugin) {
    globalThis.__sabeelLockWallpaperPlugin = registerPlugin('LockWallpaper');
  }
  return globalThis.__sabeelLockWallpaperPlugin;
}

const LockWallpaper =
  import.meta.env.DEV && !Capacitor.isNativePlatform()
    ? devPreviewLockWallpaper
    : getNativeLockWallpaper();

export default LockWallpaper;
