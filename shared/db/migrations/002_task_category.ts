import type { Migration } from './001_initial';

/**
 * Adds task categories (Personal, Work, Health, Learning, Travel, General)
 * non-destructively to existing v1 databases.
 */
export const MIGRATION_002_TASK_CATEGORY: Migration = {
  version: 2,
  name: '002_task_category',
  upSql: `
ALTER TABLE tasks ADD COLUMN category TEXT NOT NULL DEFAULT 'Personal';
CREATE INDEX IF NOT EXISTS idx_tasks_category ON tasks(category);
`,
};
