"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Avatar } from "@/components/Avatar";
import { useAuth } from "@/components/AuthProvider";
import { LocationMap } from "@/components/LocationMap";
import type { MapRouteLine, MapStop } from "@/components/LocationMap";
import { RouteLoader } from "@/components/RouteLoader";
import { StatusBadge } from "@/components/StatusBadge";
import { useSlowLoadNotice } from "@/hooks/useSlowLoadNotice";
import { claimDeliveryOrder, completeDeliveryOrder, formatCurrency, getDeliveryDashboard, unclaimDeliveryOrder, updateDeliveryLocation } from "@/lib/api";
import { getDrivingRoute } from "@/lib/location";
import { formatOrderStatus, formatPaymentStatus } from "@/lib/order-display";
import { DeliveryDashboard, DeliveryLocation, Order } from "@/lib/types";

export function DeliveryDashboardClient() {
  const { isReady, session } = useAuth();
  const [dashboard, setDashboard] = useState<DeliveryDashboard | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [busyRouteKey, setBusyRouteKey] = useState<string | null>(null);
  const [riderLocation, setRiderLocation] = useState<DeliveryLocation | null>(null);
  const [routeLines, setRouteLines] = useState<MapRouteLine[]>([]);
  const [routeEtaMinutes, setRouteEtaMinutes] = useState<number | null>(null);
  const [routeDistanceKm, setRouteDistanceKm] = useState<number | null>(null);
  const [locationTrackingError, setLocationTrackingError] = useState<string | null>(null);
  const geolocationWatchIdRef = useRef<number | null>(null);
  const lastLocationSyncAtRef = useRef<number>(0);
  const showSlowLoadNotice = useSlowLoadNotice(isLoading);

  async function loadDashboard(token: string, showLoading = true) {
    try {
      if (showLoading) {
        setIsLoading(true);
      }
      setError(null);
      const data = await getDeliveryDashboard(token);
      setDashboard(data);
    } catch (nextError) {
      setError(nextError instanceof Error ? nextError.message : "Unable to load delivery dashboard");
    } finally {
      if (showLoading) {
        setIsLoading(false);
      }
    }
  }

  useEffect(() => {
    async function load() {
      if (!session || session.role !== "DELIVERY") {
        setIsLoading(false);
        return;
      }

      await loadDashboard(session.token);
    }

    if (isReady) {
      void load();
    }
  }, [isReady, session]);

  async function handleClaim(route: DeliveryRoute) {
    if (!session || !dashboard) {
      return;
    }

    try {
      setBusyRouteKey(route.key);
      setError(null);
      await claimDeliveryOrder(session.token, route.primaryOrder.id);
      await loadDashboard(session.token, false);
    } catch (nextError) {
      setError(nextError instanceof Error ? nextError.message : "Unable to claim order");
    } finally {
      setBusyRouteKey(null);
    }
  }

  async function handleComplete(route: DeliveryRoute) {
    if (!session || !dashboard) {
      return;
    }

    try {
      setBusyRouteKey(route.key);
      setError(null);
      await completeDeliveryOrder(session.token, route.primaryOrder.id);
      await loadDashboard(session.token, false);
    } catch (nextError) {
      setError(nextError instanceof Error ? nextError.message : "Unable to complete order");
    } finally {
      setBusyRouteKey(null);
    }
  }

  async function handleUnclaim(route: DeliveryRoute) {
    if (!session || !dashboard) {
      return;
    }

    try {
      setBusyRouteKey(route.key);
      setError(null);
      await unclaimDeliveryOrder(session.token, route.primaryOrder.id);
      await loadDashboard(session.token, false);
    } catch (nextError) {
      setError(nextError instanceof Error ? nextError.message : "Unable to unclaim order");
    } finally {
      setBusyRouteKey(null);
    }
  }

  const activeAssignments = dashboard?.assignedOrders.filter((order) => order.status === "OUT_FOR_DELIVERY") ?? [];
  const completedAssignments = dashboard?.assignedOrders.filter((order) => order.status === "DELIVERED") ?? [];
  const availableRoutes = groupOrdersIntoRoutes(dashboard?.availableOrders ?? []);
  const activeRoutes = groupOrdersIntoRoutes(activeAssignments);
  const completedRoutes = groupOrdersIntoRoutes(completedAssignments);
  const focusRoute = activeRoutes[0] ?? availableRoutes[0];
  const routeRestaurants = focusRoute ? buildRouteRestaurantStops(focusRoute) : [];
  const routeDeliveryPoint = focusRoute
    ? {
        id: `delivery-${focusRoute.primaryOrder.id}`,
        label: focusRoute.isGrouped ? "Combined delivery drop-off" : "Current drop-off focus",
        address: focusRoute.primaryOrder.deliveryAddress,
        latitude: focusRoute.primaryOrder.deliveryLatitude,
        longitude: focusRoute.primaryOrder.deliveryLongitude
      }
    : undefined;
  const riderPoint = riderLocation
    ? {
        id: "rider-current-position",
        label: "Live rider position",
        latitude: riderLocation.latitude,
        longitude: riderLocation.longitude
      }
    : undefined;

  useEffect(() => {
    const latitude = dashboard?.currentLatitude;
    const longitude = dashboard?.currentLongitude;

    if (latitude == null || longitude == null) {
      return;
    }

    setRiderLocation((current) => {
      if (
        current
        && Math.abs(current.latitude - latitude) < 0.00001
        && Math.abs(current.longitude - longitude) < 0.00001
      ) {
        return current;
      }

      return {
        latitude,
        longitude
      };
    });
  }, [dashboard?.currentLatitude, dashboard?.currentLongitude]);

  useEffect(() => {
    if (!session || session.role !== "DELIVERY" || !activeRoutes.length) {
      if (geolocationWatchIdRef.current !== null && "geolocation" in navigator) {
        navigator.geolocation.clearWatch(geolocationWatchIdRef.current);
      }
      geolocationWatchIdRef.current = null;
      setLocationTrackingError(null);
      return;
    }

    if (!("geolocation" in navigator)) {
      setLocationTrackingError("Live location is not supported in this browser.");
      return;
    }

    setLocationTrackingError(null);

    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        const nextLocation = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude
        };

        setRiderLocation(nextLocation);
        setLocationTrackingError(null);

        const now = Date.now();
        if (now - lastLocationSyncAtRef.current < 10000) {
          return;
        }

        lastLocationSyncAtRef.current = now;
        void updateDeliveryLocation(session.token, nextLocation).catch(() => {
          setLocationTrackingError("Live rider location could not sync to the server.");
        });
      },
      () => {
        setLocationTrackingError("Enable location access to share your live rider position.");
      },
      {
        enableHighAccuracy: true,
        maximumAge: 5000,
        timeout: 15000
      }
    );

    geolocationWatchIdRef.current = watchId;

    return () => {
      if (geolocationWatchIdRef.current !== null) {
        navigator.geolocation.clearWatch(geolocationWatchIdRef.current);
        geolocationWatchIdRef.current = null;
      }
    };
  }, [activeRoutes.length, session]);

  useEffect(() => {
    let cancelled = false;

    async function loadRoute() {
      if (!focusRoute) {
        setRouteLines([]);
        setRouteEtaMinutes(null);
        setRouteDistanceKm(null);
        return;
      }

      const deliveryPoint = {
        latitude: focusRoute.primaryOrder.deliveryLatitude,
        longitude: focusRoute.primaryOrder.deliveryLongitude
      };
      const restaurants = buildRouteRestaurantStops(focusRoute);
      const stops = [
        ...(riderLocation ? [riderLocation] : []),
        ...restaurants.map((restaurant) => ({
          latitude: restaurant.latitude,
          longitude: restaurant.longitude
        })),
        deliveryPoint
      ];

      try {
        const route = await getDrivingRoute(stops);
        if (cancelled) {
          return;
        }

        if (!route) {
          setRouteLines([]);
          setRouteEtaMinutes(null);
          setRouteDistanceKm(null);
          return;
        }

        setRouteLines([
          {
            id: `route-${focusRoute.key}`,
            points: route.points as [number, number][],
            color: "#2563eb"
          }
        ]);
        setRouteEtaMinutes(route.durationMinutes);
        setRouteDistanceKm(route.distanceKm);
      } catch {
        if (cancelled) {
          return;
        }

        setRouteLines([]);
        setRouteEtaMinutes(null);
        setRouteDistanceKm(null);
      }
    }

    void loadRoute();

    return () => {
      cancelled = true;
    };
  }, [focusRoute?.key, riderLocation?.latitude, riderLocation?.longitude]);

  if (!isReady || isLoading) {
    return (
      <Shell>
        <RouteLoader
          fullScreen={false}
          title="Preparing rider dashboard"
          message={showSlowLoadNotice
            ? "This is taking longer than usual, but the rider dashboard is still loading."
            : "Loading live routes, earnings, and delivery tools."}
        />
      </Shell>
    );
  }

  if (!session) {
    return (
      <Shell>
        <GateCard
          title="Delivery login required"
          body="Sign in as delivery personnel to claim routes and complete drop-offs."
          href={`/login?redirect=${encodeURIComponent("/delivery/dashboard")}`}
          action="Login as rider"
        />
      </Shell>
    );
  }

  if (session.role !== "DELIVERY") {
    return (
      <Shell>
        <GateCard
          title="Delivery portal only"
          body={`You are signed in as ${session.role}. Use a delivery account to access live routes.`}
          href="/delivery/register"
          action="Register as rider"
        />
      </Shell>
    );
  }

  if (error && !dashboard) {
    return (
      <Shell>
        <p className="rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-700">{error}</p>
      </Shell>
    );
  }

  if (!dashboard) {
    return (
      <Shell>
        <p className="rounded-xl bg-cream px-4 py-3 text-sm text-ink/70">
          The rider dashboard is not available right now. Please refresh and try again.
        </p>
      </Shell>
    );
  }

  const earnings = dashboard.earnings;
  const commissions = dashboard.commissions;

  return (
    <Shell>
      {error ? <p className="mb-6 rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-700">{error}</p> : null}

      <section className="grid gap-5 lg:grid-cols-[0.95fr_1.05fr]">
        <div className="rounded-xl bg-ink p-5 text-cream shadow-soft sm:p-6 lg:p-8">
          <p className="text-sm uppercase tracking-[0.18em] text-citrus">Rider profile</p>
          <div className="mt-4 flex items-center gap-4">
            <Avatar
              name={dashboard.driverName}
              src={session.profileImageUrl}
              className="h-16 w-16 border border-white/12"
            />
            <div>
              <h2 className="text-3xl font-semibold">{dashboard.driverName}</h2>
              <p className="mt-2 text-sm text-cream/65">{dashboard.driverEmail}</p>
            </div>
          </div>
          <Link href="/delivery/settings" className="mt-4 inline-flex text-sm font-semibold text-citrus">
            Edit rider profile
          </Link>

          <div className="mt-8 grid gap-4">
            <article className="rounded-xl bg-white/8 p-5">
              <p className="text-xs uppercase tracking-[0.16em] text-citrus">Available routes</p>
              <h3 className="mt-2 text-3xl font-semibold">{availableRoutes.length}</h3>
              <p className="mt-3 text-sm text-cream/68">Pickup routes that are fully ready and waiting for one rider claim.</p>
            </article>
            <article className="rounded-xl bg-white/8 p-5">
              <p className="text-xs uppercase tracking-[0.16em] text-citrus">Active drop-offs</p>
              <h3 className="mt-2 text-3xl font-semibold">{activeRoutes.length}</h3>
              <p className="mt-3 text-sm text-cream/68">Routes currently assigned to you and still on the road.</p>
            </article>
            <article className="rounded-xl bg-white/8 p-5">
              <p className="text-xs uppercase tracking-[0.16em] text-citrus">Road ETA</p>
              <h3 className="mt-2 text-3xl font-semibold">
                {routeEtaMinutes != null ? `${Math.max(1, Math.round(routeEtaMinutes))} min` : "--"}
              </h3>
              <p className="mt-3 text-sm text-cream/68">
                {routeDistanceKm != null
                  ? `${routeDistanceKm.toFixed(1)} km across all pickup stops and the customer drop-off.`
                  : "ETA appears when you have an active route and live road routing is available."}
              </p>
            </article>
          </div>

          <div className="mt-8">
            <p className="mb-3 text-xs uppercase tracking-[0.16em] text-citrus">Map view</p>
            {locationTrackingError ? (
              <p className="mb-3 rounded-xl bg-white/8 px-4 py-3 text-sm text-cream/78">{locationTrackingError}</p>
            ) : null}
            <LocationMap
              restaurants={routeRestaurants}
              deliveryPoint={routeDeliveryPoint}
              riderPoint={riderPoint}
              routeLines={routeLines}
              heightClassName="h-[280px]"
            />
          </div>
        </div>

        <div className="rounded-xl border border-white/50 bg-white/90 p-5 shadow-soft sm:p-6 lg:p-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm uppercase tracking-[0.18em] text-olive">Available routes</p>
              <h2 className="mt-2 text-3xl font-semibold text-ink">Claim ready routes and complete deliveries</h2>
            </div>
            <Link href="/delivery/register" className="text-sm font-semibold text-olive">
              Register another rider
            </Link>
          </div>

          <section className="mt-6">
            <p className="text-xs uppercase tracking-[0.16em] text-olive">Your earnings</p>
            <div className="mt-3 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
              <article className="min-w-0 rounded-xl bg-cream px-4 py-4">
                <p className="text-xs uppercase tracking-[0.14em] text-olive">Total earned</p>
                <p className="mt-2 break-words text-[clamp(1.4rem,2.2vw,2rem)] font-semibold leading-tight text-ink">{formatCurrency(earnings.totalEarnings)}</p>
              </article>
              <article className="min-w-0 rounded-xl bg-cream px-4 py-4">
                <p className="text-xs uppercase tracking-[0.14em] text-olive">Pending payout</p>
                <p className="mt-2 break-words text-[clamp(1.4rem,2.2vw,2rem)] font-semibold leading-tight text-ink">{formatCurrency(earnings.pendingEarnings)}</p>
              </article>
              <article className="min-w-0 rounded-xl bg-cream px-4 py-4">
                <p className="text-xs uppercase tracking-[0.14em] text-olive">Paid out</p>
                <p className="mt-2 break-words text-[clamp(1.4rem,2.2vw,2rem)] font-semibold leading-tight text-ink">{formatCurrency(earnings.paidEarnings)}</p>
              </article>
              <article className="min-w-0 rounded-xl bg-cream px-4 py-4">
                <p className="text-xs uppercase tracking-[0.14em] text-olive">Completed deliveries</p>
                <p className="mt-2 break-words text-[clamp(1.4rem,2.2vw,2rem)] font-semibold leading-tight text-ink">{earnings.completedDeliveries}</p>
              </article>
              <article className="min-w-0 rounded-xl bg-cream px-4 py-4">
                <p className="text-xs uppercase tracking-[0.14em] text-olive">Wallet balance</p>
                <p className="mt-2 break-words text-[clamp(1.4rem,2.2vw,2rem)] font-semibold leading-tight text-ink">{formatCurrency(dashboard.walletBalance)}</p>
              </article>
              <article className="min-w-0 rounded-xl bg-cream px-4 py-4">
                <p className="text-xs uppercase tracking-[0.14em] text-olive">Reserved balance</p>
                <p className="mt-2 break-words text-[clamp(1.4rem,2.2vw,2rem)] font-semibold leading-tight text-ink">{formatCurrency(dashboard.reservedBalance)}</p>
              </article>
              <article className="min-w-0 rounded-xl bg-cream px-4 py-4">
                <p className="text-xs uppercase tracking-[0.14em] text-olive">Available balance</p>
                <p className="mt-2 break-words text-[clamp(1.4rem,2.2vw,2rem)] font-semibold leading-tight text-ink">{formatCurrency(dashboard.availableBalance)}</p>
              </article>
              <article className="min-w-0 rounded-xl bg-cream px-4 py-4">
                <p className="text-xs uppercase tracking-[0.14em] text-olive">Withdrawn total</p>
                <p className="mt-2 break-words text-[clamp(1.4rem,2.2vw,2rem)] font-semibold leading-tight text-ink">{formatCurrency(dashboard.withdrawnTotal)}</p>
              </article>
            </div>
          </section>

          <section className="mt-6">
            <p className="text-xs uppercase tracking-[0.16em] text-olive">Ready to claim</p>
            <div className="mt-3 space-y-4">
              {availableRoutes.length ? (
                availableRoutes.map((route) => (
                  <DeliveryCard
                    key={route.key}
                    route={route}
                    busy={busyRouteKey === route.key}
                    actionLabel={route.isGrouped ? "Claim combined route" : "Claim order"}
                    onAction={() => void handleClaim(route)}
                  />
                ))
              ) : (
                <p className="rounded-xl bg-cream px-4 py-3 text-sm text-ink/65">
                  No unclaimed delivery routes right now.
                </p>
              )}
            </div>
          </section>

          <section className="mt-8">
            <p className="text-xs uppercase tracking-[0.16em] text-olive">Your assigned orders</p>
            <div className="mt-3 space-y-4">
              {activeRoutes.length ? (
                activeRoutes.map((route) => (
                  <DeliveryCard
                    key={route.key}
                    route={route}
                    busy={busyRouteKey === route.key}
                    actionLabel={
                      canCompleteRoute(route, session.email)
                        ? route.isGrouped ? "Mark route delivered" : "Mark delivered"
                        : undefined
                    }
                    onAction={
                      canCompleteRoute(route, session.email)
                        ? () => void handleComplete(route)
                        : undefined
                    }
                    secondaryActionLabel="Unclaim route"
                    onSecondaryAction={() => void handleUnclaim(route)}
                    helperText={
                      canCompleteRoute(route, session.email)
                        ? "This route is fully assigned to you and ready to complete."
                        : "This route is not fully claimed by you yet. Unclaim it first, then reclaim the full route before delivery."
                    }
                  />
                ))
              ) : (
                <p className="rounded-xl bg-cream px-4 py-3 text-sm text-ink/65">
                  You have no active deliveries at the moment.
                </p>
              )}
            </div>
          </section>

          <section className="mt-8">
            <p className="text-xs uppercase tracking-[0.16em] text-olive">Completed by you</p>
            <div className="mt-3 space-y-4">
              {completedRoutes.length ? (
                completedRoutes.map((route) => (
                  <DeliveryCard key={route.key} route={route} busy={false} actionLabel="Delivered" />
                ))
              ) : (
                <p className="rounded-xl bg-cream px-4 py-3 text-sm text-ink/65">
                  Completed deliveries will appear here after you finish them.
                </p>
              )}
            </div>
          </section>

          <section className="mt-8">
            <p className="text-xs uppercase tracking-[0.16em] text-olive">Commission history</p>
            <div className="mt-3 space-y-3">
              {commissions.length ? (
                commissions.map((commission) => (
                  <article key={commission.id} className="rounded-xl bg-cream px-4 py-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-ink">Delivery #{commission.orderId}</p>
                        <p className="mt-1 text-sm text-ink/65">
                          Recorded {new Intl.DateTimeFormat("en-GH", { dateStyle: "medium", timeStyle: "short" }).format(new Date(commission.createdAt))}
                        </p>
                      </div>
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${commission.paymentStatus === "PAID" ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}`}>
                        {commission.paymentStatus === "PAID" ? "Paid" : "Pending"}
                      </span>
                    </div>
                    <div className="mt-4 grid gap-3 sm:grid-cols-2">
                      <div className="rounded-xl bg-white px-4 py-3">
                        <p className="text-xs uppercase tracking-[0.14em] text-olive">Delivery fee</p>
                        <p className="mt-2 text-lg font-semibold text-ink">{formatCurrency(commission.deliveryFee)}</p>
                      </div>
                      <div className="rounded-xl bg-white px-4 py-3">
                        <p className="text-xs uppercase tracking-[0.14em] text-olive">Your commission</p>
                        <p className="mt-2 text-lg font-semibold text-ink">{formatCurrency(commission.commissionAmount)}</p>
                      </div>
                    </div>
                  </article>
                ))
              ) : (
                <p className="rounded-xl bg-cream px-4 py-3 text-sm text-ink/65">
                  Your completed delivery commissions will appear here after your first successful drop-off.
                </p>
              )}
            </div>
          </section>
        </div>
      </section>
    </Shell>
  );
}

function Shell({ children }: { children: ReactNode }) {
  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="mb-8">
        <p className="text-sm font-semibold uppercase tracking-[0.22em] text-olive">Delivery dashboard</p>
        <h1 className="mt-2 font-serif text-4xl text-ink sm:text-5xl">Claim routes and close out drop-offs</h1>
      </div>
      {children}
    </main>
  );
}

function GateCard(props: { title: string; body: string; href: string; action: string }) {
  return (
    <div className="rounded-xl border border-ink/10 bg-white/90 p-6 shadow-soft sm:p-8">
      <h2 className="text-2xl font-semibold text-ink">{props.title}</h2>
      <p className="mt-4 max-w-xl text-sm leading-7 text-ink/70">{props.body}</p>
      <Link href={props.href} className="mt-6 inline-flex rounded-full bg-ember px-6 py-3 text-sm font-semibold text-white">
        {props.action}
      </Link>
    </div>
  );
}

function DeliveryCard(props: {
  route: DeliveryRoute;
  busy: boolean;
  actionLabel?: string;
  onAction?: () => void;
  secondaryActionLabel?: string;
  onSecondaryAction?: () => void;
  helperText?: string;
}) {
  const order = props.route.primaryOrder;
  const totalAmount = props.route.orders.reduce((sum, current) => sum + current.total, 0);
  const totalItems = props.route.orders.reduce((sum, current) => sum + current.items.reduce((itemSum, item) => itemSum + item.quantity, 0), 0);

  return (
    <article className="rounded-xl border border-ink/10 bg-cream px-5 py-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.16em] text-olive">
            {props.route.isGrouped ? props.route.groupReference : `Order #${order.id}`}
          </p>
          <h3 className="mt-2 text-xl font-semibold text-ink">
            {props.route.isGrouped
              ? props.route.orders.length === 1
                ? "Combined checkout, single restaurant drop-off"
                : `${props.route.orders.length} restaurants, one drop-off`
              : order.restaurantName}
          </h3>
          <p className="mt-2 text-sm text-ink/68">{order.customerName}</p>
          <p className="mt-1 text-sm text-ink/68">{order.deliveryAddress}</p>
        </div>
        <div className="text-right">
          <div className="flex flex-col items-end gap-2">
            <StatusBadge tone={order.status === "DELIVERED" || order.status === "PICKED_UP" ? "success" : order.status === "OUT_FOR_DELIVERY" ? "info" : "warning"}>{formatOrderStatus(order.status)}</StatusBadge>
            <StatusBadge tone={order.paymentStatus === "PAID" ? "success" : order.paymentStatus === "FAILED" ? "error" : "warning"}>{formatPaymentStatus(order.paymentStatus)}</StatusBadge>
          </div>
          <p className="mt-2 text-lg font-semibold text-ink">{formatCurrency(totalAmount)}</p>
          <p className="mt-1 text-xs uppercase tracking-[0.14em] text-ink/55">{totalItems} items</p>
        </div>
      </div>

      {props.route.isGrouped ? (
        <div className="mt-4 flex flex-wrap gap-2 text-xs uppercase tracking-[0.14em] text-ink/55">
          {props.route.orders.map((current) => (
            <span key={current.id} className="rounded-full bg-white px-3 py-2">
              {current.restaurantName}
            </span>
          ))}
        </div>
      ) : null}

      <div className="mt-4 flex flex-wrap gap-2 text-xs uppercase tracking-[0.14em] text-ink/55">
        {props.route.orders.flatMap((current) =>
          current.items.map((item) => (
            <span key={`${current.id}-${item.id}`} className="rounded-full bg-white px-3 py-2">
              {props.route.isGrouped ? `${current.restaurantName}: ` : ""}{item.quantity}x {item.name}
            </span>
          ))
        )}
      </div>

      {props.helperText ? <p className="mt-4 text-sm text-ink/65">{props.helperText}</p> : null}

      <div className="mt-5 flex flex-wrap gap-3">
        <Link
          href={props.route.isGrouped ? `/orders/${order.id}/receipt` : `/orders/${order.id}`}
          className="rounded-full border border-ink/15 px-4 py-2 text-sm font-semibold text-ink"
        >
          {props.route.isGrouped ? "Open combined order" : "Open order"}
        </Link>
        {props.onAction && props.actionLabel ? (
          <button
            type="button"
            onClick={props.onAction}
            disabled={props.busy}
            className="rounded-full bg-ember px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
          >
            {props.busy ? "Updating..." : props.actionLabel}
          </button>
        ) : null}
        {props.onSecondaryAction && props.secondaryActionLabel ? (
          <button
            type="button"
            onClick={props.onSecondaryAction}
            disabled={props.busy}
            className="rounded-full border border-ink/15 bg-white px-4 py-2 text-sm font-semibold text-ink disabled:opacity-60"
          >
            {props.busy ? "Updating..." : props.secondaryActionLabel}
          </button>
        ) : null}
        {!props.onAction && !props.onSecondaryAction && props.actionLabel ? (
          <span className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-ink/70">{props.actionLabel}</span>
        ) : null}
      </div>
    </article>
  );
}

type DeliveryRoute = {
  key: string;
  groupReference?: string;
  isGrouped: boolean;
  primaryOrder: Order;
  orders: Order[];
};

function groupOrdersIntoRoutes(orders: Order[]) {
  const routes = new Map<string, DeliveryRoute>();

  for (const order of orders) {
    const key = order.groupReference?.trim() ? order.groupReference : `order-${order.id}`;
    const existing = routes.get(key);

    if (existing) {
      existing.orders.push(order);
      continue;
    }

    routes.set(key, {
      key,
      groupReference: order.groupReference ?? undefined,
      isGrouped: Boolean(order.groupReference?.trim()),
      primaryOrder: order,
      orders: [order]
    });
  }

  return Array.from(routes.values());
}

function buildRouteRestaurantStops(route: DeliveryRoute): MapStop[] {
  const stops = new Map<string, MapStop>();

  for (const order of route.orders) {
    const key = `${order.restaurantName}-${order.restaurantLatitude}-${order.restaurantLongitude}`;
    if (stops.has(key)) {
      continue;
    }

    stops.set(key, {
      id: key,
      label: `${order.restaurantName} pickup`,
      address: order.restaurantName,
      latitude: order.restaurantLatitude,
      longitude: order.restaurantLongitude,
      distanceKm: order.distanceKm
    });
  }

  return Array.from(stops.values());
}

function canCompleteRoute(route: DeliveryRoute, driverEmail: string) {
  return route.orders.every(
    (order) =>
      order.status === "OUT_FOR_DELIVERY"
      && order.deliveryPersonEmail?.toUpperCase() === driverEmail.toUpperCase()
  );
}
