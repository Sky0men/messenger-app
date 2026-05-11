"use client";

import {
  CalendarOutlined,
  CloseOutlined,
  DeleteOutlined,
  EditOutlined,
  SaveOutlined,
} from "@ant-design/icons";
import type { UseMutationResult, UseQueryResult } from "@tanstack/react-query";
import {
  Alert,
  Button,
  Divider,
  Drawer,
  Empty,
  Form,
  Input,
  Popconfirm,
  Select,
  Spin,
  Timeline,
  Tooltip,
  Typography,
} from "antd";
import dayjs from "dayjs";
import type { Dayjs } from "dayjs";
import { useEffect, useState } from "react";

import type { UserPreview } from "@/features/chat/types";
import { getUserName } from "@/features/chat/utils";
import { UserIdentity } from "@/features/users/UserIdentity";

import { taskStatusLabels, taskStatuses } from "../constants";
import type { Task, TaskComment, TaskStatus, TaskUpdatePayload } from "../types";
import { TaskDatePicker } from "./CreateTaskModal.styles";
import {
  Comment,
  CommentActions,
  CommentEditForm,
  CommentForm,
  CommentMeta,
  CommentMetaMain,
  Comments,
  CommentsLoading,
  DateMeta,
  Details,
  Head,
  HeadActions,
  HeroSection,
  Meta,
  MetaItem,
  MetaLabel,
  Section,
  TaskForm,
  TaskNumber,
} from "./TaskDetailsDrawer.styles";

type TaskDraft = {
  title: string;
  description: string;
  assignee_id?: number;
  due_at: string | null;
  status: TaskStatus;
};

type TaskDetailsDrawerProps = {
  assigneeOptions: UserPreview[];
  commentText: string;
  comments: TaskComment[];
  commentsQuery: UseQueryResult<TaskComment[], Error>;
  createCommentMutation: UseMutationResult<
    TaskComment,
    Error,
    { taskId: number; text: string },
    unknown
  >;
  currentUserId?: number;
  deleteCommentMutation: UseMutationResult<
    void,
    Error,
    { taskId: number; commentId: number },
    unknown
  >;
  onChangeCommentText: (value: string) => void;
  onClose: () => void;
  onCreateComment: () => void;
  open: boolean;
  task: Task | null;
  updateCommentMutation: UseMutationResult<
    TaskComment,
    Error,
    { taskId: number; commentId: number; text: string },
    unknown
  >;
  updateStatusMutation: UseMutationResult<
    Task,
    Error,
    { taskId: number; status: TaskStatus },
    unknown
  >;
  updateTaskMutation: UseMutationResult<
    Task,
    Error,
    { taskId: number; payload: TaskUpdatePayload },
    unknown
  >;
};

function getTaskDraft(task: Task | null): TaskDraft {
  return {
    title: task?.title ?? "",
    description: task?.description ?? "",
    assignee_id: task?.assignee_id,
    due_at: task?.due_at ?? null,
    status: task?.status ?? "new",
  };
}

function formatDate(value: string | null) {
  if (!value) {
    return "Без срока";
  }

  return new Intl.DateTimeFormat("ru-RU", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

export function TaskDetailsDrawer({
  assigneeOptions,
  commentText,
  comments,
  commentsQuery,
  createCommentMutation,
  currentUserId,
  deleteCommentMutation,
  onChangeCommentText,
  onClose,
  onCreateComment,
  open,
  task,
  updateCommentMutation,
  updateStatusMutation,
  updateTaskMutation,
}: TaskDetailsDrawerProps) {
  const [isEditingTask, setIsEditingTask] = useState(false);
  const [taskDraft, setTaskDraft] = useState<TaskDraft>(() => getTaskDraft(task));
  const [editingCommentId, setEditingCommentId] = useState<number | null>(null);
  const [editingCommentText, setEditingCommentText] = useState("");

  useEffect(() => {
    // Drawer form state intentionally resets when a different task is selected.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTaskDraft(getTaskDraft(task));
    setIsEditingTask(false);
    setEditingCommentId(null);
    setEditingCommentText("");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [task?.id]);

  const saveTask = () => {
    if (!task || !taskDraft.title.trim() || !taskDraft.assignee_id) {
      return;
    }

    updateTaskMutation.mutate(
      {
        taskId: task.id,
        payload: {
          title: taskDraft.title.trim(),
          description: taskDraft.description.trim() || null,
          assignee_id: taskDraft.assignee_id,
          due_at: taskDraft.due_at,
          status: taskDraft.status,
        },
      },
      {
        onSuccess: () => setIsEditingTask(false),
      },
    );
  };

  const saveComment = (comment: TaskComment) => {
    const text = editingCommentText.trim();
    if (!text) {
      return;
    }

    updateCommentMutation.mutate(
      { taskId: comment.task_id, commentId: comment.id, text },
      {
        onSuccess: () => {
          setEditingCommentId(null);
          setEditingCommentText("");
        },
      },
    );
  };

  return (
    <Drawer
      width={620}
      open={open}
      onClose={onClose}
      title={task ? `${task.task_number}: ${task.title}` : "Задача"}
    >
      {!task ? (
        <Empty description="Задача не выбрана" />
      ) : (
        <Details>
          <HeroSection>
            <Head>
              <TaskNumber>{task.task_number}</TaskNumber>
              <HeadActions>
                {!isEditingTask && (
                  <Select
                    value={task.status}
                    options={taskStatuses.map((status) => ({
                      value: status.value,
                      label: taskStatusLabels[status.value],
                    }))}
                    loading={updateStatusMutation.isPending}
                    onChange={(status) =>
                      updateStatusMutation.mutate({
                        taskId: task.id,
                        status: status as TaskStatus,
                      })
                    }
                  />
                )}
                {isEditingTask ? (
                  <>
                    <Tooltip title="Сохранить">
                      <Button
                        type="primary"
                        icon={<SaveOutlined />}
                        loading={updateTaskMutation.isPending}
                        disabled={!taskDraft.title.trim() || !taskDraft.assignee_id}
                        onClick={saveTask}
                      />
                    </Tooltip>
                    <Tooltip title="Отменить">
                      <Button
                        icon={<CloseOutlined />}
                        onClick={() => {
                          setTaskDraft(getTaskDraft(task));
                          setIsEditingTask(false);
                        }}
                      />
                    </Tooltip>
                  </>
                ) : (
                  <Tooltip title="Редактировать задачу">
                    <Button icon={<EditOutlined />} onClick={() => setIsEditingTask(true)} />
                  </Tooltip>
                )}
              </HeadActions>
            </Head>

            {updateTaskMutation.isError && (
              <Alert
                showIcon
                type="error"
                message="Задача не сохранилась"
                description={updateTaskMutation.error.message}
              />
            )}

            {isEditingTask ? (
              <TaskForm noValidate>
                <Form.Item label="Название" required>
                  <Input
                    value={taskDraft.title}
                    maxLength={255}
                    onChange={(event) =>
                      setTaskDraft((draft) => ({
                        ...draft,
                        title: event.target.value,
                      }))
                    }
                  />
                </Form.Item>
                <Form.Item label="Описание">
                  <Input.TextArea
                    value={taskDraft.description}
                    maxLength={4000}
                    autoSize={{ minRows: 3, maxRows: 6 }}
                    onChange={(event) =>
                      setTaskDraft((draft) => ({
                        ...draft,
                        description: event.target.value,
                      }))
                    }
                  />
                </Form.Item>
                <Form.Item label="Исполнитель" required>
                  <Select
                    value={taskDraft.assignee_id}
                    options={assigneeOptions.map((user) => ({
                      value: user.id,
                      label: user.position
                        ? `${getUserName(user)} · ${user.position}`
                        : getUserName(user),
                    }))}
                    onChange={(assigneeId) =>
                      setTaskDraft((draft) => ({
                        ...draft,
                        assignee_id: assigneeId,
                      }))
                    }
                  />
                </Form.Item>
                <Form.Item label="Срок">
                  <TaskDatePicker
                    value={taskDraft.due_at ? dayjs(taskDraft.due_at) : null}
                    onChange={(value) =>
                      setTaskDraft((draft) => ({
                        ...draft,
                        due_at: (value as Dayjs | null)?.toISOString() ?? null,
                      }))
                    }
                  />
                </Form.Item>
                <Form.Item label="Статус">
                  <Select
                    value={taskDraft.status}
                    options={taskStatuses.map((status) => ({
                      value: status.value,
                      label: taskStatusLabels[status.value],
                    }))}
                    onChange={(status) =>
                      setTaskDraft((draft) => ({
                        ...draft,
                        status: status as TaskStatus,
                      }))
                    }
                  />
                </Form.Item>
              </TaskForm>
            ) : (
              <>
                <Typography.Title level={2}>{task.title}</Typography.Title>
                <Typography.Paragraph>
                  {task.description || "Описание пока не добавлено."}
                </Typography.Paragraph>
              </>
            )}

            <Meta>
              <MetaItem>
                <MetaLabel>Исполнитель</MetaLabel>
                <UserIdentity user={task.assignee} />
              </MetaItem>
              <MetaItem>
                <MetaLabel>Автор</MetaLabel>
                <UserIdentity user={task.creator} />
              </MetaItem>
              <DateMeta>
                <CalendarOutlined /> Срок: {formatDate(task.due_at)}
              </DateMeta>
            </Meta>
          </HeroSection>

          <Section>
            <Typography.Title level={3}>История</Typography.Title>
            <Timeline
              items={[
                {
                  children: `Создана ${formatDate(task.created_at)} пользователем ${getUserName(task.creator)}`,
                },
                {
                  children: `Текущий статус: ${taskStatusLabels[task.status]}`,
                },
                {
                  children: `Обновлена ${formatDate(task.updated_at)}`,
                },
              ]}
            />
          </Section>

          <Section>
            <Typography.Title level={3}>Комментарии</Typography.Title>
            {commentsQuery.isLoading ? (
              <CommentsLoading>
                <Spin />
              </CommentsLoading>
            ) : comments.length === 0 ? (
              <Empty description="Комментариев пока нет" />
            ) : (
              <Comments>
                {comments.map((comment) => {
                  const isOwnComment = currentUserId === comment.author_id;
                  const isEditingComment = editingCommentId === comment.id;

                  return (
                    <Comment key={comment.id}>
                      <CommentMeta>
                        <CommentMetaMain>
                          <UserIdentity user={comment.author} size={28} />
                          <span>
                            {formatDate(comment.created_at)}
                            {comment.updated_at !== comment.created_at ? " · изменен" : ""}
                          </span>
                        </CommentMetaMain>
                        {isOwnComment && (
                          <CommentActions>
                            <Tooltip title="Редактировать">
                              <Button
                                size="small"
                                type="text"
                                icon={<EditOutlined />}
                                onClick={() => {
                                  setEditingCommentId(comment.id);
                                  setEditingCommentText(comment.text);
                                }}
                              />
                            </Tooltip>
                            <Popconfirm
                              title="Удалить комментарий?"
                              okText="Удалить"
                              cancelText="Отмена"
                              onConfirm={() =>
                                deleteCommentMutation.mutate({
                                  taskId: comment.task_id,
                                  commentId: comment.id,
                                })
                              }
                            >
                              <Tooltip title="Удалить">
                                <Button
                                  danger
                                  size="small"
                                  type="text"
                                  icon={<DeleteOutlined />}
                                  loading={deleteCommentMutation.isPending}
                                />
                              </Tooltip>
                            </Popconfirm>
                          </CommentActions>
                        )}
                      </CommentMeta>

                      {isEditingComment ? (
                        <CommentEditForm>
                          <Input.TextArea
                            value={editingCommentText}
                            maxLength={4000}
                            autoSize={{ minRows: 3, maxRows: 6 }}
                            onChange={(event) => setEditingCommentText(event.target.value)}
                          />
                          <HeadActions>
                            <Button
                              size="small"
                              onClick={() => {
                                setEditingCommentId(null);
                                setEditingCommentText("");
                              }}
                            >
                              Отмена
                            </Button>
                            <Button
                              size="small"
                              type="primary"
                              disabled={!editingCommentText.trim()}
                              loading={updateCommentMutation.isPending}
                              onClick={() => saveComment(comment)}
                            >
                              Сохранить
                            </Button>
                          </HeadActions>
                        </CommentEditForm>
                      ) : (
                        <p>{comment.text}</p>
                      )}
                    </Comment>
                  );
                })}
              </Comments>
            )}

            <Divider />

            <CommentForm>
              {createCommentMutation.isError && (
                <Alert
                  showIcon
                  type="error"
                  message="Комментарий не отправился"
                  description={createCommentMutation.error.message}
                />
              )}
              {updateCommentMutation.isError && (
                <Alert
                  showIcon
                  type="error"
                  message="Комментарий не сохранился"
                  description={updateCommentMutation.error.message}
                />
              )}
              {deleteCommentMutation.isError && (
                <Alert
                  showIcon
                  type="error"
                  message="Комментарий не удалился"
                  description={deleteCommentMutation.error.message}
                />
              )}
              <Input.TextArea
                value={commentText}
                onChange={(event) => onChangeCommentText(event.target.value)}
                autoSize={{ minRows: 3, maxRows: 6 }}
                placeholder="Добавить комментарий"
              />
              <Button
                type="primary"
                disabled={!commentText.trim()}
                loading={createCommentMutation.isPending}
                onClick={onCreateComment}
              >
                Отправить
              </Button>
            </CommentForm>
          </Section>
        </Details>
      )}
    </Drawer>
  );
}
