"use client";

import {
  AlignCenterOutlined,
  AlignLeftOutlined,
  AlignRightOutlined,
  BoldOutlined,
  CodeOutlined,
  FileImageOutlined,
  FontColorsOutlined,
  HighlightOutlined,
  ItalicOutlined,
  LinkOutlined,
  MinusOutlined,
  OrderedListOutlined,
  RedoOutlined,
  StrikethroughOutlined,
  TableOutlined,
  UnderlineOutlined,
  UndoOutlined,
  UnorderedListOutlined,
} from "@ant-design/icons";
import type { Editor } from "@tiptap/react";
import { Button, InputNumber, Popover, Select, Space } from "antd";

import {
  ColorControl,
  EditorToolbar,
  TablePopoverContent,
} from "../DocsView.styles";

type DocEditorToolbarProps = {
  currentBlockType: string;
  editor: Editor | null;
  revision: number;
  tableCols: number;
  tableRows: number;
  onApplyBlockType: (value: string) => void;
  onInsertTable: () => void;
  onRunEditorAction: (action: () => void) => void;
  onSetLink: () => void;
  onTableColsChange: (value: number) => void;
  onTableRowsChange: (value: number) => void;
};

export function DocEditorToolbar({
  currentBlockType,
  editor,
  revision,
  tableCols,
  tableRows,
  onApplyBlockType,
  onInsertTable,
  onRunEditorAction,
  onSetLink,
  onTableColsChange,
  onTableRowsChange,
}: DocEditorToolbarProps) {
  return (
    <EditorToolbar data-editor-revision={revision}>
      <Select
        value={currentBlockType}
        style={{ width: 150 }}
        options={[
          { value: "paragraph", label: "Обычный текст" },
          { value: "h1", label: "Заголовок 1" },
          { value: "h2", label: "Заголовок 2" },
          { value: "h3", label: "Заголовок 3" },
        ]}
        onChange={onApplyBlockType}
      />
      <Button
        icon={<BoldOutlined />}
        title="Жирный"
        type={editor?.isActive("bold") ? "primary" : "default"}
        onClick={() => onRunEditorAction(() => editor?.chain().focus().toggleBold().run())}
      />
      <Button
        icon={<ItalicOutlined />}
        title="Курсив"
        type={editor?.isActive("italic") ? "primary" : "default"}
        onClick={() =>
          onRunEditorAction(() => editor?.chain().focus().toggleItalic().run())
        }
      />
      <Button
        icon={<UnderlineOutlined />}
        title="Подчеркнутый"
        type={editor?.isActive("underline") ? "primary" : "default"}
        onClick={() =>
          onRunEditorAction(() => editor?.chain().focus().toggleUnderline().run())
        }
      />
      <Button
        icon={<StrikethroughOutlined />}
        title="Зачеркнутый"
        type={editor?.isActive("strike") ? "primary" : "default"}
        onClick={() =>
          onRunEditorAction(() => editor?.chain().focus().toggleStrike().run())
        }
      />
      <Button
        icon={<CodeOutlined />}
        title="Код"
        type={editor?.isActive("code") ? "primary" : "default"}
        onClick={() => onRunEditorAction(() => editor?.chain().focus().toggleCode().run())}
      />
      <Button
        icon={<FileImageOutlined />}
        title="Блок кода"
        type={editor?.isActive("codeBlock") ? "primary" : "default"}
        onClick={() =>
          onRunEditorAction(() => editor?.chain().focus().toggleCodeBlock().run())
        }
      />
      <Button
        icon={<UnorderedListOutlined />}
        title="Маркированный список"
        type={editor?.isActive("bulletList") ? "primary" : "default"}
        onClick={() =>
          onRunEditorAction(() => editor?.chain().focus().toggleBulletList().run())
        }
      />
      <Button
        icon={<OrderedListOutlined />}
        title="Нумерованный список"
        type={editor?.isActive("orderedList") ? "primary" : "default"}
        onClick={() =>
          onRunEditorAction(() => editor?.chain().focus().toggleOrderedList().run())
        }
      />
      <Button
        icon={<UnorderedListOutlined />}
        title="Чек-лист"
        type={editor?.isActive("taskList") ? "primary" : "default"}
        onClick={() =>
          onRunEditorAction(() => editor?.chain().focus().toggleTaskList().run())
        }
      />
      <Button
        icon={<LinkOutlined />}
        title="Ссылка"
        type={editor?.isActive("link") ? "primary" : "default"}
        onClick={onSetLink}
      />
      <ColorControl title="Цвет текста">
        <Button icon={<FontColorsOutlined />} />
        <input
          type="color"
          defaultValue="#111827"
          onChange={(event) =>
            onRunEditorAction(() =>
              editor?.chain().focus().setColor(event.target.value).run(),
            )
          }
        />
      </ColorControl>
      <ColorControl title="Подсветка">
        <Button icon={<HighlightOutlined />} />
        <input
          type="color"
          defaultValue="#fef08a"
          onChange={(event) =>
            onRunEditorAction(() =>
              editor
                ?.chain()
                .focus()
                .toggleHighlight({ color: event.target.value })
                .run(),
            )
          }
        />
      </ColorControl>
      <Button
        icon={<AlignLeftOutlined />}
        title="Выровнять влево"
        onClick={() =>
          onRunEditorAction(() => editor?.chain().focus().setTextAlign("left").run())
        }
      />
      <Button
        icon={<AlignCenterOutlined />}
        title="Выровнять по центру"
        onClick={() =>
          onRunEditorAction(() => editor?.chain().focus().setTextAlign("center").run())
        }
      />
      <Button
        icon={<AlignRightOutlined />}
        title="Выровнять вправо"
        onClick={() =>
          onRunEditorAction(() => editor?.chain().focus().setTextAlign("right").run())
        }
      />
      <Button
        icon={<MinusOutlined />}
        title="Разделитель"
        onClick={() =>
          onRunEditorAction(() => editor?.chain().focus().setHorizontalRule().run())
        }
      />
      <Popover
        trigger="click"
        content={
          <TablePopoverContent>
            <Space>
              <span>Строки</span>
              <InputNumber
                min={1}
                max={20}
                value={tableRows}
                onChange={(value) => onTableRowsChange(value ?? 1)}
              />
            </Space>
            <Space>
              <span>Столбцы</span>
              <InputNumber
                min={1}
                max={12}
                value={tableCols}
                onChange={(value) => onTableColsChange(value ?? 1)}
              />
            </Space>
            <Button type="primary" icon={<TableOutlined />} onClick={onInsertTable}>
              Вставить
            </Button>
          </TablePopoverContent>
        }
      >
        <Button icon={<TableOutlined />} title="Вставить таблицу" />
      </Popover>
      <Button
        icon={<UndoOutlined />}
        title="Отменить"
        onClick={() => onRunEditorAction(() => editor?.chain().focus().undo().run())}
      />
      <Button
        icon={<RedoOutlined />}
        title="Повторить"
        onClick={() => onRunEditorAction(() => editor?.chain().focus().redo().run())}
      />
    </EditorToolbar>
  );
}
