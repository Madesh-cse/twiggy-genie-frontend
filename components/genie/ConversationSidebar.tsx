"use client";

import { useCallback, useEffect, useState } from "react";
import { LoaderCircle, MessageSquare, Plus, Search, Trash2 } from "lucide-react";
import { deleteConversation, getConversations, type ConversationSummary } from "../../services/conversation.service";

interface ConversationSidebarProps {
  activeConversationId?: string;
  refreshKey?: number;
  onSelect: (conversationId: string) => void;
  onNewChat: () => void;
}

export default function ConversationSidebar({ activeConversationId, refreshKey = 0, onSelect, onNewChat }: ConversationSidebarProps) {
  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      setError("");
      setConversations(await getConversations());
    } catch {
      setError("Unable to load conversation history.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load, refreshKey]);

  const remove = async (id: string) => {
    try {
      setDeletingId(id);
      setError("");
      await deleteConversation(id);
      setConversations((current) => current.filter((item) => item.conversationId !== id));
      if (activeConversationId === id) onNewChat();
    } catch {
      setError("Unable to delete this conversation.");
    } finally {
      setDeletingId(null);
      setConfirmId(null);
    }
  };

  const visible = conversations.filter((item) => item.title.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <aside className="flex h-full min-h-0 flex-col border-r border-stone-200 bg-white">
      <div className="space-y-3 p-4">
        <button type="button" onClick={onNewChat} className="flex w-full items-center justify-center gap-2 rounded-xl bg-deep-charcoal py-3 text-sm font-bold text-white hover:bg-stone-700">
          <Plus size={16} />
          New chat
        </button>
        <div className="flex items-center gap-2 rounded-xl bg-stone-100 px-3 py-2">
          <Search size={15} className="text-stone-500" />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search chats" aria-label="Search chats" className="w-full bg-transparent text-sm" />
        </div>
      </div>
      <div className="min-h-0 flex-1 space-y-1 overflow-y-auto px-3 pb-4">
        {error && (
          <div role="alert" className="rounded-xl bg-red-50 p-3 text-xs text-red-700">
            {error}
            <button type="button" onClick={() => void load()} className="ml-2 font-bold underline">
              Retry
            </button>
          </div>
        )}
        {isLoading ? (
          <LoaderCircle size={20} className="mx-auto mt-8 animate-spin text-orange-600" />
        ) : visible.length === 0 ? (
          <div className="px-4 py-10 text-center text-xs text-stone-500">
            <MessageSquare size={24} className="mx-auto mb-3 text-stone-300" />
            {query ? "No chats match your search." : "Your chats will appear here."}
          </div>
        ) : (
          visible.map((item) => {
            const id = item.conversationId;
            return (
              <div key={id} className={`rounded-xl ${activeConversationId === id ? "bg-orange-50 ring-1 ring-orange-200" : "hover:bg-stone-50"}`}>
                <div className="flex items-center">
                  <button type="button" onClick={() => onSelect(id)} className="min-w-0 flex-1 px-3 py-3 text-left">
                    <p className="truncate text-sm font-semibold text-deep-charcoal">{item.title}</p>
                    <p className="mt-1 text-xs text-stone-500">
                      {new Date(item.lastActivityAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })} · {item.messageCount} messages
                    </p>
                  </button>
                  <button type="button" aria-label={`Delete ${item.title}`} onClick={() => setConfirmId(id)} className="mr-2 rounded-lg p-2 text-stone-400 hover:bg-red-50 hover:text-red-600">
                    <Trash2 size={15} />
                  </button>
                </div>
                {confirmId === id && (
                  <div className="flex items-center justify-between gap-2 px-3 pb-3 text-xs">
                    <span className="font-semibold text-stone-700">Delete this chat?</span>
                    <span className="flex gap-3">
                      <button type="button" onClick={() => setConfirmId(null)} className="font-bold text-stone-600">Cancel</button>
                      <button type="button" disabled={deletingId === id} onClick={() => void remove(id)} className="font-bold text-red-600">
                        {deletingId === id ? "Deleting..." : "Delete"}
                      </button>
                    </span>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </aside>
  );
}