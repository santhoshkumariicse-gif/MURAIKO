import crypto from 'node:crypto';
import type { WorkspaceMode } from '../../shared/types';

interface UndoEntry {
  token: string;
  workspace: WorkspaceMode;
  revert: () => void;
}

const MAX_UNDO_STACK = 25;

/**
 * In-memory reversible patch registry scoped per workspace.
 * Every `revert` closure runs inside a SQLite transaction against the exact workspace DB.
 */
export class UndoManager {
  private entries: UndoEntry[] = [];

  record(workspace: WorkspaceMode, revert: () => void): string {
    const token = crypto.randomUUID();
    this.entries.push({ token, workspace, revert });
    if (this.entries.length > MAX_UNDO_STACK) {
      this.entries.shift();
    }
    return token;
  }

  consume(workspace: WorkspaceMode, token: string): (() => void) | null {
    const idx = this.entries.findIndex((e) => e.token === token && e.workspace === workspace);
    if (idx === -1) return null;
    const [entry] = this.entries.splice(idx, 1);
    return entry.revert;
  }

  clearWorkspace(workspace: WorkspaceMode): void {
    this.entries = this.entries.filter((e) => e.workspace !== workspace);
  }
}
