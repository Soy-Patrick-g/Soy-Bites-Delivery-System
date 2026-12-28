import Link from "next/link";
import type { Order } from "@/lib/types";
import { formatCurrency } from "@/lib/api";
import { formatOrderStatus } from "@/lib/order-display";
import { StatusBadge } from "@/components/StatusBadge";

export function EmptyCartState() {
  return (
    <section className="mx-auto grid max-w-5xl gap-8 rounded-xl border border-line/10 bg-white p-6 shadow-sm sm:p-10 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-center lg:p-12">
      <div>
        <svg aria-hidden="true" viewBox="0 0 72 72" fill="none" className="h-20 w-20 text-olive">
          <path d="M13 28h46l-5 31H18l-5-31Z" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
          <path d="m24 28 8-15m16 15-8-15M24 42h24M27 50h18" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        </svg>
        <h2 className="mt-6 text-3xl font-bold text-ink">Your cart is empty</h2>
        <p className="mt-3 max-w-lg text-base leading-7 text-ink/75">Your cart is waiting for food from the kitchens around you.</p>
      </div>
      <div className="rounded-xl bg-cream p-5 lg:p-6">
        <p className="text-base font-semibold text-ink">Ready when you are</p>
        <p className="mt-2 text-base leading-6 text-ink/75">Browse available kitchens and add a menu item to start your order.</p>
        <Link href="/#marketplace" className="primary-action mt-5 w-full">Browse restaurants</Link>
      </div>
    </section>
  );
}

export function CartLoadingSkeleton() {
  return (
    <section aria-label="Loading cart and checkout" aria-busy="true" className="mx-auto max-w-6xl space-y-5">
      <p role="status" aria-live="polite" className="text-base font-semibold text-ink">Loading your cart…</p>
      <span className="sr-only">Cart and checkout details are loading.</span>
      {[0, 1].map((group) => (
        <div key={group} className="surface-panel p-4 sm:p-5">
          <div className="h-5 w-40 rounded-md bg-cream" />
          <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[0, 1, 2, 3].map((item) => <div key={item} className="flex gap-3 rounded-xl bg-cream/70 p-3"><div className="h-20 w-20 shrink-0 rounded-xl bg-cream" /><div className="flex-1 space-y-3 py-1"><div className="h-4 w-4/5 rounded bg-cream" /><div className="h-4 w-2/5 rounded bg-cream" /><div className="h-10 w-28 rounded-lg bg-cream" /></div></div>)}
          </div>
        </div>
      ))}
      <div className="surface-panel space-y-4 p-5">
        {["fulfillment", "name", "phone", "location", "payment", "total"].map((field) => <div key={field} className="h-12 rounded-xl bg-cream" />)}
      </div>
    </section>
  );
}

export function ConnectionLostState({ onRetry }: { onRetry: () => void }) {
  return (
    <section className="mx-auto grid max-w-5xl gap-8 rounded-xl border border-line/10 bg-white p-6 shadow-sm sm:p-10 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-center lg:p-12">
      <div>
        <svg aria-hidden="true" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="h-16 w-16 text-olive"><path d="M8 18a24 24 0 0 1 32 0M14 25a15 15 0 0 1 20 0M20 32a6 6 0 0 1 8 0M7 7l34 34" /></svg>
        <h2 className="mt-5 text-3xl font-bold text-ink">You’re offline</h2>
        <p className="mt-3 max-w-lg text-base leading-7 text-ink/80">Reconnect to load checkout and place your order.</p>
      </div>
      <div className="rounded-xl bg-cream p-5 lg:p-6">
        <p className="text-base font-semibold text-ink">Your cart stays saved</p>
        <p className="mt-2 text-base leading-6 text-ink/75">Try again once your connection is back, or continue browsing.</p>
        <button type="button" onClick={onRetry} className="primary-action mt-5 w-full">Try again</button>
        <Link href="/#marketplace" className="mt-2 inline-flex min-h-12 w-full items-center justify-center text-base font-semibold text-ink underline decoration-ink/30 underline-offset-4">Back to browsing</Link>
      </div>
    </section>
  );
}

export function PaymentFailedState({ order, message }: { order?: Order | null; message?: string }) {
  return (
    <section className="mx-auto grid max-w-5xl gap-8 rounded-xl border border-line/10 bg-white p-6 shadow-sm sm:p-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-center lg:p-10">
      <div>
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-800" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-7 w-7"><path d="M12 8v4m0 4h.01M10.3 3.9 2.9 17a2 2 0 0 0 1.7 3h14.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" /></svg></div>
        <p className="mt-5 text-sm font-bold uppercase tracking-[0.14em] text-red-800">Payment failed</p>
        <h2 className="mt-2 text-3xl font-bold text-ink">Payment didn’t go through</h2>
        <p className="mt-3 max-w-xl text-base leading-7 text-ink/80">{message ?? "Your payment was not completed. Check your payment details or try again."}</p>
        <p className="mt-4 text-base leading-6 text-ink/75">Your cart is still available to edit.</p>
      </div>
      <div className="rounded-xl bg-cream p-5 lg:p-6">
        {order ? <div className="mb-5 rounded-xl border border-line/10 bg-white p-4"><p className="text-base text-ink/75">Order #{order.id} · {order.restaurantName}</p><p className="mt-1 text-xl font-bold text-ink">{formatCurrency(order.total)}</p></div> : null}
        <div className="grid gap-2">
          {order?.payment?.authorizationUrl ? <a href={order.payment.authorizationUrl} className="primary-action w-full">Try payment again</a> : <Link href="/checkout" className="primary-action w-full">Return to checkout</Link>}
          {order ? <Link href={`/orders/${order.id}`} className="secondary-action w-full">View order</Link> : <Link href="/checkout" className="secondary-action w-full">Return to cart</Link>}
        </div>
      </div>
    </section>
  );
}

export function PaymentPendingState({ order, onRetry }: { order: Order; onRetry: () => void }) {
  return (
    <section className="mx-auto grid max-w-5xl gap-8 rounded-xl border border-line/10 bg-white p-6 shadow-sm sm:p-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-center lg:p-10">
      <div><StatusBadge tone="warning">Payment pending</StatusBadge><h2 className="mt-3 text-3xl font-bold text-ink">We’re still checking</h2><p className="mt-3 max-w-xl text-base leading-7 text-ink/80">Payment has not been confirmed yet. Check again before placing another order.</p></div>
      <div className="rounded-xl bg-cream p-5 lg:p-6"><div className="rounded-xl border border-line/10 bg-white p-4"><p className="text-base text-ink/75">Order #{order.id} · {order.restaurantName}</p><p className="mt-1 text-xl font-bold text-ink">{formatCurrency(order.total)}</p></div><div className="mt-5 grid gap-2"><button type="button" onClick={onRetry} className="primary-action w-full">Check payment again</button><Link href={`/orders/${order.id}`} className="secondary-action w-full">View order</Link></div></div>
    </section>
  );
}

export function PaymentVerificationIssueState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <section className="mx-auto max-w-xl rounded-xl border border-line/10 bg-white p-6 shadow-sm sm:p-8">
      <StatusBadge tone="warning">Payment confirmation pending</StatusBadge>
      <h2 className="mt-3 text-3xl font-bold text-ink">We couldn’t confirm payment</h2>
      <p className="mt-3 text-base leading-7 text-ink/80">{message}</p>
      <div className="mt-6 grid gap-2"><button type="button" onClick={onRetry} className="primary-action w-full">Check again</button><Link href="/checkout" className="secondary-action w-full">Return to cart</Link></div>
    </section>
  );
}

export function OrderConfirmedState({ order }: { order: Order }) {
  return (
    <section className="mx-auto grid max-w-5xl gap-8 rounded-xl border border-line/10 bg-white p-6 shadow-sm sm:p-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-center lg:p-10">
      <div>
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-olive/10 text-olive" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-7 w-7"><path d="m5 12 4 4L19 6" /></svg></div>
        <p className="mt-5 text-sm font-bold uppercase tracking-[0.14em] text-olive">Order confirmed</p>
        <h2 className="mt-2 text-3xl font-bold text-ink">Thanks, {order.customerName.split(" ")[0]}.</h2>
        <p className="mt-3 max-w-xl text-base leading-7 text-ink/80">{order.fulfillmentType === "PICKUP" ? `${order.restaurantName} is preparing your order for pickup.` : `${order.restaurantName} is preparing your order for delivery.`}</p>
      </div>
      <div className="rounded-xl bg-cream p-5 lg:p-6">
        <p className="text-base text-ink/75">Order #{order.id}</p>
        <div className="mt-2"><StatusBadge tone={order.status === "DELIVERED" || order.status === "PICKED_UP" ? "success" : order.status === "OUT_FOR_DELIVERY" || order.status === "READY_FOR_PICKUP" ? "info" : "warning"}>{formatOrderStatus(order.status)}</StatusBadge></div>
        <p className="mt-1 text-2xl font-bold text-ink">{formatCurrency(order.total)}</p>
        <p className="mt-3 text-base leading-6 text-ink/80">{order.fulfillmentType === "PICKUP" ? `Pickup at ${order.deliveryAddress}` : `Deliver to ${order.deliveryAddress}`}</p>
        <div className="mt-5 grid gap-2">
          <Link href={`/orders/${order.id}`} className="primary-action w-full">Track order</Link>
          <Link href={`/orders/${order.id}/receipt`} className="secondary-action w-full">View receipt</Link>
        </div>
      </div>
    </section>
  );
}
