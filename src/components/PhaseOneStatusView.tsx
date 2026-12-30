import { CheckCircle2, Database, Lock, ShieldCheck, WifiOff } from 'lucide-react';
import type { HealthCheckResult, RouteId, TodaySnapshot } from '@shared/types';

const ROUTE_META: Record<RouteId, { title: string; phase: string; summary: string }> = {
  today: {
    title: 'Today Dashboard',
    phase: 'Phase 2',
    summary:
      'Foundation verified. The full Today cockpit (sunset airplane hero, Day plan ring, Life Score, tasks, habits matrix, Water/Sleep/Move trackers, Goals, Schedule sidebar, and Undo toast) will be built in Phase 2 upon approval.',
  },
  calendar: {
    title: 'Calendar',
    phase: 'Phase 4',
    summary: 'Day, week, and month views with offline event CRUD and free-time slot booking.',
  },
  tasks: {
    title: 'Tasks',
    phase: 'Phase 4',
    summary: 'Full task manager covering All, Today, Overdue triage, Top Three, and Goal linking.',
  },
  insights: {
    title: 'Insights',
    phase: 'Phase 3',
    summary: 'Plan completion bars, Life areas 6-axis radar, 6-week trend area chart, and local Week in review.',
  },
  more: {
    title: 'More Hub',
    phase: 'Phase 5',
    summary: 'Journal, Monthly balance, Goals & Habits manager, offline Focus Timer, Notifications, and Backup/Restore.',
  },
};

interface PhaseOneStatusViewProps {
  route: RouteId;
  health: HealthCheckResult | null;
  snapshot: TodaySnapshot | null;
  loading: boolean;
  error: string | null;
  onSwitchToDemo: () => void;
  onSwitchToPersonal: () => void;
}

export function PhaseOneStatusView({
  route,
  health,
  snapshot,
  loading,
  error,
  onSwitchToDemo,
  onSwitchToPersonal,
}: PhaseOneStatusViewProps) {
  const meta = ROUTE_META[route];

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 md:px-6 md:py-8 space-y-4">
      <section className="muraiko-card p-5 md:p-6 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-wider" style={{ color: 'var(--text-accent)' }}>
              Phase 1 Foundation · Offline Core Verified
            </p>
            <h1 className="mt-1 text-[22px] font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>
              {meta.title}
            </h1>
          </div>
          <span
            className="rounded-full px-2.5 py-1 text-[11px] font-semibold"
            style={{
              backgroundColor: 'var(--accent-primary-soft)',
              color: 'var(--accent-primary)',
            }}
          >
            Scheduled: {meta.phase}
          </span>
        </div>

        <p className="text-[13px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          {meta.summary}
        </p>

        {error && (
          <div
            className="rounded-lg p-3 text-[12.5px]"
            style={{
              backgroundColor: 'rgba(239, 68, 68, 0.12)',
              border: '1px solid rgba(239, 68, 68, 0.35)',
              color: '#fca5a5',
            }}
          >
            {error}
          </div>
        )}
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <StatusTile
          icon={Database}
          label="SQLite Engine"
          value={loading ? 'Loading...' : health ? `v${health.sqliteVersion}` : 'Offline'}
          detail={health ? `${health.dbPathLabel} (schema v${health.schemaVersion})` : 'No bridge'}
        />
        <StatusTile
          icon={WifiOff}
          label="Network Mode"
          value="Strict Offline"
          detail={`Blocked ext reqs: ${health?.blockedExternalRequests ?? 0}`}
        />
        <StatusTile
          icon={ShieldCheck}
          label="IPC Security"
          value="Hardened"
          detail="Isolated · Sandboxed · Zod"
        />
        <StatusTile
          icon={Lock}
          label="Workspace"
          value={health ? (health.workspace === 'demo' ? 'Demo (Alex)' : 'Personal') : '—'}
          detail="Separate SQLite files"
        />
      </section>

      {snapshot && (
        <section className="muraiko-card p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4" style={{ color: 'var(--accent-success)' }} />
              <h2 className="text-[14px] font-semibold">Live SQLite Snapshot Diagnostic</h2>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onSwitchToPersonal}
                className="muraiko-btn-secondary px-3 py-1 text-[11.5px] cursor-pointer"
                style={{
                  borderColor: snapshot.workspace === 'personal' ? 'var(--border-accent)' : undefined,
                }}
              >
                Personal DB
              </button>
              <button
                type="button"
                onClick={onSwitchToDemo}
                className="muraiko-btn-primary px-3 py-1 text-[11.5px] cursor-pointer"
              >
                Load Demo DB (Alex)
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-5 gap-3 tabular-nums">
            <MiniStat label="Greeting Name" value={snapshot.settings.userName || '(Blank)'} />
            <MiniStat label="Day Plan" value={`${snapshot.dayPlan.percent}% (${snapshot.dayPlan.done}/${snapshot.dayPlan.total})`} />
            <MiniStat label="Tasks (Open/Done)" value={`${snapshot.tasks.open.length} / ${snapshot.tasks.done.length}`} />
            <MiniStat label="Habits Today" value={`${snapshot.habitsDoneToday} / ${snapshot.habits.length}`} />
            <MiniStat label="Life Score" value={`${snapshot.lifeScore} / 100`} />
          </div>
        </section>
      )}
    </div>
  );
}

function StatusTile({
  icon: Icon,
  label,
  value,
  detail,
}: {
  icon: typeof Database;
  label: string;
  value: string;
  detail: string;
}) {
  return (
    <div className="muraiko-card p-3.5 space-y-1.5">
      <div className="flex items-center gap-1.5 text-[11px]" style={{ color: 'var(--text-secondary)' }}>
        <Icon className="h-3.5 w-3.5" style={{ color: 'var(--accent-primary)' }} />
        <span>{label}</span>
      </div>
      <div className="text-[16px] font-bold tabular-nums" style={{ color: 'var(--text-primary)' }}>
        {value}
      </div>
      <div className="text-[11px] truncate" style={{ color: 'var(--text-tertiary)' }}>
        {detail}
      </div>
    </div>
  );
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="muraiko-surface-elevated rounded-lg p-2.5">
      <div className="text-[10.5px]" style={{ color: 'var(--text-secondary)' }}>
        {label}
      </div>
      <div className="mt-0.5 text-[14px] font-semibold" style={{ color: 'var(--text-primary)' }}>
        {value}
      </div>
    </div>
  );
}
