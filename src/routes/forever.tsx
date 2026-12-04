import { createFileRoute } from "@tanstack/react-router";
import { EntryBoard } from "@/components/collection";
import { FOREVER_LINES } from "@/lib/seed";

export const Route = createFileRoute("/forever")({
  head: () => ({ meta: [{ title: "Forever — ASI FOREVER" }] }),
  component: ForeverPage,
});

function ForeverPage() {
  return (
    <div>
      <div className="mx-auto mb-14 w-full max-w-3xl">
        <p className="text-xs font-medium tracking-widest text-primary uppercase">Forever</p>
        <h1 className="mt-3 font-display text-4xl leading-tight font-medium text-fg sm:text-5xl">
          Said again, without a crowd
        </h1>
        <article className="mt-8 rounded-3xl border border-primary/25 bg-surface px-6 py-8 sm:px-10 sm:py-10">
          <div className="mb-6 h-px w-16 bg-primary" />
          <div className="space-y-5 text-base leading-relaxed text-fg">
            <p className="font-display text-3xl leading-snug italic">Jaanu,</p>
            <p>
              I already chose you. This page is me choosing you in a quieter room, where nobody
              claps and the promise has to live on a Wednesday.
            </p>
            <p>
              Meri Jannath, I will keep making a life that feels like a place, not a project.
              Baby, I will be soft on purpose. Babe, I will keep liking you, not only loving the
              idea of us. Huuri, I will still look. Janeman, you remain the life, not the
              intermission. Mumma Jaan, I will be a safe room too, not only a guest in yours.
            </p>
            <p>
              Phasli ke hisse — if the years bend us, I will not treat you like a chapter I
              outgrew. You are part of the body of this story. I stay. I repair. I say your
              names until they are the oldest true things I own.
            </p>
            <p className="font-display text-2xl italic">Again. And after that.</p>
          </div>
        </article>
      </div>
      <EntryBoard
        kind="forever"
        variant="quote"
        kicker="Still ahead"
        title="What I want the years to hold"
        lede="A few lines already. Leave more, whenever the future gets specific."
        pieces={FOREVER_LINES}
        addLabel="Add a line for later"
      />
    </div>
  );
}
