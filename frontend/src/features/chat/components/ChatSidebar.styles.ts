"use client";

import { Input, List } from "antd";
import styled, { css } from "styled-components";

export const Sidebar = styled.aside`
  min-width: 0;
  min-height: 0;
  height: 100%;
  overflow-y: auto;
  border-right: 1px solid rgba(15, 23, 42, 0.08);
  background: #ffffff;
  padding: 20px 16px;

  @media (max-width: 860px) {
    height: 100%;
    max-height: none;
    border-right: 0;
    border-bottom: 0;
  }
`;

export const Head = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 14px;

  h2.ant-typography {
    margin: 0;
    font-size: 24px;
  }
`;

export const Search = styled(Input)`
  margin-bottom: 20px;
`;

export const Section = styled.div`
  display: grid;
  gap: 8px;
  margin-bottom: 22px;
`;

export const SectionTitle = styled.div`
  color: #6b7280;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0;
  text-transform: uppercase;
`;

export const ChatListItem = styled(List.Item)<{ $active?: boolean }>`
  cursor: pointer;
  border-radius: 8px;
  padding: 10px !important;
  border-block-end: 0 !important;

  &:hover {
    background: #eef4ff;
  }

  ${({ $active }) =>
    $active &&
    css`
      background: #eef4ff;
    `}

  .ant-list-item-meta {
    min-width: 0;
  }

  .ant-list-item-meta-title {
    margin: 0;
  }

  .ant-list-item-meta-description {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
`;

export const Unread = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 22px;
  height: 22px;
  padding: 0 7px;
  border-radius: 999px;
  background: #1677ff;
  color: #ffffff;
  font-size: 12px;
`;
