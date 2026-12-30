import { describe, expect, it } from 'vitest';
import {
  getTodaySnapshotInputSchema,
  setWorkspaceInputSchema,
  updateSettingsInputSchema,
} from '../../shared/schemas';

describe('shared/schemas IPC validation', () => {
  it('accepts valid YYYY-MM-DD date strings and rejects invalid ones', () => {
    expect(getTodaySnapshotInputSchema.parse({ date: '2027-01-06' })).toEqual({
      date: '2027-01-06',
    });
    expect(() => getTodaySnapshotInputSchema.parse({ date: '01/06/2027' })).toThrow();
    expect(() => getTodaySnapshotInputSchema.parse({ date: '2027-01-06T00:00:00Z' })).toThrow();
  });

  it('rejects unknown fields in strict settings updates', () => {
    expect(updateSettingsInputSchema.parse({ waterGoalGlasses: 10 })).toEqual({
      waterGoalGlasses: 10,
    });
    expect(() =>
      updateSettingsInputSchema.parse({ waterGoalGlasses: 10, unexpectedKey: true }),
    ).toThrow();
    expect(() => updateSettingsInputSchema.parse({ waterGoalGlasses: 0 })).toThrow();
  });

  it('validates workspace enum strictly', () => {
    expect(setWorkspaceInputSchema.parse({ mode: 'demo' })).toEqual({ mode: 'demo' });
    expect(() => setWorkspaceInputSchema.parse({ mode: 'cloud' })).toThrow();
  });
});
