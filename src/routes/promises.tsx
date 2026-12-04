import { createFileRoute } from "@tanstack/react-router";
import { EntryBoard } from "@/components/collection";
import { PROMISES } from "@/lib/seed";

export const Route = createFileRoute("/promises")({
  head: () => ({ meta: [{ title: "Promises — ASI FOREVER" }] }),
  component: PromisesPage,
});

function PromisesPage() {
  return (
    <EntryBoard
      kind="promise"
      kicker="Promises"
      title="What I will actually do"
      lede="Less thunder, more Tuesday. These are the promises I can keep on a normal week, which is the only kind that counts."
      pieces={PROMISES}
      addLabel="Add a promise"
    />
  );
}
