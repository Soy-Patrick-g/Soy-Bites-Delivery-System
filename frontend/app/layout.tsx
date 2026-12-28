import type { Metadata } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import "leaflet/dist/leaflet.css";
import "./globals.css";
import { AuthProvider } from "@/components/AuthProvider";
import { BrowseLocationProvider } from "@/components/BrowseLocationProvider";
import { CartProvider } from "@/components/CartProvider";
import { CustomerBottomNav } from "@/components/CustomerBottomNav";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { ThemeProvider } from "@/components/ThemeProvider";
import { APP_NAME, APP_TAGLINE } from "@/lib/brand";

const displayFont = localFont({
  src: [
    { path: "./fonts/InstrumentSans-Regular.ttf", weight: "400", style: "normal" },
    { path: "./fonts/InstrumentSans-Bold.ttf", weight: "700", style: "normal" }
  ],
  variable: "--font-display",
  display: "swap"
});

const sansFont = localFont({
  src: [
    { path: "./fonts/InstrumentSans-Regular.ttf", weight: "400", style: "normal" },
    { path: "./fonts/InstrumentSans-Bold.ttf", weight: "700", style: "normal" }
  ],
  variable: "--font-sans",
  display: "swap"
});

export const metadata: Metadata = {
  title: `${APP_NAME} | ${APP_TAGLINE}`,
  description: "Location-aware food ordering platform with multi-vendor discovery and live order tracking."
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning className={`${displayFont.variable} ${sansFont.variable}`}>
      <body className="font-sans text-ink antialiased">
        <ThemeProvider>
          <BrowseLocationProvider>
            <AuthProvider>
              <CartProvider>
                <Header />
                {children}
                <CustomerBottomNav />
                <Footer />
              </CartProvider>
            </AuthProvider>
          </BrowseLocationProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
