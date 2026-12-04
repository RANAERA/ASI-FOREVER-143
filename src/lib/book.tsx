import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Kind, PetName } from "@/lib/names";

const KEY = "for-jaanu-book-v1";

export type Entry = {
  id: string;
  kind: Kind;
  title: string;
  body: string;
  name: PetName;
  createdAt: string;
};

export type Memory = {
  id: string;
  title: string;
  story: string;
  when: string;
  image?: string;
  createdAt: string;
};

export type DateNight = {
  id: string;
  title: string;
  when: string;
  place: string;
  note: string;
  image?: string;
  createdAt: string;
};

export type UserBook = {
  entries: Entry[];
  memories: Memory[];
  dates: DateNight[];
};

const EMPTY: UserBook = { entries: [], memories: [], dates: [] };

type BookApi = {
  ready: boolean;
  book: UserBook;
  error: string | null;
  clearError: () => void;
  addEntry: (entry: Omit<Entry, "id" | "createdAt">) => void;
  updateEntry: (id: string, patch: Omit<Entry, "id" | "createdAt" | "kind">) => void;
  removeEntry: (id: string) => void;
  addMemory: (memory: Omit<Memory, "id" | "createdAt">) => void;
  updateMemory: (id: string, patch: Omit<Memory, "id" | "createdAt">) => void;
  removeMemory: (id: string) => void;
  addDate: (date: Omit<DateNight, "id" | "createdAt">) => void;
  updateDate: (id: string, patch: Omit<DateNight, "id" | "createdAt">) => void;
  removeDate: (id: string) => void;
  replaceBook: (next: UserBook) => void;
};

const BookContext = createContext<BookApi | null>(null);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function asString(value: unknown): string {
  return typeof value === "string" ? value : "";
}

export function normalizeBook(value: unknown): UserBook {
  if (!isRecord(value)) return EMPTY;
  const entries = Array.isArray(value.entries)
    ? value.entries.flatMap((item) => {
        if (!isRecord(item)) return [];
        const id = asString(item.id);
        const body = asString(item.body);
        const kind = asString(item.kind);
        const name = asString(item.name);
        if (!id || !body || !kind || !name) return [];
        const entry: Entry = {
          id,
          kind: kind as Kind,
          title: asString(item.title),
          body,
          name: name as PetName,
          createdAt: asString(item.createdAt) || new Date(0).toISOString(),
        };
        return [entry];
      })
    : [];
  const memories = Array.isArray(value.memories)
    ? value.memories.flatMap((item) => {
        if (!isRecord(item)) return [];
        const id = asString(item.id);
        const title = asString(item.title);
        if (!id || !title) return [];
        const memory: Memory = {
          id,
          title,
          story: asString(item.story),
          when: asString(item.when),
          image: asString(item.image) || undefined,
          createdAt: asString(item.createdAt) || new Date(0).toISOString(),
        };
        return [memory];
      })
    : [];
  const dates = Array.isArray(value.dates)
    ? value.dates.flatMap((item) => {
        if (!isRecord(item)) return [];
        const id = asString(item.id);
        const title = asString(item.title);
        if (!id || !title) return [];
        const date: DateNight = {
          id,
          title,
          when: asString(item.when),
          place: asString(item.place),
          note: asString(item.note),
          image: asString(item.image) || undefined,
          createdAt: asString(item.createdAt) || new Date(0).toISOString(),
        };
        return [date];
      })
    : [];
  return { entries, memories, dates };
}

export function BookProvider({ children }: { children: ReactNode }) {
  const [book, setBook] = useState<UserBook>(EMPTY);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setBook(normalizeBook(JSON.parse(raw)));
    } catch {
      setError("The saved book could not be read. You can still add new pages.");
    }
    setReady(true);
  }, []);

  const commit = (next: UserBook) => {
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
      setBook(next);
      setError(null);
    } catch {
      setError(
        "This browser ran out of room. Try a smaller photo, or remove an older one, then save again.",
      );
    }
  };

  const api = useMemo<BookApi>(() => {
    const stamp = () => ({
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    });
    return {
      ready,
      book,
      error,
      clearError: () => setError(null),
      addEntry: (entry) => commit({ ...book, entries: [{ ...entry, ...stamp() }, ...book.entries] }),
      updateEntry: (id, patch) =>
        commit({
          ...book,
          entries: book.entries.map((item) => (item.id === id ? { ...item, ...patch } : item)),
        }),
      removeEntry: (id) =>
        commit({ ...book, entries: book.entries.filter((item) => item.id !== id) }),
      addMemory: (memory) =>
        commit({ ...book, memories: [{ ...memory, ...stamp() }, ...book.memories] }),
      updateMemory: (id, patch) =>
        commit({
          ...book,
          memories: book.memories.map((item) => (item.id === id ? { ...item, ...patch } : item)),
        }),
      removeMemory: (id) =>
        commit({ ...book, memories: book.memories.filter((item) => item.id !== id) }),
      addDate: (date) => commit({ ...book, dates: [{ ...date, ...stamp() }, ...book.dates] }),
      updateDate: (id, patch) =>
        commit({
          ...book,
          dates: book.dates.map((item) => (item.id === id ? { ...item, ...patch } : item)),
        }),
      removeDate: (id) =>
        commit({ ...book, dates: book.dates.filter((item) => item.id !== id) }),
      replaceBook: (next) => commit(normalizeBook(next)),
    };
    // commit closes over book; ready/error included so consumers re-render
  }, [book, ready, error]);

  return <BookContext.Provider value={api}>{children}</BookContext.Provider>;
}

export function useBook() {
  const ctx = useContext(BookContext);
  if (!ctx) throw new Error("useBook must be used inside BookProvider");
  return ctx;
}
