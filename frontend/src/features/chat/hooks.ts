"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

import {
  createGroupConversation,
  deleteMessage,
  forwardMessage,
  getContacts,
  getConversationMessages,
  getConversations,
  getCurrentUser,
  getMessagesWithUser,
  logout,
  sendConversationMessage,
  sendPrivateMessage,
  updateMessage,
  uploadMessageAttachment,
} from "./api";
import { EMPTY_CONTACTS, EMPTY_CONVERSATIONS } from "./constants";
import { getConversationTitle, getUserName } from "./utils";
import type { ActiveChat, Message } from "./types";

type PendingMessage = Message & {
  chat: ActiveChat;
  delivery_status: "sending" | "failed";
  retry_payload: {
    files: File[];
    text: string;
  };
};

export function useChatWorkspace() {
  const queryClient = useQueryClient();
  const router = useRouter();
  const [activeChat, setActiveChat] = useState<ActiveChat | null>(null);
  const [messageText, setMessageText] = useState("");
  const [messageFiles, setMessageFiles] = useState<File[]>([]);
  const [pendingMessages, setPendingMessages] = useState<PendingMessage[]>([]);
  const [isGroupModalOpen, setIsGroupModalOpen] = useState(false);
  const [groupName, setGroupName] = useState("");
  const [groupParticipantIds, setGroupParticipantIds] = useState<number[]>([]);

  const currentUserQuery = useQuery({
    queryKey: ["current-user"],
    queryFn: getCurrentUser,
  });

  const conversationsQuery = useQuery({
    queryKey: ["conversations"],
    queryFn: getConversations,
  });

  const contactsQuery = useQuery({
    queryKey: ["contacts"],
    queryFn: getContacts,
  });

  const conversations = conversationsQuery.data ?? EMPTY_CONVERSATIONS;
  const contacts = contactsQuery.data ?? EMPTY_CONTACTS;
  const currentUser = currentUserQuery.data ?? null;

  const activeConversation = useMemo(() => {
    if (activeChat?.kind !== "conversation") {
      return null;
    }

    return conversations.find((conversation) => conversation.id === activeChat.id) ?? null;
  }, [activeChat, conversations]);

  const activeContact = useMemo(() => {
    if (activeChat?.kind !== "contact") {
      return null;
    }

    return contacts.find((contact) => contact.id === activeChat.id) ?? null;
  }, [activeChat, contacts]);

  const messagesQuery = useQuery({
    queryKey: ["messages", activeChat],
    enabled: Boolean(activeChat),
    queryFn: () => {
      if (!activeChat) {
        return Promise.resolve([]);
      }

      if (activeChat.kind === "conversation") {
        return getConversationMessages(activeChat.id);
      }

      return getMessagesWithUser(activeChat.id);
    },
  });

  const sendMessageMutation = useMutation({
    mutationFn: async ({
      chat,
      files,
      text,
    }: {
      chat: ActiveChat;
      draftId: number;
      files: File[];
      text: string;
    }) => {
      if (!chat) {
        throw new Error("Chat is not selected");
      }

      let message;
      if (chat.kind === "conversation") {
        message = await sendConversationMessage(chat.id, text);
      } else {
        message = await sendPrivateMessage(chat.id, text);
      }

      for (const file of files) {
        message = await uploadMessageAttachment(message.id, file);
      }

      return message;
    },
    onSuccess: (message, variables) => {
      setPendingMessages((items) =>
        items.filter((item) => item.id !== variables.draftId),
      );
      queryClient.invalidateQueries({ queryKey: ["conversations"] });
      queryClient.invalidateQueries({ queryKey: ["messages"] });
      setActiveChat({ kind: "conversation", id: message.conversation_id });
    },
    onError: (_, variables) => {
      setPendingMessages((items) =>
        items.map((item) =>
          item.id === variables.draftId
            ? { ...item, delivery_status: "failed" }
            : item,
        ),
      );
    },
  });

  const createGroupMutation = useMutation({
    mutationFn: () => createGroupConversation(groupName, groupParticipantIds),
    onSuccess: (conversation) => {
      queryClient.invalidateQueries({ queryKey: ["conversations"] });
      setActiveChat({ kind: "conversation", id: conversation.id });
      setIsGroupModalOpen(false);
      setGroupName("");
      setGroupParticipantIds([]);
    },
  });

  const logoutMutation = useMutation({
    mutationFn: logout,
    onSuccess: () => {
      queryClient.clear();
      router.push("/auth");
    },
  });

  const updateMessageMutation = useMutation({
    mutationFn: ({ messageId, text }: { messageId: number; text: string }) =>
      updateMessage(messageId, text),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["conversations"] });
      queryClient.invalidateQueries({ queryKey: ["messages"] });
    },
  });

  const deleteMessageMutation = useMutation({
    mutationFn: deleteMessage,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["conversations"] });
      queryClient.invalidateQueries({ queryKey: ["messages"] });
    },
  });

  const forwardMessageMutation = useMutation({
    mutationFn: ({
      conversationIds,
      messageId,
    }: {
      conversationIds: number[];
      messageId: number;
    }) => forwardMessage(messageId, conversationIds),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["conversations"] });
      queryClient.invalidateQueries({ queryKey: ["messages"] });
    },
  });

  const serverMessages = messagesQuery.data ?? [];
  const messages = [
    ...serverMessages,
    ...pendingMessages.filter(
      (message) =>
        activeChat &&
        message.chat.kind === activeChat.kind &&
        message.chat.id === activeChat.id,
    ),
  ];
  const activeTitle =
    activeConversation
      ? getConversationTitle(activeConversation)
      : activeContact
        ? getUserName(activeContact)
        : "Выберите чат";

  const usedContactIds = new Set(
    conversations
      .filter((conversation) => conversation.type === "private" && conversation.participant)
      .map((conversation) => conversation.participant?.id),
  );
  const contactsWithoutConversation = contacts.filter(
    (contact) => !usedContactIds.has(contact.id),
  );

  const buildPendingMessage = (
    chat: ActiveChat,
    text: string,
    files: File[],
  ): PendingMessage | null => {
    if (!currentUser) {
      return null;
    }

    const draftId = -Date.now();
    return {
      id: draftId,
      conversation_id: chat.kind === "conversation" ? chat.id : 0,
      sender_id: currentUser.id,
      text,
      is_read: false,
      is_edited: false,
      is_deleted: false,
      created_at: new Date().toISOString(),
      sender: currentUser,
      attachments: files.map((file, index) => ({
        id: draftId - index - 1,
        message_id: draftId,
        file_url: URL.createObjectURL(file),
        file_name: file.name,
        content_type: file.type || "application/octet-stream",
        size: file.size,
      })),
      chat,
      delivery_status: "sending",
      retry_payload: { files, text },
    };
  };

  const sendDraft = (chat: ActiveChat, text: string, files: File[]) => {
    const pendingMessage = buildPendingMessage(chat, text, files);
    if (!pendingMessage) {
      return;
    }

    setPendingMessages((items) => [...items, pendingMessage]);
    sendMessageMutation.mutate({
      chat,
      draftId: pendingMessage.id,
      files,
      text,
    });
  };

  const handleSendMessage = () => {
    const text = messageText.trim();
    const files = messageFiles;
    if (!activeChat || (!text && files.length === 0)) {
      return;
    }

    setMessageText("");
    setMessageFiles([]);
    sendDraft(activeChat, text, files);
  };

  const retryMessage = (message: Message) => {
    if (!activeChat || !message.retry_payload) {
      return;
    }

    setPendingMessages((items) => items.filter((item) => item.id !== message.id));
    sendDraft(activeChat, message.retry_payload.text, message.retry_payload.files);
  };

  return {
    activeChat,
    activeContact,
    activeConversation,
    activeTitle,
    contacts,
    contactsQuery,
    contactsWithoutConversation,
    conversations,
    conversationsQuery,
    createGroupMutation,
    currentUser,
    deleteMessageMutation,
    forwardMessageMutation,
    groupName,
    groupParticipantIds,
    handleSendMessage,
    isGroupModalOpen,
    logoutMutation,
    messageText,
    messageFiles,
    messages,
    retryMessage,
    sendMessageMutation,
    setActiveChat,
    setGroupName,
    setGroupParticipantIds,
    setIsGroupModalOpen,
    setMessageText,
    setMessageFiles,
    updateMessageMutation,
  };
}
