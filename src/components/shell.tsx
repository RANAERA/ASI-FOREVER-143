import { Link, useRouterState } from "@tanstack/react-router";
import {
  ArrowUp,
  Bell,
  BookOpen,
  Calendar,
  Download,
  Feather,
  Gift,
  Heart,
  Images,
  Infinity as InfinityIcon,
  Lock,
  Mail,
  Menu,
  MessageSquare,
  Mic,
  Moon,
  PenLine,
  Quote,
  Shield,
  Sparkles,
  Star,
  Ticket,
  Timer,
  Upload,
  X,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { HeartField } from "@/components/hearts";
import { useLock } from "@/components/passcode-gate";
import { normalizeBook, useBook } from "@/lib/book";

type To =
  | "/"
  | "/names"
  | "/notes"
  | "/apologies"
  | "/quotes"
  | "/promises"
  | "/reasons"
  | "/little"
  | "/letters"
  | "/memories"
  | "/dates"
  | "/forever"
  | "/open-when"
  | "/wins"
  | "/coupons"
  | "/daily"
  | "/voices"
  | "/countdown"
  | "/favorites"
  | "/dua"
  | "/whats-new";

const NAV: { to: To; label: string; icon: LucideIcon }[] = [
  { to: "/", label: "For You", icon: Heart },
  { to: "/names", label: "Your Names", icon: Sparkles },
  { to: "/notes", label: "Love Notes", icon: MessageSquare },
  { to: "/apologies", label: "Apologies", icon: Mail },
  { to: "/quotes", label: "Quotes", icon: Quote },
  { to: "/promises", label: "Promises", icon: Shield },
  { to: "/reasons", label: "Reasons", icon: Feather },
  { to: "/little", label: "Little Things", icon: Moon },
  { to: "/letters", label: "Letters", icon: PenLine },
  { to: "/memories", label: "Memories", icon: Images },
  { to: "/dates", label: "Dates", icon: Calendar },
  { to: "/forever", label: "Forever", icon: InfinityIcon },
  { to: "/open-when", label: "Open when…", icon: Mail },
  { to: "/wins", label: "Her little wins", icon: Star },
  { to: "/coupons", label: "Coupons", icon: Ticket },
  { to: "/daily", label: "Daily surprise", icon: Gift },
  { to: "/voices", label: "Voice notes", icon: Mic },
  { to: "/countdown", label: "Countdown", icon: Timer },
  { to: "/favorites", label: "Her favorites", icon: Heart },
  { to: "/dua", label: "Dua for her", icon: BookOpen },
  { to: "/whats-new", label: "What's new", icon: Bell },
];

function SideNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { book, replaceBook, syncStatus, forceSync, unreadCount } = useBook();
  const { lock } = useLock();
  const fileRef = useRef<HTMLInputElement>(null);
  const [note, setNote] = useState<string | null>(null);

  const download = () => {
    const blob = new Blob([JSON.stringify(book, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "for-jaanu-book.json";
    a.click();
    URL.revokeObjectURL(url);
    setNote("Saved a copy of everything. Share this file with her so she sees your latest notes, or import her file to see hers.");
  };

  const onImport = async (file: File | undefined) => {
    if (!file) return;
    try {
      const next = normalizeBook(JSON.parse(await file.text()));
      replaceBook(next);
      setNote("Brought your pages back.");
    } catch {
      setNote("That file was not a book backup.");
    }
  };

  return (
    <div className="flex h-full flex-col border-r border-primary/50 bg-surface/80 backdrop-blur-md">
      <div className="px-5 pt-6 pb-4">
        <Link to="/" onClick={onNavigate} className="block">
          <p className="text-xs tracking-widest text-primary uppercase">A private book</p>
          <p className="mt-1 font-display text-3xl leading-none text-primary">ASI FOREVER</p>
        </Link>
      </div>
      <nav className="flex-1 overflow-y-auto px-3 pb-4">
        <ul className="flex flex-col gap-1">
          {NAV.map((item) => {
            const active = pathname === item.to;
            const Icon = item.icon;
            const badge = item.to === "/whats-new" && unreadCount > 0 ? unreadCount : 0;
            return (
              <li key={item.to}>
                <Link
                  to={item.to}
                  onClick={onNavigate}
                  className={
                    "flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm " +
                    (active
                      ? "bg-primary/30 text-fg"
                      : "text-muted hover:bg-primary/20 hover:text-fg")
                  }
                >
                  <span className="relative">
                    <Icon className={active ? "size-4 text-primary" : "size-4"} aria-hidden="true" />
                    {badge > 0 ? (
                      <span className="absolute -top-1.5 -right-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[9px] font-semibold text-primary-foreground">
                        {badge > 99 ? "99+" : badge}
                      </span>
                    ) : null}
                  </span>
                  <span className="flex-1">{item.label}</span>
                  {badge > 0 ? (
                    <span className="rounded-full bg-primary/20 px-1.5 py-0.5 text-[10px] font-medium text-primary">
                      new
                    </span>
                  ) : null}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="border-t border-primary/20 px-3 py-4">
        <p className="px-2 pb-2 text-xs leading-relaxed text-muted">
          Changes sync between both of you when the site is online. You can still Save / Open a backup.
        </p>
        <p className="px-2 pb-2 text-[11px] text-muted">
          Sync:{" "}
          <span className="text-primary">
            {syncStatus === "ok"
              ? "connected"
              : syncStatus === "syncing"
                ? "syncing…"
                : syncStatus === "offline"
                  ? "offline"
                  : syncStatus}
          </span>
          {" · "}
          <button type="button" onClick={() => void forceSync()} className="underline decoration-primary/40">
            Sync now
          </button>
        </p>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={download}
            className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-primary/30 px-3 text-sm text-fg hover:bg-primary/10"
          >
            <Download className="size-4" aria-hidden="true" />
            Save
          </button>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-primary/30 px-3 text-sm text-fg hover:bg-primary/10"
          >
            <Upload className="size-4" aria-hidden="true" />
            Open
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            className="sr-only"
            tabIndex={-1}
            aria-hidden="true"
            onChange={(e) => {
              void onImport(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
        </div>
        <button
          type="button"
          onClick={lock}
          className="mt-2 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-primary/30 px-3 text-sm text-fg hover:bg-primary/10"
        >
          <Lock className="size-4" aria-hidden="true" />
          Lock the book
        </button>
        {note ? <p className="px-2 pt-2 text-xs text-primary">{note}</p> : null}
      </div>
    </div>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 360);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);


  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <div className="relative min-h-screen">
      <HeartField />
      <div className="relative z-10 min-h-screen lg:grid lg:grid-cols-[18rem_1fr]">
      <aside className="sticky top-0 hidden h-screen lg:block">
        <SideNav />
      </aside>
      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-primary/40 bg-surface/80 px-4 backdrop-blur-md lg:hidden">
          <button
            type="button"
            className="inline-flex size-11 items-center justify-center rounded-xl text-primary hover:bg-primary/20"
            aria-expanded={open}
            aria-label={open ? "Close the menu" : "Open the menu"}
            onClick={() => setOpen(true)}
          >
            <Menu className="size-5" />
          </button>
          <Link to="/" className="font-display text-2xl leading-none text-primary">
            ASI FOREVER
          </Link>
        </header>
        {open ? (
          <div className="fixed inset-0 z-40 lg:hidden">
            <button
              type="button"
              className="absolute inset-0 bg-bg/70"
              aria-label="Close the menu"
              onClick={() => setOpen(false)}
            />
            <div className="absolute inset-y-0 left-0 flex w-[min(100%,20rem)] flex-col shadow-none">
              <div className="absolute top-2 right-2 z-10">
                <button
                  type="button"
                  className="inline-flex size-11 items-center justify-center rounded-xl text-fg"
                  aria-label="Close the menu"
                  onClick={() => setOpen(false)}
                >
                  <X className="size-5" />
                </button>
              </div>
              <SideNav onNavigate={() => setOpen(false)} />
            </div>
          </div>
        ) : null}
        <main className="px-5 py-8 sm:px-8 lg:px-12 lg:py-12">{children}</main>
        {showTop ? (
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            aria-label="Scroll to top"
            className="fixed right-5 bottom-5 z-30 inline-flex size-11 items-center justify-center rounded-full border border-primary/40 bg-surface/90 text-primary backdrop-blur-md transition hover:bg-primary hover:text-bg"
          >
            <ArrowUp className="size-4" />
          </button>
        ) : null}
      </div>
      </div>
    </div>
  );
}

export function PageIntro({
  kicker,
  title,
  lede,
}: {
  kicker: string;
  title: string;
  lede?: string;
}) {
  return (
    <header className="mb-10 max-w-2xl">
      <p className="text-xs font-medium tracking-widest text-primary uppercase">{kicker}</p>
      <h1 className="mt-3 font-display text-4xl leading-tight font-medium text-fg sm:text-5xl">
        {title}
      </h1>
      {lede ? <p className="mt-4 max-w-xl text-base leading-relaxed text-muted">{lede}</p> : null}
    </header>
  );
}
