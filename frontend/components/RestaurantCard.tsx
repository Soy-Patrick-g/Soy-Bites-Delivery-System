"use client";

import Link from "next/link";
import { StarRatingDisplay } from "@/components/StarRatingDisplay";
import { useCart } from "@/components/CartProvider";
import { formatCurrency } from "@/lib/api";
import { RestaurantPreviewItem, RestaurantSummary } from "@/lib/types";

type RestaurantCardProps = {
  restaurant: RestaurantSummary;
};

export function RestaurantCard({ restaurant }: RestaurantCardProps) {
  const { addItem, getQuantity } = useCart();
  const previewItems: RestaurantPreviewItem[] = restaurant.featuredItems ?? [];

  return (
    <article className="surface-panel rounded-xl p-4 sm:p-5">
      <div className="mb-4 flex items-start justify-between gap-4">
        <div>
          <p className="text-base font-semibold text-olive">{restaurant.cuisine}</p>
          {restaurant.brandName ? (
            <p className="mt-2 text-base font-semibold text-ink/75">{restaurant.brandName}</p>
          ) : null}
          <h3 className="mt-2 text-2xl font-semibold text-ink">{restaurant.name}</h3>
          {restaurant.brandName && restaurant.brandName !== restaurant.name ? (
            <p className="mt-1 text-sm font-semibold text-olive">Branch</p>
          ) : null}
        </div>
        <StarRatingDisplay
          rating={restaurant.averageRating}
          showValue
          className="rounded-full bg-citrus/20 px-3 py-2 text-sm font-medium text-ink"
        />
      </div>
      <p className="mb-4 text-base leading-6 text-ink/80">{restaurant.description}</p>
      <div className="mb-4 grid grid-cols-2 gap-3">
        {previewItems.map((item) => (
          <div key={item.id} className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-line/10 bg-white">
            <div className="relative aspect-[4/3] overflow-hidden bg-cream">
              {item.imageUrl ? (
                <img src={item.imageUrl} alt={item.name} loading="lazy" className="h-full w-full object-cover" />
              ) : <div className="h-full w-full bg-cream" aria-hidden="true" />}
            </div>
            <div className="flex flex-1 flex-col p-3">
              <p className="line-clamp-2 min-h-12 text-base font-semibold leading-6 text-ink">{item.name}</p>
              <p className="mt-1 text-base font-bold text-ink">{formatCurrency(item.price)}</p>
              <Link href={`/restaurants/${restaurant.id}/menu/${item.id}`} className="mt-3 inline-flex min-h-12 items-center justify-center rounded-xl border border-line/15 px-2 text-base font-semibold text-ink hover:bg-cream">Item details</Link>
              <button
                type="button"
                onClick={() =>
                  addItem({
                    menuItemId: item.id,
                    restaurantId: restaurant.id,
                    restaurantName: restaurant.name,
                    itemName: item.name,
                    price: item.price,
                    imageUrl: item.imageUrl
                  })
                }
                className="mt-3 min-h-12 w-full rounded-xl bg-ember px-2 py-2 text-base font-semibold text-white transition hover:bg-ember/90"
              >
                {getQuantity(item.id) > 0 ? `Add more (${getQuantity(item.id)})` : "Add to cart"}
              </button>
            </div>
          </div>
        ))}
      </div>
      {previewItems.length === 0 ? (
        <p className="mb-5 rounded-xl bg-cream/80 px-4 py-3 text-base text-ink/80">
          This restaurant has not published any available foods yet.
        </p>
      ) : null}
      <div className="flex flex-wrap items-center justify-between gap-3 text-base text-ink/80">
        <span>{restaurant.distanceKm?.toFixed(1) ?? "Nearby"} km away</span>
        <span>{formatCurrency(restaurant.estimatedDeliveryFee ?? 0)} delivery</span>
      </div>
      <div className="mt-5 flex flex-wrap gap-3">
        <Link
          href={`/restaurants/${restaurant.id}`}
          className="secondary-action min-h-12 px-4 py-2"
        >
          View full menu
        </Link>
        <Link
          href="/checkout"
          className="gold-action min-h-12 px-4 py-2"
        >
          Go to cart
        </Link>
      </div>
    </article>
  );
}
