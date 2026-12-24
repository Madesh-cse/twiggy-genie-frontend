"use client";

import { useState } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { Check, CheckCircle2, Copy, Sparkles, User } from "lucide-react";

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

const parseReply = (content: string) => {
  const intro: string[] = [];
  const dishes: DishBlock[] = [];
  let inList = false;
  let closed = false;
  for (const line of content.split("\n")) {
    const image = line.match(IMAGE);
    const current = dishes[dishes.length - 1];
    if (image) {
      const previous = !current ? intro : current.after.length > 0 ? current.after : current.body;
      while (previous.length > 0 && !previous[previous.length - 1].trim()) previous.pop();
      const title = TITLE.test(previous[previous.length - 1] ?? "") ? previous.pop() : undefined;
      const leftover = line.replace(IMAGE, "").replace(LIST, "").trim();
      dishes.push({ alt: image[1], src: image[2], body: [title, leftover].filter((part): part is string => !!part), after: [] });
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
      if (sections.length === 0 || (TITLE.test(line) && sections[sections.length - 1].join("").trim())) sections.push([line]);
      else sections[sections.length - 1].push(line);
      return sections;
    }, [])
    .map((section) => section.join("\n").trim())
    .filter(Boolean);

const components: Components = {
  h1: ({ children }) => <h3 className="font-display text-lg font-extrabold text-stone-900">{children}</h3>,
  h2: ({ children }) => <h3 className="font-display text-lg font-extrabold text-stone-900">{children}</h3>,
  h3: ({ children }) => <h3 className="font-display text-base font-bold text-stone-900">{children}</h3>,
  p: ({ children }) => <p className="leading-6 text-stone-700">{children}</p>,
  strong: ({ children }) => <strong className="font-bold text-stone-900">{children}</strong>,
  ul: ({ children }) => <ul className="grid gap-2 sm:grid-cols-2">{children}</ul>,
  ol: ({ children }) => <ol className="grid gap-2 sm:grid-cols-2">{children}</ol>,
  li: ({ children }) => <li className="rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs leading-5 only:col-span-full">{children}</li>,
  table: ({ children }) => (
    <div className="overflow-x-auto rounded-xl border border-stone-200">
      <table className="w-full min-w-105 text-left text-xs">{children}</table>
    </div>
  ),
  th: ({ children }) => <th className="border-b border-stone-200 bg-stone-100 px-3 py-2 font-bold">{children}</th>,
  td: ({ children }) => <td className="border-b border-stone-100 px-3 py-2 align-top">{children}</td>,
  a: ({ children, href }) => (
    <a href={href} target="_blank" rel="noopener noreferrer" className="font-semibold text-orange-700 underline">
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
    <div className={`w-full space-y-3 rounded-3xl rounded-tl-md border bg-white p-4 text-sm shadow-sm ${isPlaced ? "border-green-300" : "border-stone-200"}`}>
      {isPlaced && (
        <p className="flex items-center gap-2 rounded-xl bg-green-100 px-3 py-2 text-xs font-bold text-green-800">
          <CheckCircle2 size={16} />
          Order confirmed
        </p>
      )}
      {intro && <Markdown text={intro} />}
      {dishes.map((dish, index) => (
        <div key={`${dish.src}-${index}`} className="space-y-3">
          <article className="flex flex-col overflow-hidden rounded-2xl border border-stone-200 sm:flex-row">
            <div className="h-40 shrink-0 bg-stone-100 sm:h-auto sm:min-h-36 sm:w-44">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={dish.src} alt={dish.alt || "Dish"} loading="lazy" className="h-full w-full object-cover" />
            </div>
            <div className="min-w-0 flex-1 p-3">
              <Markdown text={dish.body.join("\n").trim()} />
            </div>
          </article>
          {toSections(dish.after).length > 0 && (
            <div className="grid gap-3 md:grid-cols-2">
              {toSections(dish.after).map((section, position) => (
                <div key={position} className="min-w-0 rounded-2xl border border-stone-200 p-3 only:col-span-full">
                  <Markdown text={section} />
                </div>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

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
    <div className={`hero-rise group flex min-w-0 gap-3 ${isUser ? "flex-row-reverse" : ""}`}>
      <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${isUser ? "bg-stone-200 text-stone-700" : "bg-tangerine-orange text-deep-charcoal"}`}>
        {isUser ? <User size={18} /> : <Sparkles size={18} />}
      </div>
      <div className={`flex min-w-0 flex-col ${isUser ? "max-w-[80%] items-end" : "flex-1 items-start"}`}>
        <p className="mb-1.5 px-1 text-xs font-bold text-stone-600">{isUser ? "You" : "Twiggy Genie"}</p>
        {isUser ? (
          <div className="whitespace-pre-wrap wrap-break-word rounded-3xl rounded-tr-md bg-deep-charcoal px-5 py-3 text-sm leading-6 text-white">
            {message.content}
          </div>
        ) : (
          <AssistantReply content={message.content} />
        )}
        {!isUser && (
          <button type="button" onClick={() => void copy()} className="mt-1.5 flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-semibold text-stone-500 hover:bg-stone-100">
            {copied ? <Check size={13} className="text-green-600" /> : <Copy size={13} />}
            {copied ? "Copied" : "Copy"}
          </button>
        )}
      </div>
    </div>
  );
}