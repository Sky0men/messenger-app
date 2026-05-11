"use client";

import { Button } from "antd";
import styled from "styled-components";

export const Panel = styled.section`
  display: grid;
  min-width: 0;
  min-height: 0;
  height: 100%;
  grid-template-rows: auto minmax(0, 1fr) auto;
  padding: 24px;
  overflow: hidden;

  @media (max-width: 860px) {
    padding: 16px;
  }
`;

export const Head = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 0;
  margin-bottom: 18px;
  flex: none;

  h1.ant-typography {
    margin: 0 0 4px;
    color: #111827;
    font-size: 28px;
  }

  @media (max-width: 860px) {
    margin-bottom: 12px;

    h1.ant-typography {
      font-size: 21px;
    }
  }
`;

export const BackButton = styled(Button)`
  display: none;
  flex: 0 0 auto;

  @media (max-width: 860px) {
    display: inline-flex;
  }
`;
