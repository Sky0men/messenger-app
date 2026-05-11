"use client";

import { LeftOutlined } from "@ant-design/icons";
import { Typography } from "antd";

import type { ActiveChat, Conversation, Message, UserPreview } from "../types";
import { ChatComposer } from "./ChatComposer";
import { BackButton, Head, Panel } from "./ChatPanel.styles";
import { MessageList } from "./MessageList";

type ChatPanelProps = {
  activeChat: ActiveChat | null;
  activeConversation: Conversation | null;
  activeTitle: string;
  conversations: Conversation[];
  currentUser: UserPreview | null;
  isSending: boolean;
  messageFiles: File[];
  messageText: string;
  onChangeMessageFiles: (files: File[]) => void;
  messages: Message[];
  onDeleteMessage: (messageId: number) => void;
  onEditMessage: (messageId: number, text: string) => void;
  onForwardMessage: (messageId: number, conversationIds: number[]) => void;
  onOpenTask: (taskId: number) => void;
  onRetryMessage: (message: Message) => void;
  onBack: () => void;
  onChangeMessageText: (value: string) => void;
  onSendMessage: () => void;
};

export function ChatPanel({
  activeChat,
  activeConversation,
  activeTitle,
  conversations,
  currentUser,
  isSending,
  messageFiles,
  messageText,
  messages,
  onChangeMessageFiles,
  onChangeMessageText,
  onDeleteMessage,
  onEditMessage,
  onForwardMessage,
  onOpenTask,
  onRetryMessage,
  onBack,
  onSendMessage,
}: ChatPanelProps) {
  return (
    <Panel>
      <Head>
        <BackButton
          type="text"
          icon={<LeftOutlined />}
          title="Вернуться к чатам"
          onClick={onBack}
        />
        <div>
          <Typography.Title level={1}>{activeTitle}</Typography.Title>
          <Typography.Text type="secondary">
            {activeConversation?.type === "group"
              ? `${activeConversation.participants.length + 1} участников`
              : activeChat
                ? "Личный диалог"
                : "Слева выберите диалог или пользователя"}
          </Typography.Text>
        </div>
      </Head>

      <MessageList
        activeChat={activeChat}
        conversations={conversations}
        currentUser={currentUser}
        messages={messages}
        onDeleteMessage={onDeleteMessage}
        onEditMessage={onEditMessage}
        onForwardMessage={onForwardMessage}
        onOpenTask={onOpenTask}
        onRetryMessage={onRetryMessage}
      />

      <ChatComposer
        activeChat={activeChat}
        isSending={isSending}
        messageFiles={messageFiles}
        messageText={messageText}
        onChangeMessageFiles={onChangeMessageFiles}
        onChangeMessageText={onChangeMessageText}
        onSendMessage={onSendMessage}
      />
    </Panel>
  );
}
