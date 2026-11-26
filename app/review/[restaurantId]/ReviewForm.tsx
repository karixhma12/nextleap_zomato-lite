"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

// The form only collects input and hands it to the backend. Frontend checks are kindness;
// the real checks live in POST /api/reviews.
export default function ReviewForm({ restaurantId }: { restaurantId: number }) {
  const router = useRouter();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const canSubmit = rating > 0 && comment.trim() !== "" && !submitting;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    const res = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ restaurantId, rating, comment }),
    });
    if (res.ok) {
      router.push(`/restaurant/${restaurantId}`);
      router.refresh();
      return;
    }
    const body = await res.json().catch(() => ({}));
    setError(body.error ?? `Request failed (${res.status})`); // show what the backend said
    setSubmitting(false);
  }

  return (
    <form onSubmit={submit} className="space-y-6">
      <div className="flex gap-2" role="radiogroup" aria-label="Rating">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={rating === n}
            aria-label={`${n} star${n > 1 ? "s" : ""}`}
            onClick={() => setRating(n)}
            className={`text-4xl leading-none ${n <= rating ? "text-accent" : "text-line"}`}
          >
            ★
          </button>
        ))}
      </div>

      <textarea
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        rows={4}
        placeholder="What did you eat? How was it?"
        className="w-full rounded-md border border-line bg-white px-3 py-2 outline-none focus:border-accent"
      />

      {error && <p className="text-sm text-accent">{error}</p>}

      <button
        type="submit"
        disabled={!canSubmit}
        className="rounded-md bg-foreground px-4 py-2 text-sm text-background disabled:opacity-30"
      >
        {submitting ? "Submitting…" : "Submit"}
      </button>
    </form>
  );
}
