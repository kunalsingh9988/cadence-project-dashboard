import { createContext, useContext, useMemo, useReducer, type ReactNode } from "react";
import { INITIAL_TASKS, MEMBERS, PROJECTS } from "./data";
import type { Status, Task } from "./types";

export interface NewTaskInput {
  title: string;
  description: string;
  projectId: string;
  assigneeId: string;
  priority: Task["priority"];
  status: Status;
  dueDate: string;
}

interface State {
  tasks: Task[];
}

type Action =
  | { type: "add"; task: NewTaskInput }
  | { type: "update"; id: string; patch: Partial<Task> }
  | { type: "remove"; id: string }
  | { type: "toggle-subtask"; taskId: string; subId: string }
  | { type: "comment"; taskId: string; text: string; authorId: string };

const now = () => new Date().toISOString();
const uid = () => Math.random().toString(36).slice(2, 10);

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "add": {
      const task: Task = {
        id: uid(),
        createdAt: now(),
        estimate: 0,
        subtasks: [],
        comments: [],
        activity: [
          { id: uid(), actorId: action.task.assigneeId, action: "created the task", time: now() },
        ],
        ...action.task,
      };
      return { tasks: [task, ...state.tasks] };
    }
    case "update":
      return {
        tasks: state.tasks.map((t) => {
          if (t.id !== action.id) return t;
          const activity = [...t.activity];
          if (action.patch.status && action.patch.status !== t.status) {
            const label =
              action.patch.status === "done"
                ? "marked the task as Done"
                : `moved the task to ${STATUS_LABEL[action.patch.status]}`;
            activity.unshift({ id: uid(), actorId: CURRENT_USER, action: label, time: now() });
          }
          return { ...t, ...action.patch, activity };
        }),
      };
    case "remove":
      return { tasks: state.tasks.filter((t) => t.id !== action.id) };
    case "toggle-subtask":
      return {
        tasks: state.tasks.map((t) =>
          t.id === action.taskId
            ? {
                ...t,
                subtasks: t.subtasks.map((s) =>
                  s.id === action.subId ? { ...s, done: !s.done } : s,
                ),
              }
            : t,
        ),
      };
    case "comment":
      return {
        tasks: state.tasks.map((t) =>
          t.id === action.taskId
            ? {
                ...t,
                comments: [
                  ...t.comments,
                  { id: uid(), authorId: action.authorId, text: action.text, time: now() },
                ],
                activity: [
                  { id: uid(), actorId: action.authorId, action: "added a comment", time: now() },
                  ...t.activity,
                ],
              }
            : t,
        ),
      };
  }
}

const CURRENT_USER = "m7"; // Priya Nair — the product manager using the dashboard

export const STATUS_LABEL: Record<Status, string> = {
  todo: "To do",
  "in-progress": "In progress",
  "in-review": "In review",
  done: "Done",
};

interface Store {
  tasks: Task[];
  members: typeof MEMBERS;
  projects: typeof PROJECTS;
  currentUser: string;
  memberById: (id: string) => (typeof MEMBERS)[number];
  projectById: (id: string) => (typeof PROJECTS)[number];
  addTask: (t: NewTaskInput) => void;
  updateTask: (id: string, patch: Partial<Task>) => void;
  removeTask: (id: string) => void;
  toggleSubtask: (taskId: string, subId: string) => void;
  addComment: (taskId: string, text: string) => void;
}

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, { tasks: INITIAL_TASKS });

  const store = useMemo<Store>(
    () => ({
      tasks: state.tasks,
      members: MEMBERS,
      projects: PROJECTS,
      currentUser: CURRENT_USER,
      memberById: (id) => MEMBERS.find((m) => m.id === id) ?? MEMBERS[0],
      projectById: (id) => PROJECTS.find((p) => p.id === id) ?? PROJECTS[0],
      addTask: (task) => dispatch({ type: "add", task }),
      updateTask: (id, patch) => dispatch({ type: "update", id, patch }),
      removeTask: (id) => dispatch({ type: "remove", id }),
      toggleSubtask: (taskId, subId) => dispatch({ type: "toggle-subtask", taskId, subId }),
      addComment: (taskId, text) =>
        dispatch({ type: "comment", taskId, text, authorId: CURRENT_USER }),
    }),
    [state.tasks],
  );

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export function useStore() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
