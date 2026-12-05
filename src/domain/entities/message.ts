export type AttachmentType = "image" | "video";

export interface Attachment {
  type: AttachmentType;
  url: string;
  /** 動画のサムネイル画像 URL */
  posterUrl?: string | null;
  width?: number | null;
  height?: number | null;
}

export interface ReplyTo {
  id: string;
  text: string;
  displayName: string;
}

export interface Message {
  id: string;
  text: string;
  senderId: string;
  displayName: string;
  createdAt: Date | null;
  replyTo?: ReplyTo | null;
  attachment?: Attachment | null;
}

export function attachmentLabel(type: AttachmentType): string {
  return type === "image" ? "[画像]" : "[動画]";
}
