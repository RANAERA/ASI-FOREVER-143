import { createFileRoute } from "@tanstack/react-router";
import { EntryBoard } from "@/components/collection";
import { REASONS } from "@/lib/seed";

export const Route = createFileRoute("/reasons")({
  head: () => ({ meta: [{ title: "Reasons — ASI FOREVER" }] }),
  component: ReasonsPage,
});

function ReasonsPage() {
  return (
    <EntryBoard
      kind="reason"
      variant="reason"
      kicker="Reasons"
      title="Why it is you"
      lede="A list with no last page. The numbered ones were already true. The ones you add can be truer still."
      pieces={REASONS}
      addLabel="Add a reason"
    />
  );
}
