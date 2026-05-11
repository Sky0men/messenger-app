"use client";

import { PlusOutlined, SearchOutlined, TeamOutlined } from "@ant-design/icons";
import type { UseQueryResult } from "@tanstack/react-query";
import { Avatar, Button, List, Typography } from "antd";

import { UserAvatar } from "@/features/users/UserIdentity";
import { getAssetUrl } from "@/lib/api";

import { getConversationTitle, getInitials, getUserName } from "../utils";
import type { ActiveChat, Conversation, Message, UserPreview } from "../types";
import {
  ChatListItem,
  Head,
  Search,
  Section,
  SectionTitle,
  Sidebar,
  Unread,
} from "./ChatSidebar.styles";

type ChatSidebarProps = {
  activeChat: ActiveChat | null;
  contactsQuery: UseQueryResult<UserPreview[], Error>;
  contactsWithoutConversation: UserPreview[];
  conversations: Conversation[];
  conversationsQuery: UseQueryResult<Conversation[], Error>;
  onCreateGroup: () => void;
  onSelectChat: (chat: ActiveChat) => void;
};

function getPrivateParticipant(conversation: Conversation) {
  return conversation.type === "private" ? conversation.participant : null;
}

function getLastMessagePreview(message?: Message | null) {
  if (!message) {
    return "Нет сообщений";
  }

  if (message.is_deleted) {
    return "Сообщение удалено";
  }

  if (message.text) {
    return message.text;
  }

  const firstAttachment = message.attachments[0];
  if (!firstAttachment) {
    return "Нет сообщений";
  }

  if (firstAttachment.content_type.startsWith("image/")) {
    return "Пользователь отправил изображение";
  }

  if (firstAttachment.content_type.startsWith("video/")) {
    return "Пользователь отправил видео";
  }

  if (firstAttachment.content_type.startsWith("audio/")) {
    return "Пользователь отправил аудио";
  }

  return "Пользователь отправил файл";
}

export function ChatSidebar({
  activeChat,
  contactsQuery,
  contactsWithoutConversation,
  conversations,
  conversationsQuery,
  onCreateGroup,
  onSelectChat,
}: ChatSidebarProps) {
  const privateConversations = conversations.filter(
    (conversation) => conversation.type === "private",
  );
  const groupConversations = conversations.filter(
    (conversation) => conversation.type === "group",
  );

  const renderConversation = (conversation: Conversation) => {
    const title = getConversationTitle(conversation);
    const participant = getPrivateParticipant(conversation);

    return (
      <ChatListItem
        $active={
          activeChat?.kind === "conversation" &&
          activeChat.id === conversation.id
        }
        onClick={() =>
          onSelectChat({ kind: "conversation", id: conversation.id })
        }
      >
        <List.Item.Meta
          avatar={
            conversation.type === "group" ? (
              <Avatar icon={<TeamOutlined />} />
            ) : (
              <Avatar src={getAssetUrl(participant?.avatar_url)}>
                {getInitials(title)}
              </Avatar>
            )
          }
          title={title}
          description={getLastMessagePreview(conversation.last_message)}
        />
        {conversation.unread_count > 0 && (
          <Unread>{conversation.unread_count}</Unread>
        )}
      </ChatListItem>
    );
  };

  return (
    <Sidebar>
      <Head>
        <Typography.Title level={2}>Чаты</Typography.Title>
        <Button type="primary" icon={<PlusOutlined />} onClick={onCreateGroup}>
          Группа
        </Button>
      </Head>

      <Search
        prefix={<SearchOutlined />}
        placeholder="Найти чат или пользователя"
      />

      <Section>
        <SectionTitle>Личные чаты</SectionTitle>
        <List
          loading={conversationsQuery.isLoading}
          dataSource={privateConversations}
          locale={{ emptyText: "Личных чатов пока нет" }}
          renderItem={renderConversation}
        />
      </Section>

      <Section>
        <SectionTitle>Групповые чаты</SectionTitle>
        <List
          loading={conversationsQuery.isLoading}
          dataSource={groupConversations}
          locale={{ emptyText: "Групповых чатов пока нет" }}
          renderItem={renderConversation}
        />
      </Section>

      <Section>
        <SectionTitle>Пользователи</SectionTitle>
        <List
          loading={contactsQuery.isLoading}
          dataSource={contactsWithoutConversation}
          locale={{ emptyText: "Все пользователи уже в диалогах" }}
          renderItem={(contact) => (
            <ChatListItem
              $active={activeChat?.kind === "contact" && activeChat.id === contact.id}
              onClick={() => onSelectChat({ kind: "contact", id: contact.id })}
            >
              <List.Item.Meta
                avatar={<UserAvatar user={contact} />}
                title={getUserName(contact)}
                description={contact.position || "Должность не указана"}
              />
            </ChatListItem>
          )}
        />
      </Section>
    </Sidebar>
  );
}
