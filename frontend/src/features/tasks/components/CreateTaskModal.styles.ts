"use client";

import { DatePicker } from "antd";
import styled from "styled-components";

export const TaskModalForm = styled.form`
  display: grid;
  gap: 2px;
  padding-top: 8px;
`;

export const TaskDatePicker = styled(DatePicker)`
  width: 100%;
`;
