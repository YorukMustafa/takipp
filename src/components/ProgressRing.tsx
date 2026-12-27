interface ProgressRingProps {
  value: number;
  max: number;
  size?: number;
  strokeWidth?: number;
  isWarning?: boolean;
  centerLabel: string;
  centerSublabel?: string;
}

export function ProgressRing({
  value,
  max,
  size = 92,
  strokeWidth = 8,
  isWarning = false,
  centerLabel,
  centerSublabel,
}: ProgressRingProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const pct = Math.max(0, Math.min(1, value / Math.max(1, max)));
  const dashOffset = circumference * (1 - pct);

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.07)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={isWarning ? '#f59e0b' : '#10b981'}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          className="transition-all duration-500 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-base font-bold tracking-tight text-zinc-100 tabular-nums leading-none">
          {centerLabel}
        </span>
        {centerSublabel && (
          <span className="mt-1 text-[10px] font-medium text-zinc-500 leading-none">
            {centerSublabel}
          </span>
        )}
      </div>
    </div>
  );
}
