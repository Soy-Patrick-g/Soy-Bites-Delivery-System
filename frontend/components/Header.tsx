"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Avatar } from "@/components/Avatar";
import { useAuth } from "@/components/AuthProvider";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useCart } from "@/components/CartProvider";
import { APP_NAME } from "@/lib/brand";

export function Header() {
  const { isReady, logout, session } = useAuth();
  const { itemCount, isReady: isCartReady } = useCart();
  const router = useRouter();
  const pathname = usePathname();
  const isUser = session?.role === "USER";
  const isDelivery = session?.role === "DELIVERY";
  const isRestaurant = session?.role === "RESTAURANT";
  const isAdmin = session?.role === "ADMIN";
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
    <header className="sticky top-0 z-30 border-b border-line/15 bg-surface/95 text-ink shadow-sm backdrop-blur-md">
      <div className="app-shell flex min-h-[72px] flex-wrap items-center justify-between gap-x-5 gap-y-2 py-3">
        <Link href={homeHref} className="flex shrink-0 items-center gap-2.5" aria-label={`${APP_NAME} home`}>
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-ember text-sm font-extrabold tracking-tight text-white">S</span>
          <span className="text-sm font-extrabold tracking-[0.13em] text-ink">SOY<span className="text-ember"> BITES</span></span>
        </Link>

        <nav aria-label="Main navigation" className="order-3 -mx-4 flex w-[calc(100%+2rem)] basis-full items-center gap-1 overflow-x-auto border-t border-line/10 px-4 pt-2 text-sm sm:order-none sm:mx-0 sm:w-auto sm:basis-auto sm:border-0 sm:px-0 sm:pt-0">
          {navigation.map((item) => {
            const active = item.href === "/" ? pathname === "/" : pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined}
                className={`min-h-10 shrink-0 rounded-lg px-3 py-2 font-semibold ${active ? "bg-olive/10 text-olive" : "text-ink/70 hover:bg-cream hover:text-ink"}`}>
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <ThemeToggle />
          {isReady && session ? (
            <>
              <Avatar name={session.fullName} src={session.profileImageUrl} className="hidden h-9 w-9 border border-line/15 sm:block" />
              <span className="hidden text-xs font-bold uppercase tracking-wider text-ink/60 lg:block">{session.role}</span>
              <button type="button" onClick={() => { logout(); router.push("/"); }} className="min-h-10 rounded-lg border border-line/20 px-3 text-sm font-semibold text-ink hover:bg-cream">Sign out</button>
            </>
          ) : (
            <Link href="/login" className="inline-flex min-h-10 items-center rounded-lg bg-ember px-4 text-sm font-bold text-white hover:bg-ember/90">Sign in</Link>
          )}
        </div>
      </div>
    </header>
  );
}
