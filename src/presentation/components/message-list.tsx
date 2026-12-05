"use client";

import { useEffect, useRef } from "react";
import type { Attachment, Message } from "@/domain/entities/message";

function AttachmentView({ attachment }: { attachment: Attachment }) {
  const aspectRatio =
    attachment.width && attachment.height
      ? `${attachment.width} / ${attachment.height}`
      : undefined;

  if (attachment.type === "video") {
    return (
      <video
        src={attachment.url}
        poster={attachment.posterUrl ?? undefined}
        controls
        playsInline
        preload="metadata"
        className="max-h-80 w-full rounded-xl bg-black"
        style={{ aspectRatio }}
      />
    );
  }

  return (
    <a href={attachment.url} target="_blank" rel="noopener noreferrer">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={attachment.url}
        alt="添付画像"
        loading="lazy"
        className="max-h-80 w-full rounded-xl bg-gray-100 object-cover"
        style={{ aspectRatio }}
      />
    </a>
  );
}

interface MessageListProps {
  messages: Message[];
  currentUid: string | null;
  onReply: (message: Message) => void;
}

export function MessageList({ messages, currentUid, onReply }: MessageListProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  return (
    <div className="flex-1 space-y-2 overflow-y-auto bg-gray-50 px-3 py-4">
      {messages.length === 0 && (
        <p className="mt-8 text-center text-sm text-gray-400">
          まだメッセージはありません。最初のメッセージを送ってみましょう。
        </p>
      )}
      {messages.map((message) => {
        const isOwn = message.senderId === currentUid;
        return (
          <div
            key={message.id}
            className={`group flex items-end gap-1 ${isOwn ? "flex-row-reverse" : "flex-row"}`}
          >
            {/* 返信ボタン */}
            <button
              type="button"
              className="mb-1 flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full text-gray-400 opacity-0 transition-opacity hover:bg-gray-200 hover:text-gray-600 group-hover:opacity-100"
              onClick={() => onReply(message)}
              aria-label="返信"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="9 14 4 9 9 4" />
                <path d="M20 20v-7a4 4 0 0 0-4-4H4" />
              </svg>
            </button>

            {/* メッセージ本体 */}
            <div className={`flex flex-col ${isOwn ? "items-end" : "items-start"}`}>
              {!isOwn && (
                <span className="mb-0.5 ml-1 text-xs text-gray-500">
                  {message.displayName}
                </span>
              )}
              {message.attachment && (
                <div className={`w-60 max-w-[75vw] ${message.text || message.replyTo ? "mb-1" : ""}`}>
                  <AttachmentView attachment={message.attachment} />
                </div>
              )}
              {(message.text || message.replyTo) && (
              <div
                className={`max-w-[75%] whitespace-pre-wrap break-words rounded-2xl px-3 py-2 text-sm shadow-sm ${
                  isOwn
                    ? "rounded-br-sm bg-emerald-500 text-white"
                    : "rounded-bl-sm border bg-white text-gray-800"
                }`}
              >
                {/* 引用ブロック */}
                {message.replyTo && (
                  <div
                    className={`mb-2 rounded-lg border-l-4 px-2 py-1 text-xs ${
                      isOwn
                        ? "border-white/60 bg-emerald-600/40"
                        : "border-emerald-400 bg-gray-100"
                    }`}
                  >
                    <div className="mb-0.5 font-semibold truncate">
                      {message.replyTo.displayName}
                    </div>
                    <div className="truncate opacity-80">
                      {message.replyTo.text}
                    </div>
                  </div>
                )}
                {message.text}
              </div>
              )}
              {message.createdAt && (
                <span className="mt-0.5 text-[10px] text-gray-400">
                  {message.createdAt.toLocaleTimeString("ja-JP", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              )}
            </div>
          </div>
        );
      })}
      <div ref={bottomRef} />
    </div>
  );
}
