import { createFileRoute } from "@tanstack/react-router";
import { Camera, MapPin, Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { PageIntro } from "@/components/shell";
import { useBook, type DateNight } from "@/lib/book";
import { readPhoto } from "@/lib/image";
import { DATE_WISHES } from "@/lib/seed";

export const Route = createFileRoute("/dates")({
  head: () => ({ meta: [{ title: "Dates — ASI FOREVER" }] }),
  component: DatesPage,
});

const field =
  "w-full rounded-xl border border-primary/25 bg-bg px-3 py-3 text-sm leading-relaxed text-fg placeholder:text-muted";

const PROMPTS = ["Chai after dark", "A long drive", "Somewhere with no plan"];

function DatesPage() {
  const { book, ready, error, addDate, updateDate, removeDate } = useBook();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [pending, setPending] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [draft, setDraft] = useState<Omit<DateNight, "id" | "createdAt"> | null>(null);

  const start = (title = "") => {
    setEditing(null);
    setDraft({ title, when: "", place: "", note: "", image: undefined });
    setFormError(null);
    setOpen(true);
  };

  const startEdit = (date: DateNight) => {
    setOpen(false);
    setEditing(date.id);
    setDraft({
      title: date.title,
      when: date.when,
      place: date.place,
      note: date.note,
      image: date.image,
    });
    setFormError(null);
  };

  const onFile = async (file: File | undefined) => {
    if (!file || !draft) return;
    try {
      const image = await readPhoto(file);
      setDraft({ ...draft, image });
      setFormError(null);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "That photo could not be added.");
    }
  };

  const save = () => {
    if (!draft || !draft.title.trim()) {
      setFormError("Name the date.");
      return;
    }
    const next = {
      title: draft.title.trim(),
      when: draft.when.trim(),
      place: draft.place.trim(),
      note: draft.note.trim(),
      image: draft.image,
    };
    if (editing) updateDate(editing, next);
    else addDate(next);
    setDraft(null);
    setEditing(null);
    setOpen(false);
  };

  return (
    <div className="mx-auto w-full max-w-3xl">
      <PageIntro
        kicker="Dates"
        title="Nights I want on record"
        lede="Log the ones you have had — place, photo, the thing she said. Under that, a few dates I am still hoping to take you on."
      />
      {error ? <p className="mb-4 text-sm text-primary">{error}</p> : null}
      {!open && !editing ? (
        <div className="mb-8">
          <button
            type="button"
            disabled={!ready}
            onClick={() => start()}
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-primary/30 px-4 text-sm text-fg hover:bg-primary/10 disabled:opacity-50"
          >
            <Plus className="size-4" aria-hidden="true" />
            Log a date
          </button>
          <div className="mt-4 flex flex-wrap gap-2">
            {PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                disabled={!ready}
                onClick={() => start(prompt)}
                className="min-h-11 rounded-full bg-primary/10 px-4 text-sm text-fg hover:bg-primary/20 disabled:opacity-50"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>
      ) : null}
      {draft ? (
        <form
          className="mb-10 grid gap-3 rounded-2xl border border-primary/25 bg-surface p-4 sm:p-5"
          onSubmit={(e) => {
            e.preventDefault();
            save();
          }}
        >
          <label className="grid gap-2 text-sm text-muted">
            Date
            <input
              className={field}
              value={draft.title}
              onChange={(e) => setDraft({ ...draft, title: e.target.value })}
              required
            />
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="grid gap-2 text-sm text-muted">
              When
              <input
                className={field}
                value={draft.when}
                onChange={(e) => setDraft({ ...draft, when: e.target.value })}
                placeholder="March, or last Friday"
              />
            </label>
            <label className="grid gap-2 text-sm text-muted">
              Place
              <input
                className={field}
                value={draft.place}
                onChange={(e) => setDraft({ ...draft, place: e.target.value })}
                placeholder="Where you were"
              />
            </label>
          </div>
          <label className="grid gap-2 text-sm text-muted">
            What I want remembered
            <textarea
              className={field + " min-h-28"}
              value={draft.note}
              onChange={(e) => setDraft({ ...draft, note: e.target.value })}
            />
          </label>
          <label className="inline-flex min-h-11 w-fit cursor-pointer items-center gap-2 rounded-full border border-primary/30 px-4 text-sm text-fg hover:bg-primary/10">
            <Camera className="size-4" aria-hidden="true" />
            {draft.image ? "Replace photo" : "Upload a photo"}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
              onChange={(e) => {
                void onFile(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
          </label>
          {draft.image ? (
            <img src={draft.image} alt="" className="max-h-72 w-full rounded-xl object-cover" />
          ) : null}
          {formError ? <p className="text-sm text-primary">{formError}</p> : null}
          <div className="flex flex-wrap gap-2">
            <button
              type="submit"
              className="inline-flex min-h-11 items-center justify-center rounded-full bg-primary px-5 text-sm font-medium text-bg"
            >
              {editing ? "Update date" : "Keep this date"}
            </button>
            <button
              type="button"
              className="inline-flex min-h-11 items-center px-4 text-sm text-muted"
              onClick={() => {
                setDraft(null);
                setEditing(null);
                setOpen(false);
              }}
            >
              Cancel
            </button>
          </div>
        </form>
      ) : null}

      <section>
        <h2 className="font-display text-3xl text-fg">Dates we have had</h2>
        {book.dates.length === 0 ? (
          <p className="mt-3 max-w-xl text-base leading-relaxed text-muted">
            None logged yet, Babe. The first one you add starts the record — even if it was just
            chai and a walk.
          </p>
        ) : (
          <ol className="mt-6 border-l border-primary/30 pl-5">
            {book.dates.map((date) => (
              <li key={date.id} className="relative pb-8">
                <span className="absolute top-2 -left-[1.4rem] size-2 rounded-full bg-primary" />
                <article className="rounded-2xl border border-primary/20 bg-surface p-5">
                  <p className="text-xs font-medium tracking-widest text-primary uppercase">
                    {date.when || "Undated"}
                  </p>
                  <h3 className="mt-2 font-display text-3xl leading-tight text-fg">{date.title}</h3>
                  {date.place ? (
                    <p className="mt-2 inline-flex items-center gap-2 text-sm text-muted">
                      <MapPin className="size-4" aria-hidden="true" />
                      {date.place}
                    </p>
                  ) : null}
                  {date.image ? (
                    <img
                      src={date.image}
                      alt={date.title}
                      className="mt-4 aspect-[4/3] w-full rounded-xl object-cover"
                    />
                  ) : null}
                  {date.note ? (
                    <p className="mt-4 text-base leading-relaxed whitespace-pre-wrap text-fg">{date.note}</p>
                  ) : null}
                  <div className="mt-4 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => startEdit(date)}
                      className="inline-flex min-h-11 items-center gap-2 px-2 text-sm text-muted hover:text-fg"
                    >
                      <Pencil className="size-4" aria-hidden="true" />
                      Edit
                    </button>
                    {pending === date.id ? (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            removeDate(date.id);
                            setPending(null);
                          }}
                          className="inline-flex min-h-11 items-center rounded-full bg-primary px-4 text-sm font-medium text-bg"
                        >
                          Remove it
                        </button>
                        <button
                          type="button"
                          onClick={() => setPending(null)}
                          className="min-h-11 px-3 text-sm text-muted"
                        >
                          Keep
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setPending(date.id)}
                        className="inline-flex min-h-11 items-center gap-2 px-2 text-sm text-muted hover:text-fg"
                      >
                        <Trash2 className="size-4" aria-hidden="true" />
                        Remove
                      </button>
                    )}
                  </div>
                </article>
              </li>
            ))}
          </ol>
        )}
      </section>

      <section className="mt-12">
        <h2 className="font-display text-3xl text-fg">Dates I still want</h2>
        <p className="mt-3 max-w-xl text-base leading-relaxed text-muted">
          Not a history. A wish list. Huuri, say yes to any of them and I will make it a real
          night.
        </p>
        <ul className="mt-6 grid gap-4">
          {DATE_WISHES.map((wish) => (
            <li key={wish.id} className="rounded-2xl border border-primary/20 bg-surface px-5 py-5">
              <p className="text-xs font-medium tracking-widest text-primary uppercase">{wish.name}</p>
              <h3 className="mt-2 font-display text-2xl text-fg">{wish.title}</h3>
              <p className="mt-2 text-base leading-relaxed text-muted">{wish.note}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
