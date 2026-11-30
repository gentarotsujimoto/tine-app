"use client";

import { useState } from "react";
import type { KeyboardEvent } from "react";
import type { ReplyTo } from "@/domain/entities/message";

interface MessageInputProps {
  onSend: (text: string) => void;
  disabled?: boolean;
  replyTo?: ReplyTo | null;
  onCancelReply?: () => void;
}

export function MessageInput({ onSend, disabled, replyTo, onCancelReply }: MessageInputProps) {
  const [value, setValue] = useState("");

  const handleSend = () => {
    if (!value.trim()) return;
    onSend(value);
    setValue("");
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      handleSend();
    }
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

      <div className="flex items-end gap-2 p-3">
        <textarea
          className="flex-1 resize-none rounded-xl border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
          rows={1}
          placeholder="メッセージを入力..."
          value={value}
          disabled={disabled}
          onChange={(event) => setValue(event.target.value)}
          onKeyDown={handleKeyDown}
        />
        <button
          type="button"
          className="rounded-full bg-emerald-500 px-4 py-2 text-sm font-medium text-white transition disabled:opacity-40"
          disabled={disabled || !value.trim()}
          onClick={handleSend}
        >
          送信
        </button>
      </div>
    </div>
  );
}
