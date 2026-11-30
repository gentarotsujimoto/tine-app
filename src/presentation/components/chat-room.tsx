"use client";

import { useState, useCallback } from "react";
import { useChat } from "@/presentation/hooks/use-chat";
import type { Message, ReplyTo } from "@/domain/entities/message";
import { MessageList } from "./message-list";
import { MessageInput } from "./message-input";

interface ChatRoomProps {
  roomId: string;
}

export function ChatRoom({ roomId }: ChatRoomProps) {
  const { messages, uid, isReady, sendMessage } = useChat(roomId);
  const [replyingTo, setReplyingTo] = useState<ReplyTo | null>(null);

  const handleReply = useCallback((message: Message) => {
    setReplyingTo({
      id: message.id,
      text: message.text,
      displayName: message.displayName,
    });
  }, []);

  const handleSend = useCallback(
    async (text: string) => {
      await sendMessage(text, replyingTo);
      setReplyingTo(null);
    },
    [sendMessage, replyingTo]
  );

  return (
    <div className="mx-auto flex h-dvh max-w-2xl flex-col bg-white shadow-lg">
      <header className="border-b bg-emerald-600 px-4 py-3 font-semibold text-white">
        Tine チャット
      </header>
      <MessageList messages={messages} currentUid={uid} onReply={handleReply} />
      <MessageInput
        onSend={handleSend}
        disabled={!isReady}
        replyTo={replyingTo}
        onCancelReply={() => setReplyingTo(null)}
      />
    </div>
  );
}
