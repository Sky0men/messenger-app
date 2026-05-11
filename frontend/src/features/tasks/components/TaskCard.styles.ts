"use client";

import { Card, Typography } from "antd";
import styled from "styled-components";

export const TaskCardShell = styled(Card)`
  height: 100%;
  border-radius: 8px;
  cursor: pointer;

  .ant-card-body {
    display: grid;
    grid-template-rows: auto 42px auto 44px 1fr auto;
    height: 100%;
  }
`;

export const Head = styled.div`
  display: grid;
  gap: 8px;

  h4.ant-typography {
    margin: 0;
    color: #111827;
    font-size: 16px;
    line-height: 1.35;
    overflow: hidden;
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
  }
`;

export const Topline = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
`;

export const TaskNumber = styled.span`
  width: fit-content;
  padding: 2px 7px;
  border-radius: 6px;
  background: #eef4ff;
  color: #1677ff;
  font-size: 12px;
  font-weight: 700;
  line-height: 18px;
`;

export const StatusBadge = styled.span`
  width: fit-content;
  max-width: 100%;
  padding: 4px 9px;
  overflow: hidden;
  border-radius: 6px;
  background: #f1f5f9;
  color: #475569;
  font-size: 12px;
  font-weight: 700;
  line-height: 18px;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const Description = styled(Typography.Paragraph)`
  margin: 10px 0 0 !important;
  color: #4b5563;
  min-height: 42px;
  overflow: hidden;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
`;

export const Meta = styled.div`
  display: grid;
  gap: 10px;
  min-width: 0;
  min-height: 0;
  margin-top: 12px;
  color: #6b7280;
  font-size: 13px;
`;

export const People = styled.div`
  display: grid;
  gap: 8px;
`;

export const PersonRow = styled.div`
  display: grid;
  gap: 4px;
  min-width: 0;
`;

export const PersonLabel = styled.span`
  color: #6b7280;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0;
  text-transform: uppercase;
`;

export const DueDate = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
  max-width: 100%;
  overflow: hidden;
  line-height: 18px;
  text-overflow: ellipsis;
  white-space: nowrap;

  .anticon {
    flex: 0 0 auto;
  }
`;
