import { motion } from "framer-motion";
import { ArrowUpRight, CalendarDays, CircleAlert } from "lucide-react";
import { useStore } from "../store";
import type { View } from "../types";
import { cn, daysUntil, fmtDate, isOverdue, pct } from "../utils";
import { AvatarStack } from "../components/Avatar";
import { ProgressRing } from "../components/Progress";

export function ProjectsView({
  onNavigate,
}: {
  onNavigate: (v: View, projectId?: string) => void;
}) {
  const { projects, tasks, memberById } = useStore();

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
      {projects.map((p, i) => {
        const pt = tasks.filter((t) => t.projectId === p.id);
        const done = pt.filter((t) => t.status === "done").length;
        const open = pt.length - done;
        const overdue = pt.filter(isOverdue).length;
        const projectOverdue = daysUntil(p.dueDate) < 0 && open > 0;
        return (
          <motion.button
            key={p.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: i * 0.05, ease: [0.22, 1, 0.36, 1] }}
            onClick={() => onNavigate("tasks", p.id)}
            className="card group relative overflow-hidden p-5 text-left transition-all hover:-translate-y-1 hover:shadow-pop sm:p-6"
          >
            {/* accent glow */}
            <div
              aria-hidden
              className="pointer-events-none absolute -top-16 -right-16 size-44 rounded-full opacity-[0.12] blur-2xl transition-opacity group-hover:opacity-[0.2]"
              style={{ background: p.color }}
            />

            <div className="relative flex items-start justify-between">
              <div className="flex items-center gap-3">
                <span
                  className="grid size-11 place-items-center rounded-2xl text-xs font-bold text-white shadow-lg"
                  style={{ background: `linear-gradient(135deg, ${p.color}, ${p.color}aa)` }}
                >
                  {p.key.slice(0, 3)}
                </span>
                <div>
                  <h3 className="font-display text-[15px] font-bold tracking-tight text-zinc-900">
                    {p.name}
                  </h3>
                  <p className="text-[11px] font-semibold tracking-wider text-zinc-400 uppercase">
                    {p.key}
                  </p>
                </div>
              </div>
              <span className="grid size-8 place-items-center rounded-full border border-zinc-100 text-zinc-300 transition-all group-hover:border-zinc-200 group-hover:bg-zinc-900 group-hover:text-white">
                <ArrowUpRight className="size-4" />
              </span>
            </div>

            <p className="relative mt-3.5 line-clamp-2 min-h-[36px] text-[13px] leading-relaxed text-zinc-500">
              {p.description}
            </p>

            <div className="relative mt-4 flex items-center gap-4">
              <ProgressRing value={pct(done, pt.length)} size={58} stroke={5.5} color={p.color}>
                <span className="text-[11px] font-bold text-zinc-800 tabular">
                  {pct(done, pt.length)}%
                </span>
              </ProgressRing>
              <div className="flex-1 space-y-1 text-[12px]">
                <p className="flex justify-between text-zinc-500">
                  <span>Open tasks</span>
                  <b className="text-zinc-800 tabular">{open}</b>
                </p>
                <p className="flex justify-between text-zinc-500">
                  <span>Completed</span>
                  <b className="text-emerald-600 tabular">{done}</b>
                </p>
                <p className="flex justify-between text-zinc-500">
                  <span>Overdue</span>
                  <b className={cn("tabular", overdue > 0 ? "text-rose-500" : "text-zinc-800")}>
                    {overdue}
                  </b>
                </p>
              </div>
            </div>

            <div className="relative mt-5 flex items-center justify-between border-t border-zinc-100 pt-4">
              <AvatarStack members={p.memberIds.map(memberById)} max={4} size="sm" />
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold",
                  projectOverdue
                    ? "bg-rose-50 text-rose-600 ring-1 ring-rose-200"
                    : "bg-zinc-50 text-zinc-500 ring-1 ring-zinc-100",
                )}
              >
                {projectOverdue ? (
                  <CircleAlert className="size-3" />
                ) : (
                  <CalendarDays className="size-3" />
                )}
                {projectOverdue ? "Past due · " : ""}
                {fmtDate(p.dueDate)}
              </span>
            </div>
          </motion.button>
        );
      })}
    </div>
  );
}
