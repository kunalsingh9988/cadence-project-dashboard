import { motion } from "framer-motion";
import { ArrowDownRight, ArrowUpRight, type LucideIcon } from "lucide-react";
import { useId } from "react";
import { cn } from "../utils";

export function StatCard({
  label,
  value,
  delta,
  deltaLabel,
  downIsGood = false,
  icon: Icon,
  tint,
  spark,
  sparkColor,
  delay = 0,
}: {
  label: string;
  value: string | number;
  delta?: number;
  deltaLabel?: string;
  downIsGood?: boolean;
  icon: LucideIcon;
  tint: string;
  spark?: number[];
  sparkColor?: string;
  delay?: number;
}) {
  const gid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const up = (delta ?? 0) >= 0;
  const good = downIsGood ? !up : up;
  const sparkPath = spark?.length
    ? sparkToPath(spark, 96, 32)
    : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] }}
      className="card group relative overflow-hidden p-5"
    >
      <div className="flex items-start justify-between">
        <div className={cn("grid size-11 place-items-center rounded-2xl", tint)}>
          <Icon className="size-5" strokeWidth={2} />
        </div>
        {delta !== undefined && (
          <span
            className={cn(
              "inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[11px] font-bold",
              good ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600",
            )}
          >
            {up ? <ArrowUpRight className="size-3" /> : <ArrowDownRight className="size-3" />}
            {Math.abs(delta)}%
          </span>
        )}
      </div>

      <div className="mt-4 flex items-end justify-between gap-3">
        <div>
          <p className="font-display tabular text-[32px] leading-none font-bold tracking-tight text-zinc-900">
            {value}
          </p>
          <p className="mt-1.5 text-[13px] font-medium text-zinc-500">{label}</p>
          {deltaLabel && <p className="mt-0.5 text-[11px] text-zinc-400">{deltaLabel}</p>}
        </div>
        {sparkPath && (
          <svg width="96" height="32" viewBox="0 0 96 32" className="shrink-0 overflow-visible">
            <defs>
              <linearGradient id={`sg-${gid}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={sparkColor} stopOpacity="0.25" />
                <stop offset="100%" stopColor={sparkColor} stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d={`${sparkPath} L96,32 L0,32 Z`} fill={`url(#sg-${gid})`} stroke="none" />
            <motion.path
              d={sparkPath}
              fill="none"
              stroke={sparkColor}
              strokeWidth="2"
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1.2, delay: delay + 0.2, ease: "easeOut" }}
            />
          </svg>
        )}
      </div>
    </motion.div>
  );
}

function sparkToPath(data: number[], w: number, h: number) {
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const step = w / (data.length - 1);
  return data
    .map((v, i) => `${i === 0 ? "M" : "L"}${(i * step).toFixed(1)},${(h - 3 - ((v - min) / range) * (h - 6)).toFixed(1)}`)
    .join(" ");
}
