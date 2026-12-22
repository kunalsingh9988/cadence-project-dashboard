import { motion } from "framer-motion";
import { ArrowRight, CircleAlert } from "lucide-react";
import { useStore } from "../store";
import type { Task } from "../types";
import { cn, isOverdue, memberLoad } from "../utils";
import { Avatar } from "../components/Avatar";
import { ProgressBar, ProgressRing } from "../components/Progress";

export function TeamView({ onOpenTask }: { onOpenTask: (t: Task) => void }) {
  const { members, tasks, projectById } = useStore();

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
      {members.map((m, i) => {
        const mine = tasks.filter((t) => t.assigneeId === m.id);
        const { openTasks: open, hours: load, ratio } = memberLoad(tasks, m.id, m.capacity);
        const done = mine.length - open.length;
        const overdue = open.filter(isOverdue);
        const tone =
          ratio > 85 ? ("#f43f5e" as const) : ratio > 60 ? ("#f59e0b" as const) : ("#10b981" as const);

        return (
          <motion.div
            key={m.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: i * 0.05, ease: [0.22, 1, 0.36, 1] }}
            className="card flex flex-col p-5"
          >
            <div className="flex items-center gap-3">
              <Avatar member={m} size="lg" />
              <div className="min-w-0">
                <h3 className="truncate text-sm font-bold text-zinc-900">{m.name}</h3>
                <p className="truncate text-xs text-zinc-500">{m.role}</p>
              </div>
              <div className="ml-auto">
                <ProgressRing value={ratio} size={46} stroke={4.5} color={tone}>
                  <span className="text-[10px] font-bold tabular" style={{ color: tone }}>
                    {ratio}%
                  </span>
                </ProgressRing>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2 text-center">
              {[
                { label: "Open", value: open.length, cls: "text-zinc-800" },
                { label: "Done", value: done, cls: "text-emerald-600" },
                { label: "Overdue", value: overdue.length, cls: overdue.length ? "text-rose-500" : "text-zinc-800" },
              ].map((s) => (
                <div key={s.label} className="rounded-xl bg-zinc-50 py-2 ring-1 ring-zinc-100">
                  <p className={cn("font-display text-lg leading-none font-bold tabular", s.cls)}>
                    {s.value}
                  </p>
                  <p className="mt-1 text-[10px] font-semibold tracking-wide text-zinc-400 uppercase">
                    {s.label}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-4">
              <div className="flex items-baseline justify-between text-[11px] font-medium text-zinc-400">
                <span>Capacity</span>
                <span className="tabular">
                  {load}h / {m.capacity}h
                </span>
              </div>
              <ProgressBar value={ratio} className="mt-1.5" color={tone} />
            </div>

            <div className="mt-4 border-t border-zinc-100 pt-3">
              <p className="mb-2 text-[11px] font-semibold tracking-wide text-zinc-400 uppercase">
                Working on
              </p>
              <ul className="space-y-1.5">
                {open.slice(0, 3).map((t) => {
                  const p = projectById(t.projectId);
                  const od = isOverdue(t);
                  return (
                    <li key={t.id}>
                      <button
                        onClick={() => onOpenTask(t)}
                        className="group flex w-full items-center gap-2 rounded-lg px-1.5 py-1 text-left transition-colors hover:bg-zinc-50"
                      >
                        <span className="size-1.5 shrink-0 rounded-full" style={{ background: p.color }} />
                        <span className="min-w-0 flex-1 truncate text-xs font-medium text-zinc-600 group-hover:text-zinc-900">
                          {t.title}
                        </span>
                        {od && <CircleAlert className="size-3 shrink-0 text-rose-500" />}
                        <ArrowRight className="size-3 shrink-0 text-zinc-300 opacity-0 transition-opacity group-hover:opacity-100" />
                      </button>
                    </li>
                  );
                })}
                {open.length === 0 && (
                  <p className="px-1.5 text-xs text-zinc-400">All caught up.</p>
                )}
              </ul>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
