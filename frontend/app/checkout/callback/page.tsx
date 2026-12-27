"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useSlowLoadNotice } from "@/hooks/useSlowLoadNotice";
import { verifyPayment } from "@/lib/api";
import { formatOrderStatus, formatPaymentStatus } from "@/lib/order-display";
import { Order } from "@/lib/types";

export default function CheckoutCallbackPage() {
  const searchParams = useSearchParams();
  const reference = searchParams.get("reference") ?? searchParams.get("trxref");
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const showSlowLoadNotice = useSlowLoadNotice(isLoading);

  useEffect(() => {
    async function confirmPayment() {
      if (!reference) {
        setError("We could not confirm your payment because the payment reference is missing.");
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        setError(null);
        const verifiedOrder = await verifyPayment(reference);
        setOrder(verifiedOrder);
      } catch (nextError) {
        setError(nextError instanceof Error ? nextError.message : "Unable to verify payment");
      } finally {
        setIsLoading(false);
      }
    }

    void confirmPayment();
  }, [reference]);

  return (
    <main className="mx-auto max-w-5xl px-6 py-14">
      <div className="rounded-[36px] bg-ink p-8 text-cream shadow-soft">
        <p className="text-sm uppercase tracking-[0.22em] text-citrus">Payment confirmation</p>
        <h1 className="mt-3 font-serif text-5xl">Confirming your payment</h1>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-cream/70">
          We are confirming your payment and updating your order details before you continue.
        </p>
      </div>

      <section className="mt-8 rounded-[32px] border border-white/50 bg-white/90 p-8 shadow-soft">
        {isLoading ? (
          <div className="space-y-3">
            <p className="text-sm text-ink/70">Verifying payment...</p>
            {showSlowLoadNotice ? (
              <p className="rounded-2xl bg-cream px-4 py-3 text-sm text-ink/70">
                This is taking longer than usual, but payment verification is still running.
              </p>
            ) : null}
          </div>
        ) : error ? (
          <>
            <p className="rounded-2xl bg-red-500/10 px-4 py-3 text-sm text-red-700">{error}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/checkout"
                className="rounded-full bg-ember px-5 py-3 text-sm font-semibold text-white"
              >
                Return to checkout
              </Link>
            </div>
          </>
        ) : order ? (
          <>
            <div className="grid gap-5 md:grid-cols-[1fr_0.8fr]">
              <div>
                <p className="text-sm uppercase tracking-[0.18em] text-olive">Payment status</p>
                <h2 className="mt-2 text-3xl font-semibold text-ink">{formatPaymentStatus(order.paymentStatus)}</h2>
                <p className="mt-4 text-sm leading-7 text-ink/68">
                  Your payment has been linked to reference {order.paymentReference}. Order #{order.id} for {order.restaurantName} is now ready to track.
                </p>
              </div>
              <div className="rounded-3xl bg-cream p-5">
                <p className="text-sm text-ink/60">Order status</p>
                <p className="mt-3 text-3xl font-semibold text-ink">{formatOrderStatus(order.status)}</p>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href={`/orders/${order.id}/receipt`}
                className="rounded-full bg-ember px-5 py-3 text-sm font-semibold text-white"
              >
                Open printable receipt
              </Link>
              <Link
                href={`/orders/${order.id}`}
                className="rounded-full border border-ink/15 px-5 py-3 text-sm font-semibold text-ink"
              >
                Track order
              </Link>
            </div>
          </>
        ) : null}
      </section>
    </main>
  );
}
