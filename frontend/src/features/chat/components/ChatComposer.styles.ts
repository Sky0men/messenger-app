"use client";

import styled from "styled-components";

export const Composer = styled.div`
  display: grid;
  grid-template-columns: 40px 40px minmax(0, 1fr) 44px;
  gap: 10px;
  margin-top: 14px;
  flex: none;
`;

export const FileChips = styled.div`
  grid-column: 1 / -1;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
`;

export const FileChip = styled.button`
  max-width: 220px;
  border: 1px solid rgba(15, 23, 42, 0.12);
  border-radius: 8px;
  background: #ffffff;
  color: #374151;
  cursor: pointer;
  font: inherit;
  padding: 6px 10px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const EmojiGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(8, 32px);
  gap: 4px;
`;

export const EmojiButton = styled.button`
  border: 0;
  border-radius: 6px;
  background: transparent;
  cursor: pointer;
  font-size: 20px;
  line-height: 32px;

  &:hover {
    background: #eef4ff;
  }
`;
