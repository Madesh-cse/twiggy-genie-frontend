"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  PanelLeft,
  ShoppingBag,
  SquarePen,
  Check,
  LoaderCircle,
  X,
  Sparkles,
  Search,
  Utensils,
  ClipboardCheck,
} from "lucide-react";
import ChatMessage, { type Message, type OrderTracking } from "./ChatMessage";
import ChatInput from "./ChatInput";
import LiveCartPanel from "./LiveCartPanel";
import ConversationSidebar from "./ConversationSidebar";
import {  streamChatMessage, type ChatStreamEvent,} from "../../services/genie.service";
import { getConversationDetails } from "../../services/conversation.service";
import {subscribeToOrderEvents, type OrderSnapshot, type OrderStatusEvent,} from "../../services/order-events.service";

const STARTERS = [
  {
    title: "Dinner under ₹400",
    prompt: "Find a vegetarian dinner under ₹400",
  },
  {
    title: "Jain-friendly",
    prompt: "Suggest Jain-friendly dishes",
  },
  {
    title: "Top-rated biryani",
    prompt: "Show me the top-rated biryani",
  },
  {
    title: "Without peanuts",
    prompt: "Find dishes without peanuts",
  },
];

const FOCUS ="outline-none focus-visible:ring-2 focus-visible:ring-orange-700 focus-visible:ring-offset-2";
const ICON_BUTTON = `flex h-10 w-10 items-center justify-center rounded-full text-stone-700 transition-colors hover:bg-stone-100 disabled:opacity-40 ${FOCUS}`;
type ToolStatus = "running" | "completed" | "failed";

interface ToolTrace {
  id: number;
  toolName: string;
  status: ToolStatus;
}

const TOOL_LABELS: Record<string, string> = {
  search_restaurants: "Searching restaurants",
  get_menu: "Reading restaurant menus",
  add_to_cart: "Adding items to your cart",
  view_cart: "Checking your cart",
  preview_order: "Preparing your order summary",
  place_order: "Placing your order",
  track_order: "Checking delivery status",
  cancel_order: "Processing order cancellation",
};

function getToolLabel(toolName: string) {
  return TOOL_LABELS[toolName] ?? toolName.replaceAll("_", " ");
}

function settleTool( tools: ToolTrace[], toolName: string, status: ToolStatus,) {
  const index = tools.findLastIndex(
    (tool) =>
      tool.toolName === toolName &&
      tool.status === "running",
  );

  if (index === -1) return tools;

  return tools.map((tool, i) =>
    i === index ? { ...tool, status } : tool,
  );
}

function getActivityIcon(toolName: string) {
  if (toolName === "search_restaurants") return Search;

  if (
    toolName === "get_menu" ||
    toolName === "add_to_cart"
  ) {
    return Utensils;
  }

  return ClipboardCheck;
}

function ToolActivity({ tools,}: {tools: ToolTrace[];}) {
  const activeTool = [...tools].reverse().find((tool) => tool.status === "running");
  const completedCount = tools.filter((tool) => tool.status === "completed",).length;
  const failedCount = tools.filter((tool) => tool.status === "failed",).length;
  const currentTitle = activeTool
    ? getToolLabel(activeTool.toolName)
    : tools.length > 0
      ? "Preparing your recommendations"
      : "Understanding your request";

  return (
    <section
      aria-live="polite"
      aria-label="Genie research activity"
      className="mb-5 overflow-hidden rounded-2xl border border-orange-100 bg-white shadow-[0_2px_12px_rgba(120,53,15,0.04)]"
    >
      {/* Research header */}
      <div className="flex items-center justify-between gap-3 border-b border-stone-100 px-4 py-3.5">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-50">
            <Sparkles
              size={19}
              className="text-orange-600"
            />
          </div>

          <div className="min-w-0">
            <h3 className="text-sm font-semibold text-stone-900">
              Genie research
            </h3>

            <p className="mt-0.5 text-xs text-stone-500">
              Working on your request
            </p>
          </div>
        </div>

        <span className="flex shrink-0 items-center gap-1.5 rounded-full bg-orange-50 px-2.5 py-1.5 text-[11px] font-semibold text-orange-700">
          <LoaderCircle
            size={12}
            className="animate-spin motion-reduce:animate-none"
          />
          Processing
        </span>
      </div>

      {/* Current activity */}
      <div className="px-4 py-4">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-stone-50">
            <Sparkles
              size={16}
              className="text-orange-500"
            />
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-stone-400">
              Current activity
            </p>

            <p className="mt-1 text-sm font-semibold text-stone-800">
              {currentTitle}
            </p>

            <p className="mt-1 text-xs leading-5 text-stone-500">
              Checking available information and processing your preferences.
            </p>
          </div>
        </div>

        {/* Indeterminate progress */}
        <div className="mt-4 h-1 overflow-hidden rounded-full bg-stone-100">
          <div className="h-full w-1/3 animate-pulse rounded-full bg-orange-500 motion-reduce:animate-none" />
        </div>

        {/* Execution timeline */}
        {tools.length > 0 && (
          <div className="mt-5 border-t border-stone-100 pt-4">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-stone-400">
                Execution timeline
              </p>

              <span className="text-[11px] text-stone-400">
                {tools.length}{" "}
                {tools.length === 1 ? "operation" : "operations"}
              </span>
            </div>

            <ol className="space-y-3">
              {tools.map((tool, index) => {
                const ActivityIcon = getActivityIcon(
                  tool.toolName,
                );

                return (
                  <li
                    key={tool.id}
                    className="flex items-center gap-3"
                  >
                    <div
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                        tool.status === "completed"
                          ? "bg-green-50"
                          : tool.status === "failed"
                            ? "bg-red-50"
                            : "bg-orange-50"
                      }`}
                    >
                      {tool.status === "running" && (
                        <ActivityIcon
                          size={14}
                          className="text-orange-600"
                        />
                      )}

                      {tool.status === "completed" && (
                        <Check
                          size={14}
                          className="text-green-600"
                        />
                      )}

                      {tool.status === "failed" && (
                        <X
                          size={14}
                          className="text-red-600"
                        />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-medium text-stone-700">
                        {getToolLabel(tool.toolName)}
                      </p>
                    </div>

                    <span
                      className={`shrink-0 text-[11px] font-medium ${
                        tool.status === "completed"
                          ? "text-green-700"
                          : tool.status === "failed"
                            ? "text-red-700"
                            : "text-orange-700"
                      }`}
                    >
                      {tool.status === "running"
                        ? "Running"
                        : tool.status === "completed"
                          ? "Completed"
                          : "Failed"}
                    </span>
                  </li>
                );
              })}
            </ol>
          </div>
        )}

        {/* Summary */}
        {tools.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-stone-100 pt-3 text-[11px] text-stone-500">
            <span>
              {completedCount} completed
            </span>

            {failedCount > 0 && (
              <span className="text-red-600">
                {failedCount} failed
              </span>
            )}

            <span className="ml-auto">
              Live execution
            </span>
          </div>
        )}
      </div>
    </section>
  );
}

function isTerminalOrderStatus(status: string): boolean {
  return ["DELIVERED", "CANCELLED"].includes(
    status.toUpperCase(),
  );
}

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
  const [toolTraces, setToolTraces] = useState<ToolTrace[]>([]);

  // Live order tracking
  const [activeOrderId, setActiveOrderId] = useState<string | null>(null);
  const [orderSnapshot, setOrderSnapshot] = useState<OrderSnapshot | null>(null);
  const [orderTrackingMessageId, setOrderTrackingMessageId] = useState<number | null>(null);

  const endRef = useRef<HTMLDivElement>(null);
  const toolIdRef = useRef(0);
  const isBusy = isLoading || isOpening;
  useEffect(() => {
    const prompt = new URLSearchParams(window.location.search,  ).get("prompt");
    if (prompt) setInput(prompt);
  }, []);

  useEffect(() => {
    if (messages.length > 0 || toolTraces.length > 0) {
      endRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
    }
  }, [messages, isLoading, toolTraces]);

  // Keep one authenticated SSE subscription for the active order.
  useEffect(() => {
    if (!activeOrderId) return;

    const controller = new AbortController();

    const handleSnapshot = (order: OrderSnapshot) => {
      setOrderSnapshot(order);

      if (isTerminalOrderStatus(order.status)) {
        setActiveOrderId(null);
      }
   };

    const handleStatusUpdate = (event: OrderStatusEvent) => {
      setOrderSnapshot({
        _id: event.orderId,
        status: event.status,
        statusUpdatedAt: event.updatedAt,
      });
      if(isTerminalOrderStatus(event.status)){
        setActiveOrderId(null);
      }
    };

    subscribeToOrderEvents(
      activeOrderId,
      {
        onSnapshot: handleSnapshot,
        onStatusUpdate: handleStatusUpdate,
        onError: (trackingError) => {
          console.error("Order tracking event error:", trackingError);
        },
      },
      controller.signal,
    ).catch((trackingError: unknown) => {
      if (!controller.signal.aborted) {
        console.error("Order tracking connection failed:", trackingError);
      }
    });

    return () => {
      controller.abort();
    };
  }, [activeOrderId]);

  const sendMessage = async (value = input) => {
    const content = value.trim();

    if (!content || isBusy) return;

    setError("");
    setInput("");
    setIsLoading(true);
    setToolTraces([]);

    const userId = Date.now();
    const assistantId = userId + 1;

    setMessages((current) => [
      ...current,
      {
        id: userId,
        role: "user",
        content,
      },
      {
        id: assistantId,
        role: "assistant",
        content: "",
      },
    ]);

    let completed = false;
    let finalConversationId: string | undefined;

    try {
      await streamChatMessage(
        {
          message: content,
          ...(conversationId ? { conversationId } : {}),
        },
        {
          onEvent: (event: ChatStreamEvent) => {
            switch (event.type) {
              case "text_delta":
                setMessages((current) =>
                  current.map((message) =>
                    message.id === assistantId
                      ? {
                          ...message,
                          content:
                            message.content + event.delta,
                        }
                      : message,
                  ),
                );
                break;

              case "tool_start": {
                const toolId = ++toolIdRef.current;

                setToolTraces((current) => [
                  ...current,
                  {
                    id: toolId,
                    toolName: event.toolName,
                    status: "running",
                  },
                ]);
                break;
              }

              case "tool_complete":
                setToolTraces((current) =>
                  settleTool(
                    current,
                    event.toolName,
                    "completed",
                  ),
                );
                break;

              case "tool_error":
                setToolTraces((current) =>
                  settleTool(
                    current,
                    event.toolName,
                    "failed",
                  ),
                );
                break;

              case "order_placed":
                setActiveOrderId(event.orderId);
                setOrderSnapshot({
                  _id: event.orderId,
                  status: event.status,
                });
                setOrderTrackingMessageId(assistantId);
                setCartKey((key) => key + 1);
                break;

              case "message_complete":
                completed = true;
                finalConversationId = event.conversationId;

                if (event.reply) {
                  setMessages((current) =>
                    current.map((message) =>
                      message.id === assistantId
                        ? {
                            ...message,
                            content:
                              event.reply ?? message.content,
                          }
                        : message,
                    ),
                  );
                }
                break;

              default:
                break;
            }
          },
        },
      );

      if (!completed) {
        throw new Error(
          "Genie did not complete the response.",
        );
      }

      if (finalConversationId) {
        setConversationId(finalConversationId);
      }

      setHistoryKey((key) => key + 1);
      setCartKey((key) => key + 1);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to connect to Genie. Please try again.",
      );

      setMessages((current) =>
        current.filter(
          (message) =>
            message.id !== assistantId ||
            message.content.trim().length > 0,
        ),
      );
    } finally {
      setIsLoading(false);
    }
  };

  const openConversation = async (id: string) => {
    setHistoryOpen(false);

    if (id === conversationId || isBusy) return;

    setIsOpening(true);
    setError("");
    setToolTraces([]);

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
    if (isBusy) return;

    setConversationId(undefined);
    setMessages([]);
    setInput("");
    setError("");
    setToolTraces([]);
    setHistoryOpen(false);
  };

  return (
    <main className="flex h-dvh flex-col overflow-hidden bg-white text-deep-charcoal">
      {/* Header */}
      <header className="flex h-16 shrink-0 items-center justify-between border-b border-stone-200 px-2 lg:px-4">
        <div className="flex items-center gap-1">
          <Link
            href="/"
            aria-label="Back to home"
            className={ICON_BUTTON}
          >
            <ArrowLeft size={18} />
          </Link>

          <button
            type="button"
            onClick={() => setHistoryOpen(true)}
            aria-label="Show chat history"
            className={`${ICON_BUTTON} lg:hidden`}
          >
            <PanelLeft size={18} />
          </button>

          <h1 className="ml-2 font-display text-lg font-bold tracking-tight">
            Genie
          </h1>

          <span className="ml-2 hidden border-l border-stone-200 pl-3 text-sm text-stone-500 sm:inline">
            Twiggy food assistant
          </span>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={startNewChat}
            disabled={isBusy}
            aria-label="New chat"
            title="New chat"
            className={ICON_BUTTON}
          >
            <SquarePen size={18} />
          </button>

          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className={`flex h-10 items-center gap-2 rounded-full bg-stone-900 px-4 text-sm font-medium text-white hover:bg-stone-700 xl:hidden ${FOCUS}`}
          >
            <ShoppingBag size={16} />
            Cart
          </button>
        </div>
      </header>

      {/* Main layout */}
      <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[264px_minmax(0,1fr)] xl:grid-cols-[264px_minmax(0,1fr)_360px]">
        {historyOpen && (
          <button
            type="button"
            aria-label="Close chat history"
            onClick={() => setHistoryOpen(false)}
            className="fixed inset-0 z-30 bg-stone-900/40 lg:hidden"
          />
        )}

        {/* Conversation sidebar */}
        <div
          className={`fixed inset-y-0 left-0 z-40 w-72 transition-transform lg:static lg:z-auto lg:min-h-0 lg:w-auto lg:translate-x-0 ${
            historyOpen
              ? "translate-x-0"
              : "-translate-x-full"
          }`}
        >
          <ConversationSidebar
            activeConversationId={conversationId}
            refreshKey={historyKey}
            onSelect={openConversation}
            onNewChat={startNewChat}
          />
        </div>

        {/* Chat area */}
        <section className="flex min-h-0 min-w-0 flex-col bg-stone-50/50">
          <div className="min-h-0 flex-1 overflow-y-auto px-5 sm:px-10">
            {isOpening ? (
              <div
                role="status"
                aria-label="Opening conversation"
                className="mx-auto max-w-2xl space-y-3 py-10"
              >
                {["w-1/3", "w-full", "w-5/6"].map(
                  (width) => (
                    <div
                      key={width}
                      className={`h-4 animate-pulse rounded bg-stone-100 motion-reduce:animate-none ${width}`}
                    />
                  ),
                )}
              </div>
            ) : messages.length === 0 ? (
              <div className="mx-auto flex min-h-full max-w-2xl flex-col justify-end py-8 lg:justify-center">
                <h2 className="max-w-md font-display text-4xl font-bold leading-[1.1] tracking-tight sm:text-5xl">
                  What are you eating today?
                </h2>

                <p className="mt-4 max-w-md text-base leading-7 text-stone-600">
                  Share a craving, a budget or a dietary need.
                  Nothing is ordered until you approve it.
                </p>

                <ul className="mt-10 grid border-t border-stone-200 sm:grid-cols-2 sm:gap-x-8">
                  {STARTERS.map(({ title, prompt }) => (
                    <li
                      key={title}
                      className="border-b border-stone-200"
                    >
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void sendMessage(prompt)}
                        className={`group w-full py-4 text-left disabled:opacity-50 ${FOCUS}`}
                      >
                        <span className="block text-[15px] font-semibold group-hover:text-orange-700">
                          {title}
                        </span>

                        <span className="mt-0.5 block text-[13px] text-stone-500">
                          {prompt}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <div className="mx-auto max-w-2xl space-y-7 py-10">
                {/* Hide empty assistant message while waiting for first token */}
                {messages
                  .filter(
                    (message) =>
                      !(
                        isLoading &&
                        message.role === "assistant" &&
                        !message.content.trim()
                      ),
                  )
                  .map((message) => (
                    <ChatMessage
                      key={message.id}
                      message={message}
                      orderTracking={ 
                        message.id === orderTrackingMessageId && orderSnapshot
                          ? {
                              orderId: orderSnapshot._id,
                              status: orderSnapshot.status,
                              updatedAt: orderSnapshot.statusUpdatedAt,
                            } satisfies OrderTracking
                          : null
                      }
                    />
                  ))}

                {/* Research activity */}
                {isLoading && (
                  <ToolActivity tools={toolTraces} />
                )}
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="mx-auto mb-4 max-w-2xl rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
              >
                {error}
              </div>
            )}

            <div ref={endRef} />
          </div>

          {/* Message input */}
          <ChatInput
            value={input}
            onChange={setInput}
            onSend={(message) => void sendMessage(message)}
            loading={isBusy}
          />
        </section>

        {/* Cart */}
        <LiveCartPanel
          open={cartOpen}
          onClose={() => setCartOpen(false)}
          refreshKey={cartKey}
        />
      </div>
    </main>
  );
}
