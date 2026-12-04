import { createFileRoute } from "@tanstack/react-router";
import { EntryBoard } from "@/components/collection";
import { LITTLE } from "@/lib/seed";

export const Route = createFileRoute("/little")({
  head: () => ({ meta: [{ title: "Little things — ASI FOREVER" }] }),
  component: LittlePage,
});

function LittlePage() {
  return (
    <EntryBoard
      kind="little"
      kicker="Little things"
      title="The minutes I keep"
      lede="Not the wedding story. The hair on a shirt, the light left on, the better piece saved. Add the next small proof whenever you notice it."
      pieces={LITTLE}
      addLabel="Add a little thing"
    />
  );
}
