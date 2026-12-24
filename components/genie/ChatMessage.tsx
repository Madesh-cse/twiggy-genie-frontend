
"use client";

import {
  isValidElement,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import Link from "next/link";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  ArrowRight,
  Check,
  Clock3,
  Copy,
  Flame,
  IndianRupee,
  Leaf,
  MapPin,
  PartyPopper,
  Sparkles,
  Square,
  Star,
  Store,
  TriangleAlert,
  User,
  Volume2,
  type LucideIcon,
} from "lucide-react";

export interface Message {
  id: number;
  role: "user" | "assistant";
  content: string;
}

interface ChatMessageProps {
  message: Message;
}

interface DishBlock {
  src: string;
  alt: string;
  body: string[];
  after: string[];
}

const IMAGE = /!\[([^\]]*)\]\((https?:\/\/[^)\s]+)[^)]*\)/;
const TITLE = /^\s*(#{1,6}\s+.+|\*\*[^*]+\*\*:?)\s*$/;
const LIST = /^\s*([-*•]|\d+\.)\s+/;

const TILES: { match: RegExp; icon: LucideIcon; style: string }[] = [
  { match: /allergen|contains/i, icon: TriangleAlert, style: "bg-amber-50 text-amber-700" },
  { match: /rating|★/i, icon: Star, style: "bg-yellow-50 text-yellow-700" },
  { match: /spice/i, icon: Flame, style: "bg-red-50 text-red-600" },
  { match: /time|minute|mins/i, icon: Clock3, style: "bg-blue-50 text-blue-700" },
  { match: /restaurant/i, icon: Store, style: "bg-violet-50 text-violet-700" },
  { match: /address|deliver to/i, icon: MapPin, style: "bg-sky-50 text-sky-700" },
  { match: /vegetarian|dietary|jain/i, icon: Leaf, style: "bg-green-50 text-green-700" },
  { match: /₹|price|total|fee|tax/i, icon: IndianRupee, style: "bg-orange-50 text-orange-700" },
];

const parseReply = (content: string) => {
  const intro: string[] = [];
  const dishes: DishBlock[] = [];
  let inList = false;
  let closed = false;

  for (const line of content.split("\n")) {
    const image = line.match(IMAGE);
    const current = dishes[dishes.length - 1];

    if (image) {
      const previous = !current
        ? intro
        : current.after.length > 0
          ? current.after
          : current.body;

      while (previous.length > 0 && !previous[previous.length - 1].trim()) {
        previous.pop();
      }

      const title = TITLE.test(previous[previous.length - 1] ?? "")
        ? previous.pop()
        : undefined;

      const leftover = line.replace(IMAGE, "").replace(LIST, "").trim();

      dishes.push({
        alt: image[1],
        src: image[2],
        body: [title, leftover].filter((part): part is string => !!part),
        after: [],
      });

      inList = false;
      closed = false;
    } else if (!current) {
      intro.push(line);
    } else {
      if (LIST.test(line)) inList = true;
      else if (inList && line.trim() && !/^\s{2,}/.test(line)) closed = true;

      (closed ? current.after : current.body).push(line);
    }
  }

  return { intro: intro.join("\n").trim(), dishes };
};

const toSections = (lines: string[]) =>
  lines
    .reduce<string[][]>((sections, line) => {
      if (
        sections.length === 0 ||
        (TITLE.test(line) && sections[sections.length - 1].join("").trim())
      ) {
        sections.push([line]);
      } else {
        sections[sections.length - 1].push(line);
      }

      return sections;
    }, [])
    .map((section) => section.join("\n").trim())
    .filter(Boolean);

const textOf = (node: ReactNode): string => {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");

  return isValidElement<{ children?: ReactNode }>(node)
    ? textOf(node.props.children)
    : "";
};

function Tile({ children }: { children?: ReactNode }) {
  const text = textOf(children);
  const tile = TILES.find((item) => item.match.test(text));
  const Icon = tile?.icon ?? Sparkles;

  return (
    <li className="flex items-center gap-2.5 rounded-2xl border border-stone-100 bg-white px-3 py-2.5 text-xs leading-5 shadow-sm transition only:col-span-full hover:-translate-y-0.5 hover:border-orange-300 hover:shadow-md">
      <span
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
          tile?.style ?? "bg-orange-50 text-orange-600"
        }`}
      >
        <Icon size={15} />
      </span>
      <span className="min-w-0 wrap-break-word">{children}</span>
    </li>
  );
}

const heading = ({ children }: { children?: ReactNode }) => (
  <h3 className="font-display text-lg font-extrabold text-stone-900">
    {children}
  </h3>
);

const components: Components = {
  h1: heading,
  h2: heading,
  h3: heading,
  p: ({ children }) => <p className="leading-6 text-stone-700">{children}</p>,
  strong: ({ children }) => (
    <strong className="font-bold text-stone-900">{children}</strong>
  ),
  ul: ({ children }) => <ul className="grid gap-2 sm:grid-cols-2">{children}</ul>,
  ol: ({ children }) => <ol className="grid gap-2 sm:grid-cols-2">{children}</ol>,
  li: ({ children }) => <Tile>{children}</Tile>,
  table: ({ children }) => (
    <div className="overflow-x-auto rounded-2xl border border-stone-200">
      <table className="w-full min-w-105 text-left text-xs">{children}</table>
    </div>
  ),
  th: ({ children }) => (
    <th className="bg-orange-50 px-3 py-2 font-bold">{children}</th>
  ),
  td: ({ children }) => (
    <td className="border-t border-stone-100 px-3 py-2 align-top">
      {children}
    </td>
  ),
  a: ({ children, href }) => (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="font-semibold text-orange-700 underline"
    >
      {children}
    </a>
  ),
  img: () => null,
};

function Markdown({ text }: { text: string }) {
  return (
    <div className="min-w-0 space-y-2 wrap-break-word">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {text}
      </ReactMarkdown>
    </div>
  );
}

function AssistantReply({ content }: { content: string }) {
  const { intro, dishes } = parseReply(content);
  const isPlaced = /placed successfully/i.test(content);

  return (
    <div
      className={`w-full rounded-3xl rounded-tl-md bg-linear-to-br p-px shadow-lg shadow-orange-900/5 ${
        isPlaced
          ? "from-green-400 via-green-100 to-emerald-300"
          : "from-orange-300 via-stone-200 to-amber-200"
      }`}
    >
      <div className="space-y-3 rounded-3xl rounded-tl-md bg-white p-4 text-sm">
        {isPlaced && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-linear-to-r from-green-600 to-emerald-500 p-4 text-white">
            <p className="flex items-center gap-3 font-display text-base font-extrabold">
              <span className="flex h-11 w-11 animate-bounce items-center justify-center rounded-full bg-white text-green-600">
                <PartyPopper size={22} />
              </span>
              Order confirmed!
            </p>

            <Link
              href="/orders"
              className="flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-xs font-bold text-green-800"
            >
              View my orders
              <ArrowRight size={14} />
            </Link>
          </div>
        )}

        {intro && <Markdown text={intro} />}

        {dishes.map((dish, index) => (
          <div
            key={`${dish.src}-${index}`}
            style={{ animationDelay: `${index * 0.12}s` }}
            className="hero-rise space-y-3"
          >
            <article className="group/dish flex flex-col overflow-hidden rounded-3xl border border-orange-100 bg-linear-to-br from-orange-50 to-white transition hover:shadow-xl sm:flex-row">
              <div className="relative h-44 shrink-0 overflow-hidden bg-stone-100 sm:h-auto sm:min-h-44 sm:w-48">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={dish.src}
                  alt={dish.alt || "Dish"}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover/dish:scale-110"
                />

                <span className="absolute left-3 top-3 flex items-center gap-1 rounded-full bg-deep-charcoal px-2.5 py-1 text-[11px] font-bold text-white">
                  <Sparkles size={11} className="text-orange-400" />
                  Genie pick{dishes.length > 1 ? ` ${index + 1}` : ""}
                </span>
              </div>

              <div className="min-w-0 flex-1 p-4">
                <Markdown text={dish.body.join("\n").trim()} />
              </div>
            </article>

            {toSections(dish.after).length > 0 && (
              <div className="grid gap-3 md:grid-cols-2">
                {toSections(dish.after).map((section, position) => (
                  <div
                    key={position}
                    className="min-w-0 rounded-3xl border border-dashed border-stone-300 bg-stone-50 p-3 only:col-span-full"
                  >
                    <Markdown text={section} />
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

const getSpeechText = (content: string) =>
  content
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/```[\s\S]*?```/g, "Code block omitted.")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/(\*\*|__)(.*?)\1/g, "$2")
    .replace(/(\*|_)(.*?)\1/g, "$2")
    .replace(/^\s*[-*]\s+/gm, "")
    .replace(/^\s*\d+\.\s+/gm, "")
    .replace(/https?:\/\/\S+/g, "")
    .replace(/\|/g, " ")
    .replace(/\n{2,}/g, ". ")
    .trim();

const detectLanguage = (text: string): "hi-IN" | "en-IN" => {
  const hindiCharacters = (text.match(/[\u0900-\u097F]/g) ?? []).length;
  const latinCharacters = (text.match(/[a-zA-Z]/g) ?? []).length;

  return hindiCharacters > 0 && hindiCharacters >= latinCharacters * 0.15
    ? "hi-IN"
    : "en-IN";
};

const selectVoice = (
  voices: SpeechSynthesisVoice[],
  language: "hi-IN" | "en-IN",
) => {
  const preferred = language.toLowerCase();
  const fallback = language === "hi-IN" ? "en-IN" : "hi-IN";

  return (
    voices.find((voice) => voice.lang.toLowerCase() === preferred.toLowerCase()) ??
    voices.find((voice) =>
      voice.lang.toLowerCase().startsWith(preferred.split("-")[0]),
    ) ??
    voices.find((voice) => voice.lang.toLowerCase() === fallback.toLowerCase()) ??
    voices.find((voice) =>
      voice.lang.toLowerCase().startsWith(fallback.split("-")[0]),
    ) ??
    voices[0]
  );
};

export default function ChatMessage({ message }: ChatMessageProps) {
  const [copied, setCopied] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const isUser = message.role === "user";

  useEffect(() => {
    return () => {
      if (utteranceRef.current) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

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
    setIsSpeaking(false);
    utteranceRef.current = null;
  };

  const toggleSpeech = () => {
    if (!("speechSynthesis" in window)) return;

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      stopped();
      return;
    }

    window.speechSynthesis.cancel();

    const text = getSpeechText(message.content);
    if (!text) return;

    const language = detectLanguage(text);
    const utterance = new SpeechSynthesisUtterance(text);
    const voice = selectVoice(window.speechSynthesis.getVoices(), language);

    if (voice) utterance.voice = voice;

    utterance.lang = voice?.lang ?? language;
    utterance.rate = 0.92;
    utterance.pitch = 1;
    utterance.volume = 1;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = stopped;
    utterance.onerror = stopped;

    utteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div
      className={`hero-rise group flex min-w-0 gap-3 ${
        isUser ? "flex-row-reverse" : ""
      }`}
    >
      <div
        className={`h-10 w-10 shrink-0 ${
          isUser
            ? "flex items-center justify-center rounded-full bg-stone-200 text-stone-700"
            : `genie-orb text-white ${isSpeaking ? "animate-pulse" : ""}`
        }`}
      >
        {isUser ? <User size={18} /> : <Sparkles size={18} />}
      </div>

      <div
        className={`flex min-w-0 flex-col ${
          isUser ? "max-w-[80%] items-end" : "flex-1 items-start"
        }`}
      >
        <p className="mb-1.5 px-1 text-xs font-bold text-stone-600">
          {isUser ? "You" : "Twiggy Genie"}
        </p>

        {isUser ? (
          <div className="whitespace-pre-wrap wrap-break-word rounded-3xl rounded-tr-md bg-linear-to-br from-stone-800 to-deep-charcoal px-5 py-3 text-sm leading-6 text-white shadow-lg">
            {message.content}
          </div>
        ) : (
          <AssistantReply content={message.content} />
        )}

        {!isUser && (
          <div className="mt-2 flex items-center gap-2">
            <button
              type="button"
              onClick={toggleSpeech}
              aria-pressed={isSpeaking}
              className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-bold ${
                isSpeaking
                  ? "border-orange-500 bg-orange-50 text-orange-800"
                  : "border-stone-200 bg-white text-stone-600 hover:border-orange-300"
              }`}
            >
              {isSpeaking ? (
                <Square size={11} className="fill-current" />
              ) : (
                <Volume2 size={14} />
              )}

              {isSpeaking ? "Stop" : "Listen"}
            </button>

            <button
              type="button"
              onClick={() => void copy()}
              className="flex items-center gap-1.5 rounded-full border border-stone-200 bg-white px-3 py-1.5 text-xs font-bold text-stone-600 hover:border-orange-300"
            >
              {copied ? (
                <Check size={13} className="text-green-600" />
              ) : (
                <Copy size={13} />
              )}

              {copied ? "Copied" : "Copy"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
