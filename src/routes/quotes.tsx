import { createFileRoute } from "@tanstack/react-router";
import { EntryBoard } from "@/components/collection";
import { QUOTES } from "@/lib/seed";

export const Route = createFileRoute("/quotes")({
  head: () => ({ meta: [{ title: "Quotes — ASI FOREVER" }] }),
  component: QuotesPage,
});

function QuotesPage() {
  return (
    <EntryBoard
      kind="quote"
      variant="quote"
      kicker="Quotes"
      title="Lines that belong to you"
      lede="Not borrowed from other people's poems. Written here, for the woman the names belong to. Add a line when you find one."
      pieces={QUOTES}
      addLabel="Add a quote"
    />
  );
}
