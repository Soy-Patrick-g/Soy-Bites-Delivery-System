"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Avatar } from "@/components/Avatar";
import { useAuth } from "@/components/AuthProvider";
import { useBrowseLocation } from "@/components/BrowseLocationProvider";
import { LocationPicker } from "@/components/LocationPicker";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useCart } from "@/components/CartProvider";
import { APP_NAME } from "@/lib/brand";

export function Header() {
  const { isReady, logout, session } = useAuth();
  const { itemCount, isReady: isCartReady } = useCart();
  const { location, setLocation } = useBrowseLocation();
  const [showLocationPicker, setShowLocationPicker] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const isUser = session?.role === "USER";
  const isDelivery = session?.role === "DELIVERY";
  const isRestaurant = session?.role === "RESTAURANT";
  const isAdmin = session?.role === "ADMIN";
  const showCustomerControls = !session || isUser;
  const homeHref = isAdmin ? "/admin" : isRestaurant ? "/restaurant/dashboard" : isDelivery ? "/delivery/dashboard" : "/";
  const navigation = !isReady || !session
    ? [{ href: "/", label: "Discover" }, { href: "/about", label: "Our story" }]
    : isUser
      ? [
          { href: "/", label: "Discover" },
          { href: "/checkout", label: `Cart${isCartReady && itemCount > 0 ? ` · ${itemCount}` : ""}` },
          { href: "/dashboard", label: "Orders" },
          { href: "/settings", label: "Account" }
        ]
      : isAdmin
        ? [{ href: "/admin", label: "Overview" }]
        : isRestaurant
          ? [{ href: "/restaurant/dashboard", label: "Overview" }, { href: "/restaurant/menu", label: "Menu" }, { href: "/restaurant/withdrawals", label: "Payouts" }]
          : isDelivery
            ? [{ href: "/delivery/dashboard", label: "Routes" }, { href: "/delivery/withdrawals", label: "Payouts" }, { href: "/delivery/settings", label: "Account" }]
            : [];

  return (
    <header className="sticky top-0 z-30 border-b border-line/15 bg-surface text-ink shadow-sm">
      <div className="app-shell flex min-h-16 flex-wrap items-center justify-between gap-x-4 gap-y-1 py-2">
        <Link href={homeHref} className="flex shrink-0 items-center gap-2.5" aria-label={`${APP_NAME} home`}>
          <Image src="/images/soy-bites-cloche.png" alt="" width={44} height={44} priority className="h-11 w-11 object-contain" />
          <span className="hidden text-base font-extrabold tracking-[0.04em] text-ink md:block"><span>Soy</span><span className="text-ember"> Bites</span></span>
        </Link>

        {showCustomerControls ? (
          <button type="button" onClick={() => setShowLocationPicker(true)} aria-label={`Change delivery location, currently ${location.address}`} className="order-3 flex min-h-12 w-full items-center gap-2 rounded-xl border border-line px-3 py-2 text-left text-base text-ink hover:bg-cream md:order-none md:w-auto md:max-w-[280px]">
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5 shrink-0 text-ember"><path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.3"/></svg>
            <span className="min-w-0"><span className="block text-xs text-muted">Deliver to</span><span className="block truncate font-semibold">{location.address}</span></span>
            <span aria-hidden="true" className="ml-auto">⌄</span>
          </button>
        ) : null}

        <nav aria-label="Main navigation" className={`${showCustomerControls ? "hidden md:flex" : "flex order-3 -mx-4 w-[calc(100%+2rem)] basis-full border-t border-line/10 px-4 pt-1 sm:order-none sm:mx-0 sm:w-auto sm:basis-auto sm:border-0 sm:px-0 sm:pt-0"} items-center gap-1 overflow-x-auto text-base`}>
          {navigation.map((item) => {
            const active = item.href === "/" ? pathname === "/" : pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined}
                className={`min-h-12 shrink-0 rounded-lg px-3 py-2 font-semibold ${active ? "bg-olive/10 text-olive" : "text-ink/80 hover:bg-cream hover:text-ink"}`}>
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          {showCustomerControls ? <Link href="/checkout" aria-label={`Cart${isCartReady ? `, ${itemCount} items` : ""}`} className="relative inline-flex h-12 w-12 items-center justify-center rounded-xl border border-line/15 text-ink hover:bg-cream">
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6"><path d="M3 4h2l2.2 10.2a2 2 0 0 0 2 1.6h7.6a2 2 0 0 0 1.9-1.4L20 8H6"/><circle cx="10" cy="20" r="1"/><circle cx="18" cy="20" r="1"/></svg>
            {isCartReady && itemCount > 0 ? <span className="absolute -right-1 -top-1 grid h-6 min-w-6 place-items-center rounded-full bg-citrus px-1 text-xs font-bold text-ink">{itemCount}</span> : null}
          </Link> : null}
          <ThemeToggle />
          {isReady && session ? (
            <>
              <Avatar name={session.fullName} src={session.profileImageUrl} className="hidden h-9 w-9 border border-line/15 sm:block" />
              <span className="hidden text-xs font-bold uppercase tracking-wider text-ink/60 lg:block">{session.role}</span>
              <button type="button" onClick={() => { logout(); router.push("/"); }} className="min-h-12 rounded-lg border border-line/20 px-3 text-base font-semibold text-ink hover:bg-cream">Sign out</button>
            </>
          ) : (
            <Link href="/login" className="inline-flex min-h-12 items-center rounded-lg bg-ember px-4 text-base font-bold text-white hover:bg-ember/90">Sign in</Link>
          )}
        </div>
      </div>
      {showLocationPicker ? (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/70 p-3 pt-6 sm:p-8" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowLocationPicker(false); }}>
          <section role="dialog" aria-modal="true" aria-labelledby="delivery-location-title" className="w-full max-w-5xl rounded-xl border border-line bg-surface p-3 shadow-soft sm:p-5">
            <div className="mb-3 flex items-center justify-between gap-3"><h2 id="delivery-location-title" className="text-2xl font-bold text-ink">Choose delivery location</h2><button type="button" onClick={() => setShowLocationPicker(false)} className="secondary-action px-4">Close</button></div>
            <LocationPicker title="Delivery location" description="Search or select your delivery point on the map." value={location} onChange={(next) => { setLocation(next); setShowLocationPicker(false); }} heightClassName="h-[45vh] min-h-[280px]" />
          </section>
        </div>
      ) : null}
    </header>
  );
}
