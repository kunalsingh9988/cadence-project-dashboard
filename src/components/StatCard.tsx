import { motion } from "framer-motion";
import { TrendingDown, TrendingUp } from "lucide-react";
import { useId } from "react";
import { cn } from "../utils";
import { EllipsisBtn } from "./Card";

export function StatCard({
  label,
  value,
  delta,
  deltaLabel,
  downIsGood = false,
  spark,
  sparkColor = "#4070f2",
  delay = 0,
  onClick,
}: {
  label: string;
  value: string | number;
  delta?: number;
  deltaLabel?: string;
  downIsGood?: boolean;
  spark?: number[];
  sparkColor?: string;
  delay?: number;
  onClick?: () => void;
}) {
  const gid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const up = (delta ?? 0) >= 0;
  const good = downIsGood ? !up : up;
  const sparkPath = spark?.length ? sparkToPath(spark, 120, 34) : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] }}
      onClick={onClick}
      className={cn("card group relative overflow-hidden p-5", onClick && "cursor-pointer")}
    >
      <div className="flex items-center justify-between">
        <p className="text-[13px] font-medium text-zinc-500">{label}</p>
        <EllipsisBtn className="size-7" />
      </div>

      <div className="mt-3 flex items-end justify-between gap-3">
        <div className="flex items-end gap-2.5">
          <p className="font-display text-[38px] leading-none font-light tracking-tight text-zinc-900 tabular">
            {value}
          </p>
          {delta !== undefined && (
            <span
              className={cn(
                "mb-1 inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[11px] font-bold",
                good ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600",
              )}
            >
              {up ? <TrendingUp className="size-3" /> : <TrendingDown className="size-3" />}
              {Math.abs(delta)}%
            </span>
          )}
        </div>
      </div>

      {deltaLabel && <p className="mt-1.5 text-[11px] text-zinc-400">{deltaLabel}</p>}

      {sparkPath && (
        <svg
          width="120"
          height="34"
          viewBox="0 0 120 34"
          className="absolute right-4 bottom-5 overflow-visible opacity-90"
        >
          <defs>
            <linearGradient id={`sg-${gid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={sparkColor} stopOpacity="0.22" />
              <stop offset="100%" stopColor={sparkColor} stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d={`${sparkPath} L120,34 L0,34 Z`} fill={`url(#sg-${gid})`} stroke="none" />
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
    </motion.div>
  );
}

function sparkToPath(data: number[], w: number, h: number) {
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const step = w / (data.length - 1);
  return data
    .map(
      (v, i) =>
        `${i === 0 ? "M" : "L"}${(i * step).toFixed(1)},${(h - 3 - ((v - min) / range) * (h - 7)).toFixed(1)}`,
    )
    .join(" ");
}
