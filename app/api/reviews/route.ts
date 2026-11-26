import { NextResponse } from "next/server";
import { sql } from "@/lib/db";

export const dynamic = "force-dynamic";

function reject(error: string) {
  return NextResponse.json({ error }, { status: 400 });
}

// POST /api/reviews — save one review. The backend trusts nobody, including our own frontend.
export async function POST(req: Request) {
  let body: { restaurantId?: unknown; rating?: unknown; comment?: unknown };
  try {
    body = await req.json();
  } catch {
    return reject("Request body must be valid JSON");
  }
  const { restaurantId, rating, comment } = body;

  // 1. Rating must be a whole number from 1 to 5
  if (typeof rating !== "number" || !Number.isInteger(rating) || rating < 1 || rating > 5) {
    return reject("Rating must be a whole number from 1 to 5");
  }

  // 2. Comment must not be empty
  if (typeof comment !== "string" || comment.trim() === "") {
    return reject("Comment cannot be empty");
  }

  // 3. Restaurant must actually exist (a database lookup)
  if (typeof restaurantId !== "number" || !Number.isInteger(restaurantId)) {
    return reject("That restaurant does not exist");
  }
  const [restaurant] = await sql`SELECT id FROM restaurants WHERE id = ${restaurantId}`;
  if (!restaurant) {
    return reject("That restaurant does not exist");
  }

  // All checks passed: write exactly one row. Nothing else in the database changes.
  const [row] = await sql`
    INSERT INTO reviews (restaurant_id, rating, comment)
    VALUES (${restaurantId}, ${rating}, ${comment.trim()})
    RETURNING id`;

  return NextResponse.json({ success: true, reviewId: row.id }, { status: 201 });
}
