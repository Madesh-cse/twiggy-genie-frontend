"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";

import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Copy,
  Flame,
  ImageOff,
  IndianRupee,
  Leaf,
  MapPin,
  PartyPopper,
  ShoppingBag,
  Sparkles,
  Square,
  Star,
  Store,
  TriangleAlert,
  Volume2,
} from "lucide-react";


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

type Block =
  | {
      type: "text";
      text: string;
    }
  | {
      type: "cards";
      heading: string;
      cards: Card[];
    };


const IMAGE =/^\s*!\[([^\]]*)\]\((https:\/\/[^\s)]+)(?:\s+[^)]*)?\)\s*$/;
const HEADING = /^#{1,3}\s+(.+)$/;
const LIST = /^\s*[-*•]\s+/;
const ACTION ="flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium text-stone-500 transition hover:bg-stone-100 hover:text-stone-900";

const ARROW ="flex h-9 w-9 items-center justify-center rounded-full border border-stone-200 bg-white text-stone-600 transition hover:border-orange-300 hover:bg-orange-50 hover:text-orange-700";

const safeImageUrl = (value: string): boolean => {
  try {
    const url = new URL(value);

    return (
      url.protocol === "https:" &&
      !url.username &&
      !url.password
    );
  } catch {
    return false;
  }
};

/* =====================================================
   RESPONSE PARSER

   Expected model output:

   ### Menu

   ![Idli Sambar](https://image-url)
   - ₹272 · Vegetarian
   - Jain-friendly · Rating 4.6

   ![Masala Dosa](https://image-url)
   - ₹300 · Vegetarian
===================================================== */

function parseReply(content: string): Block[] {
  const blocks: Block[] = [];

  let buffer: string[] = [];
  let currentCard: Card | null = null;
  let currentHeading = "";

  const flushText = () => {
    const text = buffer.join("\n").trim();

    if (text) {
      blocks.push({
        type: "text",
        text,
      });
    }

    buffer = [];
  };

  const flushCard = () => {
    if (!currentCard) return;

    const existing = blocks[blocks.length - 1];

    if (
      existing?.type === "cards" &&
      existing.heading === currentHeading
    ) {
      existing.cards.push(currentCard);
    } else {
      blocks.push({
        type: "cards",
        heading: currentHeading,
        cards: [currentCard],
      });
    }

    currentCard = null;
  };

  for (const line of content.split(/\r?\n/)) {
    const image = line.match(IMAGE);
    const heading = line.match(HEADING);

    if (image) {
      flushCard();

      while (
        buffer.length > 0 &&
        !buffer[buffer.length - 1].trim()
      ) {
        buffer.pop();
      }

      flushText();

      const src = image[2].trim();

      if (!safeImageUrl(src)) {
        continue;
      }

      currentCard = {
        title: image[1].trim() || "Food item",
        src,
        details: [],
      };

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
      currentCard.details.push(
        line.replace(LIST, "").trim()
      );

      continue;
    }

    if (currentCard && !line.trim()) {
      continue;
    }

    if (currentCard && line.trim()) {
      flushCard();
    }

    if (line.trim() !== "---") {
      buffer.push(line);
    }
  }

  flushCard();
  flushText();

  return blocks;
}

/* =====================================================
   MARKDOWN COMPONENTS
===================================================== */

const markdownComponents: Components = {
  h1: ({ children }) => (
    <h2 className="font-display text-xl font-bold text-stone-900">
      {children}
    </h2>
  ),

  h2: ({ children }) => (
    <h3 className="font-display text-lg font-bold text-stone-900">
      {children}
    </h3>
  ),

  h3: ({ children }) => (
    <h3 className="font-display text-base font-bold text-stone-900">
      {children}
    </h3>
  ),

  p: ({ children }) => (
    <p className="text-[14px] leading-6 text-stone-700">
      {children}
    </p>
  ),

  strong: ({ children }) => (
    <strong className="font-semibold text-stone-900">
      {children}
    </strong>
  ),

  ul: ({ children }) => (
    <ul className="my-2 list-disc space-y-1.5 pl-5 marker:text-orange-500">
      {children}
    </ul>
  ),

  ol: ({ children }) => (
    <ol className="my-2 list-decimal space-y-1.5 pl-5 marker:text-orange-500">
      {children}
    </ol>
  ),

  li: ({ children }) => (
    <li className="pl-1 text-[13px] leading-6 text-stone-600">
      {children}
    </li>
  ),

  table: ({ children }) => (
    <div className="max-w-full overflow-x-auto rounded-xl border border-stone-200 bg-white">
      <table className="w-full min-w-[340px] text-left text-[13px] tabular-nums">
        {children}
      </table>
    </div>
  ),

  th: ({ children }) => (
    <th className="bg-stone-50 px-3 py-3 font-semibold text-stone-800">
      {children}
    </th>
  ),

  td: ({ children }) => (
    <td className="border-t border-stone-100 px-3 py-3 text-stone-600">
      {children}
    </td>
  ),

  a: ({ children, href }) => {
    const valid =
      href?.startsWith("https://") ||
      href?.startsWith("http://");

    if (!valid) return <>{children}</>;

    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="font-semibold text-orange-700 underline underline-offset-2"
      >
        {children}
      </a>
    );
  },

  img: () => null,
};

/* =====================================================
   IMAGE COMPONENT
===================================================== */

function FoodImage({
  src,
  alt,
}: {
  src: string;
  alt: string;
}) {
  const [failed, setFailed] = useState(false);

  if (!safeImageUrl(src) || failed) {
    return (
      <div className="flex h-full min-h-[190px] w-full items-center justify-center bg-stone-100">
        <div className="text-center text-stone-400">
          <ImageOff size={28} className="mx-auto mb-2" />

          <span className="text-xs">
            Image unavailable
          </span>
        </div>
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="h-full min-h-[190px] w-full object-cover transition-transform duration-500 group-hover:scale-105"
    />
  );
}

/* =====================================================
   DISH CARD
===================================================== */

function FoodCard({
  card,
}: {
  card: Card;
}) {
  return (
    <article className="group h-full overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-orange-200 hover:shadow-lg">

      {/* Food image */}
      <div className="relative h-[190px] overflow-hidden bg-stone-100">
        <FoodImage
          src={card.src}
          alt={card.title}
        />

        <div className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full border border-white/20 bg-stone-950/75 px-3 py-1.5 text-[11px] font-bold text-white backdrop-blur-md">
          <Sparkles
            size={12}
            className="text-orange-300"
          />

          Genie pick
        </div>
      </div>

      {/* Information */}
      <div className="space-y-3 p-4">

        <h3 className="font-display text-base font-bold leading-6 text-stone-900">
          {card.title}
        </h3>

        <div className="space-y-2">
          {card.details.map((detail, index) => {
            const isPrice = /₹\s?[\d,.]+/.test(detail);
            const isAllergen = /allergen|contains|peanut|gluten|nuts/i.test(detail);
            const isVegetarian = /vegetarian|jain-friendly/i.test(detail);
            const isSpice = /spice/i.test(detail);
            const isRating = /rating/i.test(detail);
            const isTime = /minutes|mins|prep/i.test(detail);

            const Icon = isAllergen
              ? TriangleAlert
              : isVegetarian
                ? Leaf
                : isSpice
                  ? Flame
                  : isRating
                    ? Star
                    : isTime
                      ? Clock3
                      : isPrice
                        ? IndianRupee
                        : Sparkles;

            const iconStyle = isAllergen
              ? "bg-amber-50 text-amber-700"
              : isVegetarian
                ? "bg-green-50 text-green-700"
                : isSpice
                  ? "bg-red-50 text-red-600"
                  : isRating
                    ? "bg-yellow-50 text-yellow-700"
                    : "bg-orange-50 text-orange-700";

            return (
              <div
                key={index}
                className="flex items-start gap-2.5"
              >
                <span
                  className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg ${iconStyle}`}
                >
                  <Icon size={13} />
                </span>

                <p
                  className={`min-w-0 text-[13px] leading-5 ${
                    isPrice
                      ? "font-bold text-stone-900"
                      : isAllergen
                        ? "font-medium text-amber-700"
                        : "text-stone-600"
                  }`}
                >
                  {detail}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </article>
  );
}

/* =====================================================
   DISH CAROUSEL
===================================================== */

function CardGroup({
  heading,
  cards,
}: {
  heading: string;
  cards: Card[];
}) {
  const rail = useRef<HTMLDivElement>(null);

  const isCarousel = cards.length >= 3;

  const scroll = (direction: number) => {
    rail.current?.scrollBy({
      left: direction * 270,
      behavior: "smooth",
    });
  };

  return (
    <section className="min-w-0 space-y-4">

      {/* Section header */}
      <div className="flex items-center justify-between gap-3">

        <div className="min-w-0">
          {heading && (
            <h3 className="font-display text-lg font-bold text-stone-900">
              {heading}
            </h3>
          )}

          {isCarousel && (
            <p className="mt-1 text-xs text-stone-500">
              Explore {cards.length} options
            </p>
          )}
        </div>

        {isCarousel && (
          <div className="flex shrink-0 gap-2">

            <button
              type="button"
              onClick={() => scroll(-1)}
              aria-label="Previous dishes"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-stone-200 bg-white text-stone-600 transition hover:border-orange-300 hover:bg-orange-50 hover:text-orange-700"
            >
              <ChevronLeft size={17} />
            </button>

            <button
              type="button"
              onClick={() => scroll(1)}
              aria-label="Next dishes"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-stone-200 bg-white text-stone-600 transition hover:border-orange-300 hover:bg-orange-50 hover:text-orange-700"
            >
              <ChevronRight size={17} />
            </button>

          </div>
        )}
      </div>

      {/* Cards */}
      <div
        ref={rail}
        className={
          isCarousel
            ? "flex snap-x snap-mandatory gap-4 overflow-x-auto pb-3 [scrollbar-width:thin]"
            : cards.length === 2
              ? "grid grid-cols-1 gap-4 sm:grid-cols-2"
              : "grid grid-cols-1 gap-4"
        }
      >
        {cards.map((card, index) => (
          <div
            key={`${card.src}-${index}`}
            className={
              isCarousel
                ? "w-[240px] shrink-0 snap-start"
                : cards.length === 1
                  ? "w-full max-w-[380px]"
                  : "min-w-0"
            }
          >
            <FoodCard card={card} />
          </div>
        ))}
      </div>
    </section>
  );
}

/* =====================================================
   LIVE ORDER TRACKING
===================================================== */

const ORDER_STEPS = [
  "PLACED",
  "ACCEPTED",
  "PREPARING",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
] as const;

const ORDER_STEP_LABELS: Record<string, string> = {
  PLACED: "Order placed",
  ACCEPTED: "Restaurant accepted",
  PREPARING: "Preparing your food",
  OUT_FOR_DELIVERY: "Out for delivery",
  DELIVERED: "Delivered",
  CANCELLED: "Order cancelled",
};

function formatOrderStatus(status: string): string {
  return ORDER_STEP_LABELS[status.toUpperCase()] ?? status.replaceAll("_", " ");
}

function OrderTrackingCard({ tracking }: { tracking: OrderTracking }) {
  const status = tracking.status.toUpperCase();
  const isCancelled = status === "CANCELLED";
  const currentStep = ORDER_STEPS.indexOf(
    status as (typeof ORDER_STEPS)[number],
  );
  const isDelivered = status === "DELIVERED";

  return (
    <section
      aria-live="polite"
      aria-label="Live order tracking"
      className="mt-5 overflow-hidden rounded-2xl border border-orange-200 bg-white shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-orange-100 bg-gradient-to-r from-orange-50 to-amber-50 px-4 py-4">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-orange-600 shadow-sm">
            <ShoppingBag size={19} />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-bold text-stone-900">Your order</p>
            <p className="truncate text-xs text-stone-500">
              #{tracking.orderId.slice(-8).toUpperCase()}
            </p>
          </div>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ${
            isCancelled
              ? "bg-red-100 text-red-700"
              : isDelivered
                ? "bg-green-100 text-green-700"
                : "bg-orange-100 text-orange-800"
          }`}
        >
          {!isCancelled && !isDelivered && (
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-current" />
          )}
          {formatOrderStatus(status)}
        </span>
      </div>

      <div className="p-4">
        {isCancelled ? (
          <div className="flex items-start gap-3 rounded-xl bg-red-50 p-3 text-red-800">
            <TriangleAlert size={18} className="mt-0.5 shrink-0" />
            <div>
              <p className="text-sm font-semibold">This order was cancelled</p>
              <p className="mt-1 text-xs text-red-700">
                Live tracking has ended for this order.
              </p>
            </div>
          </div>
        ) : (
          <ol className="space-y-3">
            {ORDER_STEPS.map((step, index) => {
              const completed =
                currentStep >= 0
                  ? index <= currentStep
                  : false;
              const active = index === currentStep;

              return (
                <li key={step} className="flex items-center gap-3">
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border ${
                      completed
                        ? "border-green-600 bg-green-600 text-white"
                        : "border-stone-200 bg-stone-50 text-stone-400"
                    }`}
                  >
                    {completed ? (
                      <Check size={14} />
                    ) : (
                      <span className="text-[11px] font-semibold">
                        {index + 1}
                      </span>
                    )}
                  </span>
                  <span
                    className={`text-sm ${
                      active
                        ? "font-bold text-orange-800"
                        : completed
                          ? "font-medium text-stone-800"
                          : "text-stone-400"
                    }`}
                  >
                    {ORDER_STEP_LABELS[step]}
                  </span>
                  {active && (
                    <span className="ml-auto text-[10px] font-bold uppercase tracking-wide text-orange-600">
                      Current
                    </span>
                  )}
                </li>
              );
            })}
          </ol>
        )}

        {tracking.updatedAt && (
          <p className="mt-4 border-t border-stone-100 pt-3 text-[11px] text-stone-500">
            Last updated{" "}
            {new Date(tracking.updatedAt).toLocaleString("en-IN", {
              dateStyle: "medium",
              timeStyle: "short",
            })}
          </p>
        )}
      </div>
    </section>
  );
}

/* =====================================================
   ASSISTANT REPLY
===================================================== */

function AssistantReply({
  content,
}: {
  content: string;
}) {
  const isPlaced =
    /placed successfully|successfully placed|order confirmed/i.test(content);

  const isPreview =
    /order preview|review your order|confirm order/i.test(content);

  const blocks = parseReply(content);

  return (
    <div className="w-full min-w-0 space-y-5 text-sm leading-6 text-stone-700">

      {/* Successful order */}
      {isPlaced && (
        <div className="overflow-hidden rounded-2xl border border-green-200 bg-white shadow-sm">

          <div className="flex flex-wrap items-center justify-between gap-4 bg-gradient-to-r from-green-600 to-emerald-500 p-5 text-white">

            <div className="flex items-center gap-3">

              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white text-green-700">
                <PartyPopper size={23} />
              </span>

              <div>
                <h3 className="font-display text-lg font-extrabold">
                  Order confirmed!
                </h3>

                <p className="mt-1 text-xs text-green-50">
                  Your order has been placed successfully.
                </p>
              </div>

            </div>

            <Link
              href="/orders"
              className="flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-green-800 transition hover:bg-green-50"
            >
              View my orders
              <ArrowRight size={16} />
            </Link>

          </div>
        </div>
      )}

      {/* Order preview */}
      {isPreview && !isPlaced && (
        <div className="flex items-center gap-3 rounded-xl border border-orange-200 bg-orange-50 p-4">

          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-orange-700">
            <ShoppingBag size={19} />
          </span>

          <div>
            <p className="text-sm font-bold text-orange-950">
              Your order is ready for review
            </p>

            <p className="mt-0.5 text-xs text-orange-800">
              Review your items, pricing and delivery details before confirming.
            </p>
          </div>

        </div>
      )}

      {/* Response blocks */}
      {blocks.map((block, index) =>
        block.type === "cards" ? (
          <CardGroup
            key={`cards-${index}`}
            heading={block.heading}
            cards={block.cards}
          />
        ) : (
          <div
            key={`text-${index}`}
            className="min-w-0 space-y-2 break-words"
          >
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={markdownComponents}
            >
              {block.text}
            </ReactMarkdown>
          </div>
        ),
      )}
    </div>
  );
}

/* =====================================================
   SPEECH
===================================================== */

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

/* =====================================================
   CHAT MESSAGE
===================================================== */

export default function ChatMessage({
  message,
  orderTracking,
}: {
  message: Message;
  orderTracking?: OrderTracking | null;
}) {
  const [copied, setCopied] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const speaking = useRef(false);

  useEffect(
    () => () => {
      if (speaking.current) {
        window.speechSynthesis.cancel();
      }
    },
    [],
  );

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(
        message.content,
      );

      setCopied(true);

      window.setTimeout(
        () => setCopied(false),
        2000,
      );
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

    const utterance =
      new SpeechSynthesisUtterance(text);

    const language =
      /[\u0900-\u097F]/.test(text)
        ? "hi-IN"
        : "en-IN";

    utterance.lang = language;
    utterance.rate = 0.92;
    utterance.pitch = 1;

    const voice = window.speechSynthesis
      .getVoices()
      .find(
        (item) =>
          item.lang.toLowerCase() ===
          language.toLowerCase(),
      );

    if (voice) {
      utterance.voice = voice;
    }

    utterance.onend = stopped;
    utterance.onerror = stopped;

    speaking.current = true;
    setIsSpeaking(true);

    window.speechSynthesis.speak(utterance);
  };

  /* User message */
  if (message.role === "user") {
    return (
      <div className="flex justify-end">
        <div className="max-w-[85%] whitespace-pre-wrap break-words rounded-3xl rounded-tr-md bg-stone-900 px-5 py-3.5 text-sm leading-6 text-white shadow-sm">
          {message.content}
        </div>
      </div>
    );
  }

  /* Assistant message */
  return (
    <article className="min-w-0">

      <div className="mb-3 flex items-center gap-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-orange-400 to-orange-600 text-white shadow-sm">
          <Sparkles size={15} />
        </span>

        <span className="text-[13px] font-bold text-stone-700">
          Twiggy Genie
        </span>
      </div>

      <AssistantReply content={message.content} />

      {orderTracking && (
        <OrderTrackingCard tracking={orderTracking} />
      )}

      {/* Actions */}
      <div className="mt-4 flex items-center gap-2">

        <button
          type="button"
          onClick={toggleSpeech}
          aria-pressed={isSpeaking}
          className={ACTION}
        >
          {isSpeaking ? (
            <Square
              size={11}
              className="fill-current"
            />
          ) : (
            <Volume2 size={14} />
          )}

          {isSpeaking ? "Stop" : "Listen"}
        </button>

        <button
          type="button"
          onClick={() => void copy()}
          className={ACTION}
        >
          {copied ? (
            <Check
              size={13}
              className="text-green-600"
            />
          ) : (
            <Copy size={13} />
          )}

          {copied ? "Copied" : "Copy"}
        </button>

      </div>
    </article>
  );
}
