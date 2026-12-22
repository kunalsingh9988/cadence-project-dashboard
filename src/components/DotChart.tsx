import { cn } from "../utils";

/** Dot-matrix bar chart — columns of stacked rounded dots, peak highlighted. */
export function DotChart({
  values,
  highlight,
  color = "#4070f2",
  maxDots = 6,
  className,
}: {
  values: number[];
  highlight?: number;
  color?: string;
  maxDots?: number;
  className?: string;
}) {
  const max = Math.max(...values, 1);
  const peak = highlight ?? values.indexOf(max);
  return (
    <div className={cn("flex items-end gap-[5px]", className)}>
      {values.map((v, i) => {
        const dots = Math.max(1, Math.round((v / max) * maxDots));
        const isPeak = i === peak;
        return (
          <div key={i} className="flex flex-col-reverse gap-[3px]">
            {Array.from({ length: dots }).map((_, d) => (
              <span
                key={d}
                className="size-[5px] rounded-[2px]"
                style={{
                  background: color,
                  opacity: isPeak ? 1 : 0.3 + (d / Math.max(dots - 1, 1)) * 0.3,
                }}
              />
            ))}
          </div>
        );
      })}
    </div>
  );
}
