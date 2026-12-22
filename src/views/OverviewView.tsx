import { motion } from "framer-motion";
import {
  AlarmClockCheck,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  CircleAlert,
  Flame,
  FolderKanban,
  ListChecks,
} from "lucide-react";
import { useStore } from "../store";
import type { Task, View } from "../types";
import { cn, daysUntil, dueLabel, fmtDate, isOverdue, memberLoad, pct } from "../utils";
import { Avatar, AvatarStack } from "../components/Avatar";
import { StatusBadge } from "../components/Badge";
import { ProgressBar } from "../components/Progress";
import { StatCard } from "../components/StatCard";
import { StatusDonut, TaskActivityChart } from "../components/charts";

const stagger = { animate: { transition: { staggerChildren: 0.06 } } };
const rise = {
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] as const } },
};

export function OverviewView({
  onOpenTask,
  onNavigate,
}: {
  onOpenTask: (t: Task) => void;
  onNavigate: (v: View, projectId?: string) => void;
}) {
  const { tasks, projects, members, memberById } = useStore();

  const open = tasks.filter((t) => t.status !== "done");
  const done = tasks.filter((t) => t.status === "done");
  const overdue = open.filter(isOverdue);
  const dueSoon = open.filter((t) => {
    const d = daysUntil(t.dueDate);
    return d >= 0 && d <= 2;
  });

  const counts = {
    done: done.length,
    "in-progress": tasks.filter((t) => t.status === "in-progress").length,
    "in-review": tasks.filter((t) => t.status === "in-review").length,
    todo: tasks.filter((t) => t.status === "todo").length,
  };

  const projectProgress = projects.map((p) => {
    const pt = tasks.filter((t) => t.projectId === p.id);
    const pd = pt.filter((t) => t.status === "done").length;
    return { project: p, total: pt.length, done: pd, pct: pct(pd, pt.length) };
  });

  const workload = members
    .map((m) => ({ member: m, ...memberLoad(tasks, m.id, m.capacity) }))
    .sort((a, b) => b.ratio - a.ratio);

  const attention = [...overdue.slice(0, 3), ...dueSoon.filter((t) => !isOverdue(t)).slice(0, 3)].slice(0, 5);

  return (
    <motion.div variants={stagger} initial="initial" animate="animate" className="space-y-5">
      {/* stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Active projects"
          value={projects.length}
          delta={12}
          deltaLabel="vs last month"
          icon={FolderKanban}
          tint="bg-accent-50 text-accent-600"
          spark={[4, 5, 4, 6, 5, 6, 6]}
          sparkColor="#6a64f0"
        />
        <StatCard
          label="Open tasks"
          value={open.length}
          delta={8}
          deltaLabel="across all projects"
          icon={ListChecks}
          tint="bg-sky-50 text-sky-600"
          spark={[12, 14, 13, 16, 15, 18, 17]}
          sparkColor="#0ea5e9"
          delay={0.05}
        />
        <StatCard
          label="Completed"
          value={done.length}
          delta={21}
          deltaLabel="this sprint"
          icon={CheckCircle2}
          tint="bg-emerald-50 text-emerald-600"
          spark={[3, 4, 6, 5, 8, 9, 12]}
          sparkColor="#10b981"
          delay={0.1}
        />
        <StatCard
          label="Overdue"
          value={overdue.length}
          delta={-14}
          deltaLabel="needs attention"
          icon={AlarmClockCheck}
          downIsGood
          tint="bg-rose-50 text-rose-600"
          spark={[9, 8, 8, 7, 6, 6, 5]}
          sparkColor="#f43f5e"
          delay={0.15}
        />
      </div>

      {/* charts */}
      <motion.div variants={rise} className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <TaskActivityChart />
        </div>
        <StatusDonut counts={counts} />
      </motion.div>

      <motion.div variants={rise} className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        {/* left column: progress + recent */}
        <div className="flex flex-col gap-5 xl:col-span-2">
        {/* project progress */}
        <div className="card">
          <div className="flex items-center justify-between px-5 pt-5 pb-3 sm:px-6">
            <div>
              <h3 className="font-display text-[15px] font-bold tracking-tight text-zinc-900">
                Project progress
              </h3>
              <p className="text-xs text-zinc-500">Completion across active initiatives</p>
            </div>
            <button
              onClick={() => onNavigate("projects")}
              className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold text-accent-600 transition-colors hover:bg-accent-50"
            >
              View all <ArrowRight className="size-3.5" />
            </button>
          </div>
          <ul className="divide-y divide-zinc-50">
            {projectProgress.map(({ project, total, done, pct: p }) => (
              <li key={project.id}>
                <button
                  onClick={() => onNavigate("projects")}
                  className="group flex w-full items-center gap-4 px-5 py-3.5 text-left transition-colors hover:bg-zinc-50/70 sm:px-6"
                >
                  <span
                    className="grid size-9 shrink-0 place-items-center rounded-xl text-[10px] font-bold text-white"
                    style={{ background: `linear-gradient(135deg, ${project.color}, ${project.color}bb)` }}
                  >
                    {project.key.slice(0, 3)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="truncate text-sm font-semibold text-zinc-800">{project.name}</p>
                      <p className="shrink-0 text-[11px] font-medium text-zinc-400 tabular">
                        {done}/{total} · {p}%
                      </p>
                    </div>
                    <ProgressBar value={p} className="mt-2" color={project.color} />
                  </div>
                  <span className="hidden shrink-0 sm:block">
                    <AvatarStack members={project.memberIds.map(memberById)} max={3} size="xs" />
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* recent tasks strip */}
        <div className="card flex-1">
          <div className="flex items-center justify-between px-5 pt-5 pb-3 sm:px-6">
            <div>
              <h3 className="font-display text-[15px] font-bold tracking-tight text-zinc-900">
                Recently active
              </h3>
              <p className="text-xs text-zinc-500">Latest updates across the board</p>
            </div>
            <button
              onClick={() => onNavigate("tasks")}
              className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold text-accent-600 transition-colors hover:bg-accent-50"
            >
              All tasks <ArrowRight className="size-3.5" />
            </button>
          </div>
          <ul className="divide-y divide-zinc-50 pb-2">
            {[...tasks]
              .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
              .slice(0, 5)
              .map((t) => (
                <li key={t.id}>
                  <button
                    onClick={() => onOpenTask(t)}
                    className="flex w-full items-center gap-3 px-5 py-3 text-left transition-colors hover:bg-zinc-50/70 sm:px-6"
                  >
                    <StatusBadge status={t.status} />
                    <span className="min-w-0 flex-1 truncate text-sm font-medium text-zinc-800">
                      {t.title}
                    </span>
                    <span className="hidden text-[11px] text-zinc-400 sm:block">{fmtDate(t.dueDate)}</span>
                    <Avatar member={memberById(t.assigneeId)} size="xs" />
                  </button>
                </li>
              ))}
          </ul>
        </div>
        </div>

        {/* right column: workload + alerts */}
        <div className="flex flex-col gap-5">
          <div className="card p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-display text-[15px] font-bold tracking-tight text-zinc-900">
                  Team workload
                </h3>
                <p className="text-xs text-zinc-500">Estimated load vs weekly capacity</p>
              </div>
              <button
                onClick={() => onNavigate("team")}
                className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold text-accent-600 transition-colors hover:bg-accent-50"
              >
                Team <ArrowRight className="size-3.5" />
              </button>
            </div>
            <ul className="mt-4 space-y-3.5">
              {workload.slice(0, 5).map(({ member, ratio, openTasks }) => (
                <li key={member.id} className="flex items-center gap-3">
                  <Avatar member={member} size="sm" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="truncate text-[13px] font-semibold text-zinc-800">{member.name}</p>
                      <p
                        className={cn(
                          "text-[11px] font-bold tabular",
                          ratio > 85 ? "text-rose-500" : ratio > 60 ? "text-amber-500" : "text-emerald-600",
                        )}
                      >
                        {ratio}%
                      </p>
                    </div>
                    <ProgressBar
                      value={ratio}
                      className="mt-1.5 h-1"
                      barClassName={cn(
                        ratio > 85
                          ? "bg-gradient-to-r from-rose-400 to-rose-500"
                          : ratio > 60
                            ? "bg-gradient-to-r from-amber-400 to-orange-400"
                            : "bg-gradient-to-r from-emerald-400 to-teal-500",
                      )}
                    />
                    <p className="mt-1 text-[11px] text-zinc-400">
                      {openTasks.length} open task{openTasks.length === 1 ? "" : "s"}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="card flex-1 p-5 sm:p-6">
            <div className="flex items-center gap-2">
              <span className="grid size-8 place-items-center rounded-xl bg-rose-50 text-rose-500">
                <Flame className="size-4" />
              </span>
              <div>
                <h3 className="font-display text-[15px] font-bold tracking-tight text-zinc-900">
                  Needs attention
                </h3>
                <p className="text-xs text-zinc-500">Overdue & due within 48h</p>
              </div>
            </div>
            <ul className="mt-4 space-y-2">
              {attention.length === 0 && (
                <p className="py-3 text-[13px] text-zinc-400">Nothing urgent. Nice pace.</p>
              )}
              {attention.map((t) => (
                <li key={t.id}>
                  <button
                    onClick={() => onOpenTask(t)}
                    className="group flex w-full items-center gap-3 rounded-xl border border-zinc-100 px-3 py-2.5 text-left transition-all hover:border-zinc-200 hover:bg-zinc-50"
                  >
                    {isOverdue(t) ? (
                      <CircleAlert className="size-4 shrink-0 text-rose-500" />
                    ) : (
                      <CalendarClock className="size-4 shrink-0 text-amber-500" />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-medium text-zinc-800">{t.title}</p>
                      <p className={cn("text-[11px]", isOverdue(t) ? "font-semibold text-rose-500" : "text-amber-600")}>
                        {dueLabel(t)} · {memberById(t.assigneeId).name}
                      </p>
                    </div>
                    <ArrowRight className="size-3.5 shrink-0 text-zinc-300 transition-transform group-hover:translate-x-0.5 group-hover:text-zinc-500" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
