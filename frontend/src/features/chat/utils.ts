import type { Conversation, UserPreview } from "./types";

export function getUserName(user: UserPreview) {
  return `${user.first_name} ${user.last_name}`.trim();
}

export function getConversationTitle(conversation: Conversation) {
  if (conversation.type === "group") {
    return conversation.name ?? "Групповой чат";
  }

  return conversation.participant
    ? getUserName(conversation.participant)
    : "Личный чат";
}

export function getInitials(title: string) {
  return title
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

