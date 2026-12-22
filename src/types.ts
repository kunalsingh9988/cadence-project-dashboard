export type Status = "todo" | "in-progress" | "in-review" | "done";
export type Priority = "low" | "medium" | "high" | "urgent";
export type View = "overview" | "tasks" | "projects" | "team";

export interface Member {
  id: string;
  name: string;
  role: string;
  initials: string;
  /** tailwind gradient stops for the avatar tile */
  color: string;
  /** weekly capacity in hours */
  capacity: number;
}

export interface Project {
  id: string;
  name: string;
  key: string;
  description: string;
  /** hex accent used on cards, rings and chips */
  color: string;
  dueDate: string;
  memberIds: string[];
}

export interface Subtask {
  id: string;
  title: string;
  done: boolean;
}

export interface Comment {
  id: string;
  authorId: string;
  text: string;
  time: string;
}

export interface ActivityItem {
  id: string;
  actorId: string;
  action: string;
  time: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  projectId: string;
  assigneeId: string;
  priority: Priority;
  status: Status;
  dueDate: string;
  createdAt: string;
  estimate: number;
  subtasks: Subtask[];
  comments: Comment[];
  activity: ActivityItem[];
}
