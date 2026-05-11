"use client";

import { CalendarOutlined, DeleteOutlined, LinkOutlined } from "@ant-design/icons";
import type { UseMutationResult } from "@tanstack/react-query";
import { Button, Popconfirm, Typography, message } from "antd";

import { UserIdentity } from "@/features/users/UserIdentity";

import { taskStatusLabels } from "../constants";
import type { Task } from "../types";
import {
  Description,
  DueDate,
  Head,
  Meta,
  People,
  PersonLabel,
  PersonRow,
  StatusBadge,
  TaskCardShell,
  TaskNumber,
  Topline,
} from "./TaskCard.styles";

type TaskCardProps = {
  deleteTaskMutation: UseMutationResult<void, Error, number, unknown>;
  onSelectTask: (taskId: number) => void;
  task: Task;
};

function formatDueDate(value: string | null) {
  if (!value) {
    return "Без срока";
  }

  return new Intl.DateTimeFormat("ru-RU", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

async function copyTaskLink(taskId: number) {
  const url = `${window.location.origin}/app?section=tasks&taskId=${taskId}`;
  await navigator.clipboard.writeText(url);
  message.success("Ссылка на задачу скопирована");
}

export function TaskCard({
  deleteTaskMutation,
  onSelectTask,
  task,
}: TaskCardProps) {
  return (
    <TaskCardShell
      styles={{ body: { padding: 14 } }}
      onClick={() => onSelectTask(task.id)}
    >
      <Head>
        <Topline>
          <TaskNumber>{task.task_number}</TaskNumber>
          <span>
            <Button
              size="small"
              type="text"
              icon={<LinkOutlined />}
              title="Скопировать ссылку на задачу"
              onClick={(event) => {
                event.stopPropagation();
                void copyTaskLink(task.id);
              }}
            />
            <Popconfirm
              title="Удалить задачу?"
              okText="Удалить"
              cancelText="Отмена"
              onConfirm={() => deleteTaskMutation.mutate(task.id)}
            >
              <Button
                danger
                size="small"
                type="text"
                icon={<DeleteOutlined />}
                loading={deleteTaskMutation.isPending}
                onClick={(event) => event.stopPropagation()}
              />
            </Popconfirm>
          </span>
        </Topline>
        <Typography.Title level={4}>{task.title}</Typography.Title>
        <StatusBadge>{taskStatusLabels[task.status]}</StatusBadge>
      </Head>

      <Description>
        {task.description || "Описание не добавлено."}
      </Description>

      <Meta>
        <People>
          <PersonRow>
            <PersonLabel>Автор</PersonLabel>
            <UserIdentity size={28} user={task.creator} />
          </PersonRow>
          <PersonRow>
            <PersonLabel>Исполнитель</PersonLabel>
            <UserIdentity size={28} user={task.assignee} />
          </PersonRow>
        </People>
        <DueDate>
          <CalendarOutlined /> {formatDueDate(task.due_at)}
        </DueDate>
      </Meta>
    </TaskCardShell>
  );
}
