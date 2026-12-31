import type { LanguageMode, TrendWeekPoint } from '@shared/types';
import { translate } from '@/i18n/translations';

interface CompletionTrendCardProps {
  trend: TrendWeekPoint[];
  language: LanguageMode;
}

function formatAxisDate(isoDate: string, language: LanguageMode): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  return new Intl.DateTimeFormat(language === 'ta' ? 'ta-IN' : 'en-US', {
    month: 'short',
    day: 'numeric',
  }).format(new Date(y, m - 1, d, 12));
}

export function CompletionTrendCard({ trend, language }: CompletionTrendCardProps) {
  const hasAnyPoints = trend.some((p) => p.percent !== null);

  const w = 360;
  const h = 136;
  const padX = 16;
  const padTop = 18;
  const padBottom = 18;
  const plotW = w - padX * 2;
  const plotH = h - padTop - padBottom;

  const coords = trend.map((pt, i) => {
    const x = padX + (trend.length > 1 ? (i / (trend.length - 1)) * plotW : plotW / 2);
    const val = pt.percent ?? 0;
    const y = padTop + plotH - (val / 100) * plotH;
    return { x, y, pt };
  });

  const linePath = coords
    .map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
    .join(' ');
  const areaPath =
    coords.length > 0
      ? `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`
      : '';

  const labelIndices = [0, 2, Math.max(0, trend.length - 1)];

  return (
    <section className="muraiko-card p-5 flex flex-col justify-between min-h-[240px]">
      <div>
        <h2 className="text-[13.5px] font-semibold" style={{ color: 'var(--text-primary)' }}>
          {translate(language, 'insights.completionTrend')}
        </h2>
        <div className="mt-1.5 flex items-center gap-1.5 text-[11px]" style={{ color: 'var(--text-secondary)' }}>
          <span
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: 'var(--accent-primary)' }}
          />
          <span>{translate(language, 'insights.weekStarting')}</span>
        </div>
      </div>

      {!hasAnyPoints ? (
        <div className="flex flex-1 items-center justify-center py-8 text-center">
          <p className="text-[12px] max-w-[240px]" style={{ color: 'var(--text-tertiary)' }}>
            {translate(language, 'insights.trendEmpty')}
          </p>
        </div>
      ) : (
        <div className="mt-3">
          <svg
            viewBox={`0 0 ${w} ${h}`}
            className="w-full h-auto"
            role="img"
            aria-label={translate(language, 'insights.completionTrend')}
          >
            <defs>
              <linearGradient id="muraiko-trend-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="rgba(240, 118, 56, 0.35)" />
                <stop offset="100%" stopColor="rgba(240, 118, 56, 0.02)" />
              </linearGradient>
            </defs>

            {/* Horizontal guides */}
            {[0, 50, 100].map((v) => {
              const y = padTop + plotH - (v / 100) * plotH;
              return (
                <line
                  key={v}
                  x1={padX}
                  y1={y}
                  x2={w - padX}
                  y2={y}
                  stroke="rgba(255,240,224,0.06)"
                  strokeWidth="1"
                />
              );
            })}

            <path d={areaPath} fill="url(#muraiko-trend-fill)" />
            <path
              d={linePath}
              fill="none"
              stroke="#F07638"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {coords.map((c) =>
              c.pt.percent !== null ? (
                <circle
                  key={c.pt.weekStart}
                  cx={c.x}
                  cy={c.y}
                  r={c.pt.isCurrent ? 4 : 3}
                  fill={c.pt.isCurrent ? '#F5925B' : '#F07638'}
                  stroke="#161311"
                  strokeWidth="1.2"
                >
                  <title>{`${c.pt.weekStart}: ${c.pt.percent}% (${c.pt.done}/${c.pt.total})`}</title>
                </circle>
              ) : null,
            )}
          </svg>

          <div className="flex items-center justify-between px-1 text-[10.5px] tabular-nums" style={{ color: 'var(--text-secondary)' }}>
            {labelIndices.map((idx) => {
              const pt = trend[idx];
              if (!pt) return null;
              return <span key={pt.weekStart}>{formatAxisDate(pt.weekStart, language)}</span>;
            })}
          </div>
        </div>
      )}

      <p className="mt-3 text-[10.5px]" style={{ color: 'var(--text-tertiary)' }}>
        {translate(language, 'insights.trendCaption')}
      </p>
    </section>
  );
}
