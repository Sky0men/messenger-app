"use client";

import { Alert, Card } from "antd";
import styled from "styled-components";

export const AuthShell = styled.main`
  display: grid;
  min-height: 100vh;
  grid-template-columns: minmax(0, 1fr) minmax(520px, 620px);
  align-items: center;
  gap: 48px;
  padding: 48px clamp(20px, 7vw, 104px);
  background:
    linear-gradient(135deg, rgba(22, 119, 255, 0.12), transparent 34%),
    linear-gradient(315deg, rgba(82, 196, 26, 0.12), transparent 32%),
    #f6f8fb;

  @media (max-width: 860px) {
    grid-template-columns: 1fr;
    gap: 28px;
    align-items: start;
    padding-top: 36px;
  }

  @media (max-width: 480px) {
    padding-inline: 14px;
  }
`;

export const AuthCopy = styled.section`
  max-width: 560px;

  h1.ant-typography {
    margin: 0;
    color: #121826;
    font-size: clamp(38px, 7vw, 72px);
    line-height: 1;
    letter-spacing: 0;
  }

  .ant-typography {
    margin-top: 20px;
    color: #4b5563;
    font-size: 20px;
    line-height: 1.6;
  }

  @media (max-width: 860px) {
    h1.ant-typography {
      font-size: 40px;
    }

    .ant-typography {
      font-size: 17px;
    }
  }
`;

export const Kicker = styled.p`
  margin: 0 0 16px;
  color: #1677ff;
  font-size: 14px;
  font-weight: 700;
  letter-spacing: 0;
  text-transform: uppercase;
`;

export const AuthCard = styled(Card)`
  width: 100%;
  border: 1px solid rgba(17, 24, 39, 0.08);
  border-radius: 8px;
  box-shadow: 0 24px 70px rgba(15, 23, 42, 0.12);

  @media (max-width: 480px) {
    .ant-card-body {
      padding: 20px !important;
    }
  }
`;

export const AuthAlert = styled(Alert)`
  margin-top: 20px;
`;

export const AuthForm = styled.form`
  margin-top: 24px;

  > .ant-btn {
    margin-top: 2px;
  }

  .ant-input-affix-wrapper,
  .ant-input {
    width: 100%;
  }
`;

export const AuthFormGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  column-gap: 16px;

  @media (max-width: 860px) {
    grid-template-columns: 1fr;
  }
`;

export const Field = styled.div`
  min-width: 0;
`;

export const FieldLabel = styled.label`
  display: block;
  margin-bottom: 8px;
  color: rgba(0, 0, 0, 0.88);
  font-size: 14px;
  line-height: 1.4;
`;

export const FieldErrorText = styled.div`
  min-height: 22px;
  padding-top: 4px;
  color: #ff4d4f;
  font-size: 13px;
  line-height: 18px;
`;
