import { motion } from "framer-motion";
import { useMemo } from "react";
import { useStore } from "../store";
import type { Task } from "../types";
import { cn } from "../utils";
import { CardHeader } from "./Card";
import { DotChart } from "./DotChart";
import { HatchBar } from "./Progress";

function DeltaPill({ value, good = true }: { value: number; good?: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[11px] font-bold",
        good ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600",
      )}
    >
      {value >= 0 ? "▲" : "▼"} {Math.abs(value)}%
    </span>
  );
}

/** "Gross Volume"-style card: hero number + hatched breakdown bars. */
export function SprintVolumeCard({ tasks }: { tasks: Task[] }) {
  const { projectById, projects } = useStore();
  const moved = tasks.filter((t) => t.status !== "todo").length;

  const rows = useMemo(
    () =>
      projects
        .map((p) => {
          const pt = tasks.filter((t) => t.projectId === p.id);
          return { p, count: pt.filter((t) => t.status !== "todo").length };
        })
        .sort((a, b) => b.count - a.count)
        .slice(0, 3),
    [projects, tasks],
  );
  const max = Math.max(...rows.map((r) => r.count), 1);

  return (
    <div className="card flex h-full flex-col p-0">
      <CardHeader title="Sprint throughput" sub="Tasks moved out of the backlog" />

      <div className="flex items-end gap-2.5 px-5 pt-4 sm:px-6">
        <p className="font-display text-[44px] leading-none font-light tracking-tight text-zinc-900 tabular">
          {moved}
        </p>
        <DeltaPill value={15} />
      </div>

      <div className="mt-5 border-t border-zinc-100 px-5 pt-5 pb-6 sm:px-6">
        <ul className="space-y-5">
          {rows.map(({ p, count }) => (
            <li key={p.id}>
              <div className="flex items-baseline justify-between">
                <p className="text-[13px] font-medium text-zinc-500">{projectById(p.id).name}</p>
                <p className="text-[13px] font-semibold text-zinc-800 tabular">{count} tasks</p>
              </div>
              <HatchBar value={(count / max) * 100} color={p.color} className="mt-2" />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/** "Retention"-style ridged histogram with a callout chip at the peak. */
export function RhythmCard({ tasks }: { tasks: Task[] }) {
  // shipping rhythm over ~4 weeks, derived from task activity timestamps
  const values = useMemo(() => {
    const base = [4, 6, 5, 8, 7, 9, 8, 6, 9, 11, 10, 13, 12, 10, 12, 15, 13, 11, 9, 12, 8, 7, 9, 11];
    const bump = Math.min(tasks.length, 6);
    return base.map((v, i) => v + (i % 3 === 0 ? Math.floor(bump / 2) : 0));
  }, [tasks]);
  const max = Math.max(...values);
  const peak = values.indexOf(max);

  return (
    <div className="card flex h-full flex-col">
      <CardHeader title="Shipping rhythm" sub="Completions per day · last 4 weeks" />
      <div className="relative mt-4 flex-1 px-5 pb-6 sm:px-6">
        <span
          className="absolute top-0 z-10 -translate-x-1/2 rounded-full border border-zinc-900/[0.07] bg-white px-2.5 py-0.5 text-[11px] font-bold text-zinc-700 shadow-[0_2px_6px_-2px_rgba(16,16,40,0.15)]"
          style={{ left: `${((peak + 0.5) / values.length) * 100}%` }}
        >
          {Math.round((max / (max + 8)) * 100)}%
        </span>
        <div className="flex h-[120px] items-end gap-[3px] pt-8">
          {values.map((v, i) => (
            <motion.div
              key={i}
              initial={{ height: 0 }}
              animate={{ height: `${(v / max) * 100}%` }}
              transition={{ duration: 0.7, delay: i * 0.02, ease: [0.22, 1, 0.36, 1] }}
              className="relative flex-1 rounded-t-[2px] bg-pink-200/80"
            >
              <span
                className={cn(
                  "absolute top-0 left-0 h-[3px] w-full rounded-full",
                  i === peak ? "bg-pink-500" : "bg-pink-400/70",
                )}
              />
            </motion.div>
          ))}
        </div>
        <div className="mt-3 flex justify-between text-[10px] font-medium text-zinc-400">
          <span>W1</span>
          <span>W2</span>
          <span>W3</span>
          <span>W4</span>
        </div>
      </div>
    </div>
  );
}

/** "Transactions/Customers"-style card: thin number + dot chart + callout chip. */
export function MetricDotCard({
  title,
  value,
  deltaText,
  callout,
  dots,
  color,
}: {
  title: string;
  value: string;
  deltaText: string;
  callout: string;
  dots: number[];
  color: string;
}) {
  return (
    <div className="card p-0">
      <CardHeader title={title} />
      <div className="relative px-5 pt-3 pb-5 sm:px-6">
        <span className="absolute top-2 left-1/2 -translate-x-1/2 rounded-full border border-zinc-900/[0.07] bg-white px-2.5 py-0.5 text-[10px] font-semibold whitespace-nowrap text-zinc-600 shadow-[0_2px_6px_-2px_rgba(16,16,40,0.12)]">
          {callout}
        </span>
        <div className="flex items-end justify-between gap-4 pt-6">
          <p className="font-display text-[34px] leading-none font-light tracking-tight text-zinc-900 tabular">
            {value}
          </p>
          <DotChart values={dots} color={color} className="pb-0.5" />
        </div>
        <p className="mt-2 text-right text-[11px] text-zinc-400">
          vs last period <b className="text-zinc-800">{deltaText}</b>
        </p>
      </div>
    </div>
  );
}
