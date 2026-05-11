import { apiRequest } from "@/lib/api";

import type {
  Task,
  TaskComment,
  TaskCreatePayload,
  TaskStatus,
  TaskUpdatePayload,
} from "./types";

export function getWorkspaceTasks() {
  return apiRequest<Task[]>("/tasks/workspace/");
}

export function createTask(payload: TaskCreatePayload) {
  return apiRequest<Task>("/tasks/", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateTaskStatus(taskId: number, status: TaskStatus) {
  return apiRequest<Task>(`/tasks/${taskId}/status/`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}

export function updateTask(taskId: number, payload: TaskUpdatePayload) {
  return apiRequest<Task>(`/tasks/${taskId}/`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export function deleteTask(taskId: number) {
  return apiRequest<void>(`/tasks/${taskId}/`, {
    method: "DELETE",
  });
}

export function getTaskComments(taskId: number) {
  return apiRequest<TaskComment[]>(`/tasks/${taskId}/comments/`);
}

export function createTaskComment(taskId: number, text: string) {
  return apiRequest<TaskComment>(`/tasks/${taskId}/comments/`, {
    method: "POST",
    body: JSON.stringify({ text }),
  });
}

export function updateTaskComment(taskId: number, commentId: number, text: string) {
  return apiRequest<TaskComment>(`/tasks/${taskId}/comments/${commentId}/`, {
    method: "PATCH",
    body: JSON.stringify({ text }),
  });
}

export function deleteTaskComment(taskId: number, commentId: number) {
  return apiRequest<void>(`/tasks/${taskId}/comments/${commentId}/`, {
    method: "DELETE",
  });
}
