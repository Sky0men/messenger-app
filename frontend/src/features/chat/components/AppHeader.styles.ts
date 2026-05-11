"use client";

import { Input, Menu } from "antd";
import styled from "styled-components";

export const Header = styled.header`
  position: relative;
  z-index: 10;
  display: grid;
  grid-template-columns: max-content minmax(0, 1fr) max-content;
  align-items: center;
  gap: 24px;
  min-height: 64px;
  padding: 0 28px;
  border-bottom: 1px solid rgba(15, 23, 42, 0.08);
  background: #ffffff;
  flex: none;

  @media (max-width: 860px) {
    grid-template-columns: 1fr;
    gap: 12px;
    padding: 16px;
  }
`;

export const Brand = styled.div`
  color: #111827;
  font-size: 18px;
  font-weight: 700;
`;

export const Navigation = styled(Menu)`
  min-width: 0;
  border-bottom: 0 !important;

  @media (max-width: 860px) {
    overflow-x: auto;
    overflow-y: hidden;
    scrollbar-width: none;
    -ms-overflow-style: none;

    &::-webkit-scrollbar {
      display: none;
    }

    .ant-menu-overflow {
      display: flex;
      flex-wrap: nowrap;
      min-width: max-content;
    }
  }
`;

export const Actions = styled.div`
  display: flex;
  align-items: center;
  gap: 14px;

  @media (max-width: 860px) {
    justify-content: space-between;
  }
`;

export const Search = styled(Input)`
  width: 240px;

  @media (max-width: 860px) {
    width: min(100%, 320px);
  }
`;
