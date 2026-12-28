import type { ReactNode } from "react";

export type StatusTone = "success" | "warning" | "error" | "info" | "neutral";

export function StatusBadge({ children, tone = "neutral" }: { children: ReactNode; tone?: StatusTone }) {
  const className = tone === "success"
    ? "status-success"
    : tone === "warning"
      ? "status-warning"
      : tone === "error"
        ? "status-error"
        : tone === "info"
          ? "status-info"
          : "border-line bg-surface-soft text-muted";

  return <span className={`status-badge ${className}`}><BadgeIcon tone={tone} />{children}</span>;
}

function BadgeIcon({ tone }: { tone: StatusTone }) {
  if (tone === "success") return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4"><circle cx="12" cy="12" r="8.5"/><path d="m8 12.2 2.6 2.6 5.4-5.4"/></svg>;
  if (tone === "warning") return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4"><circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3 2"/></svg>;
  if (tone === "error") return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4"><circle cx="12" cy="12" r="8.5"/><path d="m9 9 6 6m0-6-6 6"/></svg>;
  if (tone === "info") return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" className="h-4 w-4"><circle cx="12" cy="12" r="8.5"/><path d="M12 11v5m0-8h.01"/></svg>;
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" className="h-4 w-4"><circle cx="12" cy="12" r="8.5"/><path d="M12 11v5m0-8h.01"/></svg>;
}
