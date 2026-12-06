import { createFileRoute } from "@tanstack/react-router";
import { useMemo } from "react";
import { Gift } from "lucide-react";
import { useBook } from "@/lib/book";
import { NOTES, QUOTES, REASONS, PROMISES, LITTLE } from "@/lib/seed";

export const Route = createFileRoute("/daily")({
  head: () => ({ meta: [{ title: "Daily surprise — ALIFID" }] }),
  component: DailyPage,
});

const POOL = [
  ...NOTES.map((n) => ({ ...n, kind: "Love note" })),
  ...QUOTES.map((q) => ({ ...q, kind: "Quote" })),
  ...REASONS.map((r) => ({ ...r, kind: "Reason" })),
  ...PROMISES.map((p) => ({ ...p, kind: "Promise" })),
  ...LITTLE.map((l) => ({ ...l, kind: "Little thing" })),
];

function DailyPage() {
  const { book, ready } = useBook();

  const today = useMemo(() => {
    const d = new Date();
    const dayOfYear = Math.floor(
      (d.getTime() - new Date(d.getFullYear(), 0, 0).getTime()) / 86400000,
    );
    const custom = book.entries;
    const combined = [
      ...custom.map((e) => ({
        id: e.id,
        name: e.name,
        title: e.title,
        body: e.body,
        kind: "Yours",
      })),
      ...POOL,
    ];
    if (combined.length === 0) return null;
    const idx = dayOfYear % combined.length;
    return combined[idx];
  }, [book.entries]);

  if (!ready) return null;

  return (
    <div className="mx-auto w-full max-w-2xl space-y-8 px-1">
      <header className="space-y-2">
        <p className="text-xs font-medium tracking-widest text-primary uppercase">
          A reason to open the app
        </p>
        <h1 className="font-display text-3xl text-foreground sm:text-4xl">Daily surprise</h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          One note or quote each day, rotating through everything in the book. Comes back tomorrow
          with a new one.
        </p>
      </header>

      {today ? (
        <div className="rounded-3xl border border-primary/25 bg-primary/5 p-6 sm:p-8">
          <div className="mb-4 flex items-center gap-2 text-primary">
            <Gift className="size-5" />
            <span className="text-xs font-medium tracking-widest uppercase">
              Today · {today.kind}
            </span>
          </div>
          {today.title && (
            <h2 className="font-display text-xl text-foreground sm:text-2xl">{today.title}</h2>
          )}
          <p className="mt-3 whitespace-pre-wrap text-base leading-relaxed text-foreground/90">
            {today.body}
          </p>
          <p className="mt-4 text-sm text-primary">— {today.name}</p>
        </div>
      ) : (
        <p className="rounded-2xl border border-dashed border-border/70 p-6 text-center text-sm text-muted-foreground">
          Add a few notes first and the daily surprise will appear.
        </p>
      )}
    </div>
  );
}
