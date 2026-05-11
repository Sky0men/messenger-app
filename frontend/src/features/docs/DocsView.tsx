"use client";

import { FileAddOutlined } from "@ant-design/icons";
import Color from "@tiptap/extension-color";
import Highlight from "@tiptap/extension-highlight";
import Image from "@tiptap/extension-image";
import Link from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import { Table, TableCell, TableHeader, TableRow } from "@tiptap/extension-table";
import TaskItem from "@tiptap/extension-task-item";
import TaskList from "@tiptap/extension-task-list";
import TextAlign from "@tiptap/extension-text-align";
import { TextStyle } from "@tiptap/extension-text-style";
import Underline from "@tiptap/extension-underline";
import { useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Empty, message } from "antd";
import type { UploadProps } from "antd";
import { useEffect, useMemo, useState } from "react";

import {
  createDocPage,
  deleteDocPage,
  getDocPages,
  updateDocPage,
  uploadDocAttachment,
} from "./api";
import { DocEditor, DocsShell, EmptyDoc } from "./DocsView.styles";
import { DocEditorHeader } from "./components/DocEditorHeader";
import { DocEditorPane } from "./components/DocEditorPane";
import { DocsSidebar } from "./components/DocsSidebar";
import type { DocPage } from "./types";
import { buildPageTree, getAttachmentUrl, getFileInsertHtml } from "./utils";

type DocsViewProps = {
  initialDocId: number | null;
  onSelectDoc: (docId: number | null) => void;
};

export function DocsView({ initialDocId, onSelectDoc }: DocsViewProps) {
  const queryClient = useQueryClient();
  const [selectedDocId, setSelectedDocId] = useState<number | null>(initialDocId);
  const [titleDraft, setTitleDraft] = useState("");
  const [contentDraft, setContentDraft] = useState("");
  const [toolbarRevision, setToolbarRevision] = useState(0);
  const [tableRows, setTableRows] = useState(3);
  const [tableCols, setTableCols] = useState(3);
  const [mobileListOpen, setMobileListOpen] = useState(!initialDocId);

  const refreshToolbar = () => setToolbarRevision((revision) => revision + 1);

  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      TextStyle,
      Color,
      Highlight.configure({ multicolor: true }),
      Image.configure({ inline: false }),
      Link.configure({
        autolink: true,
        openOnClick: false,
      }),
      TextAlign.configure({
        types: ["heading", "paragraph"],
      }),
      TaskList,
      TaskItem.configure({
        nested: true,
      }),
      Table.configure({
        resizable: true,
      }),
      TableRow,
      TableHeader,
      TableCell,
      Placeholder.configure({
        placeholder: "Пишите документацию здесь. Файлы можно вложить прямо в документ.",
      }),
    ],
    content: "",
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class: "docs-rich-editor",
      },
    },
    onSelectionUpdate: refreshToolbar,
    onTransaction: refreshToolbar,
    onUpdate: ({ editor }) => {
      setContentDraft(editor.getHTML());
      refreshToolbar();
    },
  });

  const pagesQuery = useQuery({
    queryKey: ["docs"],
    queryFn: getDocPages,
  });

  const pages = useMemo(() => pagesQuery.data ?? [], [pagesQuery.data]);
  const pageTree = useMemo(() => buildPageTree(pages), [pages]);
  const effectiveSelectedDocId = selectedDocId ?? pages[0]?.id ?? null;
  const selectedDoc = useMemo(
    () => pages.find((page) => page.id === effectiveSelectedDocId) ?? null,
    [effectiveSelectedDocId, pages],
  );

  useEffect(() => {
    if (!selectedDocId && pages[0]) {
      onSelectDoc(pages[0].id);
    }
  }, [onSelectDoc, pages, selectedDocId]);

  useEffect(() => {
    const nextContent = selectedDoc?.content ?? "";
    // Drafts intentionally mirror the selected server document.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTitleDraft(selectedDoc?.title ?? "");
    setContentDraft(nextContent);

    if (editor && editor.getHTML() !== nextContent) {
      editor.commands.setContent(nextContent, { emitUpdate: false });
      refreshToolbar();
    }
  }, [editor, selectedDoc?.content, selectedDoc?.id, selectedDoc?.title]);

  const createPageMutation = useMutation({
    mutationFn: (parentId: number | null = null) =>
      createDocPage({
        title: parentId ? "Новый документ" : "Новый раздел",
        content: "",
        parent_id: parentId,
      }),
    onSuccess: (page) => {
      queryClient.setQueryData<DocPage[]>(["docs"], (pages) =>
        pages ? [page, ...pages] : [page],
      );
      setSelectedDocId(page.id);
      setMobileListOpen(false);
      onSelectDoc(page.id);
    },
  });

  const updatePageMutation = useMutation({
    mutationFn: (page: DocPage) =>
      updateDocPage(page.id, {
        title: titleDraft.trim(),
        content: contentDraft,
      }),
    onSuccess: (page) => {
      queryClient.setQueryData<DocPage[]>(["docs"], (pages) =>
        pages?.map((item) => (item.id === page.id ? page : item)) ?? [page],
      );
      message.success("Документ сохранен");
    },
  });

  const deletePageMutation = useMutation({
    mutationFn: (pageId: number) => deleteDocPage(pageId),
    onSuccess: (_, pageId) => {
      queryClient.setQueryData<DocPage[]>(["docs"], (pages) => {
        const nextPages = pages?.filter((page) => page.id !== pageId) ?? [];
        const nextSelectedId = nextPages[0]?.id ?? null;
        setSelectedDocId(nextSelectedId);
        setMobileListOpen(true);
        onSelectDoc(nextSelectedId);
        return nextPages;
      });
    },
  });

  const uploadAttachmentMutation = useMutation({
    mutationFn: ({ pageId, file }: { pageId: number; file: File }) =>
      uploadDocAttachment(pageId, file),
    onSuccess: (attachment) => {
      queryClient.setQueryData<DocPage[]>(["docs"], (pages) =>
        pages?.map((page) =>
          page.id === attachment.page_id
            ? { ...page, attachments: [...page.attachments, attachment] }
            : page,
        ) ?? [],
      );

      const url = getAttachmentUrl(attachment);
      if (attachment.content_type.startsWith("image/")) {
        editor?.chain().focus().setImage({ src: url, alt: attachment.file_name }).run();
      } else {
        editor?.chain().focus().insertContent(getFileInsertHtml(attachment)).run();
      }
      setContentDraft(editor?.getHTML() ?? contentDraft);
      refreshToolbar();
    },
  });

  const selectDoc = (pageId: number) => {
    setSelectedDocId(pageId);
    setMobileListOpen(false);
    onSelectDoc(pageId);
  };

  const runEditorAction = (action: () => void) => {
    action();
    refreshToolbar();
  };

  const applyBlockType = (value: string) => {
    if (!editor) {
      return;
    }

    runEditorAction(() => {
      if (value === "paragraph") {
        editor.chain().focus().setParagraph().run();
      }
      if (value === "h1") {
        editor.chain().focus().toggleHeading({ level: 1 }).run();
      }
      if (value === "h2") {
        editor.chain().focus().toggleHeading({ level: 2 }).run();
      }
      if (value === "h3") {
        editor.chain().focus().toggleHeading({ level: 3 }).run();
      }
    });
  };

  const setLink = () => {
    if (!editor) {
      return;
    }

    const previousUrl = editor.getAttributes("link").href as string | undefined;
    const url = window.prompt("Ссылка", previousUrl ?? "");

    if (url === null) {
      return;
    }

    runEditorAction(() => {
      if (!url.trim()) {
        editor.chain().focus().extendMarkRange("link").unsetLink().run();
        return;
      }

      editor
        .chain()
        .focus()
        .extendMarkRange("link")
        .setLink({ href: url.trim() })
        .run();
    });
  };

  const insertTable = () => {
    runEditorAction(() => {
      editor
        ?.chain()
        .focus()
        .insertTable({ rows: tableRows, cols: tableCols, withHeaderRow: true })
        .run();
    });
  };

  const currentBlockType = editor?.isActive("heading", { level: 1 })
    ? "h1"
    : editor?.isActive("heading", { level: 2 })
      ? "h2"
      : editor?.isActive("heading", { level: 3 })
        ? "h3"
        : "paragraph";

  const docUrl =
    selectedDoc && typeof window !== "undefined"
      ? `${window.location.origin}/app?section=docs&docId=${selectedDoc.id}`
      : "";

  const uploadProps: UploadProps = {
    multiple: true,
    showUploadList: false,
    beforeUpload: (file) => {
      if (selectedDoc) {
        uploadAttachmentMutation.mutate({ pageId: selectedDoc.id, file });
      }
      return false;
    },
  };

  return (
    <DocsShell $hasDoc={Boolean(selectedDoc)} $mobileListOpen={mobileListOpen}>
      <DocsSidebar
        isCreating={createPageMutation.isPending}
        isLoading={pagesQuery.isLoading}
        pagesCount={pages.length}
        pageTree={pageTree}
        selectedDoc={selectedDoc}
        selectedDocId={effectiveSelectedDocId}
        onCreatePage={(parentId) => createPageMutation.mutate(parentId)}
        onSelectDoc={selectDoc}
      />

      {!selectedDoc ? (
        <EmptyDoc>
          <Empty
            image={<FileAddOutlined style={{ color: "#1677ff", fontSize: 44 }} />}
            description="Создайте первый раздел документации"
          />
        </EmptyDoc>
      ) : (
        <DocEditor>
          <DocEditorHeader
            deletePending={deletePageMutation.isPending}
            docUrl={docUrl}
            selectedDoc={selectedDoc}
            titleDraft={titleDraft}
            updateError={updatePageMutation.error}
            updatePending={updatePageMutation.isPending}
            uploadError={uploadAttachmentMutation.error}
            uploadPending={uploadAttachmentMutation.isPending}
            uploadProps={uploadProps}
            onBackToList={() => setMobileListOpen(true)}
            onDelete={(pageId) => deletePageMutation.mutate(pageId)}
            onSave={(page) => updatePageMutation.mutate(page)}
            onTitleChange={setTitleDraft}
          />
          <DocEditorPane
            currentBlockType={currentBlockType}
            editor={editor}
            toolbarRevision={toolbarRevision}
            tableCols={tableCols}
            tableRows={tableRows}
            onApplyBlockType={applyBlockType}
            onInsertTable={insertTable}
            onRunEditorAction={runEditorAction}
            onSetLink={setLink}
            onTableColsChange={setTableCols}
            onTableRowsChange={setTableRows}
          />
        </DocEditor>
      )}
    </DocsShell>
  );
}
