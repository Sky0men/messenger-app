import {
  CheckSquareOutlined,
  FileTextOutlined,
  MessageOutlined,
  UserOutlined,
} from "@ant-design/icons";

import type { Conversation, UserPreview } from "./types";

export const navItems = [
  {
    key: "chats",
    icon: <MessageOutlined />,
    label: "Чаты",
  },
  {
    key: "tasks",
    icon: <CheckSquareOutlined />,
    label: "Задачи",
  },
  {
    key: "docs",
    icon: <FileTextOutlined />,
    label: "Документация",
  },
  {
    key: "profile",
    icon: <UserOutlined />,
    label: "Профиль",
  },
];

export const EMPTY_CONVERSATIONS: Conversation[] = [];
export const EMPTY_CONTACTS: UserPreview[] = [];
