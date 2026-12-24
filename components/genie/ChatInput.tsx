"use client";

import { ArrowUp, Loader2 } from "lucide-react";

interface ChatInputProps {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  loading?: boolean;
}

export default function ChatInput({ value, onChange, onSend, loading = false }: ChatInputProps) {
  const canSend = value.trim().length > 0 && !loading;
  const send = () => {
    if (canSend) onSend();
  };
  return (
    <div className="shrink-0 border-t border-stone-200 bg-white px-4 py-2.5 sm:px-6">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          send();
        }}
        className="mx-auto flex max-w-3xl items-end gap-2 rounded-2xl border border-stone-300 bg-white py-1.5 pl-3 pr-1.5 focus-within:border-orange-500 focus-within:ring-2 focus-within:ring-orange-100"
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
          maxLength={500}
          placeholder="Tell Genie what you want to eat..."
          aria-label="Message Genie"
          className="field-sizing-content max-h-24 min-w-0 flex-1 resize-none bg-transparent py-1.5 text-sm leading-6 text-deep-charcoal outline-none placeholder:text-stone-500"
        />
        <button
          type="submit"
          disabled={!canSend}
          aria-label="Send message"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-tangerine-orange text-deep-charcoal hover:bg-orange-600 disabled:cursor-not-allowed disabled:bg-stone-200 disabled:text-stone-400"
        >
          {loading ? <Loader2 size={16} className="animate-spin" /> : <ArrowUp size={17} />}
        </button>
      </form>
      <p className="mt-1.5 text-center text-[11px] text-stone-500">Genie asks for your confirmation before placing an order.</p>
    </div>
  );
}