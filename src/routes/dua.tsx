import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { BookOpen, Plus, X } from "lucide-react";
import { useBook } from "@/lib/book";

export const Route = createFileRoute("/dua")({
  head: () => ({ meta: [{ title: "Dua for her — ALIFID" }] }),
  component: DuaPage,
});

function DuaPage() {
  const { book, ready, addDua, removeDua } = useBook();
  const [adding, setAdding] = useState(false);
  const [text, setText] = useState("");

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    addDua({ text: text.trim() });
    setText("");
    setAdding(false);
  };

  if (!ready) return null;

  return (
    <div className="mx-auto w-full max-w-2xl space-y-8 px-1">
      <header className="space-y-2">
        <p className="text-xs font-medium tracking-widest text-primary uppercase">
          Short and personal
        </p>
        <h1 className="font-display text-3xl text-foreground sm:text-4xl">Dua for her</h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          A quiet page for prayers or wishes you hold for her. Only if it suits you both.
        </p>
      </header>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setAdding((v) => !v)}
          className="inline-flex items-center gap-2 rounded-full bg-primary/15 px-4 py-2 text-sm font-medium text-primary"
        >
          {adding ? <X className="size-4" /> : <Plus className="size-4" />}
          {adding ? "Cancel" : "Add a dua"}
        </button>
      </div>

      {adding && (
        <form onSubmit={handleAdd} className="space-y-3 rounded-2xl border border-border/60 bg-card/50 p-4">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={4}
            placeholder="Write the dua or prayer…"
            className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
            required
          />
          <button
            type="submit"
            className="rounded-full bg-primary px-5 py-2 text-sm font-medium text-primary-foreground"
          >
            Keep it here
          </button>
        </form>
      )}

      <ul className="space-y-4">
        {book.duas.length === 0 && (
          <li className="rounded-2xl border border-dashed border-border/70 p-6 text-center text-sm text-muted-foreground">
            No duas yet. Add the first if this page is for you.
          </li>
        )}
        {book.duas.map((d) => (
          <li
            key={d.id}
            className="rounded-2xl border border-border/60 bg-card/40 p-4"
          >
            <div className="flex items-start gap-3">
              <BookOpen className="mt-0.5 size-5 shrink-0 text-primary" />
              <div className="min-w-0 flex-1">
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground/90">
                  {d.text}
                </p>
                <p className="mt-2 text-xs text-muted-foreground">
                  {new Date(d.createdAt).toLocaleDateString()}
                </p>
              </div>
              <button
                type="button"
                onClick={() => removeDua(d.id)}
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
