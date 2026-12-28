"use client";

import Link from "next/link";
import { StarRatingDisplay } from "@/components/StarRatingDisplay";
import { useCart } from "@/components/CartProvider";
import { formatCurrency } from "@/lib/api";
import type { RestaurantPreviewItem, RestaurantSummary } from "@/lib/types";

export function RestaurantCard({ restaurant }: { restaurant: RestaurantSummary }) {
  const { addItem, getQuantity } = useCart();
  const previewItems: RestaurantPreviewItem[] = restaurant.featuredItems ?? [];

  return (
    <article className="surface-panel flex min-w-0 flex-col p-4 sm:p-5">
      <div className="mb-4 flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-base font-semibold text-muted">{restaurant.cuisine}</p>
          {restaurant.brandName && restaurant.brandName !== restaurant.name ? <p className="mt-2 text-base font-semibold text-muted">{restaurant.brandName}</p> : null}
          <h3 className="mt-2 text-2xl font-semibold text-ink">{restaurant.name}</h3>
          {restaurant.verified ? <span className="status-badge status-success mt-3"><VerifiedIcon />Verified</span> : null}
        </div>
        <div className="shrink-0 text-right">
          <StarRatingDisplay rating={restaurant.averageRating} showValue className="rounded-full bg-citrus/30 px-3 py-2 text-base font-semibold text-ink" />
          <p className="mt-2 text-base text-muted">{restaurant.reviewCount} {restaurant.reviewCount === 1 ? "review" : "reviews"}</p>
        </div>
      </div>

      <p className="mb-3 text-base leading-6 text-ink/80">{restaurant.description}</p>
      <p className="mb-4 text-base text-muted">{restaurant.address} · {restaurant.city}</p>

      <div className="mb-4 grid grid-cols-2 gap-3">
        {previewItems.map((item) => (
          <div key={item.id} className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-line bg-white">
            <Link href={`/restaurants/${restaurant.id}/menu/${item.id}`} aria-label={`View ${item.name} at ${restaurant.name}`} className="block aspect-[4/3] overflow-hidden bg-cream">
              {item.imageUrl ? <img src={item.imageUrl} alt={item.name} loading="lazy" className="h-full w-full object-cover" /> : <div className="grid h-full place-items-center text-base text-muted">Photo unavailable</div>}
            </Link>
            <div className="flex flex-1 flex-col p-3">
              <p className="line-clamp-2 min-h-12 text-base font-semibold leading-6 text-ink">{item.name}</p>
              <p className="mt-1 text-base font-bold text-ink">{formatCurrency(item.price)}</p>
              <button type="button" onClick={() => addItem({ menuItemId: item.id, restaurantId: restaurant.id, restaurantName: restaurant.name, itemName: item.name, price: item.price, imageUrl: item.imageUrl })} className="primary-action mt-3 w-full px-2 py-2">
                {getQuantity(item.id) > 0 ? `Add more (${getQuantity(item.id)})` : "Add to cart"}
              </button>
            </div>
          </div>
        ))}
      </div>

      {previewItems.length === 0 ? <p className="mb-4 rounded-xl bg-cream px-4 py-3 text-base text-muted">This restaurant has not published any available foods yet.</p> : null}
      <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4 text-base text-muted">
        <span>{restaurant.distanceKm == null ? "Distance unavailable" : `${restaurant.distanceKm.toFixed(1)} km away`}</span>
        <span>{restaurant.estimatedDeliveryFee == null ? "Delivery fee unavailable" : `${formatCurrency(restaurant.estimatedDeliveryFee)} delivery fee`}</span>
      </div>
      <div className="mt-4 flex flex-wrap gap-3">
        <Link href={`/restaurants/${restaurant.id}`} className="secondary-action flex-1">View restaurant</Link>
      </div>
    </article>
  );
}

function VerifiedIcon() {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4"><path d="M12 3.5 19 6v5.9c0 4-2.8 6.9-7 8.6-4.2-1.7-7-4.6-7-8.6V6Z"/><path d="m8.8 11.8 2.1 2.1 4.4-4.3"/></svg>;
}
