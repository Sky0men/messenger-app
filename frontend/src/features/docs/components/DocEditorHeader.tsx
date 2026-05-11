"use client";

import {
  CopyOutlined,
  DeleteOutlined,
  LeftOutlined,
  LinkOutlined,
  SaveOutlined,
  UploadOutlined,
} from "@ant-design/icons";
import { Alert, Button, Input, Popconfirm, Upload, message } from "antd";
import type { UploadProps } from "antd";
import type { ChangeEvent } from "react";

import {
  DocLink,
  EditorActions,
  EditorHead,
  EditorTitleRow,
  MobileEditorBack,
} from "../DocsView.styles";
import type { DocPage } from "../types";

type DocEditorHeaderProps = {
  deleteError?: Error | null;
  deletePending: boolean;
  docUrl: string;
  selectedDoc: DocPage;
  titleDraft: string;
  updateError: Error | null;
  updatePending: boolean;
  uploadError: Error | null;
  uploadPending: boolean;
  uploadProps: UploadProps;
  onDelete: (pageId: number) => void;
  onBackToList: () => void;
  onSave: (page: DocPage) => void;
  onTitleChange: (value: string) => void;
};

export function DocEditorHeader({
  deletePending,
  docUrl,
  selectedDoc,
  titleDraft,
  updateError,
  updatePending,
  uploadError,
  uploadPending,
  uploadProps,
  onDelete,
  onBackToList,
  onSave,
  onTitleChange,
}: DocEditorHeaderProps) {
  return (
    <EditorHead>
      <MobileEditorBack
        type="text"
        icon={<LeftOutlined />}
        onClick={onBackToList}
      >
        К разделам
      </MobileEditorBack>
      {updateError && (
        <Alert
          showIcon
          type="error"
          title="Документ не сохранился"
          description={updateError.message}
        />
      )}
      {uploadError && (
        <Alert
          showIcon
          type="error"
          title="Файл не загрузился"
          description={uploadError.message}
        />
      )}
      <EditorTitleRow>
        <Input
          value={titleDraft}
          maxLength={255}
          size="large"
          onChange={(event: ChangeEvent<HTMLInputElement>) =>
            onTitleChange(event.target.value)
          }
        />
        <EditorActions>
          <Upload {...uploadProps}>
            <Button
              icon={<UploadOutlined />}
              loading={uploadPending}
              title="Вложить в документ"
            >
              Вложить в документ
            </Button>
          </Upload>
          <Button
            type="primary"
            icon={<SaveOutlined />}
            disabled={!titleDraft.trim()}
            loading={updatePending}
            title="Сохранить"
            onClick={() => onSave(selectedDoc)}
          >
            Сохранить
          </Button>
          <Popconfirm
            title="Удалить раздел?"
            okText="Удалить"
            cancelText="Отмена"
            onConfirm={() => onDelete(selectedDoc.id)}
          >
            <Button
              danger
              icon={<DeleteOutlined />}
              loading={deletePending}
              title="Удалить раздел"
            />
          </Popconfirm>
        </EditorActions>
      </EditorTitleRow>
      <DocLink>
        <LinkOutlined />
        <code>{docUrl}</code>
        <Button
          size="small"
          icon={<CopyOutlined />}
          title="Скопировать ссылку"
          onClick={() => {
            void navigator.clipboard.writeText(docUrl);
            message.success("Ссылка скопирована");
          }}
        />
      </DocLink>
    </EditorHead>
  );
}
