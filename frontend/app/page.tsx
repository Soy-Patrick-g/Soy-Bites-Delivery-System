"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { useBrowseLocation } from "@/components/BrowseLocationProvider";
import { useCart } from "@/components/CartProvider";
import { LocationPicker } from "@/components/LocationPicker";
import { LocationMap } from "@/components/LocationMap";
import { RestaurantCard } from "@/components/RestaurantCard";
import { StarRatingDisplay } from "@/components/StarRatingDisplay";
import { useSlowLoadNotice } from "@/hooks/useSlowLoadNotice";
import { formatCurrency, getRestaurants } from "@/lib/api";
import type { RestaurantSummary } from "@/lib/types";

export default function HomePage() {
  const { location, isReady: locationReady, isLocating, error: locationError, setLocation, useCurrentLocation, clearError } = useBrowseLocation();
  const { itemCount, subtotal, items, isReady: cartReady, clearCart, setQuantity, addItem, getQuantity } = useCart();
  const [restaurants, setRestaurants] = useState<RestaurantSummary[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showPicker, setShowPicker] = useState(false);
  const [selectedCuisine, setSelectedCuisine] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const showSlowLoadNotice = useSlowLoadNotice(isLoading);

  useEffect(() => {
    if (!locationReady) return;
    async function load() {
      try {
        setIsLoading(true);
        setError(null);
        setRestaurants(await getRestaurants(location));
      } catch (nextError) {
        setError(nextError instanceof Error ? nextError.message : "Unable to load restaurants");
      } finally {
        setIsLoading(false);
      }
    }
    void load();
  }, [locationReady, location]);

  const firstRestaurant = restaurants[0];
  const heroImage = firstRestaurant?.featuredItems?.find((item) => item.imageUrl)?.imageUrl;
  const cuisines = Array.from(new Set(restaurants.map((restaurant) => restaurant.cuisine).filter(Boolean)));
  const normalizedSearch = searchQuery.trim().toLocaleLowerCase();
  const visibleRestaurants = restaurants.filter((restaurant) => {
    const matchesCuisine = selectedCuisine === "All" || restaurant.cuisine === selectedCuisine;
    const searchable = [restaurant.name, restaurant.brandName, restaurant.description, restaurant.cuisine, restaurant.city, restaurant.address, ...(restaurant.featuredItems ?? []).map((item) => item.name)]
      .filter(Boolean)
      .join(" ")
      .toLocaleLowerCase();
    return matchesCuisine && (!normalizedSearch || searchable.includes(normalizedSearch));
  });

  return (
    <main className="pb-28">
      <section className="app-shell max-w-[1440px] pt-5 sm:pt-8">
        <div className="grid overflow-hidden rounded-xl border border-line/10 bg-white shadow-soft lg:grid-cols-[1.05fr_.95fr]">
          <div className="flex flex-col items-start justify-center p-5 sm:p-8 lg:p-12">
            <p className="eyebrow">{location.city || "Your neighbourhood"} · Local food</p>
            <h1 className="mt-3 max-w-xl text-4xl leading-[1.02] text-ink sm:text-5xl">Find food around you.</h1>
            <p className="mt-4 max-w-md text-base leading-7 text-ink/80">Find a nearby kitchen, choose a dish, and head to checkout.</p>
            <Link href="#marketplace" className="primary-action mt-6">Order now</Link>
          </div>
          <div className="relative min-h-56 bg-cream sm:min-h-72 lg:min-h-[350px]">
            {heroImage ? (
              // Menu photography comes from the currently available restaurant data.
              <img src={heroImage} alt="Featured food from a nearby restaurant" className="absolute inset-0 h-full w-full object-cover" fetchPriority="high" />
            ) : (
              <Image src="/images/soy-bites-route-canvas.png" alt="Illustration of nearby food delivery routes" fill priority sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" />
            )}
          </div>
        </div>
      </section>

      <section aria-label="Restaurant cuisine filters" className="app-shell max-w-[1440px] mt-5 flex gap-2 overflow-x-auto pb-1">
        {["All", ...cuisines].map((cuisine) => <button key={cuisine} type="button" aria-pressed={selectedCuisine === cuisine} onClick={() => setSelectedCuisine(cuisine)} className={`min-h-12 shrink-0 rounded-full border px-5 text-base font-semibold ${selectedCuisine === cuisine ? "border-ember bg-ember text-white" : "border-line/15 bg-white text-ink hover:bg-cream"}`}>{cuisine === "All" ? "All kitchens" : cuisine}</button>)}
        <a href="#coverage-map" className="inline-flex min-h-12 shrink-0 items-center rounded-full border border-line/15 bg-white px-5 text-base font-semibold text-ink hover:bg-cream">Map</a>
        <Link href="/checkout" className="inline-flex min-h-12 shrink-0 items-center rounded-full border border-line/15 bg-white px-5 text-base font-semibold text-ink hover:bg-cream">Cart{cartReady ? ` · ${itemCount}` : ""}</Link>
      </section>

      <section className="app-shell max-w-[1440px] mt-4" aria-label="Search nearby food">
        <label className="surface-panel flex min-h-14 items-center gap-3 px-4 py-2 sm:max-w-2xl">
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5 shrink-0 text-muted"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.5 4.5"/></svg>
          <span className="sr-only">Search dishes, restaurants, or cuisine</span>
          <input value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} type="search" placeholder="Search dishes, restaurants, or cuisine" className="min-w-0 flex-1 border-0 bg-transparent px-0 text-base shadow-none focus:border-0 focus:outline-none focus:ring-0" />
          {searchQuery ? <button type="button" onClick={() => setSearchQuery("")} className="secondary-action min-h-10 px-3 py-1 text-base">Clear</button> : null}
        </label>
      </section>

      <section id="marketplace" className="app-shell max-w-[1440px] scroll-mt-24 pt-8 sm:pt-12">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="eyebrow">Nearby now</p>
            <h2 className="mt-2 text-3xl text-ink sm:text-4xl">Find your next bite</h2>
          </div>
          <p className="max-w-lg text-base leading-6 text-ink/75">Browse kitchens near your location. Menu items and prices come from each restaurant.</p>
        </div>

        <div className="surface-panel mb-6 p-4 sm:p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="text-base font-semibold text-ink">Browse from</p>
              <p className="mt-1 truncate text-base text-ink/75">{location.address}</p>
              {firstRestaurant ? <p className="mt-1 text-base text-ink/75">{firstRestaurant.name} · {firstRestaurant.distanceKm?.toFixed(1) ?? "--"} km</p> : null}
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => void useCurrentLocation()} className="secondary-action min-h-12">{isLocating ? "Finding you…" : "Use my location"}</button>
              <button type="button" onClick={() => { clearError(); setShowPicker((value) => !value); }} className="secondary-action min-h-12">{showPicker ? "Close map" : "Choose on map"}</button>
            </div>
          </div>
          {locationError ? <p role="alert" className="mt-3 rounded-xl bg-red-50 px-4 py-3 text-base text-red-800">{locationError}</p> : null}
          {showPicker ? <div className="mt-4"><LocationPicker title="Choose your browsing location" description="Nearby restaurants and delivery estimates update from this location." value={location} onChange={(next) => { setLocation(next); setShowPicker(false); }} heightClassName="h-[320px]" /></div> : null}
        </div>

        <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_320px] xl:items-start">
        <div id="coverage-map" className="scroll-mt-24">
          {isLoading ? <div className="surface-panel p-5 text-base text-ink/75">Loading nearby restaurants…{showSlowLoadNotice ? <p className="mt-2">Still waiting for the restaurant list.</p> : null}</div> : error ? <div role="alert" className="surface-panel p-5 text-base text-red-800">{error}</div> : (
            <>
              {visibleRestaurants.some((restaurant) => restaurant.featuredItems?.length) ? <><h3 className="mb-4 mt-2 text-2xl font-bold text-ink">Nearby dishes</h3><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{visibleRestaurants.flatMap((restaurant) => (restaurant.featuredItems ?? []).map((item) => <article key={`${restaurant.id}-${item.id}`} className="surface-panel flex min-w-0 flex-col overflow-hidden rounded-xl">
                <Link href={`/restaurants/${restaurant.id}/menu/${item.id}`} aria-label={`View ${item.name} details`} className="group block"><div className="aspect-[4/3] overflow-hidden bg-cream">{item.imageUrl ? <img src={item.imageUrl} alt={item.name} loading="lazy" className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]" /> : <div className="grid h-full place-items-center px-4 text-center text-base text-ink/70">Photo unavailable</div>}</div></Link>
                <div className="p-4 pb-0"><div className="flex items-center justify-between gap-2"><Link href={`/restaurants/${restaurant.id}`} className="truncate text-sm font-semibold text-olive underline-offset-4 hover:underline">{restaurant.name}</Link><StarRatingDisplay rating={restaurant.averageRating} showValue className="shrink-0 rounded-full bg-citrus/20 px-2 py-1 text-sm font-medium text-ink" /></div><p className="mt-2 line-clamp-2 min-h-12 text-sm leading-5 text-ink/75">{restaurant.description}</p><Link href={`/restaurants/${restaurant.id}/menu/${item.id}`} className="mt-2 block"><h3 className="line-clamp-2 min-h-12 text-lg font-bold leading-6 text-ink">{item.name}</h3></Link><p className="mt-2 text-lg font-bold text-ink">{formatCurrency(item.price)}</p><p className="mt-2 text-sm text-ink/75">{restaurant.distanceKm?.toFixed(1) ?? "Nearby"} km · {formatCurrency(restaurant.estimatedDeliveryFee ?? 0)} delivery</p></div>
                <div className="mt-auto p-4 pt-3"><button type="button" onClick={() => addItem({ menuItemId:item.id, restaurantId:restaurant.id, restaurantName:restaurant.name, itemName:item.name, price:item.price, imageUrl:item.imageUrl })} className="primary-action w-full">{getQuantity(item.id) > 0 ? `Add more (${getQuantity(item.id)})` : "Add to cart"}</button></div>
              </article>))}</div></> : <div className="surface-panel p-5 text-base text-ink/75">{normalizedSearch ? `No nearby dishes or restaurants match “${searchQuery.trim()}”.` : restaurants.length ? "No menu items are available for this cuisine yet." : "No restaurants are available for this area yet. Try another nearby location or check back soon."}</div>}
              <details className="surface-panel mt-5 overflow-hidden">
                <summary className="min-h-14 cursor-pointer px-5 py-4 text-base font-semibold text-ink focus-visible:outline-offset-[-3px]">View nearby kitchens on the map</summary>
                <div className="px-4 pb-4"><LocationMap restaurants={restaurants.map((restaurant) => ({ id: String(restaurant.id), label: restaurant.name, address: restaurant.address, latitude: restaurant.latitude, longitude: restaurant.longitude, distanceKm: restaurant.distanceKm, estimatedDeliveryFee: restaurant.estimatedDeliveryFee }))} deliveryPoint={{ id: "browse-location", label: "Your selected location", address: location.address, latitude: location.latitude, longitude: location.longitude }} /></div>
              </details>
            </>
          )}
        </div>
        <aside aria-label="Cart summary" className="hidden xl:sticky xl:top-24 xl:block">
          <div className="surface-panel p-5">
            <div className="flex items-center justify-between gap-3"><div><p className="eyebrow">Your order</p><h2 className="mt-1 text-2xl font-bold text-ink">Cart <span className="text-base font-semibold">({cartReady ? itemCount : 0})</span></h2></div><Link href="/checkout" className="text-base font-semibold text-ember underline underline-offset-4">Open cart</Link></div>
            {cartReady && items.length ? <ul className="mt-5 max-h-[45vh] space-y-4 overflow-y-auto pr-1">{items.map((item) => <li key={item.menuItemId} className="border-b border-line/10 pb-4 last:border-0"><div className="flex justify-between gap-3"><div className="min-w-0"><p className="line-clamp-2 text-base font-semibold text-ink">{item.itemName}</p><p className="mt-1 text-sm text-ink/75">{item.restaurantName}</p></div><p className="shrink-0 text-base font-bold text-ink">{formatCurrency(item.price * item.quantity)}</p></div><div className="mt-2 flex items-center gap-3"><button type="button" aria-label={`Remove one ${item.itemName}`} onClick={() => setQuantity(item.menuItemId,item.quantity - 1)} className="grid h-10 w-10 place-items-center rounded-lg border border-line/15 text-lg">−</button><span aria-live="polite" className="min-w-5 text-center text-base font-semibold">{item.quantity}</span><button type="button" aria-label={`Add one ${item.itemName}`} onClick={() => setQuantity(item.menuItemId,item.quantity + 1)} className="grid h-10 w-10 place-items-center rounded-lg border border-line/15 text-lg">+</button></div></li>)}</ul> : <p className="mt-5 rounded-xl bg-cream p-4 text-base leading-6 text-ink/75">Your cart is empty. Add a menu item to start an order.</p>}
            <div className="mt-5 flex items-center justify-between border-t border-line/10 pt-4"><span className="text-base font-semibold text-ink">Subtotal</span><span className="text-xl font-bold text-ink">{formatCurrency(subtotal)}</span></div>
            <Link href="/checkout" className="primary-action mt-4 w-full">View cart</Link>
            {cartReady && itemCount > 0 ? <button type="button" onClick={clearCart} className="secondary-action mt-2 w-full">Clear cart</button> : null}
          </div>
        </aside>
        </div>

        {!isLoading && !error ? <section aria-labelledby="nearby-restaurants-heading" className="mt-10">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div><p className="eyebrow">Explore kitchens</p><h2 id="nearby-restaurants-heading" className="mt-2 text-3xl font-bold text-ink">Nearby restaurants</h2></div>
            <a href="#coverage-map" className="secondary-action">View map</a>
          </div>
          {visibleRestaurants.length ? <div className="grid gap-5 lg:grid-cols-2">{visibleRestaurants.map((restaurant) => <RestaurantCard key={restaurant.id} restaurant={restaurant} />)}</div> : <div className="surface-panel p-5 text-base text-ink/75">No restaurants match this search. Clear the search or choose another cuisine.</div>}
        </section> : null}
      </section>

      <section className="app-shell max-w-[1440px] pt-12 sm:pt-16">
        <p className="eyebrow">How ordering works</p>
        <h2 className="mt-2 text-3xl text-ink">Three quick steps</h2>
        <ol className="mt-5 grid gap-3 sm:grid-cols-3">
          {["Choose food", "Add it to your cart", "Review and checkout"].map((step, index) => <li key={step} className="rounded-xl border border-line/10 bg-white p-4 text-base font-semibold text-ink"><span className="mr-3 inline-grid h-8 w-8 place-items-center rounded-full bg-citrus text-ink">{index + 1}</span>{step}</li>)}
        </ol>
      </section>

      {cartReady && itemCount > 0 ? <div className="fixed inset-x-0 bottom-16 z-30 border-t border-line/15 bg-surface/98 p-3 shadow-[0_-4px_18px_rgba(59,36,22,.10)] md:bottom-0 xl:hidden"><div className="app-shell flex items-center justify-between gap-3"><div><p className="text-sm text-ink/75">{itemCount} item{itemCount === 1 ? "" : "s"}</p><p className="text-lg font-bold text-ink">{formatCurrency(subtotal)}</p></div><Link href="/checkout" className="primary-action min-h-12 flex-1 sm:flex-none">View cart</Link><button type="button" onClick={clearCart} className="secondary-action min-h-12 px-3 sm:px-5">Clear</button></div></div> : null}
    </main>
  );
}
