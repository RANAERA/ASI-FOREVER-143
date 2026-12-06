import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowUpRight,
  Bell,
  BookOpen,
  Calendar,
  Feather,
  Gift,
  Heart,
  Images,
  Infinity as InfinityIcon,
  Mail,
  MessageSquare,
  Mic,
  Moon,
  PenLine,
  Plus,
  Quote,
  RefreshCw,
  Shield,
  Smartphone,
  Sparkles,
  Star,
  Ticket,
  Timer,
  X,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useBook } from "@/lib/book";
import { PET_NAMES, type Kind, type PetName } from "@/lib/names";
import { LITTLE, NOTES, PROMISES, QUOTES, REASONS } from "@/lib/seed";

export const Route = createFileRoute("/")({
  component: Home,
});

type ContentRoute =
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

const CONTENTS: {
  to: ContentRoute;
  label: string;
  line: string;
  icon: LucideIcon;
}[] = [
  { to: "/names", label: "Your names", line: "What I mean each time I say one", icon: Sparkles },
  { to: "/notes", label: "Love notes", line: "The sentences I do not want to lose", icon: MessageSquare },
  { to: "/apologies", label: "Apologies", line: "Where I say the sorry properly", icon: Mail },
  { to: "/quotes", label: "Quotes", line: "Lines written only for you", icon: Quote },
  { to: "/promises", label: "Promises", line: "The unglamorous ways I will stay", icon: Shield },
  { to: "/reasons", label: "Reasons", line: "A list I could keep extending", icon: Feather },
  { to: "/little", label: "Little things", line: "Proof, in the ordinary minutes", icon: Moon },
  { to: "/letters", label: "Letters", line: "For the nights and the mornings", icon: PenLine },
  { to: "/memories", label: "Memories", line: "Add the photos only we understand", icon: Images },
  { to: "/dates", label: "Dates", line: "The ones we had, and the ones I want", icon: Calendar },
  { to: "/forever", label: "Forever", line: "A vow, said again without a crowd", icon: InfinityIcon },
  { to: "/open-when", label: "Open when…", line: "Envelopes for the hard and soft hours", icon: Mail },
  { to: "/wins", label: "Her little wins", line: "Pride that has a home", icon: Star },
  { to: "/coupons", label: "Coupons", line: "Redeemable hugs, dinners, and more", icon: Ticket },
  { to: "/daily", label: "Daily surprise", line: "One new note every day", icon: Gift },
  { to: "/voices", label: "Voice notes", line: "Your actual voice saying the soft things", icon: Mic },
  { to: "/countdown", label: "Countdown", line: "Days together & dates that matter", icon: Timer },
  { to: "/favorites", label: "Her favorites", line: "The lines she hearts", icon: Heart },
  { to: "/dua", label: "Dua for her", line: "Short and personal, if it suits you both", icon: BookOpen },
  { to: "/whats-new", label: "What's new", line: "See what either of you changed", icon: Bell },
];

const QUICK_KINDS: { value: Kind; label: string; to: ContentRoute }[] = [
  { value: "note", label: "Love note", to: "/notes" },
  { value: "quote", label: "Quote", to: "/quotes" },
  { value: "reason", label: "Reason", to: "/reasons" },
  { value: "promise", label: "Promise", to: "/promises" },
  { value: "little", label: "Little thing", to: "/little" },
  { value: "apology", label: "Apology", to: "/apologies" },
];

function NameCycle() {
  const [index, setIndex] = useState(1);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => {
      setIndex((n) => (n + 1) % PET_NAMES.length);
    }, 2800);
    return () => window.clearInterval(id);
  }, []);
  return <span className="text-primary">{PET_NAMES[index]}</span>;
}

function Home() {
  const { book, ready, addEntry, unreadCount } = useBook();
  const [whisperIdx, setWhisperIdx] = useState(0);
  const [quickOpen, setQuickOpen] = useState(false);
  const [quickKind, setQuickKind] = useState<Kind>("note");
  const [quickName, setQuickName] = useState<PetName>("Jaanu");
  const [quickTitle, setQuickTitle] = useState("");
  const [quickBody, setQuickBody] = useState("");
  const [savedBanner, setSavedBanner] = useState<string | null>(null);

  const whispers = useMemo(() => {
    const custom = book.entries.map((e) => ({
      name: e.name,
      text: e.body,
      tag: "Added by you",
    }));
    const seeded = [
      ...QUOTES.map((q) => ({ name: q.name, text: q.body, tag: "Quote" })),
      ...REASONS.map((r) => ({ name: r.name, text: r.body, tag: "Reason" })),
      ...NOTES.map((n) => ({ name: n.name, text: n.body, tag: "Love note" })),
      ...PROMISES.map((p) => ({ name: p.name, text: p.body, tag: "Promise" })),
      ...LITTLE.map((l) => ({ name: l.name, text: l.body, tag: "Little thing" })),
    ];
    return [...custom, ...seeded];
  }, [book.entries]);

  const currentWhisper = whispers[whisperIdx % whispers.length] ?? whispers[0];

  const shuffleWhisper = () => {
    if (whispers.length <= 1) return;
    setWhisperIdx((prev) => {
      const step = 1 + Math.floor(Math.random() * (whispers.length - 1));
      return (prev + step) % whispers.length;
    });
  };

  const handleQuickAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const body = quickBody.trim();
    if (!body) return;
    addEntry({
      kind: quickKind,
      name: quickName,
      title: quickTitle.trim(),
      body,
    });
    const chosen = QUICK_KINDS.find((k) => k.value === quickKind);
    setQuickTitle("");
    setQuickBody("");
    setQuickOpen(false);
    setSavedBanner(`Kept under ${chosen?.label ?? "your book"}.`);
  };

  const totalChapters = CONTENTS.length;
  const totalAdded =
    book.entries.length +
    book.memories.length +
    book.dates.length +
    book.littleWins.length +
    book.openWhens.length +
    book.coupons.length +
    book.voiceNotes.length +
    book.specialDates.length +
    book.duas.length;

  const daysTogether = useMemo(() => {
    if (!book.startDate) return null;
    const start = new Date(book.startDate + "T00:00:00");
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    return Math.max(0, Math.floor((now.getTime() - start.getTime()) / 86400000));
  }, [book.startDate]);

  return (
    <div className="mx-auto w-full max-w-3xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="inline-flex items-center gap-2 text-xs font-medium tracking-widest text-primary uppercase">
          <Heart className="size-3.5 fill-primary/30 text-primary" aria-hidden="true" />
          Huuur Al Jannah [ Alif ]
        </p>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={!ready}
            onClick={() => {
              setSavedBanner(null);
              setQuickOpen((v) => !v);
            }}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-primary px-4 text-xs font-medium text-bg transition hover:opacity-90 disabled:opacity-50"
          >
            {quickOpen ? (
              <>
                <X className="size-3.5" aria-hidden="true" />
                Close
              </>
            ) : (
              <>
                <Plus className="size-3.5" aria-hidden="true" />
                Add a page
              </>
            )}
          </button>

          <a
            href="/?install=1&platform=ios"
            className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-primary/30 bg-surface/70 px-3.5 text-xs text-fg hover:bg-primary/15"
            title="Add ASI FOREVER to your Home Screen"
          >
            <Smartphone className="size-3.5 text-primary" aria-hidden="true" />
            <span className="hidden sm:inline">Add icon</span>
          </a>
        </div>
      </div>

      {daysTogether !== null && (
        <div className="mt-5 rounded-2xl border border-primary/25 bg-primary/5 px-4 py-3 text-center">
          <p className="text-xs font-medium tracking-widest text-primary uppercase">Days together</p>
          <p className="mt-1 font-display text-3xl text-foreground">{daysTogether}</p>
          <Link
            to="/countdown"
            className="mt-1 inline-block text-xs text-primary underline underline-offset-4"
          >
            Countdowns & special dates
          </Link>
        </div>
      )}

      {unreadCount > 0 && (
        <Link
          to="/whats-new"
          className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-primary/40 bg-primary/10 px-4 py-3 transition hover:bg-primary/15"
        >
          <span className="flex items-center gap-3">
            <span className="flex h-8 min-w-8 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
            <span>
              <span className="block text-sm font-medium text-fg">
                {unreadCount === 1 ? "1 new change" : `${unreadCount} new changes`}
              </span>
              <span className="block text-xs text-muted">Tap to see what&apos;s new</span>
            </span>
          </span>
          <ArrowUpRight className="size-4 text-primary" aria-hidden="true" />
        </Link>
      )}

      {savedBanner ? (
        <div className="mt-4 flex items-center justify-between rounded-2xl border border-primary/30 bg-surface px-4 py-3 text-sm text-fg">
          <span>{savedBanner}</span>
          <button
            type="button"
            onClick={() => setSavedBanner(null)}
            className="text-xs text-primary underline underline-offset-4"
          >
            Dismiss
          </button>
        </div>
      ) : null}

      {quickOpen ? (
        <form
          onSubmit={handleQuickAdd}
          className="mt-5 grid gap-3 rounded-2xl border border-primary/30 bg-surface p-4 sm:p-5"
        >
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium tracking-widest text-primary uppercase">
              Add straight to the book
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="grid gap-1.5 text-xs text-muted">
              Chapter
              <select
                className="w-full rounded-xl border border-primary/25 bg-bg px-3 py-2.5 text-sm text-fg"
                value={quickKind}
                onChange={(e) => setQuickKind(e.target.value as Kind)}
              >
                {QUICK_KINDS.map((k) => (
                  <option key={k.value} value={k.value}>
                    {k.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="grid gap-1.5 text-xs text-muted">
              Which name
              <select
                className="w-full rounded-xl border border-primary/25 bg-bg px-3 py-2.5 text-sm text-fg"
                value={quickName}
                onChange={(e) => setQuickName(e.target.value as PetName)}
              >
                {PET_NAMES.map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <label className="grid gap-1.5 text-xs text-muted">
            Heading (optional)
            <input
              className="w-full rounded-xl border border-primary/25 bg-bg px-3 py-2.5 text-sm text-fg placeholder:text-muted"
              value={quickTitle}
              onChange={(e) => setQuickTitle(e.target.value)}
              placeholder="A small title"
            />
          </label>
          <label className="grid gap-1.5 text-xs text-muted">
            The words
            <textarea
              className="min-h-24 w-full rounded-xl border border-primary/25 bg-bg px-3 py-2.5 text-sm text-fg placeholder:text-muted"
              value={quickBody}
              onChange={(e) => setQuickBody(e.target.value)}
              placeholder="Write what you want her to find here..."
              required
            />
          </label>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="submit"
              className="inline-flex min-h-10 items-center justify-center rounded-full bg-primary px-5 text-sm font-medium text-bg"
            >
              Keep in book
            </button>
            <Link
              to="/memories"
              className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-primary/30 px-4 text-xs text-fg hover:bg-primary/10"
            >
              <Images className="size-3.5 text-primary" aria-hidden="true" />
              Or upload a photo
            </Link>
          </div>
        </form>
      ) : null}

      <h1 className="mt-4 font-display text-5xl leading-tight font-medium text-fg sm:text-6xl">
        Jaanu,
      </h1>
      <p className="mt-3 font-display text-2xl leading-snug text-muted italic sm:text-3xl">
        Also <NameCycle />
      </p>

      {/* Book Overview Strip */}
      <div className="mt-7 grid grid-cols-3 gap-3">
        <Link
          to="/notes"
          className="rounded-2xl border border-primary/20 bg-surface/80 px-4 py-3.5 transition hover:border-primary/45"
        >
          <p className="text-[11px] tracking-widest text-muted uppercase">Chapters</p>
          <p className="mt-1 font-display text-2xl text-fg">{totalChapters}</p>
        </Link>
        <Link
          to="/memories"
          className="rounded-2xl border border-primary/20 bg-surface/80 px-4 py-3.5 transition hover:border-primary/45"
        >
          <p className="text-[11px] tracking-widest text-muted uppercase">Memories</p>
          <p className="mt-1 font-display text-2xl text-fg">{book.memories.length}</p>
        </Link>
        <Link
          to="/dates"
          className="rounded-2xl border border-primary/20 bg-surface/80 px-4 py-3.5 transition hover:border-primary/45"
        >
          <p className="text-[11px] tracking-widest text-muted uppercase">Your Pages</p>
          <p className="mt-1 font-display text-2xl text-fg">{totalAdded}</p>
        </Link>
      </div>

      {/* Whisper of the Moment */}
      {currentWhisper ? (
        <section className="mt-6 rounded-2xl border border-primary/25 bg-surface px-5 py-5 sm:px-6">
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-medium tracking-widest text-primary uppercase">
              {currentWhisper.name} · {currentWhisper.tag}
            </span>
            <button
              type="button"
              onClick={shuffleWhisper}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-primary/25 px-3 text-xs text-muted hover:bg-primary/10 hover:text-fg"
            >
              <RefreshCw className="size-3" aria-hidden="true" />
              Another line
            </button>
          </div>
          <p className="mt-3 font-display text-2xl leading-snug text-fg italic sm:text-[1.7rem]">
            “{currentWhisper.text}”
          </p>
        </section>
      ) : null}

      <article className="mt-8 max-w-2xl space-y-5 text-base leading-relaxed text-fg">
        <p>
          If this is open, it is because I wanted a place that stays. Not a chat that scrolls
          away. Not a note that gets buried under the week. A house made of the things I mean
          when I say your names out loud.
        </p>
        <p>
          Meri Jannath, when the day is loud. Baby, when I am trying to be soft. Babe, when I am
          teasing and still completely serious. Huuri, when I run out of ordinary words. Janeman,
          when I remember you are my life and not a mood. Mumma Jaan, when you are the safest
          room I know. Phasli ke hisse, because you are not beside this life. You are in the
          structure of it.
        </p>
        <p>
          Read any page. The sidebar is ours. Memories and Dates are waiting for the pictures
          only we understand — add them whenever you want, and they stay on this phone or this
          computer until you save a copy.
        </p>
        <p className="font-display text-2xl text-fg italic">Yours. Still. On purpose.</p>
      </article>

      <div className="mt-10 h-px w-16 bg-primary" />
      <div className="mt-8 flex items-baseline justify-between gap-4">
        <h2 className="font-display text-3xl text-fg">What is inside</h2>
        <span className="text-xs tracking-widest text-muted uppercase">11 chapters</span>
      </div>

      <ol className="mt-4 border-t border-primary/20">
        {CONTENTS.map((item, index) => {
          const Icon = item.icon;
          const showBadge = item.to === "/whats-new" && unreadCount > 0;
          return (
            <li key={item.to} className="border-b border-primary/20">
              <Link
                to={item.to}
                className="group flex min-h-16 items-center justify-between gap-4 py-4 transition hover:bg-primary/5"
              >
                <div className="flex items-center gap-3.5">
                  <span className="relative grid size-10 shrink-0 place-items-center rounded-xl border border-primary/25 bg-surface text-primary transition group-hover:border-primary/60 group-hover:bg-primary/15">
                    <Icon className="size-4" aria-hidden="true" />
                    {showBadge ? (
                      <span className="absolute -top-1.5 -right-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground">
                        {unreadCount > 99 ? "99+" : unreadCount}
                      </span>
                    ) : null}
                  </span>
                  <span>
                    <span className="flex items-center gap-2 font-display text-2xl leading-tight text-fg sm:text-3xl">
                      {item.label}
                      {showBadge ? (
                        <span className="rounded-full bg-primary/15 px-2 py-0.5 text-xs font-medium tracking-wide text-primary">
                          new
                        </span>
                      ) : null}
                    </span>
                    <span className="mt-0.5 block text-sm text-muted">{item.line}</span>
                  </span>
                </div>
                <span className="flex items-center gap-2 font-display text-xl text-primary">
                  {String(index + 1).padStart(2, "0")}
                  <ArrowUpRight
                    className="size-4 opacity-60 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
                    aria-hidden="true"
                  />
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
