import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Plus, Star, X } from "lucide-react";
import { useBook } from "@/lib/book";

export const Route = createFileRoute("/wins")({
  head: () => ({ meta: [{ title: "Her little wins — ALIFID" }] }),
  component: WinsPage,
});

function WinsPage() {
  const { book, ready, addLittleWin, removeLittleWin } = useBook();
  const [adding, setAdding] = useState(false);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [when, setWhen] = useState("");

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addLittleWin({
      title: title.trim(),
      body: body.trim(),
      when: when.trim() || new Date().toLocaleDateString(),
    });
    setTitle("");
    setBody("");
    setWhen("");
    setAdding(false);
  };

  if (!ready) return null;

  return (
    <div className="mx-auto w-full max-w-2xl space-y-8 px-1">
      <header className="space-y-2">
        <p className="text-xs font-medium tracking-widest text-primary uppercase">
          Pride that has a home
        </p>
        <h1 className="font-display text-3xl text-foreground sm:text-4xl">Her little wins</h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Celebrate the things she did — small or big. A place that holds your pride in her.
        </p>
      </header>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setAdding((v) => !v)}
          className="inline-flex items-center gap-2 rounded-full bg-primary/15 px-4 py-2 text-sm font-medium text-primary"
        >
          {adding ? <X className="size-4" /> : <Plus className="size-4" />}
          {adding ? "Cancel" : "Add a win"}
        </button>
      </div>

      {adding && (
        <form onSubmit={handleAdd} className="space-y-3 rounded-2xl border border-border/60 bg-card/50 p-4">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="What she did"
            className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
            required
          />
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows={3}
            placeholder="Why it mattered / your pride note (optional)"
            className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
          />
          <input
            value={when}
            onChange={(e) => setWhen(e.target.value)}
            placeholder="When (optional)"
            className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
          />
          <button
            type="submit"
            className="rounded-full bg-primary px-5 py-2 text-sm font-medium text-primary-foreground"
          >
            Celebrate it
          </button>
        </form>
      )}

      <ul className="space-y-4">
        {book.littleWins.length === 0 && (
          <li className="rounded-2xl border border-dashed border-border/70 p-6 text-center text-sm text-muted-foreground">
            No wins logged yet. Start noticing the quiet victories.
          </li>
        )}
        {book.littleWins.map((w) => (
          <li
            key={w.id}
            className="rounded-2xl border border-border/60 bg-card/40 p-4"
          >
            <div className="flex items-start gap-3">
              <Star className="mt-0.5 size-5 shrink-0 text-primary fill-primary/20" />
              <div className="min-w-0 flex-1">
                <p className="font-medium text-foreground">{w.title}</p>
                {w.when && (
                  <p className="mt-0.5 text-xs text-muted-foreground">{w.when}</p>
                )}
                {w.body && (
                  <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-foreground/90">
                    {w.body}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => removeLittleWin(w.id)}
                className="text-xs text-muted-foreground hover:text-destructive"
              >
                Remove
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
