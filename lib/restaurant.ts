import { sql } from "./db";

export type Review = { id: number; rating: number; comment: string; createdAt: string };

export type RestaurantPage = {
  name: string;
  cuisine: string;
  area: string;
  averageRating: number | null;
  totalReviews: number;
  latestReview: Review | null;
  reviews: Review[];
};

// The kitchen. Every number the page shows is computed here, fresh, on every request.
export async function getRestaurant(id: number): Promise<RestaurantPage | null> {
  if (!Number.isInteger(id)) return null;

  const [restaurant] = await sql`
    SELECT name, cuisine, area FROM restaurants WHERE id = ${id}`;
  if (!restaurant) return null;

  const [stats] = await sql`
    SELECT ROUND(AVG(rating)::numeric, 1) AS average_rating,
           COUNT(*)                       AS total_reviews
    FROM reviews WHERE restaurant_id = ${id}`;

  const rows = await sql`
    SELECT id, rating, comment, created_at
    FROM reviews WHERE restaurant_id = ${id}
    ORDER BY created_at DESC, id DESC`;

  const all: Review[] = rows.map((r) => ({
    id: r.id,
    rating: r.rating,
    comment: r.comment,
    createdAt: new Date(r.created_at).toISOString(),
  }));

  // Empty state decision: no reviews means "no rating yet" (null), not 0 stars.
  // A 0 would claim the food is terrible; null honestly says "nobody has said yet".
  return {
    name: restaurant.name,
    cuisine: restaurant.cuisine,
    area: restaurant.area,
    averageRating: stats.average_rating === null ? null : Number(stats.average_rating),
    totalReviews: Number(stats.total_reviews),
    latestReview: all[0] ?? null,
    reviews: all.slice(1),
  };
}
