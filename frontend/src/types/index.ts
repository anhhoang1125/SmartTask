export interface Project {
  id: string;
  key: string;
  name: string;
  description: string | null;
  status: string;
  startDate: string | null;
  targetDate: string | null;
  role: string;
  memberCount: number;
  createdAt: string;
}

export interface Release {
  id: string;
  projectId: string;
  name: string;
  version?: string | null;
  description?: string | null;
  status: "unreleased" | "released" | "archived" | string;
  startDate?: string | null;
  releaseDate?: string | null;
  createdAt: string;
  updatedAt: string;
  totalIssues?: number;
  completedIssues?: number;
  progress?: number;
  taskCount?: number;
  bugCount?: number;
  storyCount?: number;
  epicCount?: number;
}

export interface Sprint {
  id: string;
  projectId: string;
  name: string;
  goal?: string | null;
  status: "future" | "active" | "completed" | string;
  startDate?: string | null;
  endDate?: string | null;
  completedAt?: string | null;
  createdAt: string;
  updatedAt: string;
  totalIssues?: number;
  completedIssues?: number;
  progress?: number;
  totalStoryPoints?: number;
  taskCount?: number;
  bugCount?: number;
  storyCount?: number;
  epicCount?: number;
}

export interface Member {
  userId: string;
  role: string;
  joinedAt: string;
  user: {
    id: string;
    fullName: string;
    email: string;
    avatarUrl: string | null;
  };
}

export interface WorkflowState {
  id: string;
  name: string;
  category: string;
  color: string | null;
  position: number;
  isInitial: boolean;
  isTerminal: boolean;
}

export interface Epic {
  id: string;
  epicKey: string;
  title: string;
  description: string | null;
  statusId: string;
  status?: WorkflowState;
  priority: string;
  progress: number;
  assigneeId: string | null;
  assignee?: { id: string; fullName: string; email: string; avatarUrl: string | null } | null;
  startDate: string | null;
  dueDate: string | null;
  storyPoints: number | null;
  labels: string[];
  createdAt: string;
  closedAt: string | null;
}

export interface UserStory {
  id: string;
  storyKey: string;
  title: string;
  description: string | null;
  acceptanceCriteria: string | null;
  epicId: string | null;
  epic?: { id: string; title: string; epicKey: string } | null;
  statusId: string;
  status?: WorkflowState;
  priority: string;
  progress: number;
  assigneeId: string | null;
  assignee?: { id: string; fullName: string; email: string; avatarUrl: string | null } | null;
  storyPoints: number | null;
  labels: string[];
  startDate: string | null;
  dueDate: string | null;
  createdAt: string;
  closedAt: string | null;
}

export interface Subtask {
  id: string;
  subtaskKey: string;
  taskId: string;
  title: string;
  description: string | null;
  statusId: string;
  status?: WorkflowState;
  priority: string;
  progress: number;
  assigneeId: string | null;
  assignee?: { id: string; fullName: string; email: string; avatarUrl: string | null } | null;
  reporterId: string;
  estimatedHours: number | null;
  loggedHours: number;
  startDate: string | null;
  dueDate: string | null;
  createdAt: string;
  closedAt: string | null;
}

export interface Task {
  id: string;
  taskKey: string;
  title: string;
  description: string | null;
  storyId: string;
  story?: { id: string; title: string; storyKey: string } | null;
  statusId: string;
  status?: WorkflowState;
  priority: string;
  progress: number;
  type: "task";
  assigneeId: string | null;
  assignee?: { id: string; fullName: string; email: string; avatarUrl: string | null } | null;
  reporterId: string;
  reporter?: { id: string; fullName: string; email: string; avatarUrl: string | null } | null;
  estimatedHours: number | null;
  loggedHours: number;
  remainingHours: number | null;
  startDate: string | null;
  dueDate: string | null;
  labels: string[];
  createdAt: string;
  closedAt: string | null;
  subtasks?: Subtask[];
  releaseId?: string | null;
  sprintId?: string | null;
}

export interface Bug {
  id: string;
  bugKey: string;
  taskKey: string;
  title: string;
  description: string | null;
  storyId: string | null;
  story?: { id: string; title: string; storyKey: string } | null;
  linkedTaskId: string | null;
  linkedTask?: { id: string; title: string; taskKey: string } | null;
  statusId: string;
  status?: WorkflowState;
  priority: string;
  severity: "blocker" | "critical" | "major" | "minor";
  progress: number;
  type: "bug";
  assigneeId: string | null;
  assignee?: { id: string; fullName: string; email: string; avatarUrl: string | null } | null;
  reporterId: string;
  reporter?: { id: string; fullName: string; email: string; avatarUrl: string | null } | null;
  estimatedHours: number | null;
  loggedHours: number;
  remainingHours: number | null;
  startDate: string | null;
  dueDate: string | null;
  labels: string[];
  createdAt: string;
  closedAt: string | null;
  resolvedAt?: string | null;
  subtasks?: Subtask[];
  releaseId?: string | null;
  sprintId?: string | null;
}

export type WorkItem = Task | Bug;
