"use client";

import { FileAddOutlined, PlusOutlined } from "@ant-design/icons";
import { Button, Empty, Spin, Typography } from "antd";

import {
  DocsSidebar as DocsSidebarRoot,
  PageButton,
  PageButtonText,
  PageList,
  PageTree,
  PageTreeChildren,
  SidebarHead,
} from "../DocsView.styles";
import { formatDate } from "../utils";
import type { DocPage } from "../types";
import type { DocTreeNode } from "../utils";

type DocsSidebarProps = {
  isCreating: boolean;
  isLoading: boolean;
  pagesCount: number;
  pageTree: DocTreeNode[];
  selectedDoc: DocPage | null;
  selectedDocId: number | null;
  onCreatePage: (parentId: number | null) => void;
  onSelectDoc: (pageId: number) => void;
};

function DocsPageTree({
  nodes,
  selectedDocId,
  onCreatePage,
  onSelectDoc,
}: {
  nodes: DocTreeNode[];
  selectedDocId: number | null;
  onCreatePage: (parentId: number | null) => void;
  onSelectDoc: (pageId: number) => void;
}) {
  return (
    <PageTree>
      {nodes.map((page) => (
        <div key={page.id}>
          <PageButton
            type="button"
            $active={page.id === selectedDocId}
            onClick={() => onSelectDoc(page.id)}
          >
            <PageButtonText>
              <strong>{page.title}</strong>
              <span>
                {page.parent_id ? "Внутренний документ" : "Раздел"} · обновлен{" "}
                {formatDate(page.updated_at)}
              </span>
            </PageButtonText>
            <Button
              size="small"
              type="text"
              icon={<PlusOutlined />}
              title={`Создать документ внутри «${page.title}»`}
              onClick={(event) => {
                event.stopPropagation();
                onCreatePage(page.id);
              }}
            />
          </PageButton>
          {page.children.length > 0 && (
            <PageTreeChildren>
              <DocsPageTree
                nodes={page.children}
                selectedDocId={selectedDocId}
                onCreatePage={onCreatePage}
                onSelectDoc={onSelectDoc}
              />
            </PageTreeChildren>
          )}
        </div>
      ))}
    </PageTree>
  );
}

export function DocsSidebar({
  isCreating,
  isLoading,
  pagesCount,
  pageTree,
  selectedDoc,
  selectedDocId,
  onCreatePage,
  onSelectDoc,
}: DocsSidebarProps) {
  return (
    <DocsSidebarRoot>
      <SidebarHead>
        <Typography.Title level={2}>Документация</Typography.Title>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          loading={isCreating}
          onClick={() => onCreatePage(null)}
        >
          Создать раздел
        </Button>
        <Button
          icon={<FileAddOutlined />}
          disabled={!selectedDoc}
          loading={isCreating}
          onClick={() => onCreatePage(selectedDoc?.id ?? null)}
        >
          {selectedDoc ? `Создать внутри «${selectedDoc.title}»` : "Выберите раздел"}
        </Button>
      </SidebarHead>

      {isLoading ? (
        <Spin />
      ) : pagesCount === 0 ? (
        <Empty description="Разделов пока нет" />
      ) : (
        <PageList>
          <DocsPageTree
            nodes={pageTree}
            selectedDocId={selectedDocId}
            onCreatePage={onCreatePage}
            onSelectDoc={onSelectDoc}
          />
        </PageList>
      )}
    </DocsSidebarRoot>
  );
}
