"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";

import { getContacts, getCurrentUser } from "@/features/chat/api";
import type { UserPreview } from "@/features/chat/types";

import {
  createTask,
  createTaskComment,
  deleteTaskComment,
  deleteTask,
  getTaskComments,
  getWorkspaceTasks,
  updateTask,
  updateTaskComment,
  updateTaskStatus,
} from "./api";
import { taskStatuses } from "./constants";
import type { Task, TaskComment, TaskCreatePayload, TaskStatus, TaskUpdatePayload } from "./types";

export function useTasksWorkspace(initialSelectedTaskId: number | null = null) {
  const queryClient = useQueryClient();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedTaskId, setSelectedTaskId] = useState<number | null>(
    initialSelectedTaskId,
  );
  const [commentText, setCommentText] = useState("");

  const tasksQuery = useQuery({
    queryKey: ["tasks", "workspace"],
    queryFn: getWorkspaceTasks,
  });

  const currentUserQuery = useQuery({
    queryKey: ["current-user"],
    queryFn: getCurrentUser,
  });

  const contactsQuery = useQuery({
    queryKey: ["contacts"],
    queryFn: getContacts,
  });

  const assigneeOptions = useMemo<UserPreview[]>(() => {
    const currentUser = currentUserQuery.data;
    const contacts = contactsQuery.data ?? [];

    return currentUser ? [currentUser, ...contacts] : contacts;
  }, [contactsQuery.data, currentUserQuery.data]);

  const selectedTask = useMemo(
    () => tasksQuery.data?.find((task) => task.id === selectedTaskId) ?? null,
    [selectedTaskId, tasksQuery.data],
  );

  const commentsQuery = useQuery({
    queryKey: ["tasks", selectedTaskId, "comments"],
    enabled: selectedTaskId !== null,
    queryFn: () => getTaskComments(selectedTaskId as number),
  });

  const tasksByStatus = useMemo(() => {
    const tasks = tasksQuery.data ?? [];

    return taskStatuses.reduce<Record<TaskStatus, Task[]>>(
      (acc, status) => {
        acc[status.value] = tasks.filter((task) => task.status === status.value);
        return acc;
      },
      {
        new: [],
        in_progress: [],
        testing: [],
        done: [],
        canceled: [],
      },
    );
  }, [tasksQuery.data]);

  const createTaskMutation = useMutation({
    mutationFn: (payload: TaskCreatePayload) => createTask(payload),
    onSuccess: (task) => {
      queryClient.setQueryData<Task[]>(["tasks", "workspace"], (tasks) =>
        tasks ? [task, ...tasks] : [task],
      );
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      setIsCreateModalOpen(false);
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ taskId, status }: { taskId: number; status: TaskStatus }) =>
      updateTaskStatus(taskId, status),
    onSuccess: (updatedTask) => {
      queryClient.setQueryData<Task[]>(["tasks", "workspace"], (tasks) =>
        tasks?.map((task) => (task.id === updatedTask.id ? updatedTask : task)) ?? [
          updatedTask,
        ],
      );
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
    },
  });

  const updateTaskMutation = useMutation({
    mutationFn: ({ taskId, payload }: { taskId: number; payload: TaskUpdatePayload }) =>
      updateTask(taskId, payload),
    onSuccess: (updatedTask) => {
      queryClient.setQueryData<Task[]>(["tasks", "workspace"], (tasks) =>
        tasks?.map((task) => (task.id === updatedTask.id ? updatedTask : task)) ?? [
          updatedTask,
        ],
      );
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
    },
  });

  const deleteTaskMutation = useMutation({
    mutationFn: (taskId: number) => deleteTask(taskId),
    onSuccess: (_, taskId) => {
      queryClient.setQueryData<Task[]>(["tasks", "workspace"], (tasks) =>
        tasks?.filter((task) => task.id !== taskId) ?? [],
      );
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
    },
  });

  const createCommentMutation = useMutation({
    mutationFn: ({ taskId, text }: { taskId: number; text: string }) =>
      createTaskComment(taskId, text),
    onMutate: () => {
      queryClient.resetQueries({ queryKey: ["tasks", selectedTaskId, "comments"], exact: true });
    },
    onSuccess: (comment) => {
      setCommentText("");
      queryClient.setQueryData<TaskComment[]>(
        ["tasks", comment.task_id, "comments"],
        (comments) => {
          if (!comments) {
            return [comment];
          }

          if (comments.some((item) => item.id === comment.id)) {
            return comments;
          }

          return [...comments, comment];
        },
      );
      queryClient.invalidateQueries({ queryKey: ["tasks", comment.task_id, "comments"] });
    },
  });

  const updateCommentMutation = useMutation({
    mutationFn: ({
      taskId,
      commentId,
      text,
    }: {
      taskId: number;
      commentId: number;
      text: string;
    }) => updateTaskComment(taskId, commentId, text),
    onSuccess: (updatedComment) => {
      queryClient.setQueryData<TaskComment[]>(
        ["tasks", updatedComment.task_id, "comments"],
        (comments) =>
          comments?.map((comment) =>
            comment.id === updatedComment.id ? updatedComment : comment,
          ) ?? [updatedComment],
      );
      queryClient.invalidateQueries({
        queryKey: ["tasks", updatedComment.task_id, "comments"],
      });
    },
  });

  const deleteCommentMutation = useMutation({
    mutationFn: ({ taskId, commentId }: { taskId: number; commentId: number }) =>
      deleteTaskComment(taskId, commentId),
    onSuccess: (_, { taskId, commentId }) => {
      queryClient.setQueryData<TaskComment[]>(
        ["tasks", taskId, "comments"],
        (comments) => comments?.filter((comment) => comment.id !== commentId) ?? [],
      );
      queryClient.invalidateQueries({ queryKey: ["tasks", taskId, "comments"] });
    },
  });

  const handleCreateComment = () => {
    const text = commentText.trim();
    if (!selectedTaskId || !text) {
      return;
    }

    createCommentMutation.mutate({ taskId: selectedTaskId, text });
  };

  return {
    assigneeOptions,
    commentText,
    comments: commentsQuery.data ?? [],
    commentsQuery,
    createCommentMutation,
    createTaskMutation,
    currentUser: currentUserQuery.data,
    deleteCommentMutation,
    deleteTaskMutation,
    handleCreateComment,
    isCreateModalOpen,
    selectedTask,
    selectedTaskId,
    setCommentText,
    setIsCreateModalOpen,
    setSelectedTaskId,
    tasksByStatus,
    tasksQuery,
    updateCommentMutation,
    updateStatusMutation,
    updateTaskMutation,
  };
}
