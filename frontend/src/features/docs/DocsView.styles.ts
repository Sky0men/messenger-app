"use client";

import { Button } from "antd";
import styled from "styled-components";

export const DocsShell = styled.section<{ $hasDoc?: boolean; $mobileListOpen?: boolean }>`
  display: grid;
  grid-template-columns: 300px minmax(0, 1fr);
  height: 100%;
  min-height: 0;
  overflow: hidden;
  border: 1px solid rgba(15, 23, 42, 0.08);
  border-radius: 8px;
  background: #ffffff;

  @media (max-width: 900px) {
    grid-template-columns: 1fr;
    grid-template-rows: minmax(0, 1fr);

    > aside {
      display: ${({ $mobileListOpen }) => ($mobileListOpen ? "grid" : "none")};
    }

    > article {
      display: ${({ $hasDoc, $mobileListOpen }) =>
        $hasDoc && !$mobileListOpen ? "grid" : "none"};
    }

    > div {
      display: ${({ $hasDoc, $mobileListOpen }) =>
        !$hasDoc && !$mobileListOpen ? "grid" : "none"};
    }
  }
`;

export const DocsSidebar = styled.aside`
  display: grid;
  grid-template-rows: auto minmax(0, 1fr);
  gap: 16px;
  min-height: 0;
  padding: 18px;
  border-right: 1px solid rgba(15, 23, 42, 0.08);
  background: #f8fafc;

  @media (max-width: 900px) {
    height: 100%;
    border-right: 0;
    border-bottom: 0;
  }
`;

export const SidebarHead = styled.div`
  display: grid;
  gap: 12px;
`;

export const PageList = styled.div`
  min-height: 0;
  overflow-y: auto;
`;

export const PageTree = styled.div`
  display: grid;
  align-content: start;
  gap: 4px;
`;

export const PageTreeChildren = styled.div`
  display: grid;
  gap: 4px;
  margin-left: 16px;
  padding-left: 10px;
  border-left: 1px solid #dbe4ef;
`;

export const PageButton = styled.button<{ $active: boolean }>`
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 8px;
  align-items: center;
  width: 100%;
  padding: 10px;
  border: 1px solid ${({ $active }) => ($active ? "#1677ff" : "transparent")};
  border-radius: 8px;
  background: ${({ $active }) => ($active ? "#eef4ff" : "transparent")};
  color: #111827;
  text-align: left;
  cursor: pointer;

  &:hover {
    background: #eef4ff;
  }

  strong {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
`;

export const PageButtonText = styled.span`
  display: grid;
  gap: 4px;
  min-width: 0;

  span {
    color: #64748b;
    font-size: 12px;
  }
`;

export const DocEditor = styled.article`
  display: grid;
  grid-template-rows: auto minmax(0, 1fr);
  min-width: 0;
  min-height: 0;
`;

export const EditorHead = styled.header`
  display: grid;
  gap: 14px;
  padding: 20px 22px 16px;
  border-bottom: 1px solid rgba(15, 23, 42, 0.08);

  @media (max-width: 640px) {
    gap: 10px;
    padding: 10px 12px;
  }
`;

export const MobileEditorBack = styled(Button)`
  display: none;
  width: fit-content;

  @media (max-width: 900px) {
    display: inline-flex;
  }
`;

export const EditorTitleRow = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 12px;
  align-items: center;

  @media (max-width: 640px) {
    grid-template-columns: 1fr;
    gap: 8px;

    .ant-input-lg {
      padding: 6px 10px;
      font-size: 16px;
    }
  }
`;

export const EditorActions = styled.div`
  display: inline-flex;
  justify-content: flex-end;
  gap: 8px;

  @media (max-width: 640px) {
    justify-content: flex-start;
    overflow-x: auto;
    scrollbar-width: none;
    -ms-overflow-style: none;

    &::-webkit-scrollbar {
      display: none;
    }

    .ant-upload,
    .ant-btn {
      flex: 0 0 auto;
    }

    .ant-btn {
      width: 36px;
      padding-inline: 0;
    }

    .ant-btn > span:not(.ant-btn-icon) {
      display: none;
    }
  }
`;

export const DocLink = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  color: #64748b;
  font-size: 13px;

  code {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  @media (max-width: 640px) {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) auto;
    gap: 6px;
    font-size: 12px;

    code {
      min-width: 0;
    }
  }
`;

export const EditorBody = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  min-height: 0;
  overflow: hidden;

  @media (max-width: 980px) {
    grid-template-columns: 1fr;
  }
`;

export const TextEditorPane = styled.div`
  display: grid;
  grid-template-rows: auto minmax(0, 1fr);
  gap: 12px;
  min-height: 0;
  padding: 22px;
  overflow: hidden;

  .ant-input,
  textarea.ant-input {
    font-size: 15px;
    line-height: 1.65;
  }

  @media (max-width: 640px) {
    gap: 8px;
    padding: 10px 12px 12px;
  }
`;

export const EditorToolbar = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  padding-bottom: 2px;

  @media (max-width: 640px) {
    flex-wrap: nowrap;
    gap: 6px;
    overflow-x: auto;
    padding-bottom: 0;
    scrollbar-width: none;
    -ms-overflow-style: none;

    &::-webkit-scrollbar {
      display: none;
    }

    .ant-select {
      flex: 0 0 132px;
    }

    .ant-btn,
    label {
      flex: 0 0 auto;
    }
  }
`;

export const TablePopoverContent = styled.div`
  display: grid;
  gap: 10px;
  width: 190px;
`;

export const ColorControl = styled.label`
  position: relative;
  display: inline-grid;

  input {
    position: absolute;
    inset: 0;
    opacity: 0;
    cursor: pointer;
  }
`;

export const RichTextEditor = styled.div`
  min-height: 0;
  overflow-y: auto;
  border: 1px solid #d9d9d9;
  border-radius: 8px;
  background: #ffffff;
  color: #111827;
  font-size: 15px;
  line-height: 1.65;
  outline: none;

  &:focus-within {
    border-color: #1677ff;
    box-shadow: 0 0 0 2px rgba(5, 145, 255, 0.1);
  }

  .ProseMirror {
    min-height: 100%;
    padding: 14px 16px;
    outline: none;
  }

  @media (max-width: 640px) {
    border-radius: 6px;

    .ProseMirror {
      padding: 12px;
    }
  }

  .ProseMirror p.is-editor-empty:first-child::before {
    content: attr(data-placeholder);
    float: left;
    height: 0;
    color: #9ca3af;
    pointer-events: none;
  }

  p {
    margin: 0 0 12px;
  }

  h1,
  h2,
  h3 {
    margin: 0 0 12px;
    color: #0f172a;
    line-height: 1.25;
  }

  h1 {
    font-size: 28px;
  }

  h2 {
    font-size: 23px;
  }

  h3 {
    font-size: 19px;
  }

  ul,
  ol {
    margin: 0 0 12px;
    padding-left: 24px;
  }

  ul:not([data-type="taskList"]) {
    list-style: disc outside;
  }

  ol {
    list-style: decimal outside;
  }

  li {
    margin: 4px 0;
  }

  blockquote {
    margin: 0 0 12px;
    padding: 8px 12px;
    border-left: 3px solid #94a3b8;
    background: #f8fafc;
    color: #475569;
  }

  hr {
    margin: 18px 0;
    border: 0;
    border-top: 1px solid #dbe4ef;
  }

  code {
    padding: 2px 5px;
    border-radius: 5px;
    background: #f1f5f9;
    color: #be123c;
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    font-size: 0.92em;
  }

  pre {
    margin: 0 0 12px;
    padding: 12px;
    overflow-x: auto;
    border-radius: 8px;
    background: #111827;
    color: #f8fafc;
  }

  ul[data-type="taskList"] {
    padding-left: 0;
    list-style: none;
  }

  ul[data-type="taskList"] li {
    display: flex;
    gap: 8px;
    align-items: flex-start;
  }

  ul[data-type="taskList"] li > label {
    display: inline-flex;
    padding-top: 4px;
  }

  table {
    width: 100%;
    margin: 0 0 12px;
    border-collapse: collapse;
    table-layout: fixed;
  }

  th,
  td {
    min-width: 80px;
    padding: 8px 10px;
    border: 1px solid #cbd5e1;
    vertical-align: top;
  }

  th {
    background: #f1f5f9;
    font-weight: 700;
  }

  a {
    color: #1677ff;
    text-decoration: underline;
  }

  img {
    display: block;
    max-width: 100%;
    max-height: 520px;
    margin: 0 0 12px;
    border-radius: 8px;
    object-fit: contain;
  }
`;

export const PreviewPane = styled.div`
  display: grid;
  gap: 12px;
  padding: 16px 18px;
  border-left: 1px solid rgba(15, 23, 42, 0.08);
  background: #fbfdff;
  overflow-y: auto;

  @media (max-width: 980px) {
    border-left: 0;
    border-top: 1px solid rgba(15, 23, 42, 0.08);
  }
`;

export const AttachmentGrid = styled.div`
  display: grid;
  gap: 10px;
`;

export const AttachmentItem = styled.div`
  display: grid;
  gap: 8px;
  padding: 10px;
  border: 1px solid rgba(15, 23, 42, 0.08);
  border-radius: 8px;
  background: #ffffff;
`;

export const AttachmentMedia = styled.div`
  overflow: hidden;
  border-radius: 6px;
  background: #eef2f7;

  img,
  video {
    display: block;
    width: 100%;
    max-height: 180px;
    object-fit: contain;
  }

  audio {
    display: block;
    width: 100%;
  }
`;

export const AttachmentMeta = styled.div`
  display: grid;
  gap: 2px;
  min-width: 0;

  a,
  strong,
  span {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  span {
    color: #64748b;
    font-size: 12px;
  }
`;

export const EmptyDoc = styled.div`
  display: grid;
  place-items: center;
  min-height: 360px;
  padding: 24px;
`;
