"use client";

import { useState } from "react";
import { Check, Copy, Sparkles, User } from "lucide-react";

export interface Message {
  id: number;
  role: "user" | "assistant";
  content: string;
}

interface ChatMessageProps {
  message: Message;
}

const renderContent = (content: string) =>
  content.split(/(\*\*[^*]+\*\*)/g).map((part, index) =>
    part.startsWith("**") && part.endsWith("**") ? <strong key={index}>{part.slice(2, -2)}</strong> : part,
  );

export default function ChatMessage({ message }: ChatMessageProps) {
  const [copied, setCopied] = useState(false);
  const isUser = message.role === "user";
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };
  return (
    <div className={`hero-rise group flex gap-3 ${isUser ? "flex-row-reverse" : ""}`}>
      <div
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl shadow-sm ${
          isUser ? "bg-stone-200 text-stone-700" : "bg-linear-to-br from-orange-400 to-orange-600 text-deep-charcoal"
        }`}
      >
        {isUser ? <User size={18} /> : <Sparkles size={18} />}
      </div>
      <div className={`flex min-w-0 max-w-[85%] flex-col sm:max-w-[75%] ${isUser ? "items-end" : "items-start"}`}>
        <p className="mb-1.5 px-1 text-xs font-bold text-stone-600">{isUser ? "You" : "Twiggy Genie"}</p>
        <div
          className={`whitespace-pre-wrap wrap-break-word rounded-3xl px-5 py-3.5 text-sm leading-7 ${
            isUser
              ? "rounded-tr-md bg-deep-charcoal text-white!"
              : "rounded-tl-md border border-stone-200 bg-white text-stone-800 shadow-sm"
          }`}
        >
          {renderContent(message.content)}
        </div>
        {!isUser && (
          <button
            type="button"
            onClick={() => void copy()}
            className="mt-1.5 flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-semibold text-stone-500 transition hover:bg-stone-100 hover:text-stone-800 focus-visible:opacity-100 sm:opacity-0 sm:group-hover:opacity-100"
          >
            {copied ? <Check size={13} className="text-green-600" /> : <Copy size={13} />}
            {copied ? "Copied" : "Copy"}
          </button>
        )}
      </div>
    </div>
  );
}