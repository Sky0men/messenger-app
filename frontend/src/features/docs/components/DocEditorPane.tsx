"use client";

import { EditorContent } from "@tiptap/react";
import type { Editor } from "@tiptap/react";

import { EditorBody, RichTextEditor, TextEditorPane } from "../DocsView.styles";
import { DocEditorToolbar } from "./DocEditorToolbar";

type DocEditorPaneProps = {
  currentBlockType: string;
  editor: Editor | null;
  toolbarRevision: number;
  tableCols: number;
  tableRows: number;
  onApplyBlockType: (value: string) => void;
  onInsertTable: () => void;
  onRunEditorAction: (action: () => void) => void;
  onSetLink: () => void;
  onTableColsChange: (value: number) => void;
  onTableRowsChange: (value: number) => void;
};

export function DocEditorPane({
  currentBlockType,
  editor,
  toolbarRevision,
  tableCols,
  tableRows,
  onApplyBlockType,
  onInsertTable,
  onRunEditorAction,
  onSetLink,
  onTableColsChange,
  onTableRowsChange,
}: DocEditorPaneProps) {
  return (
    <EditorBody>
      <TextEditorPane>
        <DocEditorToolbar
          currentBlockType={currentBlockType}
          editor={editor}
          revision={toolbarRevision}
          tableCols={tableCols}
          tableRows={tableRows}
          onApplyBlockType={onApplyBlockType}
          onInsertTable={onInsertTable}
          onRunEditorAction={onRunEditorAction}
          onSetLink={onSetLink}
          onTableColsChange={onTableColsChange}
          onTableRowsChange={onTableRowsChange}
        />
        <RichTextEditor>
          <EditorContent editor={editor} />
        </RichTextEditor>
      </TextEditorPane>
    </EditorBody>
  );
}
