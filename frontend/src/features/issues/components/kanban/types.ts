import type { Bug, WorkItem, UserStory } from "../../../../types";

export interface KanbanBoardItem {
  id: string;
  key: string;
  type: WorkItem["type"];
  title: string;
  description: string | null;
  statusId: string;
  priority: string;
  progress: number;
  assignee: WorkItem["assignee"];
  assigneeId: string | null;
  storyId: string | null;
  linkedTaskId?: string | null;
  severity?: Bug["severity"];
  estimatedHours: number | null;
  loggedHours: number;
  labels: string[];
  dueDate: string | null;
  createdAt: string;
  subtasks: WorkItem["subtasks"];
}

export interface KanbanSwimlaneData {
  type: "story" | "unparented";
  story: UserStory | null;
  items: KanbanBoardItem[];
}
