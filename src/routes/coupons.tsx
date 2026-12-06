import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Plus, Ticket, X } from "lucide-react";
import { useBook } from "@/lib/book";

export const Route = createFileRoute("/coupons")({
  head: () => ({ meta: [{ title: "Coupons — ALIFID" }] }),
  component: CouponsPage,
});

function CouponsPage() {
  const { book, ready, addCoupon, redeemCoupon, removeCoupon } = useBook();
  const [adding, setAdding] = useState(false);
  const [title, setTitle] = useState("");
  const [reward, setReward] = useState("");

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !reward.trim()) return;
    addCoupon({ title: title.trim(), reward: reward.trim() });
    setTitle("");
    setReward("");
    setAdding(false);
  };

  if (!ready) return null;

  return (
    <div className="mx-auto w-full max-w-2xl space-y-8 px-1">
      <header className="space-y-2">
        <p className="text-xs font-medium tracking-widest text-primary uppercase">
          Redeemable love
        </p>
        <h1 className="font-display text-3xl text-foreground sm:text-4xl">Coupons</h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Scratch-style promises she can redeem: one free hug, dishes tonight, her choice of dinner.
          Tap to unlock.
        </p>
      </header>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setAdding((v) => !v)}
          className="inline-flex items-center gap-2 rounded-full bg-primary/15 px-4 py-2 text-sm font-medium text-primary"
        >
          {adding ? <X className="size-4" /> : <Plus className="size-4" />}
          {adding ? "Cancel" : "Add a coupon"}
        </button>
      </div>

      {adding && (
        <form onSubmit={handleAdd} className="space-y-3 rounded-2xl border border-border/60 bg-card/50 p-4">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder='Title e.g. "One free hug"'
            className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
            required
          />
          <textarea
            value={reward}
            onChange={(e) => setReward(e.target.value)}
            rows={2}
            placeholder="What she gets when she redeems it"
            className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
            required
          />
          <button
            type="submit"
            className="rounded-full bg-primary px-5 py-2 text-sm font-medium text-primary-foreground"
          >
            Create coupon
          </button>
        </form>
      )}

      <ul className="grid gap-4 sm:grid-cols-2">
        {book.coupons.length === 0 && (
          <li className="col-span-full rounded-2xl border border-dashed border-border/70 p-6 text-center text-sm text-muted-foreground">
            No coupons yet. Make the first one she can redeem.
          </li>
        )}
        {book.coupons.map((c) => {
          const redeemed = Boolean(c.redeemedAt);
          return (
            <li
              key={c.id}
              className={`rounded-2xl border p-4 ${
                redeemed
                  ? "border-border/40 bg-muted/30 opacity-70"
                  : "border-primary/30 bg-primary/5"
              }`}
            >
              <div className="flex items-start gap-2">
                <Ticket className="mt-0.5 size-5 shrink-0 text-primary" />
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-foreground">{c.title}</p>
                  <p className="mt-1 text-sm text-foreground/80">{c.reward}</p>
                  {redeemed ? (
                    <p className="mt-2 text-xs text-muted-foreground">
                      Redeemed {new Date(c.redeemedAt!).toLocaleDateString()}
                    </p>
                  ) : (
                    <button
                      type="button"
                      onClick={() => redeemCoupon(c.id)}
                      className="mt-3 rounded-full bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground"
                    >
                      Redeem
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => removeCoupon(c.id)}
                  className="text-xs text-muted-foreground hover:text-destructive"
                >
                  ×
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
