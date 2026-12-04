import { createFileRoute } from "@tanstack/react-router";
import { EntryBoard } from "@/components/collection";
import { NOTES } from "@/lib/seed";

export const Route = createFileRoute("/notes")({
  head: () => ({ meta: [{ title: "Love notes — ASI FOREVER" }] }),
  component: NotesPage,
});

function NotesPage() {
  return (
    <EntryBoard
      kind="note"
      kicker="Love notes"
      title="Things I mean out loud"
      lede="Short enough to reread. Serious enough that I did not want them living only in my head. Add your own whenever a new one shows up."
      pieces={NOTES}
      addLabel="Add a love note"
    />
  );
}
