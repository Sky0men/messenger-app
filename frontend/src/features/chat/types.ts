export type UserPreview = {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  position?: string | null;
  avatar_url?: string | null;
};

export type Message = {
  id: number;
  conversation_id: number;
  sender_id: number;
  text: string;
  is_read: boolean;
  is_edited: boolean;
  is_deleted: boolean;
  edited_at?: string | null;
  deleted_at?: string | null;
  forwarded_from_message_id?: number | null;
  created_at: string;
  sender: UserPreview;
  forwarded_from_sender?: UserPreview | null;
  attachments: MessageAttachment[];
  delivery_status?: "sending" | "failed";
  retry_payload?: {
    files: File[];
    text: string;
  };
};

export type MessageAttachment = {
  id: number;
  message_id: number;
  file_url: string;
  file_name: string;
  content_type: string;
  size: number;
};

export type Conversation = {
  id: number;
  type: "private" | "group";
  name?: string | null;
  participant?: UserPreview | null;
  participants: UserPreview[];
  last_message?: Message | null;
  unread_count: number;
};

export type ActiveChat =
  | { kind: "conversation"; id: number }
  | { kind: "contact"; id: number };
