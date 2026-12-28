import Link from "next/link";
import { APP_NAME } from "@/lib/brand";

const footerLinks = [
  { href: "/about", label: "About" },
  { href: "/faq", label: "Help & FAQ" },
  { href: "/contact", label: "Contact" },
  { href: "/terms", label: "Terms" },
  { href: "/privacy", label: "Privacy" }
];

export function Footer() {
  return (
    <footer className="mt-16 border-t border-line/15 bg-surface text-ink">
      <div className="app-shell flex flex-col gap-6 pb-24 pt-8 sm:flex-row sm:items-center sm:justify-between sm:pb-8">
        <div>
          <p className="text-sm font-extrabold tracking-[0.13em]">{APP_NAME}</p>
          <p className="mt-1 text-base text-ink/75">Browse nearby restaurants and review delivery fees before checkout.</p>
        </div>
        <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-5 gap-y-2 text-base font-medium text-ink/80">
          {footerLinks.map(({ href, label }) => <Link key={href} href={href} className="hover:text-ember">{label}</Link>)}
        </nav>
        <p className="text-xs text-muted">© {new Date().getFullYear()} {APP_NAME}</p>
      </div>
    </footer>
  );
}
