import { API_URL, apiRequest } from "@/lib/api";

import type { Conversation, Message, UserPreview } from "./types";

export function getCurrentUser() {
  return apiRequest<UserPreview>("/auth/me/");
}

export function getConversations() {
  return apiRequest<Conversation[]>("/messages/conversations/");
}

export function getContacts() {
  return apiRequest<UserPreview[]>("/messages/contacts/");
}

export function getConversationMessages(conversationId: number) {
  return apiRequest<Message[]>(`/messages/conversations/${conversationId}/`);
}

export function getMessagesWithUser(userId: number) {
  return apiRequest<Message[]>(`/messages/with/${userId}/`);
}

export function sendConversationMessage(conversationId: number, text: string) {
  return apiRequest<Message>(`/messages/conversations/${conversationId}/messages/`, {
    method: "POST",
    body: JSON.stringify({ text }),
  });
}

export function updateMessage(messageId: number, text: string) {
  return apiRequest<Message>(`/messages/${messageId}/`, {
    method: "PATCH",
    body: JSON.stringify({ text }),
  });
}

export function deleteMessage(messageId: number) {
  return apiRequest<Message>(`/messages/${messageId}/`, {
    method: "DELETE",
  });
}

export function forwardMessage(messageId: number, conversationIds: number[]) {
  return apiRequest<Message[]>(`/messages/${messageId}/forward/`, {
    method: "POST",
    body: JSON.stringify({ conversation_ids: conversationIds }),
  });
}

export async function uploadMessageAttachment(messageId: number, file: File) {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(
    `${API_URL}/messages/${messageId}/attachments/`,
    {
      method: "POST",
      credentials: "include",
      body: formData,
    },
  );

  if (!response.ok) {
    throw new Error("Не удалось загрузить файл");
  }

  return (await response.json()) as Message;
}

export function sendPrivateMessage(receiverId: number, text: string) {
  return apiRequest<Message>("/messages/", {
    method: "POST",
    body: JSON.stringify({
      receiver_id: receiverId,
      text,
    }),
  });
}

export function createGroupConversation(name: string, participantIds: number[]) {
  return apiRequest<Conversation>("/messages/conversations/group/", {
    method: "POST",
    body: JSON.stringify({
      name,
      participant_ids: participantIds,
    }),
  });
}

export function logout() {
  return apiRequest<{ message: string }>("/auth/logout", {
    method: "POST",
  });
}
