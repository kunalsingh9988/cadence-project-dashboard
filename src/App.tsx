import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { Navbar } from "./components/Navbar";
import { HeaderRow } from "./components/Topbar";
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
  const [drawerTaskId, setDrawerTaskId] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);
  const [search, setSearch] = useState("");
  const [projectFilter, setProjectFilter] = useState("all");

  const drawerTask = tasks.find((t) => t.id === drawerTaskId) ?? null;

  const navigate = (v: View, projectId?: string) => {
    setView(v);
    if (v === "tasks" && projectId) setProjectFilter(projectId);
  };

  const handleAsk = (q: string) => {
    setSearch(q);
    setProjectFilter("all");
    setView("tasks");
  };

  const openNew = () => {
    setEditing(null);
    setModalOpen(true);
  };

  return (
    <div className="min-h-dvh">
      <Navbar view={view} onNavigate={navigate} onSearchIcon={() => navigate("tasks")} />

      <main className="mx-auto max-w-[1360px] px-4 pt-6 pb-10 sm:px-6 lg:px-8 lg:pt-8">
        <HeaderRow view={view} onNewTask={openNew} />

        <AnimatePresence mode="wait">
          <motion.div
            key={view}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            {view === "overview" && (
              <OverviewView
                onOpenTask={(t) => setDrawerTaskId(t.id)}
                onNavigate={navigate}
                onAsk={handleAsk}
              />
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
