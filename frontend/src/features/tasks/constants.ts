import type { TaskStatus } from "./types";

export const taskStatuses: Array<{
  value: TaskStatus;
  label: string;
}> = [
  { value: "new", label: "Новые" },
  { value: "in_progress", label: "В работе" },
  { value: "testing", label: "Тестирование" },
  { value: "done", label: "Готово" },
  { value: "canceled", label: "Отменены" },
];

export const taskStatusLabels: Record<TaskStatus, string> = {
  new: "Новая",
  in_progress: "В работе",
  testing: "Тестирование",
  done: "Готово",
  canceled: "Отменена",
};
