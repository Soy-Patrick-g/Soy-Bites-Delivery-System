"use client";

import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CartLoadingSkeleton, ConnectionLostState, OrderConfirmedState, PaymentFailedState, PaymentPendingState, PaymentVerificationIssueState } from "@/components/CheckoutStateScreens";
import { useCart } from "@/components/CartProvider";
import { useSlowLoadNotice } from "@/hooks/useSlowLoadNotice";
import { verifyPayment } from "@/lib/api";
import type { Order } from "@/lib/types";

export default function CheckoutCallbackPage() {
  const searchParams = useSearchParams();
  const reference = searchParams.get("reference") ?? searchParams.get("trxref");
  const { clearCart } = useCart();
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const showSlowLoadNotice = useSlowLoadNotice(isLoading);

  const confirmPayment = useCallback(async () => {
    if (!reference) {
      setError("The payment reference is missing. Return to checkout to review your cart.");
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      setError(null);
      const verifiedOrder = await verifyPayment(reference);
      setOrder(verifiedOrder);
      if (verifiedOrder.paymentStatus === "PAID") clearCart();
    } catch (nextError) {
      setError(nextError instanceof Error ? nextError.message : "Unable to verify payment");
    } finally {
      setIsLoading(false);
    }
  }, [reference]);

  useEffect(() => {
    void confirmPayment();
  }, [confirmPayment]);

  return (
    <main className="app-shell min-h-[65vh] py-8 sm:py-12">
      <div className="mb-6 text-center">
        <p className="eyebrow">Checkout</p>
        <h1 className="mt-2 text-4xl text-ink">Payment status</h1>
      </div>
      {isLoading ? <><CartLoadingSkeleton />{showSlowLoadNotice ? <p role="status" className="mt-4 text-center text-base text-ink/75">Payment confirmation is taking longer than usual.</p> : null}</> : error ? (
        /connect|network|offline/i.test(error)
          ? <ConnectionLostState onRetry={() => void confirmPayment()} />
          : <PaymentVerificationIssueState message={error} onRetry={() => void confirmPayment()} />
      ) : order?.paymentStatus === "PAID" ? <OrderConfirmedState order={order} /> : order?.paymentStatus === "FAILED" ? <PaymentFailedState order={order} /> : order ? <PaymentPendingState order={order} onRetry={() => void confirmPayment()} /> : <PaymentFailedState message="We couldn’t confirm this payment. Return to checkout and review your cart." />}
    </main>
  );
}
