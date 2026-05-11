"use client";

import { useState } from "react";

import { AppHeader } from "@/features/chat/components/AppHeader";
import { ChatPanel } from "@/features/chat/components/ChatPanel";
import { ChatSidebar } from "@/features/chat/components/ChatSidebar";
import { GroupModal } from "@/features/chat/components/GroupModal";
import { useChatWorkspace } from "@/features/chat/hooks";
import { DocsView } from "@/features/docs/DocsView";
import { ProfileView } from "@/features/profile/components/ProfileView";
import { useWorkspaceRealtime } from "@/features/realtime/useWorkspaceRealtime";
import { TaskBoard } from "@/features/tasks/components/TaskBoard";
import { CreateTaskModal } from "@/features/tasks/components/CreateTaskModal";
import { TaskDetailsDrawer } from "@/features/tasks/components/TaskDetailsDrawer";
import { useTasksWorkspace } from "@/features/tasks/hooks";
import {
  DocsWorkspaceContent,
  Workspace,
  WorkspaceChat,
  WorkspaceContent,
} from "./AppPage.styles";

type WorkspaceSection = "chats" | "tasks" | "docs" | "profile";

function getInitialWorkspaceState() {
  if (typeof window === "undefined") {
    return {
      section: "chats" as WorkspaceSection,
      taskId: null,
      docId: null,
    };
  }

  const params = new URLSearchParams(window.location.search);
  const taskId = Number(params.get("taskId"));
  const docId = Number(params.get("docId"));
  const hasTaskLink =
    params.get("section") === "tasks" && Number.isInteger(taskId) && taskId > 0;
  const hasDocLink =
    params.get("section") === "docs" && Number.isInteger(docId) && docId > 0;

  return {
    section: hasTaskLink
      ? ("tasks" as WorkspaceSection)
      : hasDocLink
        ? ("docs" as WorkspaceSection)
        : ("chats" as WorkspaceSection),
    taskId: hasTaskLink ? taskId : null,
    docId: hasDocLink ? docId : null,
  };
}

export default function AppPage() {
  const [initialState] = useState(getInitialWorkspaceState);
  const [section, setSection] = useState<WorkspaceSection>(initialState.section);
  const chat = useChatWorkspace();
  const tasks = useTasksWorkspace(initialState.taskId);
  useWorkspaceRealtime(chat.currentUser?.id);

  const openTask = (taskId: number) => {
    setSection("tasks");
    tasks.setSelectedTaskId(taskId);
    window.history.replaceState(
      null,
      "",
      `/app?section=tasks&taskId=${taskId}`,
    );
  };

  const selectDoc = (docId: number | null) => {
    window.history.replaceState(
      null,
      "",
      docId ? `/app?section=docs&docId=${docId}` : "/app?section=docs",
    );
  };

  return (
    <Workspace>
      <AppHeader
        currentUser={chat.currentUser}
        logoutMutation={chat.logoutMutation}
        selectedSection={section}
        onSelectSection={(nextSection) => setSection(nextSection as WorkspaceSection)}
      />

      {section === "chats" && (
        <WorkspaceChat $dialogOpen={Boolean(chat.activeChat)}>
          <ChatSidebar
            activeChat={chat.activeChat}
            contactsQuery={chat.contactsQuery}
            contactsWithoutConversation={chat.contactsWithoutConversation}
            conversations={chat.conversations}
            conversationsQuery={chat.conversationsQuery}
            onCreateGroup={() => chat.setIsGroupModalOpen(true)}
            onSelectChat={chat.setActiveChat}
          />

          <ChatPanel
            activeChat={chat.activeChat}
            activeConversation={chat.activeConversation}
            activeTitle={chat.activeTitle}
            conversations={chat.conversations}
            currentUser={chat.currentUser}
            isSending={chat.sendMessageMutation.isPending}
            messageFiles={chat.messageFiles}
            messageText={chat.messageText}
            messages={chat.messages}
            onChangeMessageFiles={chat.setMessageFiles}
            onChangeMessageText={chat.setMessageText}
            onDeleteMessage={(messageId) => chat.deleteMessageMutation.mutate(messageId)}
            onEditMessage={(messageId, text) =>
              chat.updateMessageMutation.mutate({ messageId, text })
            }
            onForwardMessage={(messageId, conversationIds) =>
              chat.forwardMessageMutation.mutate({ conversationIds, messageId })
            }
            onOpenTask={openTask}
            onRetryMessage={chat.retryMessage}
            onSendMessage={chat.handleSendMessage}
            onBack={() => chat.setActiveChat(null)}
          />
        </WorkspaceChat>
      )}

      {section === "tasks" && (
        <WorkspaceContent>
          <TaskBoard
            deleteTaskMutation={tasks.deleteTaskMutation}
            onCreateTask={() => tasks.setIsCreateModalOpen(true)}
            onSelectTask={tasks.setSelectedTaskId}
            tasksByStatus={tasks.tasksByStatus}
            tasksQuery={tasks.tasksQuery}
          />
        </WorkspaceContent>
      )}

      {section === "docs" && (
        <DocsWorkspaceContent>
          <DocsView initialDocId={initialState.docId} onSelectDoc={selectDoc} />
        </DocsWorkspaceContent>
      )}

      {section === "profile" && <ProfileView />}

      <GroupModal
        contacts={chat.contacts}
        createGroupMutation={chat.createGroupMutation}
        groupName={chat.groupName}
        groupParticipantIds={chat.groupParticipantIds}
        isOpen={chat.isGroupModalOpen}
        onChangeGroupName={chat.setGroupName}
        onChangeParticipantIds={chat.setGroupParticipantIds}
        onClose={() => chat.setIsGroupModalOpen(false)}
      />

      <CreateTaskModal
        assigneeOptions={tasks.assigneeOptions}
        createTaskMutation={tasks.createTaskMutation}
        isOpen={tasks.isCreateModalOpen}
        onClose={() => tasks.setIsCreateModalOpen(false)}
      />

      <TaskDetailsDrawer
        assigneeOptions={tasks.assigneeOptions}
        commentText={tasks.commentText}
        comments={tasks.comments}
        commentsQuery={tasks.commentsQuery}
        createCommentMutation={tasks.createCommentMutation}
        currentUserId={tasks.currentUser?.id}
        deleteCommentMutation={tasks.deleteCommentMutation}
        onChangeCommentText={tasks.setCommentText}
        onClose={() => tasks.setSelectedTaskId(null)}
        onCreateComment={tasks.handleCreateComment}
        open={tasks.selectedTaskId !== null}
        task={tasks.selectedTask}
        updateCommentMutation={tasks.updateCommentMutation}
        updateStatusMutation={tasks.updateStatusMutation}
        updateTaskMutation={tasks.updateTaskMutation}
      />
    </Workspace>
  );
}
