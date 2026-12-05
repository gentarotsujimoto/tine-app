import type { Attachment } from "@/domain/entities/message";
import type {
  MediaRepository,
  UploadOptions,
} from "@/domain/repositories/media-repository";
import { cloudinaryConfig, isCloudinaryConfigured } from "./cloudinary-config";

const MAX_IMAGE_SIDE = 1600;

interface CloudinaryUploadResponse {
  secure_url: string;
  resource_type: "image" | "video" | "raw";
  format: string;
  width?: number;
  height?: number;
}

/**
 * 大きな画像をアップロード前にブラウザ側で縮小し、無料枠の消費を抑える。
 * デコードできない形式 (HEIC など) や GIF はそのまま返す。
 */
async function shrinkImage(file: File): Promise<Blob> {
  if (!file.type.startsWith("image/") || file.type === "image/gif" || file.type === "image/svg+xml") {
    return file;
  }
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, MAX_IMAGE_SIDE / Math.max(bitmap.width, bitmap.height));
    if (scale === 1 && file.size < 2 * 1024 * 1024) {
      bitmap.close();
      return file;
    }
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", 0.85)
    );
    return blob && blob.size < file.size ? blob : file;
  } catch {
    return file;
  }
}

/** Cloudinary の配信 URL の /upload/ の直後に変換パラメータを差し込む */
function withTransform(url: string, transform: string): string {
  return url.replace("/upload/", `/upload/${transform}/`);
}

function replaceExtension(url: string, ext: string): string {
  return url.replace(/\.[^./]+$/, `.${ext}`);
}

function postToCloudinary(
  body: FormData,
  onProgress?: (progress: number) => void
): Promise<CloudinaryUploadResponse> {
  const endpoint = `https://api.cloudinary.com/v1_1/${cloudinaryConfig.cloudName}/auto/upload`;
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", endpoint);
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress?.(event.loaded / event.total);
    };
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve(JSON.parse(xhr.responseText) as CloudinaryUploadResponse);
      } else {
        let message = `アップロードに失敗しました (${xhr.status})`;
        try {
          message = JSON.parse(xhr.responseText).error?.message ?? message;
        } catch {}
        reject(new Error(message));
      }
    };
    xhr.onerror = () => reject(new Error("アップロード中に通信エラーが発生しました"));
    xhr.send(body);
  });
}

export class CloudinaryMediaRepository implements MediaRepository {
  async upload(file: File, options?: UploadOptions): Promise<Attachment> {
    if (!isCloudinaryConfigured()) {
      throw new Error("Cloudinary が未設定です (cloudinary-config.ts)");
    }

    const body = new FormData();
    body.append("file", await shrinkImage(file));
    body.append("upload_preset", cloudinaryConfig.uploadPreset);
    body.append("folder", cloudinaryConfig.folder);

    const res = await postToCloudinary(body, options?.onProgress);

    if (res.resource_type === "video") {
      // .mov (HEVC) なども含めて、どのブラウザでも再生できる mp4 で配信する
      const url = withTransform(res.secure_url, "q_auto");
      return {
        type: "video",
        url: res.format === "mp4" ? url : replaceExtension(url, "mp4"),
        posterUrl: replaceExtension(withTransform(res.secure_url, "so_0"), "jpg"),
        width: res.width ?? null,
        height: res.height ?? null,
      };
    }

    if (res.resource_type === "image") {
      return {
        type: "image",
        url: withTransform(res.secure_url, `f_auto,q_auto,c_limit,w_${MAX_IMAGE_SIDE}`),
        width: res.width ?? null,
        height: res.height ?? null,
      };
    }

    throw new Error("画像または動画を選択してください");
  }
}
