import { API_URL, apiRequest } from "@/lib/api";

import type {
  DocAttachment,
  DocPage,
  DocPageCreatePayload,
  DocPageUpdatePayload,
} from "./types";

export function getDocPages() {
  return apiRequest<DocPage[]>("/docs/");
}

export function createDocPage(payload: DocPageCreatePayload) {
  return apiRequest<DocPage>("/docs/", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateDocPage(pageId: number, payload: DocPageUpdatePayload) {
  return apiRequest<DocPage>(`/docs/${pageId}/`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export function deleteDocPage(pageId: number) {
  return apiRequest<void>(`/docs/${pageId}/`, {
    method: "DELETE",
  });
}

export async function uploadDocAttachment(pageId: number, file: File) {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(`${API_URL}/docs/${pageId}/attachments/`, {
    method: "POST",
    credentials: "include",
    body: formData,
  });

  if (!response.ok) {
    throw new Error("Не удалось загрузить файл");
  }

  return (await response.json()) as DocAttachment;
}

export function deleteDocAttachment(pageId: number, attachmentId: number) {
  return apiRequest<void>(`/docs/${pageId}/attachments/${attachmentId}/`, {
    method: "DELETE",
  });
}
