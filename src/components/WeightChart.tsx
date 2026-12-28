import type { WeightEntry } from '../data';
import { formatShortTurkishDate, parseDateKey } from '../utils/date';

interface WeightChartProps {
  entries: WeightEntry[];
  startKg: number;
  goalKg: number;
}

export function WeightChart({ entries, startKg, goalKg }: WeightChartProps) {
  // Take up to 21 most recent entries, ordered oldest -> newest
  const chronological = [...entries]
    .sort((a, b) =>
      a.date === b.date ? a.createdAt.localeCompare(b.createdAt) : a.date.localeCompare(b.date),
    )
    .slice(-21);

  if (chronological.length === 0) {
    return (
      <div className="flex h-36 items-center justify-center rounded-xl border border-dashed border-white/[0.07] bg-zinc-950/60 px-4 text-center text-xs text-zinc-500">
        Kilo trend grafiği için ilk ölçümünü kaydet.
      </div>
    );
  }

  // Compute 7-day rolling moving average for each point (MacroFactor-style trend line)
  const withTrend = chronological.map((entry) => {
    const entryMs = parseDateKey(entry.date).getTime();
    const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
    const windowEntries = chronological.filter((other) => {
      const otherMs = parseDateKey(other.date).getTime();
      return otherMs <= entryMs && entryMs - otherMs < sevenDaysMs;
    });
    const avg =
      windowEntries.reduce((sum, e) => sum + e.weightKg, 0) / Math.max(1, windowEntries.length);
    return { entry, avgKg: Math.round(avg * 10) / 10 };
  });

  const latestAvgKg = withTrend[withTrend.length - 1]?.avgKg ?? chronological[chronological.length - 1].weightKg;

  const width = 340;
  const height = 152;
  const padLeft = 34;
  const padRight = 14;
  const padTop = 16;
  const padBottom = 24;
  const chartW = width - padLeft - padRight;
  const chartH = height - padTop - padBottom;

  const allValues = [startKg, goalKg, ...withTrend.map((w) => w.entry.weightKg), ...withTrend.map((w) => w.avgKg)];
  const rawMin = Math.min(...allValues);
  const rawMax = Math.max(...allValues);
  const margin = Math.max(0.5, (rawMax - rawMin) * 0.14);
  const minY = Math.floor((rawMin - margin) * 2) / 2;
  const maxY = Math.ceil((rawMax + margin) * 2) / 2;
  const spanY = Math.max(1, maxY - minY);

  const toX = (idx: number) => {
    if (withTrend.length === 1) return padLeft + chartW / 2;
    return padLeft + (idx / (withTrend.length - 1)) * chartW;
  };
  const toY = (kg: number) => padTop + (1 - (kg - minY) / spanY) * chartH;

  const rawPoints = withTrend.map((w, i) => ({
    x: toX(i),
    y: toY(w.entry.weightKg),
    entry: w.entry,
  }));

  const avgPoints = withTrend.map((w, i) => ({
    x: toX(i),
    y: toY(w.avgKg),
    avgKg: w.avgKg,
  }));

  const rawPath = rawPoints
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');

  const avgPath = avgPoints
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');

  const areaPath =
    avgPoints.length > 1
      ? `${avgPath} L ${avgPoints[avgPoints.length - 1].x.toFixed(1)} ${(padTop + chartH).toFixed(1)} L ${avgPoints[0].x.toFixed(1)} ${(padTop + chartH).toFixed(1)} Z`
      : '';

  const goalY = toY(goalKg);
  const startY = toY(startKg);

  return (
    <div className="rounded-xl border border-white/[0.06] bg-zinc-950/70 p-3 space-y-2">
      {/* Legend + 7-day average readout */}
      <div className="flex items-center justify-between text-[11px]">
        <div className="flex items-center gap-3 text-zinc-500">
          <span className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-zinc-400" />
            Günlük
          </span>
          <span className="flex items-center gap-1.5 text-zinc-300">
            <span className="h-0.5 w-3 rounded-full bg-emerald-500" />
            7G Trend
          </span>
        </div>
        <span className="rounded-full bg-emerald-500/12 px-2 py-0.5 font-semibold text-emerald-400 tabular-nums ring-1 ring-emerald-500/25">
          7G Ort: {latestAvgKg.toFixed(1)} kg
        </span>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-36 w-full overflow-visible"
        role="img"
        aria-label="Kilo trend ve 7 günlük ortalama grafiği"
      >
        <defs>
          <linearGradient id="weightAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#10b981" stopOpacity="0.2" />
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
          strokeOpacity="0.3"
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
          stroke="rgba(255,255,255,0.1)"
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

        {/* Area fill under 7-day trend */}
        {areaPath && <path d={areaPath} fill="url(#weightAreaGrad)" />}

        {/* Raw daily line (subtle neutral dashed) */}
        {rawPoints.length > 1 && (
          <path
            d={rawPath}
            fill="none"
            stroke="rgba(161,161,170,0.45)"
            strokeWidth="1.2"
            strokeDasharray="2.5 2.5"
          />
        )}

        {/* 7-day moving average smooth trend line */}
        {avgPoints.length > 1 && (
          <path
            d={avgPath}
            fill="none"
            stroke="#10b981"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {/* Raw daily points */}
        {rawPoints.map((p, i) => {
          const isLast = i === rawPoints.length - 1;
          return (
            <g key={p.entry.id}>
              <circle
                cx={p.x}
                cy={p.y}
                r={isLast ? 3.2 : 2.1}
                fill={isLast ? '#e4e4e7' : '#71717a'}
                stroke="#09090b"
                strokeWidth="1"
              />
            </g>
          );
        })}

        {/* Latest 7-day trend point highlight */}
        {avgPoints.length > 0 && (
          <g>
            <circle
              cx={avgPoints[avgPoints.length - 1].x}
              cy={avgPoints[avgPoints.length - 1].y}
              r={4}
              fill="#10b981"
              stroke="#09090b"
              strokeWidth="1.5"
            />
            <text
              x={avgPoints[avgPoints.length - 1].x}
              y={avgPoints[avgPoints.length - 1].y - 9}
              textAnchor={avgPoints.length === 1 ? 'middle' : 'end'}
              fill="#e4e4e7"
              fontSize="10"
              fontWeight="700"
            >
              {latestAvgKg.toFixed(1)}
            </text>
          </g>
        )}

        {/* X-axis first & last date labels */}
        <text
          x={rawPoints[0].x}
          y={height - 4}
          textAnchor={rawPoints.length === 1 ? 'middle' : 'start'}
          fill="#71717a"
          fontSize="9"
        >
          {formatShortTurkishDate(chronological[0].date)}
        </text>
        {rawPoints.length > 1 && (
          <text
            x={rawPoints[rawPoints.length - 1].x}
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
