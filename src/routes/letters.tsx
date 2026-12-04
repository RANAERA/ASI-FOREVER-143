import { createFileRoute } from "@tanstack/react-router";
import { EntryBoard } from "@/components/collection";
import { LETTERS } from "@/lib/seed";

export const Route = createFileRoute("/letters")({
  head: () => ({ meta: [{ title: "Letters — ASI FOREVER" }] }),
  component: LettersPage,
});

function LettersPage() {
  return (
    <EntryBoard
      kind="letter"
      variant="letter"
      kicker="Letters"
      title="For when you need a page"
      lede="One for a night that will not end. One for a morning that looks like nothing. Write another whenever she should have more than a text."
      pieces={LETTERS}
      addLabel="Write a letter"
    />
  );
}
