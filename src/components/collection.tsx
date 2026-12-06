import { useState, type ReactNode } from "react";
import { Heart, Pencil, Plus, Trash2 } from "lucide-react";
import { PageIntro } from "@/components/shell";
import { useBook } from "@/lib/book";
import { PET_NAMES, type Kind, type PetName, type SeedPiece } from "@/lib/names";

const field =
  "w-full rounded-xl border border-primary/25 bg-bg px-3 py-3 text-sm leading-relaxed text-fg placeholder:text-muted";

function NameStamp({ name }: { name: string }) {
  return <p className="text-xs font-medium tracking-widest text-primary uppercase">{name}</p>;
}

function EntryForm({
  initial,
  submitLabel,
  onSubmit,
  onCancel,
}: {
  initial?: { title: string; body: string; name: PetName };
  submitLabel: string;
  onSubmit: (value: { title: string; body: string; name: PetName }) => void;
  onCancel?: () => void;
}) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [body, setBody] = useState(initial?.body ?? "");
  const [name, setName] = useState<PetName>(initial?.name ?? "Jaanu");

  return (
    <form
      className="grid gap-3 rounded-2xl border border-primary/25 bg-surface p-4 sm:p-5"
      onSubmit={(e) => {
        e.preventDefault();
        const next = body.trim();
        if (!next) return;
        onSubmit({ title: title.trim(), body: next, name });
      }}
    >
      <label className="grid gap-2 text-sm text-muted">
        Which name
        <select
          className={field}
          value={name}
          onChange={(e) => setName(e.target.value as PetName)}
        >
          {PET_NAMES.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </label>
      <label className="grid gap-2 text-sm text-muted">
        Title, if you want one
        <input
          className={field}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="A small heading"
        />
      </label>
      <label className="grid gap-2 text-sm text-muted">
        The words
        <textarea
          className={field + " min-h-32"}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Write it the way you would say it to her."
          required
        />
      </label>
      <div className="flex flex-wrap gap-2">
        <button
          type="submit"
          className="inline-flex min-h-11 items-center justify-center rounded-full bg-primary px-5 text-sm font-medium text-bg"
        >
          {submitLabel}
        </button>
        {onCancel ? (
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex min-h-11 items-center justify-center rounded-full px-4 text-sm text-muted"
          >
            Cancel
          </button>
        ) : null}
      </div>
    </form>
  );
}

function OwnedActions({
  onEdit,
  onDelete,
  pending,
  onAsk,
  onCancel,
}: {
  onEdit: () => void;
  onDelete: () => void;
  pending: boolean;
  onAsk: () => void;
  onCancel: () => void;
}) {
  return (
    <div className="mt-4 flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={onEdit}
        className="inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-sm text-muted hover:text-fg"
      >
        <Pencil className="size-4" aria-hidden="true" />
        Edit
      </button>
      {pending ? (
        <>
          <button
            type="button"
            onClick={onDelete}
            className="inline-flex min-h-11 items-center rounded-full bg-primary px-4 text-sm font-medium text-bg"
          >
            Remove it
          </button>
          <button type="button" onClick={onCancel} className="min-h-11 px-3 text-sm text-muted">
            Keep
          </button>
        </>
      ) : (
        <button
          type="button"
          onClick={onAsk}
          className="inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-sm text-muted hover:text-fg"
        >
          <Trash2 className="size-4" aria-hidden="true" />
          Remove
        </button>
      )}
    </div>
  );
}

export function EntryBoard({
  kind,
  kicker,
  title,
  lede,
  pieces,
  variant = "card",
  addLabel,
}: {
  kind: Kind;
  kicker: string;
  title: string;
  lede: string;
  pieces: SeedPiece[];
  variant?: "card" | "quote" | "letter" | "reason";
  addLabel: string;
}) {
  const { book, ready, addEntry, updateEntry, removeEntry, toggleFavorite } = useBook();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [pending, setPending] = useState<string | null>(null);
  const mine = book.entries.filter((item) => item.kind === kind);

  return (
    <div className="mx-auto w-full max-w-3xl">
      <PageIntro kicker={kicker} title={title} lede={lede} />
      <div className="mb-8">
        {open ? (
          <EntryForm
            submitLabel="Keep this"
            onCancel={() => setOpen(false)}
            onSubmit={(value) => {
              addEntry({ kind, ...value });
              setOpen(false);
            }}
          />
        ) : (
          <button
            type="button"
            disabled={!ready}
            onClick={() => setOpen(true)}
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-primary/30 px-4 text-sm text-fg hover:bg-primary/10 disabled:opacity-50"
          >
            <Plus className="size-4" aria-hidden="true" />
            {addLabel}
          </button>
        )}
      </div>
      {mine.length > 0 ? (
        <section className="mb-12">
          <h2 className="mb-4 font-display text-2xl text-fg">Added by you</h2>
          <ul className="grid gap-4">
            {mine.map((item) => (
              <li key={item.id}>
                {editing === item.id ? (
                  <EntryForm
                    initial={{ title: item.title, body: item.body, name: item.name }}
                    submitLabel="Update"
                    onCancel={() => setEditing(null)}
                    onSubmit={(value) => {
                      updateEntry(item.id, value);
                      setEditing(null);
                    }}
                  />
                ) : (
                  <PieceView
                    variant={variant}
                    title={item.title}
                    body={item.body}
                    name={item.name}
                    index={undefined}
                  >
                    <div className="mt-3 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => toggleFavorite(item.id)}
                        className="inline-flex min-h-10 items-center gap-1.5 rounded-full px-3 text-sm text-muted hover:text-primary"
                        aria-label={book.favorites.includes(item.id) ? "Unfavorite" : "Favorite"}
                      >
                        <Heart
                          className={`size-4 ${book.favorites.includes(item.id) ? "fill-primary text-primary" : ""}`}
                        />
                        {book.favorites.includes(item.id) ? "Favorited" : "Favorite"}
                      </button>
                    </div>
                    <OwnedActions
                      onEdit={() => setEditing(item.id)}
                      pending={pending === item.id}
                      onAsk={() => setPending(item.id)}
                      onCancel={() => setPending(null)}
                      onDelete={() => {
                        removeEntry(item.id);
                        setPending(null);
                      }}
                    />
                  </PieceView>
                )}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      <section>
        {mine.length > 0 ? (
          <h2 className="mb-4 font-display text-2xl text-fg">Already written for her</h2>
        ) : null}
        <ul className="grid gap-4">
          {pieces.map((piece, index) => (
            <li key={piece.id}>
              <PieceView
                variant={variant}
                title={piece.title}
                body={piece.body}
                name={piece.name}
                index={variant === "reason" ? index + 1 : undefined}
              />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function PieceView({
  variant,
  title,
  body,
  name,
  index,
  children,
}: {
  variant: "card" | "quote" | "letter" | "reason";
  title?: string;
  body: string;
  name: string;
  index?: number;
  children?: ReactNode;
}) {
  if (variant === "quote") {
    return (
      <blockquote className="border-l-2 border-primary py-1 pl-5">
        <p className="font-display text-3xl leading-snug text-fg italic sm:text-4xl">{body}</p>
        <footer className="mt-4">
          <NameStamp name={name} />
        </footer>
        {children}
      </blockquote>
    );
  }

  if (variant === "reason") {
    return (
      <article className="flex gap-4 border-b border-primary/15 py-4">
        <span className="w-8 shrink-0 font-display text-2xl text-primary">
          {index ? String(index).padStart(2, "0") : "•"}
        </span>
        <div>
          <p className="text-base leading-relaxed text-fg">{body}</p>
          <div className="mt-2">
            <NameStamp name={name} />
          </div>
          {children}
        </div>
      </article>
    );
  }

  return (
    <article className="rounded-2xl border border-primary/20 bg-surface px-5 py-6 sm:px-6">
      <NameStamp name={name} />
      {title ? <h2 className="mt-2 font-display text-3xl leading-tight text-fg">{title}</h2> : null}
      <p
        className={
          variant === "letter"
            ? "mt-4 text-base leading-relaxed whitespace-pre-wrap text-fg"
            : "mt-3 text-base leading-relaxed text-fg"
        }
      >
        {body}
      </p>
      {children}
    </article>
  );
}

