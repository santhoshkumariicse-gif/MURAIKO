import type { CapacitorConfig } from '@capacitor/cli';

/**
 * Provisional Capacitor configuration for MURAIKAL Android.
 *
 * IMPORTANT: `appId: 'com.muraikal.app'` is a PROVISIONAL reverse-domain identifier
 * matching the Electron `appId` in package.json. It is NOT a registered domain
 * or trademark-cleared identifier and must be finalized before Play Store publication.
 *
 * Strict offline policy: no `server.url`, no remote origins, no mixed content,
 * no analytics or external endpoints. All assets are bundled locally from `dist`.
 */
const config: CapacitorConfig = {
  appId: 'com.muraikal.app',
  appName: 'MURAIKAL',
  webDir: 'dist',
  backgroundColor: '#0D0B0A',
  server: {
    // Serve locally bundled assets from https://localhost origin (zero remote requests).
    androidScheme: 'https',
    cleartext: false,
  },
  android: {
    backgroundColor: '#0D0B0A',
    allowMixedContent: false,
    webContentsDebuggingEnabled: false,
    adjustMarginsForEdgeToEdge: 'auto',
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 1500,
      launchAutoHide: true,
      backgroundColor: '#0D0B0A',
      androidScaleType: 'CENTER_CROP',
      showSpinner: false,
    },
    StatusBar: {
      style: 'DARK',
      backgroundColor: '#0D0B0A',
      overlaysWebView: false,
    },
    Keyboard: {
      resize: 'body',
      resizeOnFullScreen: true,
    },
  },
};

export default config;
