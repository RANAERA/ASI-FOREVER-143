import { createFileRoute } from "@tanstack/react-router";
import { PageIntro } from "@/components/shell";
import { NAME_CHAPTERS } from "@/lib/seed";

export const Route = createFileRoute("/names")({
  head: () => ({ meta: [{ title: "Your names — ASI FOREVER" }] }),
  component: NamesPage,
});

function NamesPage() {
  return (
    <div className="mx-auto w-full max-w-3xl">
      <PageIntro
        kicker="Your names"
        title="Eight ways I say you"
        lede="I did not collect these to be clever. Each one is a door. This is what is behind it when I use it."
      />
      <ul className="grid gap-4">
        {NAME_CHAPTERS.map((chapter) => (
          <li key={chapter.id} className="rounded-2xl border border-primary/20 bg-surface px-5 py-6 sm:px-6">
            <p className="text-xs font-medium tracking-widest text-primary uppercase">{chapter.name}</p>
            <h2 className="mt-2 font-display text-3xl leading-tight text-fg">{chapter.title}</h2>
            <p className="mt-3 text-base leading-relaxed text-fg">{chapter.body}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
