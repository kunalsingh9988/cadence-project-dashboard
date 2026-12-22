import { AnimatePresence, motion } from "framer-motion";
import {
  FolderKanban,
  LayoutDashboard,
  ListChecks,
  Users,
  X,
  Zap,
} from "lucide-react";
import { useStore } from "../store";
import { cn } from "../utils";
import type { View } from "../types";
import { Avatar } from "./Avatar";

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-accent-400 via-accent-500 to-accent-700 shadow-[0_8px_20px_-6px_rgba(106,100,240,0.6)]">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <rect x="1.5" y="6" width="3" height="8.5" rx="1.5" fill="white" opacity="0.75" />
          <rect x="6.5" y="1.5" width="3" height="13" rx="1.5" fill="white" />
          <rect x="11.5" y="4" width="3" height="10.5" rx="1.5" fill="white" opacity="0.55" />
        </svg>
      </span>
      <span
        className={cn(
          "font-display text-[17px] font-bold tracking-tight",
          light ? "text-white" : "text-zinc-900",
        )}
      >
        Cadence
      </span>
    </div>
  );
}

const NAV: { id: View; label: string; icon: typeof LayoutDashboard }[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "tasks", label: "Tasks", icon: ListChecks },
  { id: "projects", label: "Projects", icon: FolderKanban },
  { id: "team", label: "Team", icon: Users },
];

function SidebarBody({
  view,
  onNavigate,
}: {
  view: View;
  onNavigate: (v: View) => void;
}) {
  const { projects, tasks, memberById, currentUser } = useStore();
  const openByProject = (pid: string) =>
    tasks.filter((t) => t.projectId === pid && t.status !== "done").length;
  const me = memberById(currentUser);
  const doneCount = tasks.filter((t) => t.status === "done").length;
  const sprintPct = Math.round((doneCount / tasks.length) * 100);

  return (
    <div className="relative flex h-full flex-col overflow-hidden bg-ink-950 text-zinc-300">
      {/* ambient glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-32 left-1/2 h-64 w-[130%] -translate-x-1/2 rounded-full opacity-60"
        style={{
          background:
            "radial-gradient(closest-side, rgba(106,100,240,0.28), rgba(106,100,240,0.06), transparent)",
        }}
      />

      <div className="relative px-5 pt-6 pb-2">
        <Logo light />
      </div>

      <nav className="relative mt-4 space-y-1 px-3">
        {NAV.map((item) => {
          const active = view === item.id;
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={cn(
                "group relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                active ? "text-white" : "text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-100",
              )}
            >
              {active && (
                <motion.span
                  layoutId="nav-pill"
                  className="absolute inset-0 rounded-xl bg-white/[0.08] ring-1 ring-white/10"
                  transition={{ type: "spring", bounce: 0.2, duration: 0.5 }}
                />
              )}
              <Icon className="relative size-[18px] shrink-0" strokeWidth={active ? 2.2 : 1.8} />
              <span className="relative">{item.label}</span>
              {item.id === "tasks" && (
                <span className="relative ml-auto rounded-full bg-white/[0.08] px-2 py-0.5 text-[11px] font-semibold text-zinc-300">
                  {tasks.filter((t) => t.status !== "done").length}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="relative mt-7 px-3">
        <p className="px-3 pb-2 text-[11px] font-semibold tracking-[0.12em] text-zinc-500 uppercase">
          Projects
        </p>
        <div className="space-y-0.5">
          {projects.slice(0, 5).map((p) => (
            <button
              key={p.id}
              onClick={() => onNavigate("projects")}
              className="group flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] text-zinc-400 transition-colors hover:bg-white/[0.04] hover:text-zinc-200"
            >
              <span
                className="size-2 shrink-0 rounded-full"
                style={{ background: p.color, boxShadow: `0 0 8px ${p.color}66` }}
              />
              <span className="truncate">{p.name}</span>
              <span className="ml-auto text-[11px] tabular text-zinc-600 group-hover:text-zinc-400">
                {openByProject(p.id)}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="relative mt-auto space-y-3 p-4">
        <div className="rounded-2xl border border-white/[0.06] bg-white/[0.03] p-3.5 backdrop-blur">
          <div className="flex items-center gap-2 text-xs font-semibold text-zinc-200">
            <Zap className="size-3.5 text-accent-400" />
            December sprint
          </div>
          <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-white/10">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${sprintPct}%` }}
              transition={{ duration: 1, ease: "easeOut" }}
              className="h-full rounded-full bg-gradient-to-r from-accent-400 to-accent-600"
            />
          </div>
          <p className="mt-2 text-[11px] text-zinc-500">
            {doneCount} of {tasks.length} tasks complete
          </p>
        </div>

        <div className="flex items-center gap-3 rounded-2xl border border-white/[0.06] bg-white/[0.03] p-3">
          <Avatar member={me} size="md" />
          <div className="min-w-0">
            <p className="truncate text-[13px] font-semibold text-white">{me.name}</p>
            <p className="truncate text-[11px] text-zinc-500">{me.role}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function Sidebar({
  view,
  onNavigate,
  mobileOpen,
  onCloseMobile,
}: {
  view: View;
  onNavigate: (v: View) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}) {
  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[264px] lg:block">
        <SidebarBody view={view} onNavigate={onNavigate} />
      </aside>

      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onCloseMobile}
              className="fixed inset-0 z-40 bg-ink-950/50 backdrop-blur-sm lg:hidden"
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: "spring", bounce: 0, duration: 0.4 }}
              className="fixed inset-y-0 left-0 z-50 w-[280px] lg:hidden"
            >
              <button
                onClick={onCloseMobile}
                className="absolute top-5 right-4 z-10 rounded-lg p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white"
                aria-label="Close menu"
              >
                <X className="size-5" />
              </button>
              <SidebarBody
                view={view}
                onNavigate={(v) => {
                  onNavigate(v);
                  onCloseMobile();
                }}
              />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
