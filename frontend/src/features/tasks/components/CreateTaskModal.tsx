"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import type { UseMutationResult } from "@tanstack/react-query";
import { Form, Input, Modal, Select } from "antd";
import dayjs from "dayjs";
import type { Dayjs } from "dayjs";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";

import { getUserName } from "@/features/chat/utils";
import type { UserPreview } from "@/features/chat/types";

import { taskStatuses } from "../constants";
import type { Task, TaskCreatePayload, TaskStatus } from "../types";
import { TaskDatePicker, TaskModalForm } from "./CreateTaskModal.styles";

const createTaskSchema = z.object({
  title: z.string().trim().min(1, "Введите название").max(255, "Максимум 255 символов"),
  description: z.string().trim().max(4000, "Максимум 4000 символов").optional(),
  assignee_id: z.number({ error: "Выберите исполнителя" }).gt(0, "Выберите исполнителя"),
  due_at: z.string().nullable().optional(),
  status: z.enum(["new", "in_progress", "testing", "done", "canceled"]),
});

type CreateTaskValues = z.infer<typeof createTaskSchema>;

type CreateTaskModalProps = {
  assigneeOptions: UserPreview[];
  createTaskMutation: UseMutationResult<Task, Error, TaskCreatePayload, unknown>;
  isOpen: boolean;
  onClose: () => void;
};

export function CreateTaskModal({
  assigneeOptions,
  createTaskMutation,
  isOpen,
  onClose,
}: CreateTaskModalProps) {
  const form = useForm<CreateTaskValues>({
    resolver: zodResolver(createTaskSchema),
    defaultValues: {
      title: "",
      description: "",
      assignee_id: undefined,
      due_at: null,
      status: "new",
    },
  });

  const handleSubmit = form.handleSubmit((values) => {
    createTaskMutation.mutate(
      {
        title: values.title,
        description: values.description || null,
        assignee_id: values.assignee_id,
        due_at: values.due_at || null,
        status: values.status as TaskStatus,
      },
      {
        onSuccess: () => form.reset(),
      },
    );
  });

  return (
    <Modal
      title="Новая задача"
      open={isOpen}
      okText="Создать"
      cancelText="Отмена"
      confirmLoading={createTaskMutation.isPending}
      onOk={handleSubmit}
      onCancel={onClose}
    >
      <TaskModalForm noValidate>
        <Form.Item
          label="Название"
          validateStatus={form.formState.errors.title ? "error" : undefined}
          help={form.formState.errors.title?.message}
        >
          <Controller
            control={form.control}
            name="title"
            render={({ field }) => (
              <Input {...field} placeholder="Что нужно сделать" />
            )}
          />
        </Form.Item>

        <Form.Item label="Описание">
          <Controller
            control={form.control}
            name="description"
            render={({ field }) => (
              <Input.TextArea
                {...field}
                value={field.value ?? ""}
                autoSize={{ minRows: 3, maxRows: 6 }}
                placeholder="Детали задачи"
              />
            )}
          />
        </Form.Item>

        <Form.Item
          label="Исполнитель"
          validateStatus={form.formState.errors.assignee_id ? "error" : undefined}
          help={form.formState.errors.assignee_id?.message}
        >
          <Controller
            control={form.control}
            name="assignee_id"
            render={({ field }) => (
              <Select
                value={field.value}
                onChange={field.onChange}
                placeholder="Выберите исполнителя"
                options={assigneeOptions.map((user) => ({
                  value: user.id,
                  label: user.position
                    ? `${getUserName(user)} · ${user.position}`
                    : getUserName(user),
                }))}
              />
            )}
          />
        </Form.Item>

        <Form.Item label="Срок">
          <Controller
            control={form.control}
            name="due_at"
            render={({ field }) => (
              <TaskDatePicker
                value={field.value ? dayjs(field.value) : null}
                onChange={(value) =>
                  field.onChange((value as Dayjs | null)?.toISOString() ?? null)
                }
              />
            )}
          />
        </Form.Item>

        <Form.Item label="Статус">
          <Controller
            control={form.control}
            name="status"
            render={({ field }) => (
              <Select
                value={field.value}
                onChange={field.onChange}
                options={taskStatuses.map((status) => ({
                  value: status.value,
                  label: status.label,
                }))}
              />
            )}
          />
        </Form.Item>
      </TaskModalForm>
    </Modal>
  );
}
