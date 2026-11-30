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
}
