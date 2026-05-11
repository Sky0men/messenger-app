import type { UserPreview } from "@/features/chat/types";

export type TaskStatus = "new" | "in_progress" | "testing" | "done" | "canceled";

export type Task = {
  id: number;
  task_number: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  due_at: string | null;
  assignee_id: number;
  creator_id: number;
  created_at: string;
  updated_at: string;
  assignee: UserPreview;
  creator: UserPreview;
};

export type TaskCreatePayload = {
  title: string;
  description?: string | null;
  assignee_id: number;
  due_at?: string | null;
  status: TaskStatus;
};

export type TaskUpdatePayload = Partial<TaskCreatePayload>;

export type TaskComment = {
  id: number;
  task_id: number;
  author_id: number;
  text: string;
  created_at: string;
  updated_at: string;
  author: UserPreview;
};
