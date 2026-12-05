import type { ChatRepository } from "@/domain/repositories/chat-repository";
import type { MediaRepository } from "@/domain/repositories/media-repository";
import type { ReplyTo } from "@/domain/entities/message";

// Cloudinary 無料プランの 1 ファイルあたりの上限に合わせる
const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const MAX_VIDEO_BYTES = 100 * 1024 * 1024;

export interface SendMessageInput {
  text: string;
  senderId: string;
  displayName: string;
  replyTo?: ReplyTo | null;
  file?: File | null;
  onUploadProgress?: (progress: number) => void;
}

export function validateAttachmentFile(file: File): string | null {
  if (file.type.startsWith("image/")) {
    return file.size > MAX_IMAGE_BYTES ? "画像は 10MB までです" : null;
  }
  if (file.type.startsWith("video/")) {
    return file.size > MAX_VIDEO_BYTES ? "動画は 100MB までです" : null;
  }
  return "画像または動画を選択してください";
}

export class SendMessageUseCase {
  constructor(
    private readonly chatRepository: ChatRepository,
    private readonly mediaRepository: MediaRepository
  ) {}

  async execute(roomId: string, input: SendMessageInput): Promise<void> {
    const { text, file, onUploadProgress, ...rest } = input;
    if (!text.trim() && !file) return;

    let attachment = null;
    if (file) {
      const error = validateAttachmentFile(file);
      if (error) throw new Error(error);
      attachment = await this.mediaRepository.upload(file, {
        onProgress: onUploadProgress,
      });
    }

    await this.chatRepository.sendMessage(roomId, { ...rest, text, attachment });
  }
}
