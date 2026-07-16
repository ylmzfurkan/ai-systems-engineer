export function ProgressBar({
  percent,
  className = "",
}: {
  percent: number;
  className?: string;
}) {
  return (
    <div className={`h-1.5 w-full overflow-hidden rounded-full bg-zinc-800 ${className}`}>
      <div
        className={`h-full rounded-full transition-all duration-500 ${
          percent === 100 ? "bg-emerald-400" : "bg-emerald-600"
        }`}
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}
