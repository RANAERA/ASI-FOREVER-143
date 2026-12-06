import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Mail, Plus, X } from "lucide-react";
import { useBook } from "@/lib/book";

export const Route = createFileRoute("/open-when")({
  head: () => ({ meta: [{ title: "Open when… — ALIFID" }] }),
  component: OpenWhenPage,
});

function OpenWhenPage() {
  const { book, ready, addOpenWhen, openOpenWhen, removeOpenWhen } = useBook();
  const [adding, setAdding] = useState(false);
  const [label, setLabel] = useState("");
  const [body, setBody] = useState("");

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!label.trim() || !body.trim()) return;
    addOpenWhen({ label: label.trim(), body: body.trim() });
    setLabel("");
    setBody("");
    setAdding(false);
  };

  if (!ready) return null;

  return (
    <div className="mx-auto w-full max-w-2xl space-y-8 px-1">
      <header className="space-y-2">
        <p className="text-xs font-medium tracking-widest text-primary uppercase">
          For the hard or soft hours
        </p>
        <h1 className="font-display text-3xl text-foreground sm:text-4xl">Open when…</h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Envelopes for the moments she needs a note from you. Tap one when the feeling matches.
          Both of you can add more.
        </p>
      </header>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setAdding((v) => !v)}
          className="inline-flex items-center gap-2 rounded-full bg-primary/15 px-4 py-2 text-sm font-medium text-primary"
        >
          {adding ? <X className="size-4" /> : <Plus className="size-4" />}
          {adding ? "Cancel" : "Add an envelope"}
        </button>
      </div>

      {adding && (
        <form onSubmit={handleAdd} className="space-y-3 rounded-2xl border border-border/60 bg-card/50 p-4">
          <label className="block text-sm">
            <span className="text-muted-foreground">When…</span>
            <input
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder={'e.g. "you miss me" or "you can\'t sleep"'}
              className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
              required
            />
          </label>
          <label className="block text-sm">
            <span className="text-muted-foreground">The note inside</span>
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              rows={4}
              placeholder="Write the words she should open only then…"
              className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
              required
            />
          </label>
          <button
            type="submit"
            className="rounded-full bg-primary px-5 py-2 text-sm font-medium text-primary-foreground"
          >
            Seal the envelope
          </button>
        </form>
      )}

      <ul className="space-y-4">
        {book.openWhens.length === 0 && (
          <li className="rounded-2xl border border-dashed border-border/70 p-6 text-center text-sm text-muted-foreground">
            No envelopes yet. Add the first one for her.
          </li>
        )}
        {book.openWhens.map((item) => {
          const opened = Boolean(item.openedAt);
          return (
            <li
              key={item.id}
              className="overflow-hidden rounded-2xl border border-border/60 bg-card/40"
            >
              <button
                type="button"
                onClick={() => !opened && openOpenWhen(item.id)}
                className="flex w-full items-start gap-3 p-4 text-left"
                disabled={opened}
              >
                <Mail
                  className={`mt-0.5 size-5 shrink-0 ${opened ? "text-primary" : "text-muted-foreground"}`}
                />
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-foreground">
                    Open when {item.label}
                  </p>
                  {opened ? (
                    <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-foreground/90">
                      {item.body}
                    </p>
                  ) : (
                    <p className="mt-1 text-xs text-muted-foreground">
                      Tap to open this note
                    </p>
                  )}
                </div>
              </button>
              {opened && (
                <div className="flex justify-end border-t border-border/40 px-4 py-2">
                  <button
                    type="button"
                    onClick={() => removeOpenWhen(item.id)}
                    className="text-xs text-muted-foreground hover:text-destructive"
                  >
                    Remove
                  </button>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
