
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Leaf,
  Menu,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Wallet,
} from "lucide-react";

import ChatMessage, { type Message } from "./ChatMessage";
import ChatInput from "./ChatInput";
import LiveCartPanel from "./LiveCartPanel";
import ConversationSidebar from "./ConversationSidebar";

import { sendChatMessage } from "../../services/genie.service";
import { getConversationDetails } from "../../services/conversation.service";

const STARTERS = [
  {
    icon: Wallet,
    title: "Stay on budget",
    prompt: "Find a vegetarian dinner under ₹400",
  },
  {
    icon: Leaf,
    title: "Follow food rules",
    prompt: "Suggest Jain-friendly dishes",
  },
  {
    icon: Star,
    title: "Go top rated",
    prompt: "Show me the top-rated biryani",
  },
  {
    icon: ShieldCheck,
    title: "Avoid allergens",
    prompt: "Find dishes without peanuts",
  },
];

export default function GenieChat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [cartOpen, setCartOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [conversationId, setConversationId] = useState<string>();
  const [historyKey, setHistoryKey] = useState(0);
  const [cartKey, setCartKey] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpening, setIsOpening] = useState(false);
  const [error, setError] = useState("");

  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prompt = new URLSearchParams(window.location.search).get("prompt");

    if (prompt) {
      setInput(prompt);
    }
  }, []);

  useEffect(() => {
    if (messages.length > 0) {
      endRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
    }
  }, [messages, isLoading]);

  const sendMessage = async (value = input) => {
    const content = value.trim();

    if (!content || isLoading || isOpening) return;

    setError("");

    setMessages((current) => [
      ...current,
      {
        id: Date.now(),
        role: "user",
        content,
      },
    ]);

    setInput("");
    setIsLoading(true);

    try {
      const response = await sendChatMessage({
        message: content,
        ...(conversationId ? { conversationId } : {}),
      });

      setConversationId(response.conversationId);

      setMessages((current) => [
        ...current,
        {
          id: Date.now() + 1,
          role: "assistant",
          content: response.reply,
        },
      ]);

      setHistoryKey((key) => key + 1);
      setCartKey((key) => key + 1);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to connect to Genie. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  const openConversation = async (id: string) => {
    setHistoryOpen(false);

    if (id === conversationId || isLoading || isOpening) return;

    setIsOpening(true);
    setError("");

    try {
      const conversation = await getConversationDetails(id);

      setConversationId(conversation.conversationId);

      setMessages(
        conversation.messages.map((message, index) => ({
          id: index + 1,
          role: message.role,
          content: message.content,
        })),
      );

      setCartKey((key) => key + 1);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to open this conversation.",
      );
    } finally {
      setIsOpening(false);
    }
  };

  const startNewChat = () => {
    if (isLoading || isOpening) return;

    setConversationId(undefined);
    setMessages([]);
    setInput("");
    setError("");
    setHistoryOpen(false);
  };

  return (
    <main className="flex h-dvh flex-col overflow-hidden bg-stone-50 text-deep-charcoal">
      <header className="flex h-16 shrink-0 items-center justify-between border-b border-stone-200 bg-white px-4 lg:px-6">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            aria-label="Back to home"
            className="rounded-xl p-2 text-stone-600 hover:bg-stone-100"
          >
            <ArrowLeft size={19} />
          </Link>

          <button
            type="button"
            onClick={() => setHistoryOpen(true)}
            aria-label="Show chat history"
            className="rounded-xl p-2 text-stone-600 hover:bg-stone-100 lg:hidden"
          >
            <Menu size={19} />
          </button>

          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-tangerine-orange">
            <Sparkles size={20} />
          </span>

          <div>
            <h1 className="font-display text-base font-extrabold">
              Genie AI
            </h1>
            <p className="flex items-center gap-1.5 text-xs font-semibold text-green-700">
              <span className="h-2 w-2 animate-pulse rounded-full bg-green-500" />
              Your food copilot
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setCartOpen(true)}
          className="flex items-center gap-2 rounded-xl bg-deep-charcoal px-4 py-2.5 text-xs font-bold text-white xl:hidden"
        >
          <ShoppingBag size={16} />
          Cart
        </button>
      </header>

      <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[270px_minmax(0,1fr)] xl:grid-cols-[270px_minmax(0,1fr)_340px]">
        {historyOpen && (
          <button
            type="button"
            aria-label="Close chat history"
            onClick={() => setHistoryOpen(false)}
            className="fixed inset-0 z-30 bg-black/40 lg:hidden"
          />
        )}

        <div
          className={`fixed inset-y-0 left-0 z-40 w-72 transition-transform lg:static lg:z-auto lg:w-auto lg:min-h-0 lg:translate-x-0 ${
            historyOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <ConversationSidebar
            activeConversationId={conversationId}
            refreshKey={historyKey}
            onSelect={openConversation}
            onNewChat={startNewChat}
          />
        </div>

        <section className="flex min-h-0 min-w-0 flex-col">
          <div className="min-h-0 flex-1 overflow-y-auto px-4 py-6 sm:px-8">
            {isOpening ? (
              <p className="py-20 text-center text-sm text-stone-500">
                Opening conversation...
              </p>
            ) : messages.length === 0 ? (
              <div className="mx-auto max-w-2xl py-6 text-center">
                <span className="genie-orb mx-auto flex h-16 w-16 items-center justify-center">
                  <Sparkles size={28} className="text-white" />
                </span>

                <h2 className="mt-8 font-display text-3xl font-extrabold sm:text-4xl">
                  What are you{" "}
                  <span className="text-orange-600">craving</span> today?
                </h2>

                <p className="mt-3 text-sm text-stone-600">
                  Ask in your own words. Genie finds dishes and helps build
                  your cart.
                </p>

                <div className="mt-8 grid gap-3 text-left sm:grid-cols-2">
                  {STARTERS.map(({ icon: Icon, title, prompt }) => (
                    <button
                      key={title}
                      type="button"
                      disabled={isLoading || isOpening}
                      onClick={() => void sendMessage(prompt)}
                      className="rounded-2xl border border-stone-200 bg-white p-4 text-left transition hover:-translate-y-1 hover:border-orange-400 hover:shadow-lg disabled:opacity-50"
                    >
                      <Icon size={18} className="text-orange-600" />
                      <p className="mt-3 text-sm font-bold">{title}</p>
                      <p className="mt-1 text-xs text-stone-600">
                        {prompt}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="mx-auto max-w-3xl space-y-6">
                {messages.map((message) => (
                  <ChatMessage key={message.id} message={message} />
                ))}
              </div>
            )}

            {isLoading && (
              <div
                role="status"
                className="mx-auto mt-6 flex max-w-3xl items-center gap-2 text-sm text-stone-600"
              >
                {[0, 1, 2].map((dot) => (
                  <span
                    key={dot}
                    style={{ animationDelay: `${dot * 0.15}s` }}
                    className="h-2 w-2 animate-bounce rounded-full bg-orange-500"
                  />
                ))}
                <span className="ml-2">Genie is working on it...</span>
              </div>
            )}

            {error && (
              <p
                role="alert"
                className="mx-auto mt-5 max-w-3xl rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                {error}
              </p>
            )}

            <div ref={endRef} />
          </div>

          <ChatInput
            value={input}
            onChange={setInput}
            onSend={() => void sendMessage()}
            loading={isLoading || isOpening}
          />
        </section>

        <LiveCartPanel
          open={cartOpen}
          onClose={() => setCartOpen(false)}
          refreshKey={cartKey}
        />
      </div>
    </main>
  );
}
