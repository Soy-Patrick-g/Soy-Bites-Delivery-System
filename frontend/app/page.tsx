"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { useBrowseLocation } from "@/components/BrowseLocationProvider";
import { useCart } from "@/components/CartProvider";
import { LocationPicker } from "@/components/LocationPicker";
import { LocationMap } from "@/components/LocationMap";
import { RestaurantCard } from "@/components/RestaurantCard";
import { useSlowLoadNotice } from "@/hooks/useSlowLoadNotice";
import { formatCurrency, getRestaurants } from "@/lib/api";
import type { RestaurantSummary } from "@/lib/types";

export default function HomePage() {
  const { location, isReady: locationReady, isLocating, error: locationError, setLocation, useCurrentLocation, clearError } = useBrowseLocation();
  const { itemCount, subtotal, items, isReady: cartReady, clearCart } = useCart();
  const [restaurants, setRestaurants] = useState<RestaurantSummary[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showPicker, setShowPicker] = useState(false);
  const [selectedCuisine, setSelectedCuisine] = useState("All");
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
  const visibleRestaurants = selectedCuisine === "All" ? restaurants : restaurants.filter((restaurant) => restaurant.cuisine === selectedCuisine);

  return (
    <main className="pb-28">
      <section className="app-shell pt-5 sm:pt-8">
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

      <section aria-label="Restaurant cuisine filters" className="app-shell mt-5 flex gap-2 overflow-x-auto pb-1">
        {["All", ...cuisines].map((cuisine) => <button key={cuisine} type="button" aria-pressed={selectedCuisine === cuisine} onClick={() => setSelectedCuisine(cuisine)} className={`min-h-12 shrink-0 rounded-full border px-5 text-base font-semibold ${selectedCuisine === cuisine ? "border-ember bg-ember text-white" : "border-line/15 bg-white text-ink hover:bg-cream"}`}>{cuisine === "All" ? "All kitchens" : cuisine}</button>)}
        <a href="#coverage-map" className="inline-flex min-h-12 shrink-0 items-center rounded-full border border-line/15 bg-white px-5 text-base font-semibold text-ink hover:bg-cream">Map</a>
        <Link href="/checkout" className="inline-flex min-h-12 shrink-0 items-center rounded-full border border-line/15 bg-white px-5 text-base font-semibold text-ink hover:bg-cream">Cart{cartReady ? ` · ${itemCount}` : ""}</Link>
      </section>

      {cartReady && itemCount > 0 ? <details className="app-shell mt-3"><summary className="min-h-12 cursor-pointer rounded-xl border border-line/10 bg-white px-4 py-3 text-base font-semibold text-ink">Cart items · {itemCount}</summary><ul className="mt-2 grid gap-2 sm:grid-cols-2">{items.slice(0, 6).map((item) => <li key={item.menuItemId} className="rounded-xl bg-cream px-4 py-3 text-base text-ink">{item.quantity} × {item.itemName} · {item.restaurantName}</li>)}</ul></details> : null}

      <section id="marketplace" className="app-shell scroll-mt-24 pt-8 sm:pt-12">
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

        <div id="coverage-map" className="scroll-mt-24">
          {isLoading ? <div className="surface-panel p-5 text-base text-ink/75">Loading nearby restaurants…{showSlowLoadNotice ? <p className="mt-2">Still waiting for the restaurant list.</p> : null}</div> : error ? <div role="alert" className="surface-panel p-5 text-base text-red-800">{error}</div> : (
            <>
              {visibleRestaurants.length ? <div className="grid gap-4 sm:grid-cols-2">{visibleRestaurants.map((restaurant) => <RestaurantCard key={restaurant.id} restaurant={restaurant} />)}</div> : <div className="surface-panel p-5 text-base text-ink/75">{restaurants.length ? "No kitchens match this cuisine." : "No restaurants are available for this area yet. Try another nearby location or check back soon."}</div>}
              <details className="surface-panel mt-5 overflow-hidden">
                <summary className="min-h-14 cursor-pointer px-5 py-4 text-base font-semibold text-ink focus-visible:outline-offset-[-3px]">View nearby kitchens on the map</summary>
                <div className="px-4 pb-4"><LocationMap restaurants={restaurants.map((restaurant) => ({ id: String(restaurant.id), label: restaurant.name, address: restaurant.address, latitude: restaurant.latitude, longitude: restaurant.longitude, distanceKm: restaurant.distanceKm, estimatedDeliveryFee: restaurant.estimatedDeliveryFee }))} deliveryPoint={{ id: "browse-location", label: "Your selected location", address: location.address, latitude: location.latitude, longitude: location.longitude }} /></div>
              </details>
            </>
          )}
        </div>
      </section>

      <section className="app-shell pt-12 sm:pt-16">
        <p className="eyebrow">How ordering works</p>
        <h2 className="mt-2 text-3xl text-ink">Three quick steps</h2>
        <ol className="mt-5 grid gap-3 sm:grid-cols-3">
          {["Choose food", "Add it to your cart", "Review and checkout"].map((step, index) => <li key={step} className="rounded-xl border border-line/10 bg-white p-4 text-base font-semibold text-ink"><span className="mr-3 inline-grid h-8 w-8 place-items-center rounded-full bg-citrus text-ink">{index + 1}</span>{step}</li>)}
        </ol>
      </section>

      {cartReady && itemCount > 0 ? <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line/15 bg-surface/98 p-3 shadow-[0_-4px_18px_rgba(59,36,22,.10)]"><div className="app-shell flex items-center justify-between gap-3"><div><p className="text-sm text-ink/75">{itemCount} item{itemCount === 1 ? "" : "s"}</p><p className="text-lg font-bold text-ink">{formatCurrency(subtotal)}</p></div><Link href="/checkout" className="primary-action min-h-12 flex-1 sm:flex-none">View cart</Link><button type="button" onClick={clearCart} className="secondary-action min-h-12 px-3 sm:px-5">Clear</button></div></div> : null}
    </main>
  );
}
