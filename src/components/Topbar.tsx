import { CalendarDays, ChevronDown, Link2, Plus } from "lucide-react";
import { format } from "date-fns";
import type { View } from "../types";

const TITLES: Record<View, { title: string; sub: string }> = {
  overview: { title: "Overview", sub: "December sprint · week 4" },
  tasks: { title: "Tasks", sub: "Track, prioritize and ship the work" },
  projects: { title: "Projects", sub: "Every initiative, at a glance" },
  team: { title: "Team", sub: "People, workload and capacity" },
};

function DatePill({ label }: { label: string }) {
  return (
    <button className="inline-flex items-center gap-2 rounded-full border border-zinc-900/[0.07] bg-white px-3.5 py-2 text-[13px] font-medium text-zinc-700 shadow-[0_1px_2px_rgba(16,16,40,0.04)] transition-colors hover:border-zinc-300">
      <CalendarDays className="size-3.5 text-zinc-400" />
      {label}
      <ChevronDown className="size-3.5 text-zinc-400" />
    </button>
  );
}

export function HeaderRow({
  view,
  onNewTask,
}: {
  view: View;
  onNewTask: () => void;
}) {
  const { title, sub } = TITLES[view];
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4 lg:mb-8">
      <div className="flex items-center gap-2.5">
        <h1 className="font-display text-[34px] leading-none font-semibold tracking-tight text-zinc-900 sm:text-[40px]">
          {title}
        </h1>
        <span className="mt-1 inline-flex items-center gap-1 rounded-full border border-zinc-900/[0.07] bg-white px-2.5 py-1 text-[11px] font-medium text-zinc-500 shadow-[0_1px_2px_rgba(16,16,40,0.04)]">
          <Link2 className="size-3" />
          {sub}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {view === "overview" && (
          <>
            <DatePill label={format(new Date(), "MMM dd") + " – " + format(new Date(Date.now() + 9 * 864e5), "MMM dd")} />
            <span className="text-[13px] text-zinc-400">compared to</span>
            <DatePill label="Nov 01 – Nov 30" />
          </>
        )}
        <button
          onClick={onNewTask}
          className="inline-flex items-center gap-1.5 rounded-full border border-zinc-900/[0.07] bg-white px-4 py-2 text-[13px] font-semibold text-zinc-800 shadow-[0_1px_2px_rgba(16,16,40,0.04)] transition-all hover:border-zinc-300 hover:shadow-[0_4px_12px_-4px_rgba(16,16,40,0.12)]"
        >
          New task
          <Plus className="size-4" strokeWidth={2.5} />
        </button>
      </div>
    </div>
  );
}
