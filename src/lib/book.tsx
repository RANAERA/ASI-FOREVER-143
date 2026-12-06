import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { Kind, PetName } from "@/lib/names";

const KEY = "for-jaanu-book-v1";
const ACTOR_KEY = "for-jaanu-actor-v1";
const LOCAL_ACTIVITY_KEY = "for-jaanu-activity-v1";
const VERSION_KEY = "for-jaanu-sync-version-v1";
const LAST_SEEN_KEY = "for-jaanu-activity-seen-v1";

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

export type OpenWhen = {
  id: string;
  label: string;
  body: string;
  openedAt?: string;
  createdAt: string;
};

export type LittleWin = {
  id: string;
  title: string;
  body?: string;
  when?: string;
  createdAt: string;
};

export type Coupon = {
  id: string;
  title: string;
  reward: string;
  redeemedAt?: string;
  createdAt: string;
};

export type VoiceNote = {
  id: string;
  title: string;
  audio: string;
  by: string;
  createdAt: string;
};

export type SpecialDate = {
  id: string;
  title: string;
  date: string;
  message?: string;
  createdAt: string;
};

export type Dua = {
  id: string;
  text: string;
  createdAt: string;
};

export type ActivityItem = {
  id: string;
  actor: string;
  action: string;
  summary: string;
  createdAt: string;
};

export type UserBook = {
  entries: Entry[];
  memories: Memory[];
  dates: DateNight[];
  openWhens: OpenWhen[];
  littleWins: LittleWin[];
  coupons: Coupon[];
  voiceNotes: VoiceNote[];
  specialDates: SpecialDate[];
  startDate: string | null;
  favorites: string[];
  duas: Dua[];
};

const EMPTY: UserBook = {
  entries: [],
  memories: [],
  dates: [],
  openWhens: [],
  littleWins: [],
  coupons: [],
  voiceNotes: [],
  specialDates: [],
  startDate: null,
  favorites: [],
  duas: [],
};

export type Actor = "him" | "her" | "us";

type BookApi = {
  ready: boolean;
  book: UserBook;
  error: string | null;
  clearError: () => void;
  syncStatus: "idle" | "syncing" | "ok" | "offline" | "error";
  lastSyncedAt: string | null;
  actor: Actor;
  setActor: (a: Actor) => void;
  activity: ActivityItem[];
  refreshActivity: () => Promise<void>;
  forceSync: () => Promise<void>;
  unreadCount: number;
  markActivitySeen: () => void;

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

  addOpenWhen: (item: Omit<OpenWhen, "id" | "createdAt" | "openedAt">) => void;
  openOpenWhen: (id: string) => void;
  removeOpenWhen: (id: string) => void;

  addLittleWin: (item: Omit<LittleWin, "id" | "createdAt">) => void;
  removeLittleWin: (id: string) => void;

  addCoupon: (item: Omit<Coupon, "id" | "createdAt" | "redeemedAt">) => void;
  redeemCoupon: (id: string) => void;
  removeCoupon: (id: string) => void;

  addVoiceNote: (item: Omit<VoiceNote, "id" | "createdAt">) => void;
  removeVoiceNote: (id: string) => void;

  setStartDate: (date: string | null) => void;
  addSpecialDate: (item: Omit<SpecialDate, "id" | "createdAt">) => void;
  removeSpecialDate: (id: string) => void;

  toggleFavorite: (entryId: string) => void;

  addDua: (item: Omit<Dua, "id" | "createdAt">) => void;
  removeDua: (id: string) => void;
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
        return [
          {
            id,
            kind: kind as Kind,
            title: asString(item.title),
            body,
            name: name as PetName,
            createdAt: asString(item.createdAt) || new Date(0).toISOString(),
          } satisfies Entry,
        ];
      })
    : [];

  const memories = Array.isArray(value.memories)
    ? value.memories.flatMap((item) => {
        if (!isRecord(item)) return [];
        const id = asString(item.id);
        const title = asString(item.title);
        if (!id || !title) return [];
        return [
          {
            id,
            title,
            story: asString(item.story),
            when: asString(item.when),
            image: asString(item.image) || undefined,
            createdAt: asString(item.createdAt) || new Date(0).toISOString(),
          } satisfies Memory,
        ];
      })
    : [];

  const dates = Array.isArray(value.dates)
    ? value.dates.flatMap((item) => {
        if (!isRecord(item)) return [];
        const id = asString(item.id);
        const title = asString(item.title);
        if (!id || !title) return [];
        return [
          {
            id,
            title,
            when: asString(item.when),
            place: asString(item.place),
            note: asString(item.note),
            image: asString(item.image) || undefined,
            createdAt: asString(item.createdAt) || new Date(0).toISOString(),
          } satisfies DateNight,
        ];
      })
    : [];

  const openWhens = Array.isArray(value.openWhens)
    ? value.openWhens.flatMap((item) => {
        if (!isRecord(item)) return [];
        const id = asString(item.id);
        const label = asString(item.label);
        const body = asString(item.body);
        if (!id || !label || !body) return [];
        return [
          {
            id,
            label,
            body,
            openedAt: asString(item.openedAt) || undefined,
            createdAt: asString(item.createdAt) || new Date(0).toISOString(),
          } satisfies OpenWhen,
        ];
      })
    : [];

  const littleWins = Array.isArray(value.littleWins)
    ? value.littleWins.flatMap((item) => {
        if (!isRecord(item)) return [];
        const id = asString(item.id);
        const title = asString(item.title);
        if (!id || !title) return [];
        return [
          {
            id,
            title,
            body: asString(item.body) || undefined,
            when: asString(item.when) || undefined,
            createdAt: asString(item.createdAt) || new Date(0).toISOString(),
          } satisfies LittleWin,
        ];
      })
    : [];

  const coupons = Array.isArray(value.coupons)
    ? value.coupons.flatMap((item) => {
        if (!isRecord(item)) return [];
        const id = asString(item.id);
        const title = asString(item.title);
        const reward = asString(item.reward);
        if (!id || !title || !reward) return [];
        return [
          {
            id,
            title,
            reward,
            redeemedAt: asString(item.redeemedAt) || undefined,
            createdAt: asString(item.createdAt) || new Date(0).toISOString(),
          } satisfies Coupon,
        ];
      })
    : [];

  const voiceNotes = Array.isArray(value.voiceNotes)
    ? value.voiceNotes.flatMap((item) => {
        if (!isRecord(item)) return [];
        const id = asString(item.id);
        const audio = asString(item.audio);
        if (!id || !audio) return [];
        return [
          {
            id,
            title: asString(item.title) || "Voice note",
            audio,
            by: asString(item.by) || "us",
            createdAt: asString(item.createdAt) || new Date(0).toISOString(),
          } satisfies VoiceNote,
        ];
      })
    : [];

  const specialDates = Array.isArray(value.specialDates)
    ? value.specialDates.flatMap((item) => {
        if (!isRecord(item)) return [];
        const id = asString(item.id);
        const title = asString(item.title);
        const date = asString(item.date);
        if (!id || !title || !date) return [];
        return [
          {
            id,
            title,
            date,
            message: asString(item.message) || undefined,
            createdAt: asString(item.createdAt) || new Date(0).toISOString(),
          } satisfies SpecialDate,
        ];
      })
    : [];

  const duas = Array.isArray(value.duas)
    ? value.duas.flatMap((item) => {
        if (!isRecord(item)) return [];
        const id = asString(item.id);
        const text = asString(item.text);
        if (!id || !text) return [];
        return [
          {
            id,
            text,
            createdAt: asString(item.createdAt) || new Date(0).toISOString(),
          } satisfies Dua,
        ];
      })
    : [];

  const favorites = Array.isArray(value.favorites)
    ? value.favorites.filter((id): id is string => typeof id === "string")
    : [];

  const startDate =
    typeof value.startDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value.startDate)
      ? value.startDate
      : null;

  return {
    entries,
    memories,
    dates,
    openWhens,
    littleWins,
    coupons,
    voiceNotes,
    specialDates,
    startDate,
    favorites,
    duas,
  };
}

function loadLocalActivity(): ActivityItem[] {
  try {
    const raw = localStorage.getItem(LOCAL_ACTIVITY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((i) => i && typeof i.id === "string")
      .map((i) => ({
        id: String(i.id),
        actor: String(i.actor || "us"),
        action: String(i.action || "update"),
        summary: String(i.summary || ""),
        createdAt: String(i.createdAt || new Date().toISOString()),
      }));
  } catch {
    return [];
  }
}

function saveLocalActivity(items: ActivityItem[]) {
  try {
    localStorage.setItem(LOCAL_ACTIVITY_KEY, JSON.stringify(items.slice(0, 200)));
  } catch {
    /* ignore quota */
  }
}

export function BookProvider({ children }: { children: ReactNode }) {
  const [book, setBook] = useState<UserBook>(EMPTY);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [syncStatus, setSyncStatus] = useState<
    "idle" | "syncing" | "ok" | "offline" | "error"
  >("idle");
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [actor, setActorState] = useState<Actor>("us");
  const [activity, setActivity] = useState<ActivityItem[]>([]);
  const [lastSeenAt, setLastSeenAt] = useState<string | null>(null);
  const versionRef = useRef(0);
  const bookRef = useRef(book);
  const pushTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const actorRef = useRef<Actor>("us");

  bookRef.current = book;
  actorRef.current = actor;

  const persistLocal = useCallback((next: UserBook) => {
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
      setBook(next);
      setError(null);
    } catch {
      setError(
        "This browser ran out of room. Try a smaller photo or shorter voice note, or remove an older one, then save again.",
      );
    }
  }, []);

  const logLocalActivity = useCallback(
    (action: string, summary: string, who?: Actor) => {
      const item: ActivityItem = {
        id: crypto.randomUUID(),
        actor: who || actorRef.current,
        action,
        summary,
        createdAt: new Date().toISOString(),
      };
      setActivity((prev) => {
        const next = [item, ...prev].slice(0, 200);
        saveLocalActivity(next);
        return next;
      });
      return item;
    },
    [],
  );

  const pushToServer = useCallback(
    async (next: UserBook, summary: string, action = "update") => {
      setSyncStatus("syncing");
      try {
        const { pushSharedBook } = await import("@/lib/book-sync.server");
        const result = await pushSharedBook({
          data: next,
          version: versionRef.current,
          actor: actorRef.current,
          summary,
          action,
        });
        if (result.ok) {
          versionRef.current = result.payload.version;
          try {
            localStorage.setItem(VERSION_KEY, String(result.payload.version));
          } catch {
            /* ignore */
          }
          setLastSyncedAt(result.payload.updatedAt);
          setSyncStatus("ok");
        } else if (result.reason === "conflict" && result.conflict) {
          // Remote is newer — adopt it
          const remote = normalizeBook(result.conflict.data);
          versionRef.current = result.conflict.version;
          persistLocal(remote);
          setLastSyncedAt(result.conflict.updatedAt);
          setSyncStatus("ok");
        } else {
          setSyncStatus("offline");
        }
      } catch {
        setSyncStatus("offline");
      }
    },
    [persistLocal],
  );

  const schedulePush = useCallback(
    (next: UserBook, summary: string, action = "update") => {
      if (pushTimer.current) clearTimeout(pushTimer.current);
      pushTimer.current = setTimeout(() => {
        void pushToServer(next, summary, action);
      }, 800);
    },
    [pushToServer],
  );

  const commit = useCallback(
    (next: UserBook, summary?: string, action = "update") => {
      persistLocal(next);
      if (summary) {
        logLocalActivity(action, summary);
        schedulePush(next, summary, action);
      } else {
        schedulePush(next, "Updated the book", action);
      }
    },
    [persistLocal, logLocalActivity, schedulePush],
  );

  const pullFromServer = useCallback(async () => {
    setSyncStatus("syncing");
    try {
      const { fetchSharedBook, fetchActivity } = await import("@/lib/book-sync.server");
      const [bookResult, activityResult] = await Promise.all([
        fetchSharedBook(),
        fetchActivity({ limit: 80 }),
      ]);

      if (bookResult.ok) {
        const remote = normalizeBook(bookResult.payload.data);
        const remoteEmpty =
          remote.entries.length === 0 &&
          remote.memories.length === 0 &&
          remote.dates.length === 0 &&
          remote.openWhens.length === 0 &&
          remote.littleWins.length === 0 &&
          remote.coupons.length === 0 &&
          remote.voiceNotes.length === 0 &&
          remote.specialDates.length === 0 &&
          remote.duas.length === 0 &&
          !remote.startDate;

        const local = bookRef.current;
        const localHasData =
          local.entries.length > 0 ||
          local.memories.length > 0 ||
          local.dates.length > 0 ||
          local.openWhens.length > 0 ||
          local.littleWins.length > 0 ||
          local.coupons.length > 0 ||
          local.voiceNotes.length > 0 ||
          local.specialDates.length > 0 ||
          local.duas.length > 0 ||
          Boolean(local.startDate);

        versionRef.current = bookResult.payload.version;
        try {
          localStorage.setItem(VERSION_KEY, String(bookResult.payload.version));
        } catch {
          /* ignore */
        }

        if (remoteEmpty && localHasData) {
          // Seed the server with local data
          await pushToServer(local, "Synced existing book from this device", "sync");
        } else if (!remoteEmpty) {
          persistLocal(remote);
        }
        setLastSyncedAt(bookResult.payload.updatedAt);
        setSyncStatus("ok");
      } else {
        setSyncStatus("offline");
      }

      if (activityResult.ok && activityResult.items.length > 0) {
        setActivity((prev) => {
          const map = new Map<string, ActivityItem>();
          for (const item of [...activityResult.items, ...prev]) {
            if (!map.has(item.id)) map.set(item.id, item);
          }
          const merged = [...map.values()].sort(
            (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
          );
          saveLocalActivity(merged);
          return merged.slice(0, 200);
        });
      }
    } catch {
      setSyncStatus("offline");
    }
  }, [persistLocal, pushToServer]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setBook(normalizeBook(JSON.parse(raw)));
      const savedActor = localStorage.getItem(ACTOR_KEY);
      if (savedActor === "him" || savedActor === "her" || savedActor === "us") {
        setActorState(savedActor);
        actorRef.current = savedActor;
      }
      const ver = Number(localStorage.getItem(VERSION_KEY) || "0");
      if (Number.isFinite(ver) && ver > 0) versionRef.current = ver;
      setActivity(loadLocalActivity());
      const seen = localStorage.getItem(LAST_SEEN_KEY);
      if (seen) setLastSeenAt(seen);
    } catch {
      setError("The saved book could not be read. You can still add new pages.");
    }
    setReady(true);
  }, []);

  // Initial pull + periodic poll
  useEffect(() => {
    if (!ready) return;
    void pullFromServer();
    const id = window.setInterval(() => {
      if (document.visibilityState === "visible") void pullFromServer();
    }, 20000);
    const onFocus = () => void pullFromServer();
    window.addEventListener("focus", onFocus);
    return () => {
      window.clearInterval(id);
      window.removeEventListener("focus", onFocus);
      if (pushTimer.current) clearTimeout(pushTimer.current);
    };
  }, [ready, pullFromServer]);

  const setActor = useCallback((a: Actor) => {
    setActorState(a);
    actorRef.current = a;
    try {
      localStorage.setItem(ACTOR_KEY, a);
    } catch {
      /* ignore */
    }
  }, []);

  const refreshActivity = useCallback(async () => {
    try {
      const { fetchActivity } = await import("@/lib/book-sync.server");
      const result = await fetchActivity({ limit: 80 });
      if (result.ok) {
        setActivity((prev) => {
          const map = new Map<string, ActivityItem>();
          for (const item of [...result.items, ...prev]) {
            if (!map.has(item.id)) map.set(item.id, item);
          }
          const merged = [...map.values()].sort(
            (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
          );
          saveLocalActivity(merged);
          return merged.slice(0, 200);
        });
      }
    } catch {
      /* keep local */
    }
  }, []);

  const forceSync = useCallback(async () => {
    await pullFromServer();
    await pushToServer(bookRef.current, "Manual sync", "sync");
  }, [pullFromServer, pushToServer]);

  const unreadCount = useMemo(() => {
    if (!lastSeenAt) return activity.length;
    const seen = new Date(lastSeenAt).getTime();
    if (!Number.isFinite(seen)) return activity.length;
    return activity.filter((a) => {
      const t = new Date(a.createdAt).getTime();
      return Number.isFinite(t) && t > seen;
    }).length;
  }, [activity, lastSeenAt]);

  const markActivitySeen = useCallback(() => {
    const now = new Date().toISOString();
    setLastSeenAt(now);
    try {
      localStorage.setItem(LAST_SEEN_KEY, now);
    } catch {
      /* ignore */
    }
  }, []);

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
      syncStatus,
      lastSyncedAt,
      actor,
      setActor,
      activity,
      refreshActivity,
      forceSync,
      unreadCount,
      markActivitySeen,

      addEntry: (entry) => {
        const next = { ...book, entries: [{ ...entry, ...stamp() }, ...book.entries] };
        commit(next, `Added a ${entry.kind}`, "add");
      },
      updateEntry: (id, patch) => {
        const next = {
          ...book,
          entries: book.entries.map((item) => (item.id === id ? { ...item, ...patch } : item)),
        };
        commit(next, "Edited a note", "edit");
      },
      removeEntry: (id) => {
        const next = {
          ...book,
          entries: book.entries.filter((item) => item.id !== id),
          favorites: book.favorites.filter((fid) => fid !== id),
        };
        commit(next, "Removed a note", "remove");
      },

      addMemory: (memory) => {
        const next = { ...book, memories: [{ ...memory, ...stamp() }, ...book.memories] };
        commit(next, `Added a memory: ${memory.title}`, "add");
      },
      updateMemory: (id, patch) => {
        const next = {
          ...book,
          memories: book.memories.map((item) => (item.id === id ? { ...item, ...patch } : item)),
        };
        commit(next, "Updated a memory", "edit");
      },
      removeMemory: (id) => {
        const next = { ...book, memories: book.memories.filter((item) => item.id !== id) };
        commit(next, "Removed a memory", "remove");
      },

      addDate: (date) => {
        const next = { ...book, dates: [{ ...date, ...stamp() }, ...book.dates] };
        commit(next, `Added a date: ${date.title}`, "add");
      },
      updateDate: (id, patch) => {
        const next = {
          ...book,
          dates: book.dates.map((item) => (item.id === id ? { ...item, ...patch } : item)),
        };
        commit(next, "Updated a date", "edit");
      },
      removeDate: (id) => {
        const next = { ...book, dates: book.dates.filter((item) => item.id !== id) };
        commit(next, "Removed a date", "remove");
      },

      replaceBook: (next) => {
        const normalized = normalizeBook(next);
        commit(normalized, "Imported the full book", "import");
      },

      addOpenWhen: (item) => {
        const next = { ...book, openWhens: [{ ...item, ...stamp() }, ...book.openWhens] };
        commit(next, `Added envelope: when ${item.label}`, "add");
      },
      openOpenWhen: (id) => {
        const next = {
          ...book,
          openWhens: book.openWhens.map((item) =>
            item.id === id && !item.openedAt
              ? { ...item, openedAt: new Date().toISOString() }
              : item,
          ),
        };
        commit(next, "Opened an envelope", "open");
      },
      removeOpenWhen: (id) => {
        const next = { ...book, openWhens: book.openWhens.filter((item) => item.id !== id) };
        commit(next, "Removed an envelope", "remove");
      },

      addLittleWin: (item) => {
        const next = { ...book, littleWins: [{ ...item, ...stamp() }, ...book.littleWins] };
        commit(next, `Celebrated a win: ${item.title}`, "add");
      },
      removeLittleWin: (id) => {
        const next = { ...book, littleWins: book.littleWins.filter((item) => item.id !== id) };
        commit(next, "Removed a win", "remove");
      },

      addCoupon: (item) => {
        const next = { ...book, coupons: [{ ...item, ...stamp() }, ...book.coupons] };
        commit(next, `Created coupon: ${item.title}`, "add");
      },
      redeemCoupon: (id) => {
        const c = book.coupons.find((x) => x.id === id);
        const next = {
          ...book,
          coupons: book.coupons.map((item) =>
            item.id === id && !item.redeemedAt
              ? { ...item, redeemedAt: new Date().toISOString() }
              : item,
          ),
        };
        commit(next, `Redeemed coupon: ${c?.title ?? "coupon"}`, "redeem");
      },
      removeCoupon: (id) => {
        const next = { ...book, coupons: book.coupons.filter((c) => c.id !== id) };
        commit(next, "Removed a coupon", "remove");
      },

      addVoiceNote: (item) => {
        const next = { ...book, voiceNotes: [{ ...item, ...stamp() }, ...book.voiceNotes] };
        commit(next, `Added a voice note: ${item.title}`, "add");
      },
      removeVoiceNote: (id) => {
        const next = { ...book, voiceNotes: book.voiceNotes.filter((v) => v.id !== id) };
        commit(next, "Removed a voice note", "remove");
      },

      setStartDate: (date) => {
        const next = { ...book, startDate: date };
        commit(next, date ? `Set days-together start: ${date}` : "Cleared start date", "edit");
      },
      addSpecialDate: (item) => {
        const next = {
          ...book,
          specialDates: [{ ...item, ...stamp() }, ...book.specialDates],
        };
        commit(next, `Added special date: ${item.title}`, "add");
      },
      removeSpecialDate: (id) => {
        const next = {
          ...book,
          specialDates: book.specialDates.filter((s) => s.id !== id),
        };
        commit(next, "Removed a special date", "remove");
      },

      toggleFavorite: (entryId) => {
        const has = book.favorites.includes(entryId);
        const next = {
          ...book,
          favorites: has
            ? book.favorites.filter((id) => id !== entryId)
            : [...book.favorites, entryId],
        };
        commit(next, has ? "Unfavorited a line" : "Favorited a line", "favorite");
      },

      addDua: (item) => {
        const next = { ...book, duas: [{ ...item, ...stamp() }, ...book.duas] };
        commit(next, "Added a dua", "add");
      },
      removeDua: (id) => {
        const next = { ...book, duas: book.duas.filter((d) => d.id !== id) };
        commit(next, "Removed a dua", "remove");
      },
    };
  }, [
    book,
    ready,
    error,
    syncStatus,
    lastSyncedAt,
    actor,
    setActor,
    activity,
    refreshActivity,
    forceSync,
    unreadCount,
    markActivitySeen,
    commit,
  ]);

  return <BookContext.Provider value={api}>{children}</BookContext.Provider>;
}

export function useBook() {
  const ctx = useContext(BookContext);
  if (!ctx) throw new Error("useBook must be used inside BookProvider");
  return ctx;
}
