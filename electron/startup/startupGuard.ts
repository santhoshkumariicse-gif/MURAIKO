/**
 * Testable Electron startup safety helpers for database initialization recovery (DEF-008)
 * and single-instance lock coordination (DEF-016).
 */

export interface StartupDbResult<T> {
  ok: true;
  manager: T;
}

export interface StartupDbFailure {
  ok: false;
  errorCode: string;
  summary: string;
}

export function sanitizeDiagnosticMessage(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err ?? 'Unknown database error');
  // Strip any absolute filesystem paths or excessive detail before surfacing in UI.
  return raw
    .replace(/[A-Za-z]:\\[^\s'"]+/g, '[local-path]')
    .replace(/\/[^\s'"]+\/[^\s'"]+/g, '[local-path]')
    .slice(0, 180);
}

export function tryInitializeDatabase<T>(factory: () => T): StartupDbResult<T> | StartupDbFailure {
  try {
    return { ok: true, manager: factory() };
  } catch (err) {
    const code =
      err && typeof err === 'object' && 'code' in err && typeof err.code === 'string'
        ? err.code
        : 'DB_INIT_FAILED';
    return {
      ok: false,
      errorCode: code,
      summary: sanitizeDiagnosticMessage(err),
    };
  }
}

export function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Generates a self-contained, zero-network offline HTML error page displayed when
 * local SQLite initialization fails on Windows startup. Existing database files are
 * never deleted or overwritten.
 */
export function buildStartupErrorHtml(failure: StartupDbFailure): string {
  const code = escapeHtml(failure.errorCode);
  const summary = escapeHtml(failure.summary);
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline';" />
  <title>MURAIKAL — Database Error</title>
  <style>
    body { margin: 0; font-family: system-ui, -apple-system, 'Segoe UI', sans-serif; background: #0D0B0A; color: #F5F1EC; display: flex; align-items: center; justify-content: center; min-height: 100vh; padding: 24px; box-sizing: border-box; }
    .card { max-width: 520px; width: 100%; background: #181412; border: 1px solid #352B26; border-radius: 14px; padding: 28px; box-sizing: border-box; }
    h1 { font-size: 18px; margin: 0 0 10px; color: #F07638; }
    p { font-size: 13.5px; line-height: 1.55; color: #C9BFB6; margin: 0 0 12px; }
    code { display: block; background: #0D0B0A; border: 1px solid #2A221E; border-radius: 8px; padding: 10px 12px; font-size: 12px; color: #F87171; word-break: break-word; margin: 14px 0; }
    .note { font-size: 12px; color: #9C9187; border-top: 1px solid #2A221E; padding-top: 12px; margin-top: 16px; }
  </style>
</head>
<body>
  <main class="card" role="alert">
    <h1>Unable to open local MURAIKAL database</h1>
    <p>MURAIKAL stopped safely before modifying any data. Your existing local database files have <strong>not</strong> been deleted, reset, or overwritten.</p>
    <code>${code}: ${summary}</code>
    <p class="note">Close this window, back up your local database files under your Windows AppData MURAIKAL folder (and legacy MURAIKO folder if present), and inspect or restore them before relaunching.</p>
  </main>
</body>
</html>`;
}

export interface WindowLike {
  isMinimized(): boolean;
  restore(): void;
  show(): void;
  focus(): void;
}

export function focusExistingWindow(win: WindowLike | null | undefined): boolean {
  if (!win) return false;
  if (win.isMinimized()) {
    win.restore();
  }
  win.show();
  win.focus();
  return true;
}
