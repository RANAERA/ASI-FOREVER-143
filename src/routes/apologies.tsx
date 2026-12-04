import { createFileRoute } from "@tanstack/react-router";
import { EntryBoard } from "@/components/collection";
import { APOLOGIES } from "@/lib/seed";

export const Route = createFileRoute("/apologies")({
  head: () => ({ meta: [{ title: "Apologies — ASI FOREVER" }] }),
  component: ApologiesPage,
});

function ApologiesPage() {
  return (
    <EntryBoard
      kind="apology"
      kicker="Apologies"
      title="I am sorry, said properly"
      lede="Not to end the conversation. To tell the truth about where I was careless, and to leave room for another sorry when I earn one."
      pieces={APOLOGIES}
      addLabel="Add an apology"
    />
  );
}
