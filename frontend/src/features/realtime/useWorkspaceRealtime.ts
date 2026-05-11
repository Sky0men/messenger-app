"use client";

import { useQueryClient } from "@tanstack/react-query";
import { notification } from "antd";
import { useEffect } from "react";

import { getWebSocketUrl } from "@/lib/api";
import { getUserName } from "@/features/chat/utils";
import type { Message } from "@/features/chat/types";
import type { Task, TaskComment } from "@/features/tasks/types";
import { playNotificationSound } from "./notificationSound";

type WorkspaceEvent =
  | {
      type:
        | "message_created"
        | "message_updated"
        | "message_deleted"
        | "message_forwarded";
      conversation_id: number;
      message: Message;
    }
  | {
      type: "conversation_updated";
      conversation_id: number;
    }
  | {
      type: "messages_read";
      conversation_id: number;
      message_ids: number[];
      reader_id: number;
    }
  | {
      type: "task_created" | "task_updated" | "task_deleted";
      task_id: number;
      task: Task;
    }
  | {
      type: "task_comment_created" | "task_comment_updated" | "task_comment_deleted";
      task_id: number;
      comment: TaskComment;
    };

export function useWorkspaceRealtime(currentUserId?: number) {
  const queryClient = useQueryClient();

  useEffect(() => {
    const websocket = new WebSocket(getWebSocketUrl("/messages/ws/"));

    websocket.onmessage = (event) => {
      const payload = JSON.parse(event.data) as WorkspaceEvent;

      if (
        payload.type === "message_created" ||
        payload.type === "message_updated" ||
        payload.type === "message_deleted" ||
        payload.type === "message_forwarded" ||
        payload.type === "messages_read" ||
        payload.type === "conversation_updated"
      ) {
        queryClient.invalidateQueries({ queryKey: ["conversations"] });
        queryClient.invalidateQueries({ queryKey: ["messages"] });
      }

      if (
        payload.type === "message_created" &&
        currentUserId &&
        payload.message.sender_id !== currentUserId
      ) {
        playNotificationSound();
        notification.info({
          message: "Новое сообщение",
          description: `${getUserName(payload.message.sender)}: ${payload.message.text}`,
          placement: "topRight",
          duration: 10,
        });
      }

      if (
        (payload.type === "message_updated" ||
          payload.type === "message_deleted") &&
        currentUserId &&
        payload.message.sender_id !== currentUserId
      ) {
        notification.info({
          message:
            payload.type === "message_deleted"
              ? "Сообщение удалено"
              : "Сообщение изменено",
          description: `${getUserName(payload.message.sender)} обновил сообщение`,
          placement: "topRight",
          duration: 10,
        });
      }

      if (payload.type === "task_created" || payload.type === "task_updated") {
        queryClient.setQueryData<Task[]>(["tasks", "workspace"], (tasks) => {
          if (!tasks) {
            return [payload.task];
          }

          const taskExists = tasks.some((task) => task.id === payload.task.id);
          if (!taskExists) {
            return [payload.task, ...tasks];
          }

          return tasks.map((task) =>
            task.id === payload.task.id ? payload.task : task,
          );
        });
        queryClient.invalidateQueries({ queryKey: ["tasks"] });
      }

      if (payload.type === "task_deleted") {
        queryClient.setQueryData<Task[]>(
          ["tasks", "workspace"],
          (tasks) => tasks?.filter((task) => task.id !== payload.task_id) ?? [],
        );
        queryClient.invalidateQueries({ queryKey: ["tasks"] });
      }

      if (payload.type === "task_comment_created") {
        queryClient.setQueryData<TaskComment[]>(
          ["tasks", payload.task_id, "comments"],
          (comments) => {
            if (!comments) {
              return [payload.comment];
            }

            if (comments.some((comment) => comment.id === payload.comment.id)) {
              return comments;
            }

            return [...comments, payload.comment];
          },
        );
        queryClient.invalidateQueries({
          queryKey: ["tasks", payload.task_id, "comments"],
        });
      }

      if (payload.type === "task_comment_updated") {
        queryClient.setQueryData<TaskComment[]>(
          ["tasks", payload.task_id, "comments"],
          (comments) =>
            comments?.map((comment) =>
              comment.id === payload.comment.id ? payload.comment : comment,
            ) ?? [payload.comment],
        );
        queryClient.invalidateQueries({
          queryKey: ["tasks", payload.task_id, "comments"],
        });
      }

      if (payload.type === "task_comment_deleted") {
        queryClient.setQueryData<TaskComment[]>(
          ["tasks", payload.task_id, "comments"],
          (comments) =>
            comments?.filter((comment) => comment.id !== payload.comment.id) ?? [],
        );
        queryClient.invalidateQueries({
          queryKey: ["tasks", payload.task_id, "comments"],
        });
      }

      if (
        payload.type === "task_created" &&
        currentUserId &&
        payload.task.assignee_id === currentUserId &&
        payload.task.creator_id !== currentUserId
      ) {
        playNotificationSound();
        notification.success({
          message: "Новая задача",
          description: `${getUserName(payload.task.creator)} назначил вам: ${payload.task.title}`,
          placement: "topRight",
          duration: 10,
        });
      }
    };

    return () => {
      websocket.close();
    };
  }, [currentUserId, queryClient]);
}
