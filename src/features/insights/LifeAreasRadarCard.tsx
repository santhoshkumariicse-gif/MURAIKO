import type { LanguageMode, LifeAreaPoint } from '@shared/types';
import { translate } from '@/i18n/translations';

interface LifeAreasRadarCardProps {
  lifeAreas: LifeAreaPoint[];
  language: LanguageMode;
}

const CX = 210;
const CY = 126;
const MAX_R = 68;

function vertex(index: number, radius: number): { x: number; y: number } {
  // Start at top (-90 deg) and step clockwise by 60 deg
  const angleRad = ((-90 + index * 60) * Math.PI) / 180;
  return {
    x: CX + Math.cos(angleRad) * radius,
    y: CY + Math.sin(angleRad) * radius,
  };
}

function polygonPoints(radii: number[]): string {
  return radii
    .map((r, i) => {
      const p = vertex(i, r);
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    })
    .join(' ');
}

export function LifeAreasRadarCard({ lifeAreas, language }: LifeAreasRadarCardProps) {
  const rings = [0.33, 0.66, 1];
  const hasAnyScore = lifeAreas.some((a) => a.percent !== null);
  const dataPoints = lifeAreas.map((a) => ((a.percent ?? 0) / 100) * MAX_R);

  const labelOffsets = [
    { dx: 0, dy: -16, anchor: 'middle' as const },
    { dx: 12, dy: -4, anchor: 'start' as const },
    { dx: 12, dy: 10, anchor: 'start' as const },
    { dx: 0, dy: 20, anchor: 'middle' as const },
    { dx: -12, dy: 10, anchor: 'end' as const },
    { dx: -12, dy: -4, anchor: 'end' as const },
  ];

  return (
    <section className="muraiko-card p-5 flex flex-col justify-between min-h-[300px]">
      <h2 className="text-[13.5px] font-semibold" style={{ color: 'var(--text-primary)' }}>
        {translate(language, 'insights.lifeAreas')}
      </h2>

      <div className="my-2 flex items-center justify-center">
        <svg
          viewBox="0 0 420 250"
          className="w-full max-w-[420px] h-auto"
          role="img"
          aria-label={translate(language, 'insights.lifeAreas')}
        >
          {/* Concentric hexagon grid */}
          {rings.map((scale) => (
            <polygon
              key={scale}
              points={polygonPoints(Array(6).fill(MAX_R * scale))}
              fill="none"
              stroke="rgba(255, 240, 224, 0.1)"
              strokeWidth="1"
            />
          ))}

          {/* Spokes */}
          {lifeAreas.map((area, i) => {
            const p = vertex(i, MAX_R);
            return (
              <line
                key={area.key}
                x1={CX}
                y1={CY}
                x2={p.x}
                y2={p.y}
                stroke="rgba(255, 240, 224, 0.08)"
                strokeWidth="1"
              />
            );
          })}

          {/* Filled data polygon */}
          {hasAnyScore && (
            <>
              <polygon
                points={polygonPoints(dataPoints)}
                fill="rgba(240, 118, 56, 0.28)"
                stroke="#F07638"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              {lifeAreas.map((area, i) => {
                if (area.percent === null) return null;
                const p = vertex(i, dataPoints[i]);
                return (
                  <circle
                    key={area.key}
                    cx={p.x}
                    cy={p.y}
                    r="3.2"
                    fill="#F5925B"
                    stroke="#161311"
                    strokeWidth="1"
                  />
                );
              })}
            </>
          )}

          {/* Axis labels + real percentage or em dash */}
          {lifeAreas.map((area, i) => {
            const p = vertex(i, MAX_R);
            const off = labelOffsets[i];
            const label = translate(language, `insights.area.${area.key}`);
            const valueText = area.percent !== null ? `${area.percent}%` : '—';
            return (
              <text
                key={area.key}
                x={p.x + off.dx}
                y={p.y + off.dy}
                textAnchor={off.anchor}
                fontSize="10.5"
                fill="var(--text-secondary)"
                fontWeight="500"
              >
                {`${label} ${valueText}`}
              </text>
            );
          })}
        </svg>
      </div>

      <p className="text-[10.5px] leading-relaxed" style={{ color: 'var(--text-tertiary)' }}>
        {translate(language, 'insights.radarFootnote')}
      </p>
    </section>
  );
}
