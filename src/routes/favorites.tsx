import { createFileRoute } from "@tanstack/react-router";
import { Heart } from "lucide-react";
import { useBook } from "@/lib/book";

export const Route = createFileRoute("/favorites")({
  head: () => ({ meta: [{ title: "Her favorites — ALIFID" }] }),
  component: FavoritesPage,
});

function FavoritesPage() {
  const { book, ready, toggleFavorite } = useBook();

  if (!ready) return null;

  const favored = book.entries.filter((e) => book.favorites.includes(e.id));

  return (
    <div className="mx-auto w-full max-w-2xl space-y-8 px-1">
      <header className="space-y-2">
        <p className="text-xs font-medium tracking-widest text-primary uppercase">
          What moves her
        </p>
        <h1 className="font-display text-3xl text-foreground sm:text-4xl">Her favorites</h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Heart the lines she loves on the notes, quotes, and other pages. They collect here so you
          learn what lands.
        </p>
      </header>

      <ul className="space-y-4">
        {favored.length === 0 && (
          <li className="rounded-2xl border border-dashed border-border/70 p-6 text-center text-sm text-muted-foreground">
            Nothing hearted yet. Open a love note or quote and tap the heart on a line you (or she)
            wants to keep close.
          </li>
        )}
        {favored.map((e) => (
          <li
            key={e.id}
            className="rounded-2xl border border-border/60 bg-card/40 p-4"
          >
            <div className="flex items-start gap-3">
              <button
                type="button"
                onClick={() => toggleFavorite(e.id)}
                className="mt-0.5 text-primary"
                aria-label="Unfavorite"
              >
                <Heart className="size-5 fill-primary" />
              </button>
              <div className="min-w-0 flex-1">
                {e.title && (
                  <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                    {e.title}
                  </p>
                )}
                <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-foreground/90">
                  {e.body}
                </p>
                <p className="mt-2 text-xs text-primary">— {e.name}</p>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
