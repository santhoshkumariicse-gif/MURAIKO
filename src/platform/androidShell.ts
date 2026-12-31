import { App as CapApp } from '@capacitor/app';
import { SplashScreen } from '@capacitor/splash-screen';
import { StatusBar, Style } from '@capacitor/status-bar';
import type { ThemeMode } from '@shared/types';
import { isAndroidCapacitorRuntime } from './detectPlatform';

export interface AndroidBackHandlerOptions {
  /** Return `true` when the handler consumed the back press (e.g. closed modal or navigated). */
  onBack: () => boolean;
}

/**
 * Syncs Android system status bar appearance with the active MURAIKAL theme.
 * Safely no-ops on Electron and standard web browsers.
 */
export async function syncAndroidStatusBar(theme: ThemeMode): Promise<void> {
  if (!isAndroidCapacitorRuntime()) return;
  try {
    await StatusBar.setOverlaysWebView({ overlay: false });
    await StatusBar.setStyle({
      style: theme === 'dark' ? Style.Dark : Style.Light,
    });
    await StatusBar.setBackgroundColor({
      color: theme === 'dark' ? '#0D0B0A' : '#FFFDF9',
    });
  } catch {
    // Non-fatal on emulators/API levels where specific StatusBar calls are unsupported.
  }
}

/**
 * Initializes Android Capacitor shell behavior (Phase 5A):
 * - Applies initial status bar theme.
 * - Hides the native splash screen once the React shell mounts.
 * - Wires the hardware/gesture back button to app navigation before exiting.
 *
 * Returns a cleanup callback to detach the listener. Safe no-op on Electron/Web.
 */
export function initAndroidShell(
  initialTheme: ThemeMode,
  options: AndroidBackHandlerOptions,
): () => void {
  if (!isAndroidCapacitorRuntime()) {
    return () => {};
  }

  void syncAndroidStatusBar(initialTheme);
  void SplashScreen.hide().catch(() => {
    // Splash may already be hidden by launchAutoHide.
  });

  let disposed = false;
  let removeHandle: (() => Promise<void>) | null = null;

  void CapApp.addListener('backButton', () => {
    if (options.onBack()) {
      return;
    }
    void CapApp.exitApp();
  }).then((handle) => {
    if (disposed) {
      void handle.remove();
    } else {
      removeHandle = () => handle.remove();
    }
  });

  return () => {
    disposed = true;
    if (removeHandle) {
      void removeHandle();
    }
  };
}
