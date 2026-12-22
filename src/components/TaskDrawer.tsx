import { AnimatePresence, motion } from "framer-motion";
import {
  CalendarDays,
  Check,
  ChevronDown,
  Clock,
  Flag,
  MessageSquare,
  Pencil,
  Send,
  Trash2,
  User,
  X,
  Activity as ActivityIcon,
} from "lucide-react";
import { useEffect, useState } from "react";
import { STATUS_LABEL, useStore } from "../store";
import type { Priority, Status, Task } from "../types";
import { cn, dueLabel, fmtDateTime, isOverdue } from "../utils";
import { Avatar } from "./Avatar";
import { PRIORITY_META, STATUS_META } from "./Badge";

function Field({ label, icon: Icon, children }: { label: string; icon: typeof Clock; children: React.ReactNode }) {
  return (
    <div>
      <p className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-zinc-400 uppercase">
        <Icon className="size-3.5" /> {label}
      </p>
      {children}
    </div>
  );
}

const selectCls =
  "w-full appearance-none rounded-xl border border-zinc-900/[0.08] bg-white px-3 py-2 pr-8 text-sm font-medium text-zinc-800 outline-none transition-colors focus:border-accent-400 focus:ring-4 focus:ring-accent-500/10 cursor-pointer";

function DrawerSelect({
  value,
  onChange,
  children,
  className,
}: {
  value: string;
  onChange: (v: string) => void;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("relative", className)}>
      <select value={value} onChange={(e) => onChange(e.target.value)} className={selectCls}>
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 text-zinc-400" />
    </div>
  );
}

export function TaskDrawer({
  task,
  onClose,
  onEdit,
}: {
  task: Task | null;
  onClose: () => void;
  onEdit: (t: Task) => void;
}) {
  const { projectById, memberById, members, updateTask, removeTask, toggleSubtask, addComment } =
    useStore();
  const [tab, setTab] = useState<"comments" | "activity">("comments");
  const [draft, setDraft] = useState("");

  useEffect(() => {
    setTab("comments");
    setDraft("");
  }, [task?.id]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const project = task ? projectById(task.projectId) : null;
  const doneSubs = task?.subtasks.filter((s) => s.done).length ?? 0;

  return (
    <AnimatePresence>
      {task && project && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-ink-950/40 backdrop-blur-[2px]"
          />
          <motion.aside
            initial={{ x: 560 }}
            animate={{ x: 0 }}
            exit={{ x: 560 }}
            transition={{ type: "spring", bounce: 0, duration: 0.45 }}
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-[520px] flex-col bg-white shadow-pop sm:rounded-l-[28px]"
          >
            {/* header */}
            <div className="flex items-center gap-2 border-b border-zinc-100 px-6 py-4">
              <span
                className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold"
                style={{ background: `${project.color}14`, color: project.color }}
              >
                <span className="size-1.5 rounded-full" style={{ background: project.color }} />
                {project.key} · {project.name}
              </span>
              <div className="ml-auto flex items-center gap-1">
                <button
                  onClick={() => onEdit(task)}
                  className="rounded-lg p-2 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-700"
                  aria-label="Edit task"
                >
                  <Pencil className="size-4" />
                </button>
                <button
                  onClick={() => {
                    removeTask(task.id);
                    onClose();
                  }}
                  className="rounded-lg p-2 text-zinc-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
                  aria-label="Delete task"
                >
                  <Trash2 className="size-4" />
                </button>
                <button
                  onClick={onClose}
                  className="rounded-lg p-2 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-700"
                  aria-label="Close"
                >
                  <X className="size-5" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-6">
              <h2 className="font-display text-xl leading-snug font-bold tracking-tight text-zinc-900">
                {task.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-zinc-500">{task.description}</p>

              {isOverdue(task) && (
                <div className="mt-4 flex items-center gap-2 rounded-xl bg-rose-50 px-3.5 py-2.5 text-[13px] font-medium text-rose-700 ring-1 ring-rose-100">
                  <Clock className="size-4" />
                  This task is {dueLabel(task)} — consider re-scoping or re-assigning.
                </div>
              )}

              {/* meta grid */}
              <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-5">
                <Field label="Status" icon={ActivityIcon}>
                  <DrawerSelect
                    value={task.status}
                    onChange={(v) => updateTask(task.id, { status: v as Status })}
                  >
                    {(Object.keys(STATUS_LABEL) as Status[]).map((s) => (
                      <option key={s} value={s}>
                        {STATUS_LABEL[s]}
                      </option>
                    ))}
                  </DrawerSelect>
                </Field>

                <Field label="Priority" icon={Flag}>
                  <DrawerSelect
                    value={task.priority}
                    onChange={(v) => updateTask(task.id, { priority: v as Priority })}
                  >
                    {(Object.keys(PRIORITY_META) as Priority[]).map((p) => (
                      <option key={p} value={p}>
                        {PRIORITY_META[p].label}
                      </option>
                    ))}
                  </DrawerSelect>
                </Field>

                <Field label="Assignee" icon={User}>
                  <DrawerSelect
                    value={task.assigneeId}
                    onChange={(v) => updateTask(task.id, { assigneeId: v })}
                  >
                    {members.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name}
                      </option>
                    ))}
                  </DrawerSelect>
                </Field>

                <Field label="Due date" icon={CalendarDays}>
                  <input
                    type="date"
                    value={task.dueDate}
                    onChange={(e) => e.target.value && updateTask(task.id, { dueDate: e.target.value })}
                    className={cn(
                      selectCls,
                      isOverdue(task) && "border-rose-200 text-rose-600",
                    )}
                  />
                </Field>
              </div>

              {/* meta summary chips */}
              <div className="mt-5 flex flex-wrap items-center gap-2 text-[11px] font-medium text-zinc-500">
                <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 ring-1", STATUS_META[task.status].chip)}>
                  <span className={cn("size-1.5 rounded-full", STATUS_META[task.status].dot)} />
                  {STATUS_LABEL[task.status]}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-zinc-100 px-2.5 py-1 ring-1 ring-zinc-200">
                  <Avatar member={memberById(task.assigneeId)} size="xs" />
                  {memberById(task.assigneeId).name}
                </span>
                <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 ring-1", isOverdue(task) ? "bg-rose-50 text-rose-600 ring-rose-200" : "bg-zinc-100 ring-zinc-200")}>
                  <CalendarDays className="size-3" /> {dueLabel(task)}
                </span>
              </div>

              {/* subtasks */}
              {task.subtasks.length > 0 && (
                <div className="mt-7">
                  <div className="mb-3 flex items-center justify-between">
                    <h4 className="text-[13px] font-bold text-zinc-900">
                      Subtasks
                      <span className="ml-2 font-medium text-zinc-400">
                        {doneSubs}/{task.subtasks.length}
                      </span>
                    </h4>
                    <span className="text-[11px] font-semibold text-zinc-400 tabular">
                      {Math.round((doneSubs / task.subtasks.length) * 100)}%
                    </span>
                  </div>
                  <div className="mb-3 h-1.5 overflow-hidden rounded-full bg-zinc-100">
                    <motion.div
                      animate={{ width: `${(doneSubs / task.subtasks.length) * 100}%` }}
                      className="h-full rounded-full bg-gradient-to-r from-accent-400 to-accent-600"
                    />
                  </div>
                  <ul className="space-y-1">
                    {task.subtasks.map((s) => (
                      <li key={s.id}>
                        <button
                          onClick={() => toggleSubtask(task.id, s.id)}
                          className="group flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left transition-colors hover:bg-zinc-50"
                        >
                          <span
                            className={cn(
                              "grid size-5 shrink-0 place-items-center rounded-md border transition-all",
                              s.done
                                ? "border-accent-500 bg-accent-500 text-white"
                                : "border-zinc-300 bg-white group-hover:border-accent-400",
                            )}
                          >
                            {s.done && <Check className="size-3.5" strokeWidth={3} />}
                          </span>
                          <span
                            className={cn(
                              "text-sm transition-colors",
                              s.done ? "text-zinc-400 line-through" : "text-zinc-700",
                            )}
                          >
                            {s.title}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* comments / activity */}
              <div className="mt-8">
                <div className="flex gap-1 rounded-xl bg-zinc-100 p-1">
                  {(
                    [
                      { id: "comments", label: `Comments (${task.comments.length})`, icon: MessageSquare },
                      { id: "activity", label: `Activity (${task.activity.length})`, icon: ActivityIcon },
                    ] as const
                  ).map((t) => (
                    <button
                      key={t.id}
                      onClick={() => setTab(t.id)}
                      className={cn(
                        "relative flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors",
                        tab === t.id ? "text-zinc-900" : "text-zinc-500 hover:text-zinc-700",
                      )}
                    >
                      {tab === t.id && (
                        <motion.span
                          layoutId="drawer-tab"
                          className="absolute inset-0 rounded-lg bg-white shadow-sm"
                          transition={{ type: "spring", bounce: 0.15, duration: 0.4 }}
                        />
                      )}
                      <t.icon className="relative size-3.5" />
                      <span className="relative">{t.label}</span>
                    </button>
                  ))}
                </div>

                <div className="mt-4 space-y-4">
                  {tab === "comments" ? (
                    task.comments.length === 0 ? (
                      <p className="py-4 text-center text-[13px] text-zinc-400">
                        No comments yet — start the discussion.
                      </p>
                    ) : (
                      task.comments.map((c) => {
                        const author = memberById(c.authorId);
                        return (
                          <div key={c.id} className="flex gap-3">
                            <Avatar member={author} size="sm" />
                            <div className="min-w-0 flex-1">
                              <p className="text-xs">
                                <span className="font-semibold text-zinc-800">{author.name}</span>
                                <span className="ml-2 text-zinc-400">{fmtDateTime(c.time)}</span>
                              </p>
                              <p className="mt-1 rounded-xl rounded-tl-sm bg-zinc-50 px-3.5 py-2.5 text-[13px] leading-relaxed text-zinc-600 ring-1 ring-zinc-100">
                                {c.text}
                              </p>
                            </div>
                          </div>
                        );
                      })
                    )
                  ) : (
                    <ol className="relative space-y-4 border-l border-zinc-150 pl-5">
                      {task.activity.map((a) => (
                        <li key={a.id} className="relative">
                          <span className="absolute top-1.5 -left-[26px] size-2.5 rounded-full border-2 border-white bg-accent-400 ring-1 ring-accent-200" />
                          <p className="text-[13px] text-zinc-600">
                            <span className="font-semibold text-zinc-800">
                              {memberById(a.actorId).name}
                            </span>{" "}
                            {a.action}
                          </p>
                          <p className="text-[11px] text-zinc-400">{fmtDateTime(a.time)}</p>
                        </li>
                      ))}
                    </ol>
                  )}
                </div>
              </div>
            </div>

            {/* comment composer */}
            <div className="border-t border-zinc-100 p-4">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!draft.trim()) return;
                  addComment(task.id, draft.trim());
                  setDraft("");
                  setTab("comments");
                }}
                className="flex items-center gap-2.5 rounded-2xl border border-zinc-900/[0.08] bg-zinc-50 p-1.5 pl-4 transition-colors focus-within:border-accent-300 focus-within:bg-white focus-within:ring-4 focus-within:ring-accent-500/10"
              >
                <input
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Write a comment…"
                  className="flex-1 bg-transparent text-sm outline-none placeholder:text-zinc-400"
                />
                <button
                  type="submit"
                  disabled={!draft.trim()}
                  className="grid size-9 place-items-center rounded-xl bg-gradient-to-b from-accent-500 to-accent-600 text-white shadow-sm transition-all hover:scale-105 disabled:opacity-40 disabled:hover:scale-100"
                  aria-label="Send comment"
                >
                  <Send className="size-4" />
                </button>
              </form>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
