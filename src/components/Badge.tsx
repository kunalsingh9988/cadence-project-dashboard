import { cn } from "../utils";
import type { Priority, Status } from "../types";
import { STATUS_LABEL } from "../store";
import { Flag } from "lucide-react";

export const STATUS_META: Record<
  Status,
  { label: string; dot: string; chip: string; bar: string }
> = {
  todo: {
    label: "To do",
    dot: "bg-zinc-400",
    chip: "bg-zinc-100 text-zinc-600 ring-zinc-200",
    bar: "bg-zinc-400",
  },
  "in-progress": {
    label: "In progress",
    dot: "bg-sky-500",
    chip: "bg-sky-50 text-sky-700 ring-sky-200",
    bar: "bg-sky-500",
  },
  "in-review": {
    label: "In review",
    dot: "bg-violet-500",
    chip: "bg-violet-50 text-violet-700 ring-violet-200",
    bar: "bg-violet-500",
  },
  done: {
    label: "Done",
    dot: "bg-emerald-500",
    chip: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    bar: "bg-emerald-500",
  },
};

export function StatusBadge({ status, className }: { status: Status; className?: string }) {
  const meta = STATUS_META[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1",
        meta.chip,
        className,
      )}
    >
      <span className={cn("size-1.5 rounded-full", meta.dot)} />
      {STATUS_LABEL[status]}
    </span>
  );
}

export const PRIORITY_META: Record<Priority, { label: string; cls: string; icon: string }> = {
  low: { label: "Low", cls: "text-zinc-500", icon: "text-zinc-400" },
  medium: { label: "Medium", cls: "text-amber-600", icon: "text-amber-500" },
  high: { label: "High", cls: "text-orange-600", icon: "text-orange-500" },
  urgent: { label: "Urgent", cls: "text-rose-600", icon: "text-rose-500" },
};

export function PriorityBadge({
  priority,
  iconOnly = false,
}: {
  priority: Priority;
  iconOnly?: boolean;
}) {
  const meta = PRIORITY_META[priority];
  if (iconOnly) {
    return <Flag className={cn("size-3.5 fill-current", meta.icon)} aria-label={meta.label} />;
  }
  return (
    <span className={cn("inline-flex items-center gap-1 text-xs font-semibold", meta.cls)}>
      <Flag className={cn("size-3.5", priority === "urgent" || priority === "high" ? "fill-current" : "")} />
      {meta.label}
    </span>
  );
}
