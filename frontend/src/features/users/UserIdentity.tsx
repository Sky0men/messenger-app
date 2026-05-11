"use client";

import { UserOutlined } from "@ant-design/icons";
import { Avatar, Typography } from "antd";
import styled from "styled-components";

import type { UserPreview } from "@/features/chat/types";
import { getInitials, getUserName } from "@/features/chat/utils";
import { getAssetUrl } from "@/lib/api";

const Identity = styled.div`
  display: inline-grid;
  grid-template-columns: auto minmax(0, 1fr);
  align-items: center;
  gap: 8px;
  min-width: 0;
`;

const Text = styled.div`
  min-width: 0;
`;

const Name = styled(Typography.Text)`
  display: block;
  max-width: 100%;
  color: #111827;
  font-weight: 600;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const Meta = styled(Typography.Text)`
  display: block;
  max-width: 100%;
  font-size: 12px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

type UserAvatarProps = {
  size?: number;
  user?: UserPreview | null;
};

type UserIdentityProps = UserAvatarProps & {
  showMeta?: boolean;
};

export function UserAvatar({ size = 32, user }: UserAvatarProps) {
  const name = user ? getUserName(user) : "";

  return (
    <Avatar
      size={size}
      icon={!user ? <UserOutlined /> : undefined}
      src={getAssetUrl(user?.avatar_url)}
    >
      {user ? getInitials(name) : null}
    </Avatar>
  );
}

export function UserIdentity({ showMeta = true, size, user }: UserIdentityProps) {
  if (!user) {
    return null;
  }

  return (
    <Identity>
      <UserAvatar size={size} user={user} />
      <Text>
        <Name>{getUserName(user)}</Name>
        {showMeta && user.position && (
          <Meta type="secondary">{user.position}</Meta>
        )}
      </Text>
    </Identity>
  );
}
