"use client";

import { Button, Card, Typography } from "antd";
import styled from "styled-components";

import { WorkspaceContent } from "@/app/app/AppPage.styles";

export const ProfileContent = styled(WorkspaceContent)``;

export const ProfileSection = styled.section`
  display: grid;
  gap: 22px;
`;

export const ProfileHead = styled.div`
  h1.ant-typography {
    margin: 0 0 4px;
    color: #111827;
    font-size: 34px;
  }

  @media (max-width: 480px) {
    h1.ant-typography {
      font-size: 28px;
    }
  }
`;

export const ProfileGrid = styled.div`
  display: grid;
  grid-template-columns: minmax(280px, 360px) minmax(0, 1fr);
  grid-template-areas:
    "summary details"
    "summary security";
  gap: 18px;
  align-items: start;

  @media (max-width: 860px) {
    grid-template-columns: 1fr;
    grid-template-areas:
      "summary"
      "details"
      "security";
  }
`;

export const ProfileCard = styled(Card)<{ $area: "summary" | "details" | "security" }>`
  grid-area: ${({ $area }) => $area};
  border-radius: 8px;
`;

export const AvatarBlock = styled.div`
  display: grid;
  grid-template-columns: 96px minmax(0, 1fr);
  gap: 16px;
  align-items: center;
  margin-bottom: 18px;

  h3.ant-typography {
    margin: 0 0 4px;
    line-height: 1.25;
    overflow-wrap: anywhere;
  }

  .ant-typography-secondary {
    display: block;
    overflow-wrap: anywhere;
  }

  @media (max-width: 860px) {
    grid-template-columns: 72px minmax(0, 1fr);

    .ant-avatar {
      width: 72px !important;
      height: 72px !important;
      line-height: 72px !important;
      font-size: 28px !important;
    }
  }
`;

export const Position = styled(Typography.Text)`
  display: block;
  margin-top: 8px;
  color: #374151;
  font-weight: 600;
  overflow-wrap: anywhere;
`;

export const AvatarButton = styled(Button)`
  width: 100%;
`;

export const ProfileForm = styled.form`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  column-gap: 16px;

  .ant-form-item {
    min-width: 0;
  }

  @media (max-width: 480px) {
    grid-template-columns: 1fr;
  }
`;

export const WideField = styled.div`
  grid-column: 1 / -1;
`;

export const FormAction = styled(Button)`
  grid-column: 1 / -1;
  justify-self: start;

  @media (max-width: 480px) {
    width: 100%;
  }
`;
