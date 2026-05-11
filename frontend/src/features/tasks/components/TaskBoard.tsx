"use client";

import type { UseMutationResult, UseQueryResult } from "@tanstack/react-query";
import { Button, Empty, Spin, Typography } from "antd";

import { taskStatuses } from "../constants";
import type { Task, TaskStatus } from "../types";
import { TaskCard } from "./TaskCard";
import {
  Board,
  Column,
  ColumnHead,
  Head,
  List,
  Loading,
  TasksView,
} from "./TaskBoard.styles";

type TaskBoardProps = {
  deleteTaskMutation: UseMutationResult<void, Error, number, unknown>;
  onCreateTask: () => void;
  onSelectTask: (taskId: number) => void;
  tasksByStatus: Record<TaskStatus, Task[]>;
  tasksQuery: UseQueryResult<Task[], Error>;
};

export function TaskBoard({
  onCreateTask,
  deleteTaskMutation,
  tasksByStatus,
  tasksQuery,
  onSelectTask,
}: TaskBoardProps) {
  return (
    <TasksView>
      <Head>
        <div>
          <Typography.Title level={1}>Задачи</Typography.Title>
          <Typography.Text type="secondary">
            Ваши назначенные и созданные задачи.
          </Typography.Text>
        </div>
        <Button type="primary" onClick={onCreateTask}>
          Новая задача
        </Button>
      </Head>

      {tasksQuery.isLoading ? (
        <Loading>
          <Spin />
        </Loading>
      ) : tasksQuery.data?.length === 0 ? (
        <Empty description="Задач пока нет" />
      ) : (
        <Board>
          {taskStatuses.map((status) => (
            <Column key={status.value}>
              <ColumnHead>
                <span>{status.label}</span>
                <b>{tasksByStatus[status.value].length}</b>
              </ColumnHead>
              <List>
                {tasksByStatus[status.value].map((task) => (
                  <TaskCard
                    deleteTaskMutation={deleteTaskMutation}
                    key={task.id}
                    onSelectTask={onSelectTask}
                    task={task}
                  />
                ))}
              </List>
            </Column>
          ))}
        </Board>
      )}
    </TasksView>
  );
}
