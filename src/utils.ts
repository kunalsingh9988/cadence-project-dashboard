import { clsx, type ClassValue } from "clsx";
import { differenceInCalendarDays, format, isBefore, parseISO, startOfDay } from "date-fns";
import type { Task } from "./types";

export const cn = (...inputs: ClassValue[]) => clsx(inputs);

export const TODAY = startOfDay(new Date());

export const fmtDate = (iso: string) => format(parseISO(iso), "MMM d");

export const fmtDateTime = (iso: string) => format(parseISO(iso), "MMM d, h:mm a");

export const isOverdue = (t: Pick<Task, "dueDate" | "status">) =>
  t.status !== "done" && isBefore(parseISO(t.dueDate), TODAY);

export const daysUntil = (iso: string) => differenceInCalendarDays(parseISO(iso), TODAY);

/** Human-friendly due label: "Overdue by 2d", "Due today", "Due in 5d" */
export function dueLabel(task: Pick<Task, "dueDate" | "status">) {
  if (task.status === "done") return `Done · ${fmtDate(task.dueDate)}`;
  const d = daysUntil(task.dueDate);
  if (d < 0) return `${Math.abs(d)}d overdue`;
  if (d === 0) return "Due today";
  if (d === 1) return "Due tomorrow";
  return `Due in ${d}d`;
}

export const pct = (done: number, total: number) =>
  total === 0 ? 0 : Math.round((done / total) * 100);

/**
 * Estimated hours of open work for a member, scaled against weekly capacity.
 * The 0.75 factor approximates focus time actually burnable per task.
 */
export function memberLoad(tasks: Task[], memberId: string, capacity: number) {
  const openTasks = tasks.filter((t) => t.assigneeId === memberId && t.status !== "done");
  const hours = Math.round(openTasks.reduce((sum, t) => sum + Math.max(2, t.estimate || 4), 0) * 0.75);
  return { openTasks, hours, ratio: Math.min(100, Math.round((hours / capacity) * 100)) };
}
