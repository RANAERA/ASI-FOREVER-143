import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";
import { Bell, RefreshCw, User } from "lucide-react";
import { useBook, type Actor } from "@/lib/book";

export const Route = createFileRoute("/whats-new")({
  head: () => ({ meta: [{ title: "What's new — ALIFID" }] }),
  component: WhatsNewPage,
});

function actorLabel(actor: string) {
  if (actor === "him") return "Him";
  if (actor === "her") return "Her";
  return "Us";
}

function relativeTime(iso: string) {
  const t = new Date(iso).getTime();
  if (!Number.isFinite(t)) return "";
  const diff = Date.now() - t;
  const sec = Math.floor(diff / 1000);
  if (sec < 45) return "just now";
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min}m ago`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}h ago`;
  const day = Math.floor(hr / 24);
  if (day < 7) return `${day}d ago`;
  return new Date(iso).toLocaleDateString();
}

function WhatsNewPage() {
  const {
    ready,
    activity,
    refreshActivity,
    actor,
    setActor,
    syncStatus,
    lastSyncedAt,
    forceSync,
    markActivitySeen,
  } = useBook();

  useEffect(() => {
    if (ready) {
      void refreshActivity();
      markActivitySeen();
    }
  }, [ready, refreshActivity, markActivitySeen]);

  if (!ready) return null;

  return (
    <div className="mx-auto w-full max-w-2xl space-y-8 px-1">
      <header className="space-y-2">
        <p className="text-xs font-medium tracking-widest text-primary uppercase">
          Shared changes
        </p>
        <h1 className="font-display text-3xl text-foreground sm:text-4xl">What's new</h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Everything either of you adds, edits, or opens shows up here — so you both always know
          what changed.
        </p>
      </header>

      <section className="rounded-2xl border border-border/60 bg-card/40 p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-medium tracking-widest text-muted-foreground uppercase">
              Who are you?
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Tags activity so you can tell whose change it was.
            </p>
          </div>
          <div className="flex gap-2">
            {(["him", "her", "us"] as Actor[]).map((a) => (
              <button
                key={a}
                type="button"
                onClick={() => setActor(a)}
                className={`rounded-full px-3 py-1.5 text-sm font-medium transition ${
                  actor === a
                    ? "bg-primary text-primary-foreground"
                    : "bg-primary/10 text-primary hover:bg-primary/20"
                }`}
              >
                {actorLabel(a)}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 border-t border-border/40 pt-3 text-xs text-muted-foreground">
          <span>
            Sync:{" "}
            <span className="text-foreground">
              {syncStatus === "ok"
                ? "connected"
                : syncStatus === "syncing"
                  ? "syncing…"
                  : syncStatus === "offline"
                    ? "offline (local only)"
                    : syncStatus}
            </span>
          </span>
          {lastSyncedAt && (
            <span>· last sync {relativeTime(lastSyncedAt)}</span>
          )}
          <button
            type="button"
            onClick={() => void forceSync()}
            className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 text-primary hover:bg-primary/20"
          >
            <RefreshCw className="size-3.5" />
            Sync now
          </button>
        </div>
      </section>

      <ul className="space-y-3">
        {activity.length === 0 && (
          <li className="rounded-2xl border border-dashed border-border/70 p-6 text-center text-sm text-muted-foreground">
            Nothing yet. As soon as either of you adds a note, coupon, voice, or anything else, it
            will appear here.
          </li>
        )}
        {activity.map((item) => (
          <li
            key={item.id}
            className="flex gap-3 rounded-2xl border border-border/60 bg-card/40 p-4"
          >
            <div className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary">
              {item.action === "add" || item.action === "import" ? (
                <Bell className="size-4" />
              ) : (
                <User className="size-4" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm text-foreground">{item.summary}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                <span className="text-primary">{actorLabel(item.actor)}</span>
                {" · "}
                {relativeTime(item.createdAt)}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
