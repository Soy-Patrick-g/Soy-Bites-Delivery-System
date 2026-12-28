import type { FulfillmentType, OrderStatus } from "@/lib/types";

const labels: Record<OrderStatus, string> = {
  RECEIVED: "Received",
  PREPARING: "Preparing",
  OUT_FOR_DELIVERY: "Out for delivery",
  DELIVERED: "Delivered",
  READY_FOR_PICKUP: "Ready for pickup",
  PICKED_UP: "Picked up"
};

export function StatusTimeline({ current, fulfillmentType }: { current: OrderStatus; fulfillmentType: FulfillmentType }) {
  const statuses: OrderStatus[] = fulfillmentType === "PICKUP"
    ? ["RECEIVED", "PREPARING", "READY_FOR_PICKUP", "PICKED_UP"]
    : ["RECEIVED", "PREPARING", "OUT_FOR_DELIVERY", "DELIVERED"];
  const activeIndex = statuses.indexOf(current);

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {statuses.map((status, index) => {
        const active = index <= activeIndex;
        return (
          <div
            key={status}
            className={`rounded-3xl border p-4 ${active ? "border-ember bg-ember text-white" : "border-ink/10 bg-white text-ink/55"}`}
          >
            <div className="mb-3 text-xs font-semibold uppercase tracking-[0.18em]">
              Step {index + 1}
            </div>
            <div className="text-lg font-semibold">{labels[status]}</div>
          </div>
        );
      })}
    </div>
  );
}

