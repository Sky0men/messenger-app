"use client";

import { Layout } from "antd";
import styled from "styled-components";

export const Workspace = styled(Layout)`
  display: grid;
  grid-template-rows: auto minmax(0, 1fr);
  height: 100vh;
  height: 100dvh;
  min-height: 0;
  overflow: hidden;
  background: #f6f8fb;
`;

export const WorkspaceChat = styled.main<{ $dialogOpen?: boolean }>`
  display: grid;
  grid-template-columns: 360px minmax(0, 1fr);
  min-height: 0;
  overflow: hidden;

  @media (max-width: 860px) {
    grid-template-columns: 1fr;
    grid-template-rows: minmax(0, 1fr);

    > aside {
      display: ${({ $dialogOpen }) => ($dialogOpen ? "none" : "block")};
    }

    > section {
      display: ${({ $dialogOpen }) => ($dialogOpen ? "grid" : "none")};
    }
  }
`;

export const WorkspaceContent = styled.main`
  width: min(1280px, calc(100% - 40px));
  height: 100%;
  min-height: 0;
  margin: 0 auto;
  padding: 32px 0;
  overflow-y: auto;

  @media (max-width: 480px) {
    width: min(100% - 28px, 1280px);
    padding: 24px 0;
  }
`;

export const DocsWorkspaceContent = styled(WorkspaceContent)`
  overflow: hidden;
`;
