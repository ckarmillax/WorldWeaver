/**
 * chatStore — persistencia das mensagens do chat (IndexedDB) + Lorebooks.
 * Mensagens tem threadId (branches) e parentMessageId (arvore).
 */
import { useCallback, useEffect, useState } from "react";
import { getAllItems, addItem, deleteItem, STORE_NAMES } from "@/core/data/IndexedDBProvider";

export interface ChatMessageRow {
  id?: number;
  threadId: string;
  role: "user" | "assistant";
  content: string;
  parentMessageId?: number | null;
  createdAt?: string;
  updatedAt?: string;
  userId?: number;
}

export interface LoreEntryRow {
  id?: number;
  keyword: string;
  text: string;
  constant?: boolean;
  priority?: number;
  worldId?: number | null;
  createdAt?: string;
  updatedAt?: string;
  userId?: number;
}

export function useChatStore(activeUserId?: number | null) {
  const [messages, setMessages] = useState<ChatMessageRow[]>([]);

  const refresh = useCallback(async () => {
    try {
      const rows = (await getAllItems(STORE_NAMES.CHAT_MESSAGES, activeUserId)) as unknown as ChatMessageRow[];
      setMessages(rows);
    } catch { setMessages([]); }
  }, [activeUserId]);

  useEffect(() => { refresh(); }, [refresh]);

  const appendMessage = useCallback(async (
    threadId: string,
    role: "user" | "assistant",
    content: string,
    parentMessageId?: number | null
  ): Promise<number> => {
    const id = (await addItem(STORE_NAMES.CHAT_MESSAGES, {
      threadId, role, content, parentMessageId: parentMessageId ?? null,
    } as never, activeUserId)) as number;
    await refresh();
    return id;
  }, [activeUserId, refresh]);

  const clearThread = useCallback(async (threadId: string) => {
    for (const m of messages.filter((mm) => mm.threadId === threadId)) {
      if (typeof m.id === "number") await deleteItem(STORE_NAMES.CHAT_MESSAGES, m.id);
    }
    await refresh();
  }, [messages, refresh]);

  const threads = Array.from(new Set(messages.map((m) => m.threadId)));
  const byThread = (threadId: string) => messages.filter((m) => m.threadId === threadId);

  return { messages, threads, byThread, appendMessage, clearThread, refresh };
}

export function useLoreStore(activeUserId?: number | null) {
  const [entries, setEntries] = useState<LoreEntryRow[]>([]);
  const refresh = useCallback(async () => {
    try { setEntries((await getAllItems(STORE_NAMES.LORE_ENTRIES, activeUserId)) as unknown as LoreEntryRow[]); }
    catch { setEntries([]); }
  }, [activeUserId]);
  useEffect(() => { refresh(); }, [refresh]);
  const add = useCallback(async (keyword: string, text: string) => {
    await addItem(STORE_NAMES.LORE_ENTRIES, { keyword: keyword.trim(), text: text.trim() } as never, activeUserId);
    await refresh();
  }, [activeUserId, refresh]);
  const addFull = useCallback(async (row: { keyword: string; text: string; constant?: boolean; priority?: number; worldId?: number | null }) => {
    await addItem(STORE_NAMES.LORE_ENTRIES, { keyword: row.keyword.trim(), text: row.text.trim(), constant: !!row.constant, priority: row.priority || 0, worldId: row.worldId ?? null } as never, activeUserId);
    await refresh();
  }, [activeUserId, refresh]);
  const remove = useCallback(async (id: number) => { await deleteItem(STORE_NAMES.LORE_ENTRIES, id); await refresh(); }, [refresh]);
  return { entries, add, addFull, remove, refresh };
}

export function newThreadId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}
