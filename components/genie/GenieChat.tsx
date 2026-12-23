"use client";

import { useState } from "react";
import Link from "next/link";
import {ArrowLeft, Bot, MapPin, ShoppingBag, Sparkles,} from "lucide-react";

import ChatMessage, { type Message } from "./ChatMessage";
import ChatInput from "./ChatInput";
import SuggestedPrompts from "./SuggestedPrompts";
import LiveCartPanel from "./LiveCartPanel";

export default function GenieChat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [cartOpen, setCartOpen] = useState(false);

  const sendMessage = (value = input) => {
    const content = value.trim();
    if (!content) return;

    setMessages((current) => [
      ...current,
      {
        id: Date.now(),
        role: "user",
        content,
      },
    ]);

    setInput("");
  };

  return (
    <main className="min-h-screen bg-warm-cream text-deep-charcoal">
      <header className="sticky top-0 z-30 border-b border-stone-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-375 items-center justify-between px-5 lg:px-8">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              aria-label="Back to home"
              className="rounded-xl p-2 text-stone-500 transition hover:bg-stone-100"
            >
              <ArrowLeft size={19} />
            </Link>

            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-500 text-white">
                <Sparkles size={21} />
              </div>

              <div>
                <h1 className="font-display text-lg font-extrabold">
                  Genie AI
                </h1>
                <p className="text-[10px] font-semibold text-green-600">
                  Your intelligent food assistant
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden items-center gap-2 rounded-full bg-stone-100 px-3 py-2 text-xs font-semibold text-stone-600 sm:flex">
              <MapPin size={13} />
              Your delivery location
            </span>

            <button
              type="button"
              onClick={() => setCartOpen((open) => !open)}
              className="relative flex items-center gap-2 rounded-xl bg-deep-charcoal px-4 py-2.5 text-xs font-bold text-white transition hover:bg-stone-800"
            >
              <ShoppingBag size={16} />
              Cart
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-375 lg:grid-cols-[minmax(0,1fr)_350px]">
        <section className="flex min-h-[calc(100vh-64px)] flex-col border-r border-stone-200">
          <div className="flex-1 px-5 py-8 sm:px-8 lg:px-12">
            {messages.length === 0 ? (
              <div className="mx-auto flex max-w-3xl flex-col items-center pt-10 text-center sm:pt-20">
                <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-[28px] bg-orange-100 text-orange-600">
                  <Bot size={38} />
                </div>

                <span className="rounded-full bg-orange-50 px-4 py-2 text-[10px] font-extrabold uppercase tracking-[0.2em] text-orange-700">
                  Meet your food genie
                </span>

                <h2 className="mt-6 font-display text-3xl font-extrabold leading-tight sm:text-5xl">
                  What are you
                  <span className="text-orange-500"> craving </span>
                  today?
                </h2>

                <p className="mt-5 max-w-lg text-sm leading-7 text-stone-500">
                  Tell Genie what you want. Discover restaurants, find
                  dishes and build your perfect meal.
                </p>

                <div className="mt-10">
                  <SuggestedPrompts onSelect={sendMessage} />
                </div>
              </div>
            ) : (
              <div className="mx-auto max-w-3xl space-y-7">
                {messages.map((message) => (
                  <ChatMessage key={message.id} message={message} />
                ))}
              </div>
            )}
          </div>

          <ChatInput
            value={input}
            onChange={setInput}
            onSend={() => sendMessage()}
          />
        </section>

        <LiveCartPanel
          open={cartOpen}
          onClose={() => setCartOpen(false)}
        />
      </div>
    </main>
  );
}
