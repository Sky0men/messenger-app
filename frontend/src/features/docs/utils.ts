import { getAssetUrl } from "@/lib/api";

import type { DocAttachment, DocPage } from "./types";

export type DocTreeNode = DocPage & {
  children: DocTreeNode[];
};

export function formatDate(value: string) {
  return new Intl.DateTimeFormat("ru-RU", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

export function getAttachmentUrl(attachment: DocAttachment) {
  return getAssetUrl(attachment.file_url) ?? attachment.file_url;
}

export function getFileInsertHtml(attachment: DocAttachment) {
  const url = getAttachmentUrl(attachment);
  const icon = attachment.content_type.startsWith("image/") ? "Изображение" : "Файл";

  return `
    <p>
      <a href="${url}" target="_blank" rel="noreferrer">
        ${icon}: ${attachment.file_name}
      </a>
    </p>
  `;
}

export function buildPageTree(pages: DocPage[]): DocTreeNode[] {
  const nodes = new Map<number, DocTreeNode>();
  const roots: DocTreeNode[] = [];

  for (const page of pages) {
    nodes.set(page.id, { ...page, children: [] });
  }

  for (const page of pages) {
    const node = nodes.get(page.id);
    if (!node) {
      continue;
    }

    const parent = page.parent_id ? nodes.get(page.parent_id) : null;
    if (parent) {
      parent.children.push(node);
    } else {
      roots.push(node);
    }
  }

  const sortNodes = (items: DocTreeNode[]) => {
    items.sort((a, b) => a.title.localeCompare(b.title, "ru"));
    items.forEach((item) => sortNodes(item.children));
  };
  sortNodes(roots);

  return roots;
}
