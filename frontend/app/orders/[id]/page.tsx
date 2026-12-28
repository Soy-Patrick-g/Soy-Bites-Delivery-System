import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { CompletedOrderSpotlight } from "@/components/CompletedOrderSpotlight";
import Link from "next/link";
import { Avatar } from "@/components/Avatar";
import { LocationMap } from "@/components/LocationMap";
import { OrderReviewPanel } from "@/components/OrderReviewPanel";
import { StatusBadge, StatusTone } from "@/components/StatusBadge";
import { StatusTimeline } from "@/components/StatusTimeline";
import { formatCurrency, getOrder } from "@/lib/api";
import { formatPaymentStatus } from "@/lib/order-display";

type OrderPageProps = {
  params: Promise<{ id: string }>;
};

export default async function OrderPage({ params }: OrderPageProps) {
  const { id } = await params;
  const cookieStore = await cookies();
  const token = cookieStore.get("foodhub_token")?.value;

  if (!token) {
    redirect(`/login?redirect=${encodeURIComponent(`/orders/${id}`)}`);
  }

  const order = await getOrder(id, token);
  const paymentTone: StatusTone = order.paymentStatus === "PAID" ? "success" : order.paymentStatus === "FAILED" ? "error" : "warning";

  return (
    <main className="mx-auto max-w-6xl px-6 py-12">
      <div className="rounded-xl bg-ink p-8 text-cream shadow-soft">
        <p className="text-sm uppercase tracking-[0.22em] text-cream/60">Order tracking</p>
        <div className="mt-4 flex flex-wrap items-end justify-between gap-6">
          <div>
            <h1 className="text-4xl font-semibold">Order #{order.id}</h1>
            <p className="mt-3 text-cream/70">
              {order.fulfillmentType === "PICKUP" ? `Pickup at ${order.restaurantName}: ${order.deliveryAddress}` : `${order.restaurantName} to ${order.deliveryAddress}`}
            </p>
            {order.groupReference ? (
              <p className="mt-2 text-sm text-citrus">
                Part of combined checkout {order.groupReference}
              </p>
            ) : null}
          </div>
          <div className="flex flex-wrap gap-3">
            <div className="rounded-xl bg-white/8 px-5 py-4">
              <p className="text-sm text-cream/60">Payment reference</p>
              <p className="mt-2 font-medium">{order.paymentReference}</p>
            </div>
            <Link
              href={`/orders/${order.id}/receipt`}
              className="inline-flex items-center rounded-full bg-citrus px-5 py-3 text-sm font-semibold text-ink"
            >
              Combined receipt
            </Link>
            {order.payment?.authorizationUrl && order.paymentStatus !== "PAID" ? (
              <Link
                href={order.payment.authorizationUrl}
                className="inline-flex items-center rounded-full border border-white/15 px-5 py-3 text-sm font-semibold text-cream"
              >
                Continue to payment
              </Link>
            ) : null}
          </div>
        </div>
      </div>

      <section className="mt-8">
        <StatusTimeline current={order.status} fulfillmentType={order.fulfillmentType} />
      </section>

      {order.fulfillmentType === "DELIVERY" ? <section className="mt-8 rounded-xl border border-white/50 bg-white/90 p-5 shadow-soft sm:p-6">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm uppercase tracking-[0.18em] text-olive">Delivery map</p>
            <h2 className="mt-2 text-2xl font-semibold text-ink">Restaurant to drop-off route</h2>
          </div>
          <p className="max-w-md text-sm leading-6 text-ink/65">
            This line uses the stored restaurant and delivery coordinates behind the current distance calculation.
          </p>
        </div>
        <LocationMap
          restaurants={[
            {
              id: `restaurant-${order.id}`,
              label: order.restaurantName,
              address: order.deliveryAddress,
              latitude: order.restaurantLatitude,
              longitude: order.restaurantLongitude,
              distanceKm: order.distanceKm
            }
          ]}
          deliveryPoint={{
            id: `delivery-${order.id}`,
            label: "Delivery destination",
            address: order.deliveryAddress,
            latitude: order.deliveryLatitude,
            longitude: order.deliveryLongitude
          }}
        />
      </section> : <section className="mt-8 rounded-xl border border-white/50 bg-white/90 p-5 shadow-soft sm:p-6"><p className="text-sm font-semibold uppercase tracking-[0.18em] text-olive">Pickup location</p><h2 className="mt-2 text-2xl font-semibold text-ink">{order.restaurantName}</h2><p className="mt-2 text-base text-ink/80">{order.deliveryAddress}</p><p className="mt-3 text-base text-ink/75">Collect this order from the restaurant when its status is Ready for pickup.</p></section>}

      <section className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="rounded-xl border border-white/50 bg-white/90 p-5 shadow-soft sm:p-6 lg:p-8">
          <h2 className="text-2xl font-semibold text-ink">Items in this order</h2>
          <div className="mt-6 space-y-4">
            {order.items.map((item) => (
              <div key={item.id} className="flex flex-col gap-3 rounded-xl bg-cream px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-semibold text-ink">{item.name}</p>
                  <p className="text-sm text-ink/65">Qty {item.quantity}</p>
                </div>
                <span className="font-semibold text-ink">{formatCurrency(item.totalPrice)}</span>
              </div>
            ))}
          </div>
        </div>

        <aside className="rounded-xl border border-ink/10 bg-white/90 p-5 shadow-soft sm:p-6 lg:p-8">
          <h2 className="text-2xl font-semibold text-ink">Order totals</h2>
          <div className="mt-6 space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-ink/65">Subtotal</span>
              <span>{formatCurrency(order.subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink/65">{order.fulfillmentType === "PICKUP" ? "Pickup fee" : "Delivery"}</span>
              <span>{formatCurrency(order.deliveryFee)}</span>
            </div>
            <div className="flex justify-between border-t border-ink/10 pt-3 text-lg font-semibold">
              <span>Total</span>
              <span>{formatCurrency(order.total)}</span>
            </div>
          </div>
          <div className="mt-6 rounded-xl bg-cream px-4 py-4 text-base text-ink/70">
            <p className="font-semibold text-ink">Payment status</p>
            <div className="mt-3"><StatusBadge tone={paymentTone}>{formatPaymentStatus(order.paymentStatus)}</StatusBadge></div>
          </div>
          <div className="mt-4 rounded-xl bg-cream px-4 py-4 text-base text-ink/70">
            <p className="font-semibold text-ink">{order.fulfillmentType === "PICKUP" ? "Pickup" : "Delivery rider"}</p>
            {order.fulfillmentType === "PICKUP" ? <p className="mt-2">Collect this order at the restaurant when its status is Ready for pickup.</p> : order.deliveryPersonName ? (
              <div className="mt-3 flex items-center gap-3">
                <Avatar name={order.deliveryPersonName} src={order.deliveryPersonProfileImageUrl} className="h-12 w-12 border border-line" />
                <div><p className="font-semibold text-ink">{order.deliveryPersonName}</p><p className="mt-1">{order.deliveryPersonVehicleType || "Vehicle details unavailable"}</p></div>
              </div>
            ) : <p className="mt-2">A rider’s photo and vehicle details will appear here after an assignment.</p>}
          </div>
          <p className="mt-6 rounded-xl bg-olive/10 px-4 py-3 text-sm text-olive">
            {order.fulfillmentType === "PICKUP" ? "This page follows your order through preparation and pickup." : "This page will update as your order moves through preparation and delivery."}
          </p>
        </aside>
      </section>

      <CompletedOrderSpotlight order={order} />

      <section className="mt-8">
        <OrderReviewPanel
          orderId={order.id}
          orderStatus={order.status}
          restaurantName={order.restaurantName}
          reviewed={order.reviewed}
        />
      </section>
    </main>
  );
}
