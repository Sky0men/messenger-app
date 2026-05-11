"use client";

import {
  DeleteOutlined,
  EditOutlined,
  FileOutlined,
  MoreOutlined,
  ShareAltOutlined,
} from "@ant-design/icons";
import { Button, Dropdown, Empty, Input, Modal, Select } from "antd";
import { useLayoutEffect, useRef, useState } from "react";

import { UserAvatar } from "@/features/users/UserIdentity";
import { getAssetUrl } from "@/lib/api";

import { getConversationTitle, getUserName } from "../utils";
import type { ActiveChat, Conversation, Message, MessageAttachment, UserPreview } from "../types";
import {
  AttachmentIcon,
  AttachmentInfo,
  AttachmentLink,
  AttachmentList,
  AttachmentMedia,
  AttachmentMeta,
  AttachmentName,
  DeletedText,
  DeliveryStatus,
  MessageBubble,
  MessageContent,
  MessageHeader,
  MessageItem,
  MessageMeta,
  MessageTextLink,
  MessagesCard,
  MessageStack,
  ReadStatus,
} from "./MessageList.styles";

type MessageListProps = {
  activeChat: ActiveChat | null;
  conversations: Conversation[];
  currentUser: UserPreview | null;
  messages: Message[];
  onDeleteMessage: (messageId: number) => void;
  onEditMessage: (messageId: number, text: string) => void;
  onForwardMessage: (messageId: number, conversationIds: number[]) => void;
  onOpenTask: (taskId: number) => void;
  onRetryMessage: (message: Message) => void;
};

const urlPattern = /(https?:\/\/[^\s]+|\/app\?section=tasks&taskId=\d+)/g;

function formatFileSize(size: number) {
  if (size < 1024) {
    return `${size} Б`;
  }

  if (size < 1024 * 1024) {
    return `${(size / 1024).toFixed(1)} КБ`;
  }

  return `${(size / 1024 / 1024).toFixed(1)} МБ`;
}

function getTaskIdFromUrl(value: string) {
  try {
    const url = value.startsWith("http")
      ? new URL(value)
      : new URL(value, window.location.origin);
    const taskId = Number(url.searchParams.get("taskId"));
    if (url.pathname === "/app" && url.searchParams.get("section") === "tasks" && taskId > 0) {
      return taskId;
    }
  } catch {
    return null;
  }

  return null;
}

function renderMessageText(text: string, onOpenTask: (taskId: number) => void) {
  const parts = text.split(urlPattern);

  return parts.map((part, index) => {
    if (!part.match(urlPattern)) {
      return <span key={`${part}-${index}`}>{part}</span>;
    }

    const taskId = getTaskIdFromUrl(part);
    return (
      <MessageTextLink
        key={`${part}-${index}`}
        href={part}
        onClick={(event) => {
          if (!taskId) {
            return;
          }

          event.preventDefault();
          onOpenTask(taskId);
        }}
      >
        {taskId ? `Открыть задачу TASK-${taskId}` : part}
      </MessageTextLink>
    );
  });
}

function renderAttachment(attachment: MessageAttachment) {
  const url = getAssetUrl(attachment.file_url);
  if (!url) {
    return null;
  }

  if (attachment.content_type.startsWith("image/")) {
    return (
      <AttachmentMedia key={attachment.id}>
        <a href={url} target="_blank" rel="noreferrer">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={url} alt={attachment.file_name} />
        </a>
      </AttachmentMedia>
    );
  }

  if (attachment.content_type.startsWith("video/")) {
    return (
      <AttachmentMedia key={attachment.id}>
        <video src={url} controls />
      </AttachmentMedia>
    );
  }

  if (attachment.content_type.startsWith("audio/")) {
    return (
      <AttachmentMedia key={attachment.id}>
        <audio src={url} controls />
      </AttachmentMedia>
    );
  }

  return (
    <AttachmentLink key={attachment.id} href={url} target="_blank" rel="noreferrer">
      <AttachmentIcon>
        <FileOutlined />
      </AttachmentIcon>
      <AttachmentInfo>
        <AttachmentName>{attachment.file_name}</AttachmentName>
        <AttachmentMeta>{formatFileSize(attachment.size)}</AttachmentMeta>
      </AttachmentInfo>
    </AttachmentLink>
  );
}

export function MessageList({
  activeChat,
  conversations,
  currentUser,
  messages,
  onDeleteMessage,
  onEditMessage,
  onForwardMessage,
  onOpenTask,
  onRetryMessage,
}: MessageListProps) {
  const [editingMessage, setEditingMessage] = useState<Message | null>(null);
  const [editingText, setEditingText] = useState("");
  const [forwardingMessage, setForwardingMessage] = useState<Message | null>(null);
  const [forwardConversationIds, setForwardConversationIds] = useState<number[]>([]);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const activeChatKey = activeChat ? `${activeChat.kind}:${activeChat.id}` : null;

  useLayoutEffect(() => {
    if (!activeChatKey || messages.length === 0) {
      return;
    }

    bottomRef.current?.scrollIntoView({ block: "end", behavior: "auto" });
  }, [activeChatKey, messages.length]);

  return (
    <MessagesCard>
      {!activeChat ? (
        <Empty description="Выберите чат, чтобы начать общение" />
      ) : messages.length === 0 ? (
        <Empty description="Сообщений пока нет" />
      ) : (
        <MessageStack>
          {messages.map((message) => {
            const isOwnMessage = message.sender_id === currentUser?.id;

            return (
              <MessageItem $own={isOwnMessage} key={message.id}>
                <UserAvatar user={message.sender} />
                <MessageContent $own={isOwnMessage}>
                  <MessageHeader>
                    <MessageMeta $own={isOwnMessage}>
                      {isOwnMessage ? "Вы" : getUserName(message.sender)}
                      {!isOwnMessage && message.sender.position
                        ? ` · ${message.sender.position}`
                        : ""}
                      {message.forwarded_from_sender
                        ? ` · переслано от ${getUserName(message.forwarded_from_sender)}`
                        : message.forwarded_from_message_id
                          ? " · переслано"
                          : ""}
                      {message.is_edited && !message.is_deleted ? " · изменено" : ""}
                    </MessageMeta>
                    {!message.is_deleted && !message.delivery_status && (
                      <Dropdown
                        trigger={["click"]}
                        menu={{
                          items: [
                            ...(isOwnMessage
                              ? [
                                  {
                                    key: "edit",
                                    icon: <EditOutlined />,
                                    label: "Редактировать",
                                  },
                                  {
                                    key: "delete",
                                    icon: <DeleteOutlined />,
                                    danger: true,
                                    label: "Удалить",
                                  },
                                ]
                              : []),
                            {
                              key: "forward",
                              icon: <ShareAltOutlined />,
                              label: "Переслать",
                            },
                          ],
                          onClick: ({ key }) => {
                            if (key === "edit") {
                              setEditingMessage(message);
                              setEditingText(message.text);
                            }
                            if (key === "delete") {
                              onDeleteMessage(message.id);
                            }
                            if (key === "forward") {
                              setForwardingMessage(message);
                              setForwardConversationIds([]);
                            }
                          },
                        }}
                      >
                        <Button size="small" type="text" icon={<MoreOutlined />} />
                      </Dropdown>
                    )}
                  </MessageHeader>
                  <MessageBubble $own={isOwnMessage}>
                    {message.is_deleted ? (
                      <DeletedText>Сообщение удалено</DeletedText>
                    ) : (
                      <>
                        {message.text && (
                          <div>{renderMessageText(message.text, onOpenTask)}</div>
                        )}
                        {message.attachments.length > 0 && (
                          <AttachmentList>
                            {message.attachments.map(renderAttachment)}
                          </AttachmentList>
                        )}
                      </>
                    )}
                  </MessageBubble>
                  {isOwnMessage && !message.is_deleted && (
                    message.delivery_status ? (
                      <DeliveryStatus $failed={message.delivery_status === "failed"}>
                        {message.delivery_status === "failed" ? "Не отправлено" : "Отправляется"}
                        {message.delivery_status === "failed" && (
                          <Button
                            danger
                            size="small"
                            type="link"
                            onClick={() => onRetryMessage(message)}
                          >
                            Повторить
                          </Button>
                        )}
                      </DeliveryStatus>
                    ) : (
                      <ReadStatus>
                        {message.is_read ? "Прочитано" : "Отправлено"}
                      </ReadStatus>
                    )
                  )}
                </MessageContent>
              </MessageItem>
            );
          })}
          <div ref={bottomRef} />
        </MessageStack>
      )}

      <Modal
        title="Редактировать сообщение"
        open={Boolean(editingMessage)}
        okText="Сохранить"
        cancelText="Отмена"
        onOk={() => {
          if (editingMessage && editingText.trim()) {
            onEditMessage(editingMessage.id, editingText.trim());
            setEditingMessage(null);
          }
        }}
        onCancel={() => setEditingMessage(null)}
      >
        <Input.TextArea
          value={editingText}
          onChange={(event) => setEditingText(event.target.value)}
          autoSize={{ minRows: 3, maxRows: 6 }}
        />
      </Modal>

      <Modal
        title="Переслать сообщение"
        open={Boolean(forwardingMessage)}
        okText="Переслать"
        cancelText="Отмена"
        okButtonProps={{ disabled: forwardConversationIds.length === 0 }}
        onOk={() => {
          if (forwardingMessage) {
            onForwardMessage(forwardingMessage.id, forwardConversationIds);
            setForwardingMessage(null);
          }
        }}
        onCancel={() => setForwardingMessage(null)}
      >
        <Select
          mode="multiple"
          style={{ width: "100%" }}
          value={forwardConversationIds}
          onChange={setForwardConversationIds}
          placeholder="Выберите чаты"
          options={conversations.map((conversation) => ({
            value: conversation.id,
            label: getConversationTitle(conversation),
          }))}
        />
      </Modal>
    </MessagesCard>
  );
}
