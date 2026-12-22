import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Flag, X } from "lucide-react";
import { useEffect, useState } from "react";
import { STATUS_LABEL, useStore, type NewTaskInput } from "../store";
import type { Priority, Status, Task } from "../types";
import { cn } from "../utils";
import { PRIORITY_META } from "./Badge";

const inputCls =
  "w-full rounded-xl border border-zinc-900/[0.08] bg-white px-3.5 py-2.5 text-sm text-zinc-800 outline-none transition-colors placeholder:text-zinc-400 focus:border-accent-400 focus:ring-4 focus:ring-accent-500/10";

const selectCls = cn(inputCls, "appearance-none pr-9 cursor-pointer");

function Select({
  value,
  onChange,
  children,
}: {
  value: string;
  onChange: (v: string) => void;
  children: React.ReactNode;
}) {
  return (
    <div className="relative">
      <select value={value} onChange={(e) => onChange(e.target.value)} className={selectCls}>
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-zinc-400" />
    </div>
  );
}

const PRIORITIES: Priority[] = ["low", "medium", "high", "urgent"];

export function TaskModal({
  open,
  editing,
  defaultProject,
  onClose,
}: {
  open: boolean;
  editing: Task | null;
  defaultProject?: string;
  onClose: () => void;
}) {
  const { projects, members, addTask, updateTask } = useStore();
  const [form, setForm] = useState<NewTaskInput>({
    title: "",
    description: "",
    projectId: projects[0].id,
    assigneeId: members[0].id,
    priority: "medium",
    status: "todo",
    dueDate: new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 10),
  });

  useEffect(() => {
    if (!open) return;
    if (editing) {
      setForm({
        title: editing.title,
        description: editing.description,
        projectId: editing.projectId,
        assigneeId: editing.assigneeId,
        priority: editing.priority,
        status: editing.status,
        dueDate: editing.dueDate,
      });
    } else {
      setForm((f) => ({
        ...f,
        title: "",
        description: "",
        projectId: defaultProject ?? projects[0].id,
        priority: "medium",
        status: "todo",
      }));
    }
  }, [open, editing, defaultProject, projects]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    if (editing) updateTask(editing.id, { ...form, title: form.title.trim() });
    else addTask({ ...form, title: form.title.trim() });
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-ink-950/45 backdrop-blur-[3px]"
          />
          <div className="pointer-events-none fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center">
            <motion.div
              initial={{ opacity: 0, y: 28, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 24, scale: 0.97 }}
              transition={{ type: "spring", bounce: 0.15, duration: 0.5 }}
              className="pointer-events-auto w-full max-w-lg overflow-hidden rounded-3xl bg-white shadow-pop"
              role="dialog"
              aria-modal
            >
              <div className="flex items-center justify-between border-b border-zinc-100 px-6 py-4">
                <div>
                  <h2 className="font-display text-[17px] font-bold tracking-tight text-zinc-900">
                    {editing ? "Edit task" : "New task"}
                  </h2>
                  <p className="text-xs text-zinc-500">
                    {editing ? "Update the details below." : "Add work to the board and assign an owner."}
                  </p>
                </div>
                <button
                  onClick={onClose}
                  className="rounded-lg p-2 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-700"
                  aria-label="Close"
                >
                  <X className="size-5" />
                </button>
              </div>

              <form onSubmit={submit} className="max-h-[70vh] space-y-4 overflow-y-auto px-6 py-5">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-zinc-600">Title</label>
                  <input
                    autoFocus
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="e.g. Ship the new onboarding flow"
                    className={inputCls}
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-zinc-600">Description</label>
                  <textarea
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    placeholder="What does done look like?"
                    rows={3}
                    className={cn(inputCls, "resize-none")}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-zinc-600">Project</label>
                    <Select value={form.projectId} onChange={(v) => setForm({ ...form, projectId: v })}>
                      {projects.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                    </Select>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-zinc-600">Assignee</label>
                    <Select value={form.assigneeId} onChange={(v) => setForm({ ...form, assigneeId: v })}>
                      {members.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name}
                        </option>
                      ))}
                    </Select>
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-zinc-600">Priority</label>
                  <div className="grid grid-cols-4 gap-2">
                    {PRIORITIES.map((p) => {
                      const active = form.priority === p;
                      return (
                        <button
                          type="button"
                          key={p}
                          onClick={() => setForm({ ...form, priority: p })}
                          className={cn(
                            "flex items-center justify-center gap-1.5 rounded-xl border px-2 py-2 text-xs font-semibold transition-all",
                            active
                              ? "border-accent-400 bg-accent-50 text-accent-700 ring-2 ring-accent-500/15"
                              : "border-zinc-200 text-zinc-500 hover:border-zinc-300 hover:bg-zinc-50",
                          )}
                        >
                          <Flag
                            className={cn("size-3.5", active ? PRIORITY_META[p].icon : "text-zinc-300")}
                          />
                          {PRIORITY_META[p].label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-zinc-600">Status</label>
                    <Select value={form.status} onChange={(v) => setForm({ ...form, status: v as Status })}>
                      {(Object.keys(STATUS_LABEL) as Status[]).map((s) => (
                        <option key={s} value={s}>
                          {STATUS_LABEL[s]}
                        </option>
                      ))}
                    </Select>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-zinc-600">Due date</label>
                    <input
                      type="date"
                      value={form.dueDate}
                      onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                      className={inputCls}
                    />
                  </div>
                </div>
              </form>

              <div className="flex items-center justify-end gap-2 border-t border-zinc-100 bg-zinc-50/60 px-6 py-4">
                <button
                  onClick={onClose}
                  className="rounded-full px-4 py-2 text-sm font-semibold text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-800"
                >
                  Cancel
                </button>
                <button
                  onClick={submit}
                  disabled={!form.title.trim()}
                  className="rounded-full bg-gradient-to-b from-accent-500 to-accent-600 px-5 py-2 text-sm font-semibold text-white shadow-[0_8px_20px_-8px_rgba(90,72,226,0.7)] transition-transform hover:scale-[1.03] active:scale-[0.98] disabled:opacity-40"
                >
                  {editing ? "Save changes" : "Create task"}
                </button>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
