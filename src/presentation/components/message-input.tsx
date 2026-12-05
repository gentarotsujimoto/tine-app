"use client";

import { useEffect, useRef, useState } from "react";
import type { ChangeEvent, KeyboardEvent } from "react";
import type { ReplyTo } from "@/domain/entities/message";
import { validateAttachmentFile } from "@/application/use-cases/send-message";

interface MessageInputProps {
  onSend: (
    text: string,
    file: File | null,
    onProgress: (progress: number) => void
  ) => Promise<void>;
  disabled?: boolean;
  replyTo?: ReplyTo | null;
  onCancelReply?: () => void;
}

export function MessageInput({ onSend, disabled, replyTo, onCancelReply }: MessageInputProps) {
  const [value, setValue] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // プレビュー用の object URL を解放する
  useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const canSend = !disabled && !sending && (value.trim() !== "" || file !== null);

  const handleSend = async () => {
    if (!canSend) return;
    setSending(true);
    setProgress(0);
    setError(null);
    try {
      await onSend(value, file, setProgress);
      setValue("");
      setFile(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "送信に失敗しました");
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      void handleSend();
    }
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const selected = event.target.files?.[0] ?? null;
    event.target.value = ""; // 同じファイルを選び直せるようにする
    if (!selected) return;
    const validationError = validateAttachmentFile(selected);
    if (validationError) {
      setError(validationError);
      return;
    }
    setError(null);
    setFile(selected);
  };

  return (
    <div className="border-t bg-white">
      {/* 返信プレビューバー */}
      {replyTo && (
        <div className="flex items-center gap-2 border-b border-emerald-100 bg-emerald-50 px-3 py-2">
          <div className="w-0.5 self-stretch rounded-full bg-emerald-500" />
          <div className="min-w-0 flex-1">
            <div className="text-xs font-semibold text-emerald-600">
              {replyTo.displayName}
            </div>
            <div className="truncate text-xs text-gray-500">{replyTo.text}</div>
          </div>
          <button
            type="button"
            className="flex-shrink-0 rounded-full p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
            onClick={onCancelReply}
            aria-label="返信をキャンセル"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>
      )}

      {/* 添付プレビュー */}
      {file && previewUrl && (
        <div className="flex items-center gap-3 border-b px-3 py-2">
          <div className="relative h-16 w-16 flex-shrink-0 overflow-hidden rounded-lg bg-gray-100">
            {file.type.startsWith("video/") ? (
              <video src={previewUrl} className="h-full w-full object-cover" muted playsInline />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={previewUrl} alt="" className="h-full w-full object-cover" />
            )}
            {sending && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/50 text-xs font-semibold text-white">
                {Math.round(progress * 100)}%
              </div>
            )}
          </div>
          <div className="min-w-0 flex-1 truncate text-xs text-gray-500">{file.name}</div>
          {!sending && (
            <button
              type="button"
              className="flex-shrink-0 rounded-full p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
              onClick={() => setFile(null)}
              aria-label="添付を取り消す"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          )}
        </div>
      )}

      {error && <p className="px-3 pt-2 text-xs text-red-500">{error}</p>}

      <div className="flex items-end gap-2 p-3">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*,video/*"
          className="hidden"
          onChange={handleFileChange}
        />
        <button
          type="button"
          className="mb-0.5 flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full text-gray-500 transition hover:bg-gray-100 disabled:opacity-40"
          disabled={disabled || sending}
          onClick={() => fileInputRef.current?.click()}
          aria-label="画像・動画を添付"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="3" width="18" height="18" rx="2" />
            <circle cx="8.5" cy="8.5" r="1.5" />
            <polyline points="21 15 16 10 5 21" />
          </svg>
        </button>
        <textarea
          className="flex-1 resize-none rounded-xl border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
          rows={1}
          placeholder="メッセージを入力..."
          value={value}
          disabled={disabled || sending}
          onChange={(event) => setValue(event.target.value)}
          onKeyDown={handleKeyDown}
        />
        <button
          type="button"
          className="rounded-full bg-emerald-500 px-4 py-2 text-sm font-medium text-white transition disabled:opacity-40"
          disabled={!canSend}
          onClick={() => void handleSend()}
        >
          {sending ? "送信中" : "送信"}
        </button>
      </div>
    </div>
  );
}
