import { Capacitor } from '@capacitor/core';

/**
 * Explicit runtime platform classification for MURAIKAL.
 * Zero user-agent sniffing — relies strictly on authoritative native runtime bridges.
 */
export type RuntimePlatform = 'electron' | 'capacitor-android' | 'web';

/**
 * Detects the active runtime without touching Electron internals inside Android WebView.
 *
 * Priority order:
 * 1. Capacitor native Android shell (`Capacitor.isNativePlatform()` + `getPlatform() === 'android'`)
 * 2. Electron desktop preload bridge (`window.muraiko`)
 * 3. Standalone browser fallback (`'web'`)
 */
export function detectPlatform(): RuntimePlatform {
  if (typeof window !== 'undefined' && Capacitor.isNativePlatform()) {
    if (Capacitor.getPlatform() === 'android') {
      return 'capacitor-android';
    }
  }

  if (
    typeof window !== 'undefined' &&
    typeof (window as { muraiko?: unknown }).muraiko === 'object' &&
    (window as { muraiko?: unknown }).muraiko !== null
  ) {
    return 'electron';
  }

  return 'web';
}

export function isElectronRuntime(): boolean {
  return detectPlatform() === 'electron';
}

export function isAndroidCapacitorRuntime(): boolean {
  return detectPlatform() === 'capacitor-android';
}
