import { AnimatePresence, motion } from "framer-motion";
import { Bell, FolderKanban, LayoutDashboard, ListChecks, Search, Users } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useStore } from "../store";
import type { View } from "../types";
import { cn, isOverdue } from "../utils";
import { Avatar } from "./Avatar";

export function Logo({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <span className="grid size-8 place-items-center rounded-[10px] bg-gradient-to-br from-accent-400 via-accent-500 to-accent-700 shadow-[0_6px_16px_-5px_rgba(64,112,242,0.6)]">
        <svg width="15" height="15" viewBox="0 0 16 16" fill="none">
          <rect x="1.5" y="6" width="3" height="8.5" rx="1.5" fill="white" opacity="0.75" />
          <rect x="6.5" y="1.5" width="3" height="13" rx="1.5" fill="white" />
          <rect x="11.5" y="4" width="3" height="10.5" rx="1.5" fill="white" opacity="0.55" />
        </svg>
      </span>
      <span className="font-display text-[17px] font-bold tracking-tight text-zinc-900">
        cadence
      </span>
    </div>
  );
}

export const NAV: { id: View; label: string; icon: typeof LayoutDashboard }[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "tasks", label: "Tasks", icon: ListChecks },
  { id: "projects", label: "Projects", icon: FolderKanban },
  { id: "team", label: "Team", icon: Users },
];

function NavPills({ view, onNavigate }: { view: View; onNavigate: (v: View) => void }) {
  return (
    <nav className="flex items-center gap-0.5 rounded-full bg-zinc-900/[0.045] p-1">
      {NAV.map((item) => {
        const active = view === item.id;
        return (
          <button
            key={item.id}
            onClick={() => onNavigate(item.id)}
            className={cn(
              "relative rounded-full px-3.5 py-1.5 text-[13px] font-medium whitespace-nowrap transition-colors sm:px-4",
              active ? "text-white" : "text-zinc-500 hover:text-zinc-900",
            )}
          >
            {active && (
              <motion.span
                layoutId="nav-pill"
                className="absolute inset-0 rounded-full bg-zinc-900 shadow-[0_4px_10px_-3px_rgba(0,0,0,0.35)]"
                transition={{ type: "spring", bounce: 0.18, duration: 0.5 }}
              />
            )}
            <span className="relative">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}

export function Navbar({
  view,
  onNavigate,
  onSearchIcon,
}: {
  view: View;
  onNavigate: (v: View) => void;
  onSearchIcon: () => void;
}) {
  const { memberById, currentUser, tasks } = useStore();
  const me = memberById(currentUser);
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

  const alerts = tasks.filter(isOverdue).slice(0, 4);

  return (
    <header className="sticky top-0 z-30 border-b border-zinc-900/[0.05] bg-canvas/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-[1360px] items-center gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <Logo />

        <div className="hidden flex-1 justify-center md:flex">
          <NavPills view={view} onNavigate={onNavigate} />
        </div>

        <div className="ml-auto flex items-center gap-2 md:ml-0">
          <button
            onClick={onSearchIcon}
            className="grid size-10 place-items-center rounded-full border border-zinc-900/[0.07] bg-white text-zinc-600 shadow-[0_1px_2px_rgba(16,16,40,0.04)] transition-colors hover:text-zinc-900"
            aria-label="Search"
          >
            <Search className="size-[17px]" />
          </button>

          <div className="relative" ref={bellRef}>
            <button
              onClick={() => setBellOpen((o) => !o)}
              className="relative grid size-10 place-items-center rounded-full border border-zinc-900/[0.07] bg-white text-zinc-600 shadow-[0_1px_2px_rgba(16,16,40,0.04)] transition-colors hover:text-zinc-900"
              aria-label="Notifications"
            >
              <Bell className="size-[17px]" />
              {overdueCount > 0 && (
                <span className="absolute top-1.5 right-2 size-2 rounded-full bg-rose-500 ring-2 ring-white" />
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

          <Avatar
            member={me}
            size="md"
            className="cursor-pointer ring-2 ring-accent-400/70 ring-offset-2 ring-offset-canvas transition-transform hover:scale-105"
          />
        </div>
      </div>

      {/* mobile nav row */}
      <div className="border-t border-zinc-900/[0.04] px-4 py-2 md:hidden">
        <div className="mx-auto w-fit max-w-full overflow-x-auto">
          <NavPills view={view} onNavigate={onNavigate} />
        </div>
      </div>
    </header>
  );
}
