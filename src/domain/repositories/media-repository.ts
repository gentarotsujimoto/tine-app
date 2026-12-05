import type { Attachment } from "@/domain/entities/message";

export interface UploadOptions {
  /** 0〜1 のアップロード進捗 */
  onProgress?: (progress: number) => void;
}

export interface MediaRepository {
  upload(file: File, options?: UploadOptions): Promise<Attachment>;
}
