"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { RouteLoader } from "@/components/RouteLoader";
import { ReorderDeliveredOrderButton } from "@/components/ReorderDeliveredOrderButton";
import { StatusBadge, StatusTone } from "@/components/StatusBadge";
import { AppShell } from "@/components/layout/AppShell";
import { useSlowLoadNotice } from "@/hooks/useSlowLoadNotice";
import { formatCurrency, getCurrentUserOrderHistory } from "@/lib/api";
import { formatOrderStatus, formatPaymentStatus } from "@/lib/order-display";
import { Order } from "@/lib/types";

export function UserDashboardClient() {
  const { isReady, session } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const showSlowLoadNotice = useSlowLoadNotice(isLoading);
  const sortNewestFirst = (left: Order, right: Order) => new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime();
  const activeOrders = orders.filter((order) => order.status !== "DELIVERED" && order.status !== "PICKED_UP").sort(sortNewestFirst);
  const pastOrders = orders.filter((order) => order.status === "DELIVERED" || order.status === "PICKED_UP").sort(sortNewestFirst);

  useEffect(() => {
    async function load() {
      if (!session || session.role !== "USER") {
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        setError(null);
        const data = await getCurrentUserOrderHistory(session.token);
        setOrders(data);
      } catch (nextError) {
        setError(nextError instanceof Error ? nextError.message : "Unable to load order history");
      } finally {
        setIsLoading(false);
      }
    }

    if (isReady) {
      void load();
    }
  }, [isReady, session]);

  if (!isReady || isLoading) {
    return (
      <AppShell>
        <RouteLoader
          fullScreen={false}
          title="Preparing your dashboard"
          message={showSlowLoadNotice
            ? "This is taking longer than usual, but your dashboard is still loading."
            : "Loading your order history and account activity."}
        />
      </AppShell>
    );
  }

  if (!session) {
    return (
      <AppShell>
        <div className="mb-8">
          <p className="eyebrow">Dashboard</p>
          <h1 className="mt-2 font-serif text-4xl text-ink sm:text-5xl">Your account, orders, and next steps</h1>
        </div>
        <GateCard
          title="Login required"
          body="Sign in to see your order history, receipts, and account activity."
          href="/login?redirect=%2Fdashboard"
          action="Login"
        />
      </AppShell>
    );
  }

  if (session.role !== "USER") {
    const portalHref =
      session.role === "ADMIN"
        ? "/admin"
        : session.role === "RESTAURANT"
          ? "/restaurant/dashboard"
          : "/delivery/dashboard";
    const portalAction =
      session.role === "ADMIN"
        ? "Open admin dashboard"
        : session.role === "RESTAURANT"
          ? "Open restaurant dashboard"
          : "Open delivery dashboard";
    const portalBody =
      session.role === "ADMIN"
        ? "Admin accounts use the admin dashboard."
        : session.role === "RESTAURANT"
          ? "Restaurant accounts use the restaurant dashboard to manage orders and menus."
          : "Delivery accounts use the delivery dashboard to claim routes and complete deliveries.";

    return (
      <AppShell>
        <div className="mb-8">
          <p className="eyebrow">Dashboard</p>
          <h1 className="mt-2 font-serif text-4xl text-ink sm:text-5xl">Your account, orders, and next steps</h1>
        </div>
        <GateCard
          title="Different account type"
          body={portalBody}
          href={portalHref}
          action={portalAction}
        />
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="mb-8">
        <p className="eyebrow">Dashboard</p>
        <h1 className="mt-2 font-serif text-4xl text-ink sm:text-5xl">Your account, orders, and next steps</h1>
      </div>
      {error ? <p className="mb-6 rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-700">{error}</p> : null}

      <section className="rounded-xl border border-white/50 bg-white/90 p-5 shadow-soft sm:p-6 lg:p-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm uppercase tracking-[0.18em] text-olive">Order history</p>
            <h2 className="mt-2 text-3xl font-semibold text-ink">Everything you’ve ordered</h2>
          </div>
          <Link href="/checkout" className="text-sm font-semibold text-olive">
            Start new order
          </Link>
        </div>

        <div className="mt-6 space-y-8">
          {activeOrders.length ? <section aria-labelledby="active-orders-heading"><h3 id="active-orders-heading" className="mb-4 text-xl font-bold text-ink">Active orders</h3><div className="space-y-4">{activeOrders.map((order) => <OrderHistoryCard key={order.id} order={order} active />)}</div></section> : null}
          {pastOrders.length ? <section aria-labelledby="past-orders-heading"><h3 id="past-orders-heading" className="mb-4 text-xl font-bold text-ink">Past orders</h3><div className="space-y-4">{pastOrders.map((order) => <OrderHistoryCard key={order.id} order={order} active={false} />)}</div></section> : null}
          {!orders.length ? <div className="rounded-xl bg-cream px-4 py-5 text-base text-muted"><p>You have not placed any orders yet.</p><Link href="/" className="primary-action mt-4">Discover food nearby</Link></div> : null}
        </div>
      </section>
    </AppShell>
  );
}

function OrderHistoryCard({ order, active }: { order: Order; active: boolean }) {
  const statusTone: StatusTone = order.status === "DELIVERED" || order.status === "PICKED_UP"
    ? "success"
    : order.status === "PREPARING"
      ? "warning"
      : "info";
  const paymentTone: StatusTone = order.paymentStatus === "PAID"
    ? "success"
    : order.paymentStatus === "FAILED"
      ? "error"
      : "warning";

  return (
    <article className="rounded-xl border border-line bg-surface-soft p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-base font-semibold text-muted">Order #{order.id}</p>
          <h4 className="mt-2 text-xl font-bold text-ink">{order.restaurantName}</h4>
          {order.groupReference ? <p className="mt-1 text-base text-muted">Combined checkout {order.groupReference}</p> : null}
          <p className="mt-2 text-base text-muted">{order.fulfillmentType === "PICKUP" ? `Pickup at ${order.deliveryAddress}` : order.deliveryAddress}</p>
        </div>
        <div className="flex flex-col items-start gap-2 sm:items-end">
          <StatusBadge tone={statusTone}>{formatOrderStatus(order.status)}</StatusBadge>
          <StatusBadge tone={paymentTone}>{formatPaymentStatus(order.paymentStatus)}</StatusBadge>
          <p className="text-xl font-bold text-ink">{formatCurrency(order.total)}</p>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {order.items.map((item) => <span key={item.id} className="rounded-xl border border-line bg-surface px-3 py-2 text-base text-ink">{item.quantity} × {item.name}</span>)}
      </div>
      <div className="mt-5 flex flex-wrap gap-3">
        <Link href={`/orders/${order.id}`} className="secondary-action">{active ? "Track order" : "View order"}</Link>
        <Link href={`/orders/${order.id}/receipt`} className="secondary-action">View receipt</Link>
        {!active ? <ReorderDeliveredOrderButton order={order} /> : null}
        {!active && !order.reviewed ? <Link href={`/orders/${order.id}#review`} className="primary-action">Rate restaurant</Link> : null}
        {!active && order.reviewed ? <StatusBadge tone="success">Rated</StatusBadge> : null}
      </div>
    </article>
  );
}

function GateCard(props: { title: string; body: string; href: string; action: string }) {
  return (
    <div className="rounded-xl border border-ink/10 bg-white/90 p-6 shadow-soft sm:p-8">
      <h2 className="text-2xl font-semibold text-ink">{props.title}</h2>
      <p className="mt-4 max-w-xl text-sm leading-7 text-ink/70">{props.body}</p>
      <Link
        href={props.href}
        className="mt-6 inline-flex rounded-full bg-ember px-6 py-3 text-sm font-semibold text-white"
      >
        {props.action}
      </Link>
    </div>
  );
}
