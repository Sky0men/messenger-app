"use client";

import { PaperClipOutlined, SendOutlined, SmileOutlined } from "@ant-design/icons";
import { Button, Input, Popover, Upload } from "antd";
import type { UploadProps } from "antd";

import type { ActiveChat } from "../types";
import {
  Composer,
  EmojiButton,
  EmojiGrid,
  FileChip,
  FileChips,
} from "./ChatComposer.styles";

type ChatComposerProps = {
  activeChat: ActiveChat | null;
  isSending: boolean;
  messageFiles: File[];
  messageText: string;
  onChangeMessageFiles: (files: File[]) => void;
  onChangeMessageText: (value: string) => void;
  onSendMessage: () => void;
};

const emojis = ["😀", "😂", "😊", "😍", "👍", "🙏", "🔥", "🎉", "❤️", "😎", "🤔", "😢", "😡", "✅", "⭐", "🚀"];

export function ChatComposer({
  activeChat,
  isSending,
  messageFiles,
  messageText,
  onChangeMessageFiles,
  onChangeMessageText,
  onSendMessage,
}: ChatComposerProps) {
  const uploadProps: UploadProps = {
    multiple: true,
    showUploadList: false,
    beforeUpload: (file) => {
      onChangeMessageFiles([...messageFiles, file]);
      return false;
    },
  };

  return (
    <Composer>
      {messageFiles.length > 0 && (
        <FileChips>
          {messageFiles.map((file, index) => (
            <FileChip
              key={`${file.name}-${index}`}
              type="button"
              onClick={() =>
                onChangeMessageFiles(
                  messageFiles.filter((_, fileIndex) => fileIndex !== index),
                )
              }
              title="Убрать файл"
            >
              {file.name}
            </FileChip>
          ))}
        </FileChips>
      )}
      <Upload {...uploadProps}>
        <Button icon={<PaperClipOutlined />} disabled={!activeChat || isSending} />
      </Upload>
      <Popover
        trigger="click"
        content={
          <EmojiGrid>
            {emojis.map((emoji) => (
              <EmojiButton
                key={emoji}
                type="button"
                onClick={() => onChangeMessageText(`${messageText}${emoji}`)}
              >
                {emoji}
              </EmojiButton>
            ))}
          </EmojiGrid>
        }
      >
        <Button icon={<SmileOutlined />} disabled={!activeChat || isSending} />
      </Popover>
      <Input.TextArea
        value={messageText}
        onChange={(event) => onChangeMessageText(event.target.value)}
        disabled={!activeChat}
        autoSize={{ minRows: 1, maxRows: 4 }}
        placeholder="Напишите сообщение"
        onPressEnter={(event) => {
          if (!event.shiftKey) {
            event.preventDefault();
            onSendMessage();
          }
        }}
      />
      <Button
        type="primary"
        icon={<SendOutlined />}
        disabled={!activeChat}
        loading={isSending}
        onClick={onSendMessage}
      />
    </Composer>
  );
}
