"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { ArrowRight, Bike, Check, ChefHat, ChevronLeft, ChevronRight, ClipboardCheck, Clock3, Copy, Flame, House, ImageOff, IndianRupee, Leaf, PartyPopper, ShoppingBag, Sparkles, Square, Star, Store, TriangleAlert, Volume2, X, type LucideIcon } from "lucide-react";

export interface Message {
  id: number;
  role: "user" | "assistant";
  content: string;
}

export interface OrderTracking {
  orderId: string;
  status: string;
  updatedAt?: string;
}

interface Card {
  src: string;
  title: string;
  details: string[];
}

type Block = { type: "text"; text: string } | { type: "cards"; heading: string; cards: Card[] };

const IMAGE = /^\s*!\[([^\]]*)\]\((https:\/\/[^\s)]+)(?:\s+[^)]*)?\)\s*$/;
const HEADING = /^#{1,3}\s+(.+)$/;
const LIST = /^\s*[-*•]\s+/;
const ACTION = "flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium text-stone-500 transition hover:bg-stone-100 hover:text-stone-900";
const ARROW = "flex h-9 w-9 items-center justify-center rounded-full border border-stone-200 bg-white text-stone-600 transition hover:border-orange-300 hover:bg-orange-50 hover:text-orange-700";

const ORDER_STEPS: { status: string; label: string; note: string; icon: LucideIcon }[] = [
  { status: "PLACED", label: "Order placed", note: "Waiting for the restaurant to accept.", icon: ClipboardCheck },
  { status: "ACCEPTED", label: "Restaurant accepted", note: "Your order is in the kitchen queue.", icon: Store },
  { status: "PREPARING", label: "Preparing your food", note: "The kitchen is cooking your order.", icon: ChefHat },
  { status: "OUT_FOR_DELIVERY", label: "Out for delivery", note: "Your food is on the way.", icon: Bike },
  { status: "DELIVERED", label: "Delivered", note: "Enjoy your meal.", icon: House },
];

const safeImageUrl = (value: string): boolean => {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password;
  } catch {
    return false;
  }
};

function parseReply(content: string): Block[] {
  const blocks: Block[] = [];
  let buffer: string[] = [];
  let currentCard: Card | null = null;
  let currentHeading = "";
  const flushText = () => {
    const text = buffer.join("\n").trim();
    if (text) blocks.push({ type: "text", text });
    buffer = [];
  };
  const flushCard = () => {
    if (!currentCard) return;
    const existing = blocks[blocks.length - 1];
    if (existing?.type === "cards" && existing.heading === currentHeading) existing.cards.push(currentCard);
    else blocks.push({ type: "cards", heading: currentHeading, cards: [currentCard] });
    currentCard = null;
  };
  for (const line of content.split(/\r?\n/)) {
    const image = line.match(IMAGE);
    const heading = line.match(HEADING);
    if (image) {
      flushCard();
      while (buffer.length > 0 && !buffer[buffer.length - 1].trim()) buffer.pop();
      flushText();
      const src = image[2].trim();
      if (!safeImageUrl(src)) continue;
      currentCard = { title: image[1].trim() || "Food item", src, details: [] };
      continue;
    }
    if (heading) {
      flushCard();
      flushText();
      currentHeading = heading[1].trim();
      buffer.push(line);
      continue;
    }
    if (currentCard && LIST.test(line)) {
      currentCard.details.push(line.replace(LIST, "").trim());
      continue;
    }
    if (currentCard && !line.trim()) continue;
    if (currentCard) flushCard();
    if (line.trim() !== "---") buffer.push(line);
  }
  flushCard();
  flushText();
  return blocks;
}

const markdownComponents: Components = {
  h1: ({ children }) => <h2 className="font-display text-xl font-bold text-stone-900">{children}</h2>,
  h2: ({ children }) => <h3 className="font-display text-lg font-bold text-stone-900">{children}</h3>,
  h3: ({ children }) => <h3 className="font-display text-base font-bold text-stone-900">{children}</h3>,
  p: ({ children }) => <p className="text-[14px] leading-6 text-stone-700">{children}</p>,
  strong: ({ children }) => <strong className="font-semibold text-stone-900">{children}</strong>,
  ul: ({ children }) => <ul className="my-2 list-disc space-y-1.5 pl-5 marker:text-orange-500">{children}</ul>,
  ol: ({ children }) => <ol className="my-2 list-decimal space-y-1.5 pl-5 marker:text-orange-500">{children}</ol>,
  li: ({ children }) => <li className="pl-1 text-[13px] leading-6 text-stone-600">{children}</li>,
  table: ({ children }) => (
    <div className="max-w-full overflow-x-auto rounded-xl border border-stone-200 bg-white">
      <table className="w-full min-w-85 text-left text-[13px] tabular-nums">{children}</table>
    </div>
  ),
  th: ({ children }) => <th className="bg-stone-50 px-3 py-3 font-semibold text-stone-800">{children}</th>,
  td: ({ children }) => <td className="border-t border-stone-100 px-3 py-3 text-stone-600">{children}</td>,
  a: ({ children, href }) =>
    href?.startsWith("https://") || href?.startsWith("http://") ? (
      <a href={href} target="_blank" rel="noopener noreferrer" className="font-semibold text-orange-700 underline underline-offset-2">
        {children}
      </a>
    ) : (
      <>{children}</>
    ),
  img: () => null,
};

function FoodImage({ src, alt }: { src: string; alt: string }) {
  const [failed, setFailed] = useState(false);
  if (!safeImageUrl(src) || failed) {
    return (
      <div className="flex h-full min-h-47.5 w-full items-center justify-center bg-stone-100">
        <div className="text-center text-stone-400">
          <ImageOff size={28} className="mx-auto mb-2" />
          <span className="text-xs">Image unavailable</span>
        </div>
      </div>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} loading="lazy" referrerPolicy="no-referrer" onError={() => setFailed(true)} className="h-full min-h-47.5 w-full object-cover transition-transform duration-500 group-hover:scale-105" />
  );
}

function FoodCard({ card }: { card: Card }) {
  return (
    <article className="group h-full overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-orange-200 hover:shadow-lg">
      <div className="relative h-47.5 overflow-hidden bg-stone-100">
        <FoodImage src={card.src} alt={card.title} />
        <div className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full border border-white/20 bg-stone-950/75 px-3 py-1.5 text-[11px] font-bold text-white backdrop-blur-md">
          <Sparkles size={12} className="text-orange-300" />
          Genie pick
        </div>
      </div>
      <div className="space-y-3 p-4">
        <h3 className="font-display text-base font-bold leading-6 text-stone-900">{card.title}</h3>
        <div className="space-y-2">
          {card.details.map((detail, index) => {
            const isPrice = /₹\s?[\d,.]+/.test(detail);
            const isAllergen = /allergen|contains|peanut|gluten|nuts/i.test(detail);
            const isVegetarian = /vegetarian|jain-friendly/i.test(detail);
            const isSpice = /spice/i.test(detail);
            const isRating = /rating/i.test(detail);
            const isTime = /minutes|mins|prep/i.test(detail);
            const Icon = isAllergen ? TriangleAlert : isVegetarian ? Leaf : isSpice ? Flame : isRating ? Star : isTime ? Clock3 : isPrice ? IndianRupee : Sparkles;
            const iconStyle = isAllergen ? "bg-amber-50 text-amber-700" : isVegetarian ? "bg-green-50 text-green-700" : isSpice ? "bg-red-50 text-red-600" : isRating ? "bg-yellow-50 text-yellow-700" : "bg-orange-50 text-orange-700";
            return (
              <div key={index} className="flex items-start gap-2.5">
                <span className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg ${iconStyle}`}>
                  <Icon size={13} />
                </span>
                <p className={`min-w-0 text-[13px] leading-5 ${isPrice ? "font-bold text-stone-900" : isAllergen ? "font-medium text-amber-700" : "text-stone-600"}`}>{detail}</p>
              </div>
            );
          })}
        </div>
      </div>
    </article>
  );
}

function CardGroup({ heading, cards }: { heading: string; cards: Card[] }) {
  const rail = useRef<HTMLDivElement>(null);
  const isCarousel = cards.length >= 3;
  const scroll = (direction: number) => rail.current?.scrollBy({ left: direction * 270, behavior: "smooth" });
  return (
    <section className="min-w-0 space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          {heading && <h3 className="font-display text-lg font-bold text-stone-900">{heading}</h3>}
          {isCarousel && <p className="mt-1 text-xs text-stone-500">Explore {cards.length} options</p>}
        </div>
        {isCarousel && (
          <div className="flex shrink-0 gap-2">
            <button type="button" onClick={() => scroll(-1)} aria-label="Previous dishes" className={ARROW}>
              <ChevronLeft size={17} />
            </button>
            <button type="button" onClick={() => scroll(1)} aria-label="Next dishes" className={ARROW}>
              <ChevronRight size={17} />
            </button>
          </div>
        )}
      </div>
      <div ref={rail} className={isCarousel ? "flex snap-x snap-mandatory gap-4 overflow-x-auto pb-3 scrollbar-none [&::-webkit-scrollbar]:hidden" : cards.length === 2 ? "grid grid-cols-2 gap-3" : "grid grid-cols-1 gap-4"}>
        {cards.map((card, index) => (
          <div key={`${card.src}-${index}`} className={isCarousel ? "w-60 shrink-0 snap-start" : cards.length === 1 ? "w-full max-w-95" : "min-w-0"}>
            <FoodCard card={card} />
          </div>
        ))}
      </div>
    </section>
  );
}

function AssistantReply({ content }: { content: string }) {
  const isPlaced = /placed successfully|successfully placed|order confirmed/i.test(content);
  const isPreview = /order preview|review your order|confirm order/i.test(content);
  return (
    <div className="w-full min-w-0 space-y-5 text-sm leading-6 text-stone-700">
      {isPlaced && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-linear-to-r from-green-600 to-emerald-500 p-5 text-white">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white text-green-700">
              <PartyPopper size={23} />
            </span>
            <div>
              <h3 className="font-display text-lg font-extrabold">Order confirmed!</h3>
              <p className="mt-1 text-xs text-green-50">Your order has been placed successfully.</p>
            </div>
          </div>
          <Link href="/orders" className="flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-green-800 transition hover:bg-green-50">
            View my orders
            <ArrowRight size={16} />
          </Link>
        </div>
      )}
      {isPreview && !isPlaced && (
        <div className="flex items-center gap-3 rounded-xl border border-orange-200 bg-orange-50 p-4">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-orange-700">
            <ShoppingBag size={19} />
          </span>
          <div>
            <p className="text-sm font-bold text-orange-950">Your order is ready for review</p>
            <p className="mt-0.5 text-xs text-orange-800">Review your items, pricing and delivery details before confirming.</p>
          </div>
        </div>
      )}
      {parseReply(content).map((block, index) =>
        block.type === "cards" ? (
          <CardGroup key={`cards-${index}`} heading={block.heading} cards={block.cards} />
        ) : (
          <div key={`text-${index}`} className="min-w-0 space-y-2 wrap-break-words">
            <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
              {block.text}
            </ReactMarkdown>
          </div>
        ),
      )}
    </div>
  );
}

const getSpeechText = (content: string) =>
  content
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, "$1.")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/```[\s\S]*?```/g, "")
    .replace(/^\s*(#{1,6}|[-*•])\s+/gm, "")
    .replace(/^\s*-{3,}\s*$/gm, "")
    .replace(/[*_`|]/g, " ")
    .replace(/-{3,}/g, "")
    .replace(/\n{2,}/g, ". ")
    .trim();

export default function ChatMessage({ message, orderTracking }: { message: Message; orderTracking?: OrderTracking | null }) {
  const [copied, setCopied] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const speaking = useRef(false);

  useEffect(
    () => () => {
      if (speaking.current) window.speechSynthesis.cancel();
    },
    [],
  );

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const stopped = () => {
    speaking.current = false;
    setIsSpeaking(false);
  };

  const toggleSpeech = () => {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    if (isSpeaking) {
      stopped();
      return;
    }
    const text = getSpeechText(message.content);
    if (!text) return;
    const utterance = new SpeechSynthesisUtterance(text);
    const language = /[\u0900-\u097F]/.test(text) ? "hi-IN" : "en-IN";
    utterance.lang = language;
    utterance.rate = 0.92;
    utterance.pitch = 1;
    const voice = window.speechSynthesis.getVoices().find((item) => item.lang.toLowerCase() === language.toLowerCase());
    if (voice) utterance.voice = voice;
    utterance.onend = stopped;
    utterance.onerror = stopped;
    speaking.current = true;
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  if (message.role === "user") {
    return (
      <div className="flex justify-end">
        <div className="max-w-[85%] whitespace-pre-wrap wrap-break-words rounded-3xl rounded-tr-md bg-stone-900 px-5 py-3.5 text-sm leading-6 text-white shadow-sm">{message.content}</div>
      </div>
    );
  }

  const status = orderTracking?.status.toUpperCase() ?? "";
  const current = ORDER_STEPS.findIndex((step) => step.status === status);
  const isCancelled = status === "CANCELLED";
  const isDelivered = status === "DELIVERED";
  const percent = (current / (ORDER_STEPS.length - 1)) * 100;
  const StepIcon = ORDER_STEPS[current]?.icon ?? ClipboardCheck;

  return (
    <article className="min-w-0">
      <div className="mb-3 flex items-center gap-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-linear-to-br from-orange-400 to-orange-600 text-white shadow-sm">
          <Sparkles size={15} />
        </span>
        <span className="text-[13px] font-bold text-stone-700">Twiggy Genie</span>
      </div>
      <AssistantReply content={message.content} />
      {orderTracking && (
        <section aria-label="Order tracking" className="mt-4 w-full max-w-md rounded-xl border border-stone-200 bg-white p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p aria-live="polite" className="text-base font-bold leading-6 text-stone-900">{isCancelled ? "Order cancelled" : ORDER_STEPS[current]?.label ?? status.replaceAll("_", " ")}</p>
              <p className="truncate text-xs text-stone-500">Order #{orderTracking.orderId.slice(-8).toUpperCase()}</p>
            </div>
            {!isCancelled && !isDelivered && (
              <span className="flex shrink-0 items-center gap-1.5 text-xs font-semibold text-green-700">
                <span className="h-2 w-2 animate-pulse rounded-full bg-green-600 motion-reduce:animate-none" />
                In progress
              </span>
            )}
          </div>
          {isCancelled && (
            <p className="mt-3 flex items-center gap-2 rounded-lg bg-red-50 p-3 text-[13px] text-red-800">
              <X size={16} className="shrink-0" />
              Tracking has ended for this order.
            </p>
          )}
          {current >= 0 && (
            <>
              <div role="progressbar" aria-label="Order progress" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} className="mx-4 my-5">
                <div className="relative h-1.5 rounded-full bg-stone-100">
                  <div style={{ width: `${percent}%` }} className="h-full rounded-full bg-orange-600 transition-[width] duration-1000 ease-out motion-reduce:transition-none" />
                  <div style={{ left: `${percent}%` }} className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 transition-[left] duration-1000 ease-out motion-reduce:transition-none">
                    <span className={`flex h-9 w-9 items-center justify-center rounded-full border-2 border-orange-600 bg-white text-orange-700 ${isDelivered ? "" : "animate-bounce motion-reduce:animate-none"}`}>
                      <StepIcon size={17} />
                    </span>
                  </div>
                </div>
              </div>
              <ol>
                {ORDER_STEPS.map((step, index) => {
                  const done = index < current || (isDelivered && index === current);
                  const active = index === current && !isDelivered;
                  return (
                    <li key={step.status} aria-current={active ? "step" : undefined} className="relative flex gap-3 pb-4 last:pb-0">
                      {index < ORDER_STEPS.length - 1 && (
                        <span className="absolute left-2.75 top-6 h-[calc(100%-1.5rem)] w-0.5 bg-stone-200">
                          <span className={`block h-full w-full origin-top bg-green-600 transition-transform duration-700 ${index < current ? "scale-y-100" : "scale-y-0"}`} />
                        </span>
                      )}
                      <span className={`relative flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 ${done ? "border-green-600 bg-green-600 text-white" : active ? "border-orange-600 bg-white" : "border-stone-200 bg-white"}`}>
                        {done && <Check size={13} />}
                        {active && (
                          <>
                            <span className="absolute inset-0 animate-ping rounded-full bg-orange-400/50 motion-reduce:animate-none" />
                            <span className="h-2 w-2 rounded-full bg-orange-600" />
                          </>
                        )}
                      </span>
                      <div className="min-w-0">
                        <p className={`text-[13px] leading-6 ${active ? "font-semibold text-stone-900" : done ? "text-stone-700" : "text-stone-400"}`}>{step.label}</p>
                        {active && <p className="text-xs leading-5 text-stone-500">{step.note}</p>}
                      </div>
                    </li>
                  );
                })}
              </ol>
            </>
          )}
          {orderTracking.updatedAt && (
            <p className="mt-4 border-t border-stone-100 pt-3 text-xs text-stone-500">
              Last updated {new Date(orderTracking.updatedAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
            </p>
          )}
        </section>
      )}
      <div className="mt-4 flex items-center gap-2">
        <button type="button" onClick={toggleSpeech} aria-pressed={isSpeaking} className={ACTION}>
          {isSpeaking ? <Square size={11} className="fill-current" /> : <Volume2 size={14} />}
          {isSpeaking ? "Stop" : "Listen"}
        </button>
        <button type="button" onClick={() => void copy()} className={ACTION}>
          {copied ? <Check size={13} className="text-green-600" /> : <Copy size={13} />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
    </article>
  );
}