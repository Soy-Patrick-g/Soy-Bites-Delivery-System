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
        const completed = index < activeIndex;
        const active = index === activeIndex;
        const tone = status === "DELIVERED" || status === "PICKED_UP" || status === "READY_FOR_PICKUP"
          ? "status-success"
          : status === "PREPARING"
            ? "status-warning"
            : "status-info";
        return (
          <div
            key={status}
            aria-current={active ? "step" : undefined}
            className={`rounded-xl border bg-white p-4 ${active ? "border-ember ring-1 ring-ember/30" : "border-ink/10"}`}
          >
            <div className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-ink/60">Step {index + 1}</div>
            <div className="flex items-center gap-2 text-base font-semibold text-ink">
              <span className={`status-badge h-8 min-h-8 w-8 justify-center rounded-full p-1 ${completed ? "status-success" : active ? tone : "border-line text-muted"}`} aria-hidden="true">
                {completed ? <CheckIcon /> : active ? <StatusIcon status={status} /> : <span>{index + 1}</span>}
              </span>
              <span>{labels[status]}</span>
            </div>
            <span className="sr-only">{completed ? "Completed" : active ? "Current status" : "Upcoming"}</span>
          </div>
        );
      })}
    </div>
  );
}

function StatusIcon({ status }: { status: OrderStatus }) {
  if (status === "PREPARING") {
    return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" className="h-4 w-4"><circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3 2"/></svg>;
  }
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4"><circle cx="12" cy="12" r="8.5"/><path d="M12 11v5m0-8h.01"/></svg>;
}

function CheckIcon() {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4"><path d="m6 12 4 4 8-8"/></svg>;
}

