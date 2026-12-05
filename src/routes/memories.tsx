import { createFileRoute } from "@tanstack/react-router";
import { Camera, Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { PageIntro } from "@/components/shell";
import { useBook, type Memory } from "@/lib/book";
import { readPhoto } from "@/lib/image";
import { SEED_MEMORIES } from "@/lib/seed";

export const Route = createFileRoute("/memories")({
  head: () => ({ meta: [{ title: "Memories — ASI FOREVER" }] }),
  component: MemoriesPage,
});

const field =
  "w-full rounded-xl border border-primary/25 bg-bg px-3 py-3 text-sm leading-relaxed text-fg placeholder:text-muted";

const PROMPTS = ["The day I knew", "A laugh I replay", "An ordinary Tuesday"];

function MemoriesPage() {
  const { book, ready, error, addMemory, updateMemory, removeMemory } = useBook();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<Omit<Memory, "id" | "createdAt"> | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [pending, setPending] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const start = (title = "") => {
    setEditing(null);
    setDraft({ title, story: "", when: "", image: undefined });
    setFormError(null);
    setOpen(true);
  };

  const startEdit = (memory: Memory) => {
    setOpen(false);
    setEditing(memory.id);
    setDraft({
      title: memory.title,
      story: memory.story,
      when: memory.when,
      image: memory.image,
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
      setFormError("Give the memory a name.");
      return;
    }
    const next = {
      title: draft.title.trim(),
      story: draft.story.trim(),
      when: draft.when.trim(),
      image: draft.image,
    };
    if (editing) updateMemory(editing, next);
    else addMemory(next);
    setDraft(null);
    setEditing(null);
    setOpen(false);
  };

  const form = draft ? (
    <form
      className="mb-8 grid gap-3 rounded-2xl border border-primary/25 bg-surface p-4 sm:p-5"
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
    >
      <label className="grid gap-2 text-sm text-muted">
        Memory
        <input
          className={field}
          value={draft.title}
          onChange={(e) => setDraft({ ...draft, title: e.target.value })}
          placeholder="What should we call it?"
          required
        />
      </label>
      <label className="grid gap-2 text-sm text-muted">
        When
        <input
          className={field}
          value={draft.when}
          onChange={(e) => setDraft({ ...draft, when: e.target.value })}
          placeholder="A date, or just ‘that rainy Thursday’"
        />
      </label>
      <label className="grid gap-2 text-sm text-muted">
        The story
        <textarea
          className={field + " min-h-32"}
          value={draft.story}
          onChange={(e) => setDraft({ ...draft, story: e.target.value })}
          placeholder="What you want her to remember when she opens this."
        />
      </label>
      <div className="flex flex-wrap items-center gap-3">
        <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-primary/30 px-4 text-sm text-fg hover:bg-primary/10">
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
          <button
            type="button"
            className="min-h-11 text-sm text-muted"
            onClick={() => setDraft({ ...draft, image: undefined })}
          >
            Remove photo
          </button>
        ) : null}
      </div>
      {draft.image ? (
        <img src={draft.image} alt="" className="max-h-72 w-full rounded-xl object-cover" />
      ) : null}
      {formError ? <p className="text-sm text-primary">{formError}</p> : null}
      <div className="flex flex-wrap gap-2">
        <button
          type="submit"
          className="inline-flex min-h-11 items-center justify-center rounded-full bg-primary px-5 text-sm font-medium text-bg"
        >
          {editing ? "Update memory" : "Keep this memory"}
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
  ) : null;

  return (
    <div className="mx-auto w-full max-w-3xl">
      <PageIntro
        kicker="Memories"
        title="The photos only we understand"
        lede="Upload a picture, name the day, and it stays in this browser. Use Save in the sidebar if you want a backup."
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
            Add a memory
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
      {form}
      <ul className="mb-5 grid gap-5">
        {SEED_MEMORIES.map((memory) => (
          <li key={memory.id} className="overflow-hidden rounded-2xl border border-primary/20 bg-surface">
            <div className="flex justify-center bg-[#0c0614]">
              <img
                src={memory.image}
                alt={memory.title}
                className="max-h-[34rem] w-auto max-w-full object-contain"
              />
            </div>
            <div className="px-5 py-5">
              <p className="text-xs font-medium tracking-widest text-primary uppercase">
                {memory.when}
              </p>
              <h2 className="mt-2 font-display text-3xl leading-tight text-fg">{memory.title}</h2>
              <p className="mt-3 text-base leading-relaxed text-fg">{memory.story}</p>
            </div>
          </li>
        ))}
      </ul>
      {book.memories.length === 0 ? (
        <div className="rounded-2xl border border-primary/20 bg-surface px-6 py-10">
          <p className="font-display text-3xl leading-tight text-fg">Room for more, Jaanu.</p>
          <p className="mt-3 max-w-md text-base leading-relaxed text-muted">
            The next photo you add joins the album. A laugh, a street, a plate of food, your face
            half in frame — all of it counts.
          </p>
        </div>
      ) : (
        <ul className="grid gap-5">
          {book.memories.map((memory) => (
            <li key={memory.id} className="overflow-hidden rounded-2xl border border-primary/20 bg-surface">
              {memory.image ? (
                <img src={memory.image} alt={memory.title} className="aspect-[4/3] w-full object-cover" />
              ) : (
                <div className="flex aspect-[4/3] items-center justify-center bg-bg">
                  <span className="font-display text-6xl text-primary">
                    {memory.title.trim().charAt(0).toUpperCase()}
                  </span>
                </div>
              )}
              <div className="px-5 py-5">
                <p className="text-xs font-medium tracking-widest text-primary uppercase">
                  {memory.when || "Undated"}
                </p>
                <h2 className="mt-2 font-display text-3xl leading-tight text-fg">{memory.title}</h2>
                {memory.story ? (
                  <p className="mt-3 text-base leading-relaxed whitespace-pre-wrap text-fg">{memory.story}</p>
                ) : null}
                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => startEdit(memory)}
                    className="inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-sm text-muted hover:text-fg"
                  >
                    <Pencil className="size-4" aria-hidden="true" />
                    Edit
                  </button>
                  {pending === memory.id ? (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          removeMemory(memory.id);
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
                      onClick={() => setPending(memory.id)}
                      className="inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-sm text-muted hover:text-fg"
                    >
                      <Trash2 className="size-4" aria-hidden="true" />
                      Remove
                    </button>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
