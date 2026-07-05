import { cn } from "@/lib/utils";

export function ProgressBar({
  percent,
  className,
}: {
  percent: number;
  className?: string;
}) {
  const clamped = Math.min(100, Math.max(0, Math.round(percent)));
  return (
    <div
      className={cn(
        "h-[7px] w-full overflow-hidden rounded-[20px] bg-[#eee7d9]",
        className
      )}
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className={cn(
          "h-full rounded-[20px] transition-all",
          clamped >= 100 ? "bg-wa-green" : "bg-saffron"
        )}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}
