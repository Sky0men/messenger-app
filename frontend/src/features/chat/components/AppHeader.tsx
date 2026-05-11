"use client";

import { LogoutOutlined, SearchOutlined } from "@ant-design/icons";
import type { UseMutationResult } from "@tanstack/react-query";
import { Button } from "antd";

import { UserAvatar } from "@/features/users/UserIdentity";

import { navItems } from "../constants";
import type { UserPreview } from "../types";
import { Actions, Brand, Header, Navigation, Search } from "./AppHeader.styles";

type AppHeaderProps = {
  currentUser: UserPreview | null;
  logoutMutation: UseMutationResult<{ message: string }, Error, void, unknown>;
  selectedSection: string;
  onSelectSection: (section: string) => void;
};

export function AppHeader({
  currentUser,
  logoutMutation,
  onSelectSection,
  selectedSection,
}: AppHeaderProps) {
  return (
    <Header>
      <Brand>Messenger App</Brand>
      <Navigation
        disabledOverflow
        mode="horizontal"
        selectedKeys={[selectedSection]}
        items={navItems}
        onClick={({ key }) => onSelectSection(key)}
      />
      <Actions>
        <Search prefix={<SearchOutlined />} placeholder="Поиск" />
        <Button
          icon={<LogoutOutlined />}
          loading={logoutMutation.isPending}
          onClick={() => logoutMutation.mutate()}
        >
          Выйти
        </Button>
        <UserAvatar user={currentUser} />
      </Actions>
    </Header>
  );
}
