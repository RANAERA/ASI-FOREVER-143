import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Plus, Timer, X } from "lucide-react";
import { useBook } from "@/lib/book";

export const Route = createFileRoute("/countdown")({
  head: () => ({ meta: [{ title: "Countdown — ALIFID" }] }),
  component: CountdownPage,
});

function daysUntil(dateStr: string) {
  const target = new Date(dateStr + "T00:00:00");
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const diff = Math.ceil((target.getTime() - now.getTime()) / 86400000);
  return diff;
}

function CountdownPage() {
  const { book, ready, addSpecialDate, removeSpecialDate, setStartDate } = useBook();
  const [adding, setAdding] = useState(false);
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [message, setMessage] = useState("");

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !date) return;
    addSpecialDate({
      title: title.trim(),
      date,
      message: message.trim() || undefined,
    });
    setTitle("");
    setDate("");
    setMessage("");
    setAdding(false);
  };

  const daysTogether = useMemo(() => {
    if (!book.startDate) return null;
    const start = new Date(book.startDate + "T00:00:00");
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    return Math.max(0, Math.floor((now.getTime() - start.getTime()) / 86400000));
  }, [book.startDate]);

  if (!ready) return null;

  return (
    <div className="mx-auto w-full max-w-2xl space-y-8 px-1">
      <header className="space-y-2">
        <p className="text-xs font-medium tracking-widest text-primary uppercase">
          Time that belongs to us
        </p>
        <h1 className="font-display text-3xl text-foreground sm:text-4xl">Countdown & days</h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Days together on the home of this page, and countdowns to birthdays, anniversaries, or
          any date that matters. Locked messages open when the day arrives.
        </p>
      </header>

      <section className="rounded-3xl border border-primary/25 bg-primary/5 p-6 text-center">
        <p className="text-xs font-medium tracking-widest text-primary uppercase">Days together</p>
        {daysTogether !== null ? (
          <p className="mt-2 font-display text-5xl text-foreground">{daysTogether}</p>
        ) : (
          <div className="mt-3 space-y-2">
            <p className="text-sm text-muted-foreground">Set the day “us” started</p>
            <input
              type="date"
              onChange={(e) => e.target.value && setStartDate(e.target.value)}
              className="rounded-xl border border-border bg-background px-3 py-2 text-sm"
            />
          </div>
        )}
        {book.startDate && (
          <button
            type="button"
            onClick={() => setStartDate("")}
            className="mt-2 text-xs text-muted-foreground underline"
          >
            Change start date
          </button>
        )}
      </section>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setAdding((v) => !v)}
          className="inline-flex items-center gap-2 rounded-full bg-primary/15 px-4 py-2 text-sm font-medium text-primary"
        >
          {adding ? <X className="size-4" /> : <Plus className="size-4" />}
          {adding ? "Cancel" : "Add a special date"}
        </button>
      </div>

      {adding && (
        <form onSubmit={handleAdd} className="space-y-3 rounded-2xl border border-border/60 bg-card/50 p-4">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Her birthday / Our anniversary"
            className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
            required
          />
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
            required
          />
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={3}
            placeholder="Surprise message that unlocks on the day (optional)"
            className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
          />
          <button
            type="submit"
            className="rounded-full bg-primary px-5 py-2 text-sm font-medium text-primary-foreground"
          >
            Save date
          </button>
        </form>
      )}

      <ul className="space-y-4">
        {book.specialDates.length === 0 && (
          <li className="rounded-2xl border border-dashed border-border/70 p-6 text-center text-sm text-muted-foreground">
            No special dates yet.
          </li>
        )}
        {book.specialDates.map((s) => {
          const remaining = daysUntil(s.date);
          const unlocked = remaining <= 0;
          return (
            <li
              key={s.id}
              className="rounded-2xl border border-border/60 bg-card/40 p-4"
            >
              <div className="flex items-start gap-3">
                <Timer className="mt-0.5 size-5 shrink-0 text-primary" />
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-foreground">{s.title}</p>
                  <p className="text-xs text-muted-foreground">{s.date}</p>
                  {unlocked ? (
                    <>
                      <p className="mt-2 text-sm font-medium text-primary">It’s here ✨</p>
                      {s.message && (
                        <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed">
                          {s.message}
                        </p>
                      )}
                    </>
                  ) : (
                    <p className="mt-2 text-2xl font-display text-foreground">
                      {remaining} day{remaining === 1 ? "" : "s"} left
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => removeSpecialDate(s.id)}
                  className="text-xs text-muted-foreground hover:text-destructive"
                >
                  Remove
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
