import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { Sidebar } from "./components/Sidebar";
import { Topbar } from "./components/Topbar";
import { TaskDrawer } from "./components/TaskDrawer";
import { TaskModal } from "./components/TaskModal";
import { useStore } from "./store";
import type { Task, View } from "./types";
import { OverviewView } from "./views/OverviewView";
import { ProjectsView } from "./views/ProjectsView";
import { TasksView } from "./views/TasksView";
import { TeamView } from "./views/TeamView";

export default function App() {
  const { tasks } = useStore();
  const [view, setView] = useState<View>("overview");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [drawerTaskId, setDrawerTaskId] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);
  const [search, setSearch] = useState("");
  const [projectFilter, setProjectFilter] = useState("all");

  const drawerTask = tasks.find((t) => t.id === drawerTaskId) ?? null;

  const navigate = (v: View, projectId?: string) => {
    setView(v);
    setMobileOpen(false);
    if (v === "tasks" && projectId) setProjectFilter(projectId);
  };

  const handleSearch = (q: string) => {
    setSearch(q);
    if (q.trim() && view !== "tasks") setView("tasks");
  };

  const openNew = () => {
    setEditing(null);
    setModalOpen(true);
  };

  return (
    <div className="min-h-dvh">
      <Sidebar
        view={view}
        onNavigate={navigate}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="lg:pl-[264px]">
        <Topbar
          view={view}
          onMenu={() => setMobileOpen(true)}
          onNewTask={openNew}
          search={search}
          onSearch={handleSearch}
        />

        <main className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={view}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            >
              {view === "overview" && (
                <OverviewView onOpenTask={(t) => setDrawerTaskId(t.id)} onNavigate={navigate} />
              )}
              {view === "tasks" && (
                <TasksView
                  search={search}
                  onSearch={setSearch}
                  projectFilter={projectFilter}
                  onProjectFilter={setProjectFilter}
                  onOpenTask={(t) => setDrawerTaskId(t.id)}
                  onNewTask={openNew}
                />
              )}
              {view === "projects" && <ProjectsView onNavigate={navigate} />}
              {view === "team" && <TeamView onOpenTask={(t) => setDrawerTaskId(t.id)} />}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      <TaskDrawer
        task={drawerTask}
        onClose={() => setDrawerTaskId(null)}
        onEdit={(t) => {
          setEditing(t);
          setModalOpen(true);
        }}
      />
      <TaskModal open={modalOpen} editing={editing} onClose={() => setModalOpen(false)} />
    </div>
  );
}
