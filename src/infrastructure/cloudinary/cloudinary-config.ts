// Cloudinary の公開設定値。
// unsigned upload preset はクライアントに公開される前提のもので、
// サイズ上限・許可形式などの制限は Cloudinary 側の preset 設定で行います。
export const cloudinaryConfig = {
  cloudName: "vyriinj2",
  uploadPreset: "tine-app-unsigned",
  folder: "tine-app",
};

export function isCloudinaryConfigured(): boolean {
  return (
    !cloudinaryConfig.cloudName.startsWith("YOUR_") &&
    !cloudinaryConfig.uploadPreset.startsWith("YOUR_")
  );
}
