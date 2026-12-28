"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import { useCart } from "@/components/CartProvider";

const tabs = [
  { href: "/", label: "Discover", icon: "discover" },
  { href: "/checkout", label: "Cart", icon: "cart" },
  { href: "/dashboard", label: "Orders", icon: "orders" },
  { href: "/settings", label: "Account", icon: "account" }
] as const;

export function CustomerBottomNav() {
  const { isReady, session } = useAuth();
  const { itemCount, isReady: isCartReady } = useCart();
  const pathname = usePathname();

  if (!isReady || (session && session.role !== "USER")) return null;

  return (
    <nav aria-label="Customer navigation" className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_18px_rgba(13,13,13,.08)] md:hidden">
      <div className="mx-auto grid min-h-16 max-w-lg grid-cols-4">
        {tabs.map((tab) => {
          const active = tab.href === "/"
            ? pathname === "/"
            : tab.href === "/checkout"
              ? pathname === "/checkout" || pathname.startsWith("/checkout/")
              : tab.href === "/dashboard"
                ? pathname === "/dashboard" || pathname.startsWith("/orders/")
                : ["/settings", "/login", "/register", "/forgot-password", "/reset-password"].some((route) => pathname === route || pathname.startsWith(`${route}/`));
          const href = tab.href === "/settings" && !session ? "/login?redirect=%2Fsettings" : tab.href;

          return (
            <Link key={tab.href} href={href} aria-current={active ? "page" : undefined} className={`relative flex min-h-16 flex-col items-center justify-center gap-1 px-1 text-base ${active ? "font-bold text-ink" : "font-medium text-muted hover:text-ink"}`}>
              {active ? <span aria-hidden="true" className="absolute inset-x-5 top-0 h-1 rounded-b-full bg-ember" /> : null}
              <span className={active ? "text-ember" : "text-current"}>
                <TabIcon kind={tab.icon} />
              </span>
              <span>{tab.label}{tab.icon === "cart" && isCartReady && itemCount > 0 ? ` · ${itemCount}` : ""}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

function TabIcon({ kind }: { kind: (typeof tabs)[number]["icon"] }) {
  const common = { "aria-hidden": true as const, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, className: "h-5 w-5" };
  if (kind === "discover") return <svg {...common}><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.5 4.5M10.8 7.7v6.2M7.7 10.8h6.2"/></svg>;
  if (kind === "cart") return <svg {...common}><path d="M3 4h2l2.2 10.2a2 2 0 0 0 2 1.6h7.6a2 2 0 0 0 1.9-1.4L20 8H6"/><circle cx="10" cy="20" r="1"/><circle cx="18" cy="20" r="1"/></svg>;
  if (kind === "orders") return <svg {...common}><path d="M6 3.5h9l3.5 3.7v13.3H6z"/><path d="M14.5 3.5v4h4M9 12h6M9 16h6"/></svg>;
  return <svg {...common}><circle cx="12" cy="8" r="3.5"/><path d="M4.5 20c.5-3.4 3.2-5.2 7.5-5.2s7 1.8 7.5 5.2"/></svg>;
}
