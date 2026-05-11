"use client";

import styled from "styled-components";

export const Details = styled.div`
  display: grid;
  gap: 18px;
  padding-bottom: 24px;

  h2.ant-typography,
  h3.ant-typography {
    margin: 0;
  }

  h2.ant-typography {
    font-size: 24px;
    line-height: 1.25;
  }

  .ant-typography {
    margin-bottom: 0;
  }
`;

export const Section = styled.section`
  display: grid;
  gap: 14px;
  padding: 18px;
  border: 1px solid rgba(15, 23, 42, 0.08);
  border-radius: 8px;
  background: #ffffff;
`;

export const HeroSection = styled(Section)`
  gap: 16px;
`;

export const TaskForm = styled.form`
  display: grid;
  gap: 2px;
`;

export const Head = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;

  .ant-select {
    min-width: 180px;
  }
`;

export const HeadActions = styled.div`
  display: inline-flex;
  align-items: center;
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

export const Meta = styled.div`
  display: grid;
  gap: 10px;
  color: #4b5563;
`;

export const MetaItem = styled.div`
  display: grid;
  gap: 4px;
`;

export const MetaLabel = styled.span`
  color: #6b7280;
  font-size: 12px;
  font-weight: 600;
`;

export const DateMeta = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 8px;
`;

export const CommentsLoading = styled.div`
  display: grid;
  place-items: center;
  min-height: 96px;
`;

export const Comments = styled.div`
  display: grid;
  gap: 12px;
  max-height: 360px;
  overflow-y: auto;
  padding-right: 4px;
`;

export const Comment = styled.div`
  display: grid;
  gap: 8px;
  padding: 12px;
  border: 1px solid rgba(15, 23, 42, 0.08);
  border-radius: 8px;
  background: #f9fafb;

  p {
    margin: 0;
    color: #111827;
    line-height: 1.5;
  }
`;

export const CommentMeta = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  color: #6b7280;
  font-size: 13px;
`;

export const CommentMetaMain = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
`;

export const CommentActions = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 4px;
`;

export const CommentEditForm = styled.div`
  display: grid;
  gap: 8px;

  .ant-btn {
    justify-self: end;
  }
`;

export const CommentForm = styled.div`
  display: grid;
  gap: 12px;

  .ant-btn {
    justify-self: end;
  }
`;
