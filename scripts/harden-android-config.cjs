/**
 * Post-sync offline hardening script for generated Capacitor Android configuration (DEF-018).
 *
 * `npx cap sync android` regenerates the gitignored `android/app/src/main/res/xml/config.xml`
 * Cordova compatibility stub with `<access origin="*" />`. Running this script immediately
 * after `cap sync` reproducibly restricts `<access>` to `https://localhost` and asserts that
 * `AndroidManifest.xml` keeps the `INTERNET` permission removed.
 */
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const CONFIG_XML_PATH = path.join(ROOT, 'android', 'app', 'src', 'main', 'res', 'xml', 'config.xml');
const MANIFEST_PATH = path.join(ROOT, 'android', 'app', 'src', 'main', 'AndroidManifest.xml');

function main() {
  if (!fs.existsSync(CONFIG_XML_PATH)) {
    console.error(`[harden-android-config] Missing ${CONFIG_XML_PATH}. Run "npx cap sync android" first.`);
    process.exit(1);
  }

  const original = fs.readFileSync(CONFIG_XML_PATH, 'utf8');
  const hardened = original.replace(
    /<access\s+origin="\*"\s*\/>/g,
    '<access origin="https://localhost" />',
  );

  if (/<access\s+origin="\*"/i.test(hardened)) {
    console.error('[harden-android-config] Wildcard <access origin="*"> still present in config.xml.');
    process.exit(1);
  }

  if (hardened !== original) {
    fs.writeFileSync(CONFIG_XML_PATH, hardened, 'utf8');
    console.log('[harden-android-config] Updated config.xml <access origin="https://localhost" />.');
  } else {
    console.log('[harden-android-config] config.xml already hardened.');
  }

  if (!fs.existsSync(MANIFEST_PATH)) {
    console.error(`[harden-android-config] Missing ${MANIFEST_PATH}.`);
    process.exit(1);
  }
  const manifest = fs.readFileSync(MANIFEST_PATH, 'utf8');
  if (!manifest.includes('android.permission.INTERNET" tools:node="remove"')) {
    console.error('[harden-android-config] AndroidManifest.xml is missing INTERNET tools:node="remove".');
    process.exit(1);
  }
  console.log('[harden-android-config] Verified AndroidManifest.xml removes INTERNET permission.');
}

main();
