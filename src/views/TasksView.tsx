import { AnimatePresence, motion } from "framer-motion";
import {
  CalendarDays,
  Check,
  ChevronDown,
  KanbanSquare,
  LayoutList,
  MessageSquare,
  Plus,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import { useMemo, useState } from "react";
import { STATUS_LABEL, useStore } from "../store";
import type { Status, Task } from "../types";
import { cn, dueLabel, fmtDate, isOverdue } from "../utils";
import { Avatar } from "../components/Avatar";
import { PriorityBadge, STATUS_META, StatusBadge } from "../components/Badge";
import { ProgressBar } from "../components/Progress";

const STATUS_ORDER: Status[] = ["todo", "in-progress", "in-review", "done"];

function TaskCheckbox({ task, onToggle }: { task: Task; onToggle: () => void }) {
  const done = task.status === "done";
  return (
    <button
      onClick={(e) => {
        e.stopPropagation();
        onToggle();
      }}
      aria-label={done ? "Mark as not done" : "Mark as done"}
      className={cn(
        "mt-0.5 grid size-5 shrink-0 place-items-center rounded-md border transition-all",
        done
          ? "border-emerald-500 bg-emerald-500 text-white"
          : "border-zinc-300 bg-white hover:border-accent-400 hover:bg-accent-50",
      )}
    >
      {done && <Check className="size-3.5" strokeWidth={3} />}
    </button>
  );
}

function ProjectChip({ id }: { id: string }) {
  const { projectById } = useStore();
  const p = projectById(id);
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-bold"
      style={{ background: `${p.color}12`, color: p.color }}
    >
      <span className="size-1.5 rounded-full" style={{ background: p.color }} />
      {p.key}
    </span>
  );
}

function BoardCard({ task, onOpen }: { task: Task; onOpen: () => void }) {
  const { memberById } = useStore();
  const subsDone = task.subtasks.filter((s) => s.done).length;
  const od = isOverdue(task);
  return (
    <motion.button
      layout
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      onClick={onOpen}
      className="group w-full rounded-2xl border border-zinc-900/[0.05] bg-white p-4 text-left shadow-[0_1px_2px_rgba(16,16,40,0.05)] transition-all hover:-translate-y-0.5 hover:shadow-card"
    >
      <div className="flex items-start justify-between gap-2">
        <ProjectChip id={task.projectId} />
        <PriorityBadge priority={task.priority} iconOnly />
      </div>
      <p className="mt-2.5 text-sm leading-snug font-semibold text-zinc-800">{task.title}</p>
      {task.subtasks.length > 0 && (
        <div className="mt-3 flex items-center gap-2">
          <ProgressBar value={(subsDone / task.subtasks.length) * 100} className="h-1 flex-1" />
          <span className="text-[10px] font-semibold text-zinc-400 tabular">
            {subsDone}/{task.subtasks.length}
          </span>
        </div>
      )}
      <div className="mt-3 flex items-center justify-between border-t border-zinc-50 pt-3">
        <Avatar member={memberById(task.assigneeId)} size="xs" />
        <div className="flex items-center gap-2.5 text-[11px] font-medium text-zinc-400">
          {task.comments.length > 0 && (
            <span className="inline-flex items-center gap-1">
              <MessageSquare className="size-3" /> {task.comments.length}
            </span>
          )}
          <span className={cn("inline-flex items-center gap-1", od && "font-bold text-rose-500")}>
            <CalendarDays className="size-3" /> {fmtDate(task.dueDate)}
          </span>
        </div>
      </div>
    </motion.button>
  );
}

export function TasksView({
  search,
  onSearch,
  projectFilter,
  onProjectFilter,
  onOpenTask,
  onNewTask,
}: {
  search: string;
  onSearch: (q: string) => void;
  projectFilter: string;
  onProjectFilter: (id: string) => void;
  onOpenTask: (t: Task) => void;
  onNewTask: () => void;
}) {
  const { tasks, projects, memberById, updateTask } = useStore();
  const [statusFilter, setStatusFilter] = useState<Status | "all">("all");
  const [mode, setMode] = useState<"list" | "board">("list");

  const filtered = useMemo(
    () =>
      tasks.filter((t) => {
        if (statusFilter !== "all" && t.status !== statusFilter) return false;
        if (projectFilter !== "all" && t.projectId !== projectFilter) return false;
        if (search.trim()) {
          const q = search.toLowerCase();
          return (
            t.title.toLowerCase().includes(q) ||
            t.description.toLowerCase().includes(q) ||
            memberById(t.assigneeId).name.toLowerCase().includes(q)
          );
        }
        return true;
      }),
    [tasks, statusFilter, projectFilter, search, memberById],
  );

  const countBy = (s: Status | "all") =>
    s === "all" ? tasks.length : tasks.filter((t) => t.status === s).length;

  return (
    <div className="space-y-4">
      {/* toolbar */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex max-w-full items-center gap-1 overflow-x-auto rounded-full border border-zinc-900/[0.06] bg-white p-1 shadow-[0_1px_2px_rgba(16,16,40,0.04)]">
          <button
            onClick={() => setStatusFilter("all")}
            className={cn(
              "shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors",
              statusFilter === "all" ? "bg-zinc-900 text-white" : "text-zinc-500 hover:bg-zinc-100",
            )}
          >
            All <span className="ml-1 opacity-60 tabular">{tasks.length}</span>
          </button>
          {STATUS_ORDER.map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={cn(
                "shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors",
                statusFilter === s ? "bg-zinc-900 text-white" : "text-zinc-500 hover:bg-zinc-100",
              )}
            >
              {STATUS_LABEL[s]} <span className="ml-1 opacity-60 tabular">{countBy(s)}</span>
            </button>
          ))}
        </div>

        <div className="relative">
          <select
            value={projectFilter}
            onChange={(e) => onProjectFilter(e.target.value)}
            className="cursor-pointer appearance-none rounded-full border border-zinc-900/[0.06] bg-white py-2 pr-8 pl-3.5 text-xs font-semibold text-zinc-600 shadow-[0_1px_2px_rgba(16,16,40,0.04)] outline-none transition-colors hover:border-zinc-300 focus:border-accent-400"
          >
            <option value="all">All projects</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
          <SlidersHorizontal className="pointer-events-none absolute top-1/2 right-2.5 size-3.5 -translate-y-1/2 text-zinc-400" />
        </div>

        <div className="relative md:hidden">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-zinc-400" />
          <input
            value={search}
            onChange={(e) => onSearch(e.target.value)}
            placeholder="Search tasks…"
            className="w-36 rounded-full border border-zinc-900/[0.06] bg-white py-2 pr-3 pl-9 text-xs text-zinc-700 shadow-[0_1px_2px_rgba(16,16,40,0.04)] outline-none placeholder:text-zinc-400 focus:border-accent-300"
          />
        </div>

        <div className="ml-auto flex items-center gap-2">
          <div className="flex items-center gap-1 rounded-full border border-zinc-900/[0.06] bg-white p-1 shadow-[0_1px_2px_rgba(16,16,40,0.04)]">
            {(
              [
                { id: "list", icon: LayoutList, label: "List" },
                { id: "board", icon: KanbanSquare, label: "Board" },
              ] as const
            ).map((m) => (
              <button
                key={m.id}
                onClick={() => setMode(m.id)}
                className={cn(
                  "relative flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors",
                  mode === m.id ? "text-zinc-900" : "text-zinc-400 hover:text-zinc-600",
                )}
              >
                {mode === m.id && (
                  <motion.span
                    layoutId="mode-pill"
                    className="absolute inset-0 rounded-full bg-zinc-900/[0.06] ring-1 ring-zinc-900/[0.06]"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.4 }}
                  />
                )}
                <m.icon className="relative size-3.5" />
                <span className="relative hidden sm:inline">{m.label}</span>
              </button>
            ))}
          </div>
          <button
            onClick={onNewTask}
            className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-b from-accent-500 to-accent-600 px-4 py-2 text-xs font-semibold text-white shadow-[0_8px_20px_-8px_rgba(90,72,226,0.7)] transition-transform hover:scale-[1.03] active:scale-[0.98]"
          >
            <Plus className="size-4" strokeWidth={2.5} />
            <span className="hidden sm:inline">New task</span>
          </button>
        </div>
      </div>

      {filtered.length === 0 && (
        <div className="card flex flex-col items-center justify-center px-6 py-16 text-center">
          <div className="grid size-12 place-items-center rounded-2xl bg-zinc-100 text-zinc-400">
            <Search className="size-5" />
          </div>
          <p className="mt-4 text-sm font-semibold text-zinc-700">No tasks match these filters</p>
          <p className="mt-1 text-xs text-zinc-400">Try widening the filters or clearing the search.</p>
        </div>
      )}

      {mode === "list" && filtered.length > 0 && (
        <div className="card overflow-hidden">
          {/* table head (desktop) */}
          <div className="hidden grid-cols-[minmax(0,2.6fr)_1.2fr_1fr_1fr_1fr_44px] items-center gap-3 border-b border-zinc-100 px-5 py-3 text-[11px] font-bold tracking-[0.08em] text-zinc-400 uppercase md:grid">
            <span>Task</span>
            <span>Assignee</span>
            <span>Priority</span>
            <span>Status</span>
            <span>Due</span>
            <span />
          </div>
          <ul className="divide-y divide-zinc-50">
            <AnimatePresence initial={false}>
              {filtered.map((t) => {
                const od = isOverdue(t);
                const assignee = memberById(t.assigneeId);
                return (
                  <motion.li
                    layout
                    key={t.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    <div
                      onClick={() => onOpenTask(t)}
                      className="group grid cursor-pointer grid-cols-1 gap-3 px-5 py-3.5 transition-colors hover:bg-accent-50/30 md:grid-cols-[minmax(0,2.6fr)_1.2fr_1fr_1fr_1fr_44px] md:items-center"
                    >
                      <div className="flex min-w-0 items-start gap-3">
                        <TaskCheckbox
                          task={t}
                          onToggle={() =>
                            updateTask(t.id, { status: t.status === "done" ? "todo" : "done" })
                          }
                        />
                        <div className="min-w-0">
                          <p
                            className={cn(
                              "truncate text-sm font-semibold text-zinc-800 transition-colors group-hover:text-accent-700",
                              t.status === "done" && "text-zinc-400 line-through",
                            )}
                          >
                            {t.title}
                          </p>
                          <div className="mt-1 flex items-center gap-2">
                            <ProjectChip id={t.projectId} />
                            <span className="truncate text-[11px] text-zinc-400 md:hidden">
                              {assignee.name}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="hidden items-center gap-2 md:flex">
                        <Avatar member={assignee} size="sm" />
                        <div className="min-w-0">
                          <p className="truncate text-[13px] font-medium text-zinc-700">{assignee.name}</p>
                          <p className="truncate text-[11px] text-zinc-400">{assignee.role}</p>
                        </div>
                      </div>

                      <div className="hidden md:block">
                        <PriorityBadge priority={t.priority} />
                      </div>

                      <div className="hidden md:block">
                        <StatusBadge status={t.status} />
                      </div>

                      <div className="hidden items-center gap-1.5 text-[13px] font-medium md:flex">
                        <CalendarDays className={cn("size-3.5", od ? "text-rose-500" : "text-zinc-400")} />
                        <span className={cn(od ? "font-bold text-rose-500" : "text-zinc-600")}>
                          {dueLabel(t)}
                        </span>
                      </div>

                      <ChevronDown className="hidden size-4 -rotate-90 justify-self-end text-zinc-300 transition-transform group-hover:translate-x-0.5 group-hover:text-zinc-500 md:block" />
                    </div>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>
        </div>
      )}

      {mode === "board" && filtered.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {STATUS_ORDER.map((s) => {
            const col = filtered.filter((t) => t.status === s);
            return (
              <div key={s} className="flex min-h-[120px] flex-col rounded-3xl bg-zinc-900/[0.03] p-2.5">
                <div className="flex items-center gap-2 px-2.5 pt-1.5 pb-3">
                  <span className={cn("size-2 rounded-full", STATUS_META[s].dot)} />
                  <h3 className="text-xs font-bold tracking-wide text-zinc-600 uppercase">
                    {STATUS_LABEL[s]}
                  </h3>
                  <span className="ml-auto rounded-full bg-white px-2 py-0.5 text-[11px] font-bold text-zinc-500 tabular">
                    {col.length}
                  </span>
                </div>
                <div className="flex-1 space-y-2.5">
                  <AnimatePresence initial={false}>
                    {col.map((t) => (
                      <BoardCard key={t.id} task={t} onOpen={() => onOpenTask(t)} />
                    ))}
                  </AnimatePresence>
                  {col.length === 0 && (
                    <div className="rounded-2xl border border-dashed border-zinc-200 py-6 text-center text-[11px] font-medium text-zinc-400">
                      No tasks
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
