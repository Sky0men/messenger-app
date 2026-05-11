"use client";

import { Card } from "antd";
import styled, { css } from "styled-components";

export const MessagesCard = styled(Card)`
  min-height: 0;
  height: 100%;
  overflow: hidden;
  border-radius: 8px;

  .ant-card-body {
    min-height: 0;
    height: 100%;
    overflow-y: auto;
  }
`;

export const MessageStack = styled.div`
  display: grid;
  gap: 14px;
`;

export const MessageItem = styled.div<{ $own?: boolean }>`
  display: grid;
  grid-template-columns: 36px minmax(0, 1fr);
  gap: 10px;
  align-items: start;
  justify-items: start;

  ${({ $own }) =>
    $own &&
    css`
      grid-template-columns: minmax(0, 1fr) 36px;
      justify-items: end;

      .ant-avatar {
        grid-column: 2;
        grid-row: 1;
      }
    `}
`;

export const MessageContent = styled.div<{ $own?: boolean }>`
  display: grid;
  justify-items: start;
  max-width: min(620px, 100%);

  ${({ $own }) =>
    $own &&
    css`
      grid-column: 1;
      grid-row: 1;
      justify-items: end;
    `}
`;

export const MessageHeader = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 8px;
`;

export const MessageMeta = styled.div<{ $own?: boolean }>`
  margin-bottom: 4px;
  color: #6b7280;
  font-size: 12px;

  ${({ $own }) =>
    $own &&
    css`
      text-align: right;
    `}
`;

export const MessageBubble = styled.div<{ $own?: boolean }>`
  width: fit-content;
  max-width: 100%;
  padding: 12px 14px;
  border-radius: 8px;
  background: #f3f4f6;
  color: #111827;
  font-size: 16px;
  line-height: 1.55;
  overflow-wrap: anywhere;

  ${({ $own }) =>
    $own &&
    css`
      background: #1677ff;
      color: #ffffff;
    `}
`;

export const AttachmentList = styled.div`
  display: grid;
  gap: 8px;
  margin-top: 8px;
`;

export const AttachmentLink = styled.a`
  display: grid;
  grid-template-columns: 36px minmax(0, 1fr);
  align-items: center;
  gap: 10px;
  max-width: 320px;
  padding: 10px 12px;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.85);
  color: #1677ff;
  text-decoration: none;

  &:hover {
    color: #0958d9;
  }
`;

export const AttachmentIcon = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: 8px;
  background: #eef4ff;
  color: #1677ff;
  font-size: 18px;
`;

export const AttachmentInfo = styled.span`
  min-width: 0;
`;

export const AttachmentName = styled.span`
  display: block;
  overflow: hidden;
  color: #111827;
  font-size: 14px;
  font-weight: 700;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const AttachmentMeta = styled.span`
  display: block;
  margin-top: 2px;
  color: #6b7280;
  font-size: 12px;
`;

export const AttachmentMedia = styled.div`
  max-width: min(360px, 100%);

  img,
  video {
    display: block;
    max-width: 100%;
    max-height: 260px;
    border-radius: 8px;
    object-fit: contain;
  }

  audio {
    width: min(320px, 100%);
  }
`;

export const DeletedText = styled.span`
  color: #9ca3af;
  font-style: italic;
`;

export const ReadStatus = styled.div`
  margin-top: 4px;
  color: #9ca3af;
  font-size: 11px;
  text-align: right;
`;

export const DeliveryStatus = styled.div<{ $failed?: boolean }>`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin-top: 4px;
  color: ${({ $failed }) => ($failed ? "#ff4d4f" : "#9ca3af")};
  font-size: 11px;
`;

export const MessageTextLink = styled.a`
  color: inherit;
  font-weight: 700;
  text-decoration: underline;
  text-underline-offset: 2px;
`;
