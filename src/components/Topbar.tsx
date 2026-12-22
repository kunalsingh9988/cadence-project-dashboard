import { Bell, Menu, Plus, Search } from "lucide-react";
import { useStore } from "../store";
import type { View } from "../types";
import { Avatar } from "./Avatar";
import { Logo } from "./Sidebar";
import { isOverdue } from "../utils";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";

const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
};

const TITLES: Record<View, { title: string; sub: string }> = {
  overview: { title: `${greeting()}, Priya`, sub: "Here's what's moving across your workspace today." },
  tasks: { title: "Tasks", sub: "Track, prioritize and ship the work." },
  projects: { title: "Projects", sub: "Every initiative, at a glance." },
  team: { title: "Team", sub: "People, workload and capacity." },
};

export function Topbar({
  view,
  onMenu,
  onNewTask,
  search,
  onSearch,
}: {
  view: View;
  onMenu: () => void;
  onNewTask: () => void;
  search: string;
  onSearch: (q: string) => void;
}) {
  const { memberById, currentUser, tasks } = useStore();
  const me = memberById(currentUser);
  const { title, sub } = TITLES[view];
  const overdueCount = tasks.filter(isOverdue).length;
  const [bellOpen, setBellOpen] = useState(false);
  const bellRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (!bellRef.current?.contains(e.target as Node)) setBellOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const alerts = tasks
    .filter(isOverdue)
    .slice(0, 4);

  return (
    <header className="sticky top-0 z-20 border-b border-zinc-900/[0.06] bg-canvas/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-[1440px] items-center gap-3 px-4 py-3.5 sm:px-6 lg:px-10">
        <button
          onClick={onMenu}
          className="rounded-xl p-2 text-zinc-600 hover:bg-zinc-900/[0.05] lg:hidden"
          aria-label="Open menu"
        >
          <Menu className="size-5" />
        </button>

        <div className="lg:hidden">
          <Logo />
        </div>

        <div className="hidden min-w-0 lg:block">
          <h1 className="font-display truncate text-[17px] font-bold tracking-tight text-zinc-900">
            {title}
          </h1>
          <p className="truncate text-xs text-zinc-500">{sub}</p>
        </div>

        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          <div className="relative hidden md:block">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-zinc-400" />
            <input
              value={search}
              onChange={(e) => onSearch(e.target.value)}
              placeholder="Search tasks…"
              className="w-56 rounded-full border border-zinc-900/[0.08] bg-white py-2 pr-4 pl-10 text-sm text-zinc-800 shadow-[0_1px_2px_rgba(16,16,40,0.04)] transition-all outline-none placeholder:text-zinc-400 focus:w-72 focus:border-accent-300 focus:ring-4 focus:ring-accent-500/10"
            />
          </div>

          <button
            onClick={onNewTask}
            className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-b from-accent-500 to-accent-600 p-2.5 text-sm font-semibold text-white shadow-[0_8px_20px_-8px_rgba(90,72,226,0.7),inset_0_1px_0_rgba(255,255,255,0.2)] transition-transform hover:scale-[1.05] active:scale-[0.98] sm:px-4 sm:py-2 sm:hover:scale-[1.03]"
            aria-label="New task"
          >
            <Plus className="size-4" strokeWidth={2.5} />
            <span className="hidden sm:inline">New task</span>
          </button>

          <div className="relative" ref={bellRef}>
            <button
              onClick={() => setBellOpen((o) => !o)}
              className="relative rounded-full border border-zinc-900/[0.08] bg-white p-2.5 text-zinc-600 shadow-[0_1px_2px_rgba(16,16,40,0.04)] transition-colors hover:text-zinc-900"
              aria-label="Notifications"
            >
              <Bell className="size-[18px]" />
              {overdueCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 grid size-4.5 place-items-center rounded-full bg-rose-500 text-[9px] font-bold text-white ring-2 ring-canvas">
                  {overdueCount}
                </span>
              )}
            </button>

            <AnimatePresence>
              {bellOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 6, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.97 }}
                  transition={{ duration: 0.18 }}
                  className="absolute right-0 z-50 mt-2 w-80 origin-top-right rounded-2xl border border-zinc-900/[0.06] bg-white p-2 shadow-pop"
                >
                  <p className="px-3 pt-2 pb-1 text-xs font-semibold tracking-wide text-zinc-400 uppercase">
                    Needs attention
                  </p>
                  {alerts.length === 0 && (
                    <p className="px-3 py-4 text-sm text-zinc-500">All clear — nothing overdue.</p>
                  )}
                  {alerts.map((t) => (
                    <div key={t.id} className="flex items-start gap-3 rounded-xl px-3 py-2.5 hover:bg-zinc-50">
                      <span className="mt-1.5 size-2 shrink-0 rounded-full bg-rose-500" />
                      <div className="min-w-0">
                        <p className="truncate text-[13px] font-medium text-zinc-800">{t.title}</p>
                        <p className="text-[11px] text-rose-600">
                          Overdue · {memberById(t.assigneeId).name}
                        </p>
                      </div>
                    </div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <Avatar member={me} size="md" className="cursor-pointer transition-transform hover:scale-105" />
        </div>
      </div>
    </header>
  );
}
