import { motion } from "framer-motion";
import { useMemo, useState } from "react";
import type { Task } from "../types";
import { cn } from "../utils";
import { CardHeader } from "./Card";
import { AiBar } from "./AiBar";

interface Stage {
  label: string;
  value: number;
}

export function FunnelCard({ tasks, onAsk }: { tasks: Task[]; onAsk: (q: string) => void }) {
  const stages: Stage[] = useMemo(
    () => [
      { label: "Scoped", value: tasks.length },
      { label: "Prioritized", value: tasks.filter((t) => t.priority !== "low").length },
      {
        label: "In progress",
        value: tasks.filter((t) => t.status !== "todo").length,
      },
      {
        label: "In review",
        value: tasks.filter((t) => t.status === "in-review" || t.status === "done").length,
      },
      { label: "Shipped", value: tasks.filter((t) => t.status === "done").length },
    ],
    [tasks],
  );
  const max = Math.max(...stages.map((s) => s.value), 1);
  const [sel, setSel] = useState(2);
  const cur = stages[sel];
  const prev = stages[sel - 1];
  const conv = prev && prev.value ? Math.round((cur.value / prev.value) * 100) : 100;
  const drop = prev ? Math.round(((cur.value - prev.value) / Math.max(prev.value, 1)) * 100) : 0;

  return (
    <div className="card relative flex h-full flex-col overflow-hidden">
      <CardHeader title="Delivery pipeline" sub="How scoped work flows to shipped" />

      {/* stage labels */}
      <div className="relative mt-4 grid grid-cols-5 px-4 sm:px-5">
        {stages.map((s, i) => (
          <div key={s.label} className="relative px-1.5 sm:px-2" onMouseEnter={() => setSel(i)}>
            {sel === i && (
              <motion.div
                layoutId="funnel-band"
                className="absolute inset-x-0 -top-2 bottom-[-218px] rounded-2xl bg-accent-50/90"
                transition={{ type: "spring", bounce: 0.15, duration: 0.5 }}
              />
            )}
            <p
              className={cn(
                "relative truncate text-[10px] font-medium sm:text-[11px]",
                sel === i ? "text-zinc-800" : "text-zinc-400",
              )}
            >
              {s.label}
            </p>
            <p
              className={cn(
                "relative mt-0.5 text-lg font-light tracking-tight tabular sm:text-[22px]",
                sel === i ? "text-zinc-900" : "text-zinc-400",
              )}
            >
              {s.value}
            </p>
          </div>
        ))}
      </div>

      {/* waterfall bars */}
      <div className="relative mx-4 h-[200px] sm:mx-5">
        {stages.map((s, i) => (
          <div
            key={s.label}
            className="absolute top-0 h-full"
            style={{ left: `${i * 20}%`, width: "20%" }}
            onMouseEnter={() => setSel(i)}
          >
            <motion.div
              initial={{ height: 0 }}
              animate={{ height: `${(s.value / max) * 100}%` }}
              transition={{ duration: 0.9, delay: i * 0.06, ease: [0.22, 1, 0.36, 1] }}
              className={cn(
                "mx-[2px] min-h-[14px] sm:mx-[3px]",
                sel === i
                  ? "rounded-b-[10px] bg-gradient-to-b from-accent-400 via-accent-500 to-accent-700"
                  : "hatch rounded-b-[10px] bg-accent-500/80",
              )}
            />
          </div>
        ))}

        {/* floating metric pill */}
        {cur && (
          <motion.div
            key={sel}
            initial={{ opacity: 0, y: 6, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.25 }}
            className="pointer-events-none absolute z-10"
            style={{ top: "46%", left: `${sel * 20 + 10}%` }}
          >
            <div className="-translate-x-1/2 whitespace-nowrap rounded-full border border-zinc-900/[0.07] bg-white/95 px-3.5 py-1.5 text-[11px] font-medium text-zinc-600 shadow-pop backdrop-blur">
            
              <b className="text-zinc-900">{cur.value} tasks</b>
              <span className="mx-1.5 text-zinc-300">|</span>
              Conversion: <b className="text-zinc-900">{conv}%</b>
              <span className="mx-1.5 text-zinc-300">|</span>
              Drop-off: <b className={cn(drop < -15 ? "text-rose-600" : "text-zinc-900")}>{drop}%</b>
            </div>
          </motion.div>
        )}
      </div>

      <div className="mt-auto">
        <AiBar onAsk={onAsk} />
      </div>
    </div>
  );
}
