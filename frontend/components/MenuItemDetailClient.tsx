"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useBrowseLocation } from "@/components/BrowseLocationProvider";
import { useCart } from "@/components/CartProvider";
import { RouteLoader } from "@/components/RouteLoader";
import { useSlowLoadNotice } from "@/hooks/useSlowLoadNotice";
import { formatCurrency, getRestaurant } from "@/lib/api";
import type { MenuItem, RestaurantDetail } from "@/lib/types";

export function MenuItemDetailClient({ restaurantId, menuItemId }: { restaurantId: string; menuItemId: string }) {
  const { location, isReady: isLocationReady } = useBrowseLocation();
  const { addItem } = useCart();
  const [restaurant, setRestaurant] = useState<RestaurantDetail | null>(null);
  const [menuItem, setMenuItem] = useState<MenuItem | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [addedMessage, setAddedMessage] = useState("");
  const showSlowLoadNotice = useSlowLoadNotice(isLoading);

  useEffect(() => {
    if (!isLocationReady) return;

    async function loadMenuItem() {
      try {
        setIsLoading(true);
        setError(null);
        const detail = await getRestaurant(restaurantId, location);
        const item = detail.menu.find((entry) => entry.id === Number(menuItemId));
        if (!item) {
          setError("This menu item could not be found.");
          return;
        }
        setRestaurant(detail);
        setMenuItem(item);
      } catch (nextError) {
        setError(nextError instanceof Error ? nextError.message : "Unable to load this menu item");
      } finally {
        setIsLoading(false);
      }
    }

    void loadMenuItem();
  }, [isLocationReady, location, menuItemId, restaurantId]);

  if (error) {
    return (
      <main className="app-shell min-h-[50vh] py-8 sm:py-12">
        <Link href={`/restaurants/${restaurantId}`} className="secondary-action min-h-12">Back to menu</Link>
        <p role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 p-5 text-base text-red-900">{error}</p>
      </main>
    );
  }

  if (isLoading || !restaurant || !menuItem) {
    return (
      <main className="app-shell py-8 sm:py-12">
        <RouteLoader
          fullScreen={false}
          title="Loading menu item"
          message={showSlowLoadNotice ? "This is taking longer than usual. The menu item is still loading." : "Loading its photo, description, and price."}
        />
      </main>
    );
  }

  const lineTotal = menuItem.price * quantity;

  function addToCart() {
    if (!menuItem || !restaurant || !menuItem.available) return;
    addItem({
      menuItemId: menuItem.id,
      restaurantId: restaurant.id,
      restaurantName: restaurant.name,
      itemName: menuItem.name,
      price: menuItem.price,
      imageUrl: menuItem.imageUrl,
      quantity
    });
    setAddedMessage(`${quantity} ${quantity === 1 ? "item" : "items"} added to cart`);
  }

  return (
    <main className="app-shell max-w-[1440px] pb-40 pt-4 sm:pb-32 sm:pt-8 lg:pb-16">
      <div className="mb-4 flex items-center justify-between gap-3">
        <Link href={`/restaurants/${restaurant.id}`} className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-line/15 bg-white px-4 font-semibold text-ink hover:bg-cream">
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5"><path d="m15 18-6-6 6-6"/><path d="M9 12h11"/></svg>
          Back to {restaurant.name}
        </Link>
      </div>

      <article className="grid gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(360px,.85fr)] lg:items-start xl:gap-12">
        <div className="relative aspect-[4/3] max-h-[720px] overflow-hidden rounded-xl bg-cream sm:aspect-[16/9] lg:aspect-[4/3]">
          {menuItem.imageUrl ? <img src={menuItem.imageUrl} alt={menuItem.name} fetchPriority="high" className="h-full w-full object-cover" /> : <div className="grid h-full w-full place-items-center px-5 text-center text-base font-medium text-ink/75">No photo has been added for this menu item.</div>}
        </div>

        <div className="lg:sticky lg:top-24">
          <div className="mt-6 flex flex-wrap items-start justify-between gap-3 sm:mt-8 lg:mt-0">
            <div className="min-w-0 flex-1">
              <p className="text-base font-semibold text-olive">{restaurant.name} · {restaurant.cuisine}</p>
              <h1 className="mt-2 text-3xl font-bold leading-tight text-ink sm:text-4xl">{menuItem.name}</h1>
            </div>
            <p className="shrink-0 rounded-xl bg-citrus/30 px-4 py-3 text-xl font-bold text-ink">{formatCurrency(menuItem.price)}</p>
          </div>

          {menuItem.description ? <p className="mt-4 whitespace-pre-wrap text-base leading-7 text-ink/85">{menuItem.description}</p> : null}

          <section aria-labelledby="item-options-heading" className="mt-7 border-t border-line/10 pt-6">
            <h2 id="item-options-heading" className="text-xl font-bold text-ink">Available options</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {menuItem.vegetarian ? <span className="inline-flex min-h-10 items-center rounded-full bg-olive/10 px-4 text-base font-semibold text-olive">Vegetarian</span> : null}
              {menuItem.spicy ? <span className="inline-flex min-h-10 items-center rounded-full bg-citrus/30 px-4 text-base font-semibold text-ink">Spicy</span> : null}
              <p className="w-full text-base leading-6 text-ink/75">{menuItem.vegetarian || menuItem.spicy ? "These details are provided by the restaurant." : "No extra options are listed for this item."}</p>
            </div>
          </section>

          <section aria-labelledby="quantity-heading" className="mt-7 border-t border-line/10 pt-6">
            <h2 id="quantity-heading" className="text-xl font-bold text-ink">Quantity</h2>
            <div className="mt-3 inline-flex items-center rounded-xl border border-line/15 bg-white p-1">
              <button type="button" aria-label="Decrease quantity" disabled={quantity <= 1} onClick={() => setQuantity((current) => Math.max(1, current - 1))} className="grid h-12 w-12 place-items-center rounded-lg text-2xl font-medium text-ink hover:bg-cream disabled:opacity-40">−</button>
              <span aria-live="polite" className="min-w-12 text-center text-lg font-bold text-ink">{quantity}</span>
              <button type="button" aria-label="Increase quantity" onClick={() => setQuantity((current) => Math.min(99, current + 1))} className="grid h-12 w-12 place-items-center rounded-lg text-2xl font-medium text-ink hover:bg-cream">+</button>
            </div>
          </section>

          {!menuItem.available ? <p role="status" className="mt-6 rounded-xl bg-cream px-4 py-3 text-base font-semibold text-ink/80">This item is currently unavailable.</p> : null}
          <div className="mt-7 hidden rounded-xl border border-line/10 bg-white p-5 shadow-sm lg:block">
            <div className="flex items-center justify-between gap-3"><span className="text-base text-ink/75">{quantity} × {formatCurrency(menuItem.price)}</span><span className="text-2xl font-bold text-ink">{formatCurrency(lineTotal)}</span></div>
            <button type="button" disabled={!menuItem.available} onClick={addToCart} className="primary-action mt-4 w-full">{menuItem.available ? "Add to cart" : "Unavailable"}</button>
            <p role="status" aria-live="polite" className="pt-2 text-center text-sm font-semibold text-olive">{addedMessage}</p>
          </div>
        </div>
      </article>

      <div className="fixed inset-x-0 bottom-16 z-40 border-t border-line/15 bg-surface p-3 pb-[calc(.75rem+env(safe-area-inset-bottom))] shadow-[0_-4px_18px_rgba(59,36,22,.10)] md:bottom-0 lg:hidden">
        <div className="app-shell flex items-center gap-3">
          <div className="min-w-0 flex-1 sm:flex-none sm:min-w-36">
            <p className="text-sm text-ink/75">{quantity} × {formatCurrency(menuItem.price)}</p>
            <p className="text-lg font-bold text-ink">{formatCurrency(lineTotal)}</p>
          </div>
          <button type="button" disabled={!menuItem.available} onClick={addToCart} className="primary-action min-h-12 flex-1 sm:flex-none sm:min-w-64">
            {menuItem.available ? "Add to cart" : "Unavailable"}
          </button>
        </div>
        <p role="status" aria-live="polite" className="app-shell pt-1 text-center text-sm font-semibold text-olive">{addedMessage}</p>
      </div>
    </main>
  );
}
