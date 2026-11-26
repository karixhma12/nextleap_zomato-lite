import { NextResponse } from "next/server";
import { getRestaurant } from "@/lib/restaurant";

export const dynamic = "force-dynamic";

// GET /api/restaurants/[id] — the restaurant page, shaped exactly like the screen.
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const data = await getRestaurant(Number(id));
  if (!data) {
    return NextResponse.json({ error: "Restaurant not found" }, { status: 404 });
  }
  return NextResponse.json(data);
}
