import { notFound } from "next/navigation";
import { getRestaurant } from "@/lib/restaurant";
import ReviewForm from "./ReviewForm";

export const dynamic = "force-dynamic";

export default async function ReviewPage({ params }: { params: Promise<{ restaurantId: string }> }) {
  const { restaurantId } = await params;
  const data = await getRestaurant(Number(restaurantId));
  if (!data) notFound();

  return (
    <div className="space-y-8">
      <header>
        <p className="text-sm text-muted">Write a review for</p>
        <h1 className="text-2xl font-semibold tracking-tight">{data.name}</h1>
      </header>
      <ReviewForm restaurantId={Number(restaurantId)} />
    </div>
  );
}
