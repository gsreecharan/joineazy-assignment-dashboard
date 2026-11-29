export default function ProgressBar({
  completed,
  total,
  label = "Completion",
  unit = "submitted",
  size = "md",
}) {
  const safeTotal = Math.max(0, total);
  const safeCompleted = Math.min(Math.max(0, completed), safeTotal);
  const percentage =
    safeTotal === 0 ? 0 : Math.round((safeCompleted / safeTotal) * 100);

  const barHeight = size === "sm" ? "h-2" : "h-2.5";
  const barColor =
    percentage === 100 && safeTotal > 0 ? "bg-emerald-500" : "bg-indigo-500";

  return (
    <div className="w-full">
      <div className="flex items-center justify-between text-xs mb-1.5 gap-2">
        <span className="text-slate-300 font-medium">{label}</span>
        <span className="font-semibold text-slate-200 tabular-nums">
          {percentage}%
        </span>
      </div>
      <div
        role="progressbar"
        aria-valuenow={percentage}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`${label}: ${percentage}%`}
        className={`w-full bg-slate-800 rounded-full overflow-hidden ${barHeight}`}
      >
        <div
          className={`${barHeight} rounded-full transition-all duration-500 ${barColor}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
      <p className="text-[11px] text-slate-400 mt-1 text-right tabular-nums">
        {safeCompleted} of {safeTotal} {unit}
      </p>
    </div>
  );
}