import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { PET_NAMES } from "@/lib/names";

export const Route = createFileRoute("/")({
  component: Home,
});

const CONTENTS: { to: "/" | "/names" | "/notes" | "/apologies" | "/quotes" | "/promises" | "/reasons" | "/little" | "/letters" | "/memories" | "/dates" | "/forever"; label: string; line: string }[] = [
  { to: "/names", label: "Your names", line: "What I mean each time I say one" },
  { to: "/notes", label: "Love notes", line: "The sentences I do not want to lose" },
  { to: "/apologies", label: "Apologies", line: "Where I say the sorry properly" },
  { to: "/quotes", label: "Quotes", line: "Lines written only for you" },
  { to: "/promises", label: "Promises", line: "The unglamorous ways I will stay" },
  { to: "/reasons", label: "Reasons", line: "A list I could keep extending" },
  { to: "/little", label: "Little things", line: "Proof, in the ordinary minutes" },
  { to: "/letters", label: "Letters", line: "For the nights and the mornings" },
  { to: "/memories", label: "Memories", line: "Add the photos only we understand" },
  { to: "/dates", label: "Dates", line: "The ones we had, and the ones I want" },
  { to: "/forever", label: "Forever", line: "A vow, said again without a crowd" },
];

function NameCycle() {
  const [index, setIndex] = useState(1);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => {
      setIndex((n) => (n + 1) % PET_NAMES.length);
    }, 2800);
    return () => window.clearInterval(id);
  }, []);
  return <span className="text-primary">{PET_NAMES[index]}</span>;
}

function Home() {
  return (
    <div className="mx-auto w-full max-w-3xl">
      <p className="text-xs font-medium tracking-widest text-primary uppercase">
        Huuur Al Jannah [ Alif ]
      </p>
      <h1 className="mt-3 font-display text-5xl leading-tight font-medium text-fg sm:text-6xl">
        Jaanu,
      </h1>
      <p className="mt-4 font-display text-2xl leading-snug text-muted italic sm:text-3xl">
        Also <NameCycle />
      </p>
      <article className="mt-8 max-w-2xl space-y-5 text-base leading-relaxed text-fg">
        <p>
          If this is open, it is because I wanted a place that stays. Not a chat that scrolls
          away. Not a note that gets buried under the week. A house made of the things I mean
          when I say your names out loud.
        </p>
        <p>
          Meri Jannath, when the day is loud. Baby, when I am trying to be soft. Babe, when I am
          teasing and still completely serious. Huuri, when I run out of ordinary words. Janeman,
          when I remember you are my life and not a mood. Mumma Jaan, when you are the safest
          room I know. Phasli ke hisse, because you are not beside this life. You are in the
          structure of it.
        </p>
        <p>
          Read any page. The sidebar is ours. Memories and Dates are waiting for the pictures
          only we understand — add them whenever you want, and they stay on this phone or this
          computer until you save a copy.
        </p>
        <p className="font-display text-2xl text-fg italic">Yours. Still. On purpose.</p>
      </article>
      <div className="mt-10 h-px w-16 bg-primary" />
      <h2 className="mt-8 font-display text-3xl text-fg">What is inside</h2>
      <ol className="mt-4 border-t border-primary/20">
        {CONTENTS.map((item, index) => (
          <li key={item.to} className="border-b border-primary/20">
            <Link
              to={item.to}
              className="flex min-h-16 items-baseline justify-between gap-4 py-4"
            >
              <span>
                <span className="block font-display text-3xl leading-tight text-fg">{item.label}</span>
                <span className="mt-1 block text-sm text-muted">{item.line}</span>
              </span>
              <span className="font-display text-xl text-primary">{String(index + 1).padStart(2, "0")}</span>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}
