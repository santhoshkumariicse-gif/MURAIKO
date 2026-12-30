/**
 * Runs a real better-sqlite3 compatibility smoke test INSIDE Electron's runtime
 * (not just system Node) using a temporary directory.
 */
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const electronPath = require('electron');

const script = `
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { DatabaseManager } = require(${JSON.stringify(
  path.resolve(__dirname, '..', 'dist-electron', 'electron', 'db', 'databaseManager.js'),
)});
const { getTodaySnapshot } = require(${JSON.stringify(
  path.resolve(__dirname, '..', 'dist-electron', 'electron', 'services', 'todayService.js'),
)});
const { DEMO_ANCHOR_DATE } = require(${JSON.stringify(
  path.resolve(__dirname, '..', 'dist-electron', 'shared', 'db', 'seedDemo.js'),
)});

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'muraiko-electron-smoke-'));
try {
  const mgr = new DatabaseManager(dir, 'demo');
  const snap = getTodaySnapshot(mgr, DEMO_ANCHOR_DATE);
  const info = {
    electron: process.versions.electron,
    node: process.versions.node,
    modules: process.versions.modules,
    sqlite: mgr.getSqliteVersion('demo'),
    schemaVersion: mgr.getSchemaVersion('demo'),
    userName: snap.settings.userName,
    dayPlan: snap.dayPlan,
  };
  mgr.closeAll();
  console.log('ELECTRON_SQLITE_SMOKE_OK ' + JSON.stringify(info));
} finally {
  fs.rmSync(dir, { recursive: true, force: true });
}
`;

const tmpScript = path.join(os.tmpdir(), 'muraiko-electron-smoke-runner.cjs');
fs.writeFileSync(tmpScript, script, 'utf8');

try {
  const res = spawnSync(electronPath, [tmpScript], {
    env: { ...process.env, ELECTRON_RUN_AS_NODE: '1' },
    encoding: 'utf8',
    timeout: 15000,
  });
  process.stdout.write(res.stdout || '');
  process.stderr.write(res.stderr || '');
  process.exit(res.status ?? 1);
} finally {
  fs.rmSync(tmpScript, { force: true });
}
