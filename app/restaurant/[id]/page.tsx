import Link from "next/link";
import { notFound } from "next/navigation";
import { getRestaurant, type Review } from "@/lib/restaurant";

export const dynamic = "force-dynamic";

// The dining room. This file only displays what the backend hands it: no maths, no sorting.
export default async function RestaurantPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const data = await getRestaurant(Number(id));
  if (!data) notFound();

  return (
    <div className="space-y-10">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">{data.name}</h1>
        <p className="mt-1 text-sm text-muted">
          {data.cuisine} · {data.area}
        </p>
      </header>

      {data.latestReview === null ? (
        <section className="rounded-lg border border-line px-5 py-8 text-center">
          <p className="text-muted">No reviews yet.</p>
          <Link href={`/review/${id}`} className="mt-3 inline-block text-accent underline underline-offset-4">
            Be the first to write one
          </Link>
        </section>
      ) : (
        <>
          <section className="flex items-baseline gap-3">
            <span className="text-7xl font-semibold tracking-tight">{data.averageRating}</span>
            <span className="text-sm text-muted">
              stars · {data.totalReviews} reviews
            </span>
          </section>

          <section>
            <h2 className="mb-2 text-xs font-medium uppercase tracking-wider text-accent">Latest review</h2>
            <div className="rounded-lg border border-accent/30 bg-accent-soft px-5 py-4">
              <ReviewItem review={data.latestReview} />
            </div>
          </section>

          {data.reviews.length > 0 && (
            <section>
              <h2 className="mb-2 text-xs font-medium uppercase tracking-wider text-muted">Earlier reviews</h2>
              <ul className="divide-y divide-line">
                {data.reviews.map((r) => (
                  <li key={r.id} className="py-4">
                    <ReviewItem review={r} />
                  </li>
                ))}
              </ul>
            </section>
          )}

          <Link
            href={`/review/${id}`}
            className="inline-block rounded-md bg-foreground px-4 py-2 text-sm text-background"
          >
            Write a review
          </Link>
        </>
      )}
    </div>
  );
}

function ReviewItem({ review }: { review: Review }) {
  return (
    <div>
      <div className="flex items-center justify-between text-sm">
        <span className="text-accent">{"★".repeat(review.rating)}</span>
        <time className="text-muted">
          {new Date(review.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
        </time>
      </div>
      <p className="mt-1">{review.comment}</p>
    </div>
  );
}
