import type { UserPreview } from "@/features/chat/types";

export type DocAttachment = {
  id: number;
  page_id: number;
  uploaded_by_id: number;
  file_url: string;
  file_name: string;
  content_type: string;
  size: number;
  created_at: string;
  uploaded_by: UserPreview;
};

export type DocPage = {
  id: number;
  title: string;
  content: string;
  parent_id: number | null;
  creator_id: number;
  updated_by_id: number | null;
  created_at: string;
  updated_at: string;
  creator: UserPreview;
  updated_by: UserPreview | null;
  attachments: DocAttachment[];
};

export type DocPageCreatePayload = {
  title: string;
  content?: string;
  parent_id?: number | null;
};

export type DocPageUpdatePayload = {
  title?: string;
  content?: string;
  parent_id?: number | null;
};
