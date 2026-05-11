"use client";

import styled from "styled-components";

export const TasksView = styled.section`
  display: grid;
  grid-template-rows: auto minmax(0, 1fr);
  gap: 22px;
  height: 100%;
  min-height: 0;
`;

export const Head = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;

  h1.ant-typography {
    margin: 0 0 4px;
    color: #111827;
    font-size: 34px;
  }

  @media (max-width: 860px) {
    flex-direction: column;
  }
`;

export const Board = styled.div`
  display: grid;
  grid-auto-columns: minmax(280px, 320px);
  grid-auto-flow: column;
  gap: 16px;
  align-items: stretch;
  min-height: 0;
  overflow-x: auto;
  overflow-y: hidden;
  padding-bottom: 4px;
  scrollbar-width: none;
  -ms-overflow-style: none;

  &::-webkit-scrollbar {
    display: none;
  }
`;

export const Column = styled.div`
  display: grid;
  grid-template-rows: auto minmax(0, 1fr);
  min-width: 280px;
  min-height: 0;
  padding: 12px;
  border: 1px solid rgba(15, 23, 42, 0.08);
  border-radius: 8px;
  background: #ffffff;
`;

export const ColumnHead = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
  color: #374151;
  font-size: 14px;
  font-weight: 700;

  b {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 24px;
    height: 24px;
    border-radius: 999px;
    background: #eef4ff;
    color: #1677ff;
    font-size: 12px;
  }
`;

export const List = styled.div`
  display: grid;
  align-content: start;
  grid-auto-rows: 300px;
  gap: 10px;
  min-height: 0;
  overflow-y: auto;
  padding-right: 2px;
  scrollbar-width: none;
  -ms-overflow-style: none;

  &::-webkit-scrollbar {
    display: none;
  }
`;

export const Loading = styled.div`
  display: grid;
  place-items: center;
  min-height: 360px;
`;
