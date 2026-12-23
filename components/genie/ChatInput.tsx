"use client";

import { ArrowUp, Loader2, ShieldCheck, Sparkles } from "lucide-react";

interface ChatInputProps {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  loading?: boolean;
}

const SUGGESTIONS = ["Veg dinner under ₹400", "Jain-friendly options", "Top-rated biryani", "Dishes without peanuts"];
const MAX_LENGTH = 500;

export default function ChatInput({ value, onChange, onSend, loading = false }: ChatInputProps) {
  const canSend = value.trim().length > 0 && !loading;
  const send = () => {
    if (canSend) onSend();
  };
  return (
    <div className="border-t border-stone-200 bg-white px-4 py-4 sm:px-6">
      <div className="mx-auto max-w-3xl">
        <div className="mb-3 flex gap-2 overflow-x-auto pb-1">
          {SUGGESTIONS.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => onChange(suggestion)}
              disabled={loading}
              className="flex shrink-0 items-center gap-1.5 rounded-full border border-stone-200 bg-white px-3 py-2 text-xs font-semibold text-stone-700 transition hover:-translate-y-0.5 hover:border-orange-400 hover:bg-orange-50 disabled:opacity-50"
            >
              <Sparkles size={12} className="text-orange-600" />
              {suggestion}
            </button>
          ))}
        </div>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            send();
          }}
          className="rounded-3xl border border-stone-300 bg-white p-3 shadow-lg shadow-stone-900/5 transition focus-within:border-orange-500 focus-within:ring-4 focus-within:ring-orange-100"
        >
          <textarea
            value={value}
            onChange={(event) => onChange(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                event.preventDefault();
                send();
              }
            }}
            rows={1}
            maxLength={MAX_LENGTH}
            placeholder="Tell Genie what you want to eat..."
            aria-label="Message Genie"
            className="field-sizing-content max-h-36 min-h-10 w-full resize-none bg-transparent px-2 py-2 text-sm leading-6 text-deep-charcoal outline-none placeholder:text-stone-500"
          />
          <div className="mt-1 flex items-center justify-between gap-3">
            <p className="px-2 text-xs text-stone-500">
              <span className="hidden sm:inline">Enter to send · Shift + Enter for a new line · </span>
              {value.length}/{MAX_LENGTH}
            </p>
            <button
              type="submit"
              disabled={!canSend}
              aria-label="Send message"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-tangerine-orange text-deep-charcoal transition hover:scale-105 hover:bg-orange-600 disabled:cursor-not-allowed disabled:bg-stone-200 disabled:text-stone-400"
            >
              {loading ? <Loader2 size={17} className="animate-spin" /> : <ArrowUp size={18} />}
            </button>
          </div>
        </form>
        <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-xs text-stone-500">
          <ShieldCheck size={13} className="shrink-0 text-green-600" />
          Genie always asks for your confirmation before placing an order.
        </p>
      </div>
    </div>
  );
}