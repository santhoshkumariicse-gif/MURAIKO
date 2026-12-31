import type { WorkspaceMode } from '../types';
import { generateId } from '../utils/id';

interface AsyncUndoEntry {
  token: string;
  workspace: WorkspaceMode;
  revert: () => Promise<void>;
}

const MAX_UNDO_STACK = 25;

/**
 * In-memory reversible patch registry scoped per workspace for async SQLite drivers.
 */
export class AsyncUndoManager {
  private entries: AsyncUndoEntry[] = [];

  record(workspace: WorkspaceMode, revert: () => Promise<void>): string {
    const token = generateId();
    this.entries.push({ token, workspace, revert });
    if (this.entries.length > MAX_UNDO_STACK) {
      this.entries.shift();
    }
    return token;
  }

  consume(workspace: WorkspaceMode, token: string): (() => Promise<void>) | null {
    const idx = this.entries.findIndex((e) => e.token === token && e.workspace === workspace);
    if (idx === -1) return null;
    const [entry] = this.entries.splice(idx, 1);
    return entry.revert;
  }

  clearWorkspace(workspace: WorkspaceMode): void {
    this.entries = this.entries.filter((e) => e.workspace !== workspace);
  }
}
