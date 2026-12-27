import type { WeightEntry } from '../data';
import { formatShortTurkishDate } from '../utils/date';

interface WeightChartProps {
  entries: WeightEntry[];
  startKg: number;
  goalKg: number;
}

export function WeightChart({ entries, startKg, goalKg }: WeightChartProps) {
  // Take up to 14 most recent entries, ordered oldest -> newest
  const chronological = [...entries]
    .sort((a, b) =>
      a.date === b.date ? a.createdAt.localeCompare(b.createdAt) : a.date.localeCompare(b.date),
    )
    .slice(-14);

  if (chronological.length === 0) {
    return (
      <div className="flex h-36 items-center justify-center rounded-xl border border-dashed border-white/[0.07] bg-zinc-950/60 px-4 text-center text-xs text-zinc-500">
        Kilo trend grafiği için ilk ölçümünü kaydet.
      </div>
    );
  }

  const width = 340;
  const height = 148;
  const padLeft = 34;
  const padRight = 14;
  const padTop = 16;
  const padBottom = 24;
  const chartW = width - padLeft - padRight;
  const chartH = height - padTop - padBottom;

  const weights = chronological.map((e) => e.weightKg);
  const rawMin = Math.min(startKg, ...weights);
  const rawMax = Math.max(goalKg, ...weights);
  const margin = Math.max(0.5, (rawMax - rawMin) * 0.14);
  const minY = Math.floor((rawMin - margin) * 2) / 2;
  const maxY = Math.ceil((rawMax + margin) * 2) / 2;
  const spanY = Math.max(1, maxY - minY);

  const toX = (idx: number) => {
    if (chronological.length === 1) return padLeft + chartW / 2;
    return padLeft + (idx / (chronological.length - 1)) * chartW;
  };
  const toY = (kg: number) => padTop + (1 - (kg - minY) / spanY) * chartH;

  const points = chronological.map((e, i) => ({
    x: toX(i),
    y: toY(e.weightKg),
    entry: e,
  }));

  const linePath = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');

  const areaPath =
    points.length > 1
      ? `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(padTop + chartH).toFixed(1)} L ${points[0].x.toFixed(1)} ${(padTop + chartH).toFixed(1)} Z`
      : '';

  const goalY = toY(goalKg);
  const startY = toY(startKg);

  return (
    <div className="rounded-xl border border-white/[0.06] bg-zinc-950/70 p-2.5">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-36 w-full overflow-visible"
        role="img"
        aria-label="Kilo trend grafiği"
      >
        <defs>
          <linearGradient id="weightAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#10b981" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
          </linearGradient>
        </defs>

        {/* Goal reference line */}
        <line
          x1={padLeft}
          y1={goalY}
          x2={width - padRight}
          y2={goalY}
          stroke="#10b981"
          strokeOpacity="0.35"
          strokeDasharray="3 3"
          strokeWidth="1"
        />
        <text
          x={padLeft - 6}
          y={goalY + 3}
          textAnchor="end"
          fill="#10b981"
          fontSize="9"
          fontWeight="600"
        >
          {goalKg}
        </text>

        {/* Start reference line */}
        <line
          x1={padLeft}
          y1={startY}
          x2={width - padRight}
          y2={startY}
          stroke="rgba(255,255,255,0.12)"
          strokeDasharray="3 3"
          strokeWidth="1"
        />
        <text
          x={padLeft - 6}
          y={startY + 3}
          textAnchor="end"
          fill="#71717a"
          fontSize="9"
          fontWeight="500"
        >
          {startKg}
        </text>

        {/* Area fill */}
        {areaPath && <path d={areaPath} fill="url(#weightAreaGrad)" />}

        {/* Trend line */}
        {points.length > 1 && (
          <path
            d={linePath}
            fill="none"
            stroke="#10b981"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {/* Data points */}
        {points.map((p, i) => {
          const isLast = i === points.length - 1;
          return (
            <g key={p.entry.id}>
              <circle
                cx={p.x}
                cy={p.y}
                r={isLast ? 4 : 2.6}
                fill={isLast ? '#10b981' : '#121215'}
                stroke="#10b981"
                strokeWidth="2"
              />
              {isLast && (
                <text
                  x={p.x}
                  y={p.y - 9}
                  textAnchor={points.length === 1 ? 'middle' : 'end'}
                  fill="#e4e4e7"
                  fontSize="10"
                  fontWeight="700"
                >
                  {p.entry.weightKg.toFixed(1)}
                </text>
              )}
            </g>
          );
        })}

        {/* X-axis first & last date labels */}
        <text
          x={points[0].x}
          y={height - 4}
          textAnchor={points.length === 1 ? 'middle' : 'start'}
          fill="#71717a"
          fontSize="9"
        >
          {formatShortTurkishDate(chronological[0].date)}
        </text>
        {points.length > 1 && (
          <text
            x={points[points.length - 1].x}
            y={height - 4}
            textAnchor="end"
            fill="#71717a"
            fontSize="9"
          >
            {formatShortTurkishDate(chronological[chronological.length - 1].date)}
          </text>
        )}
      </svg>
    </div>
  );
}
