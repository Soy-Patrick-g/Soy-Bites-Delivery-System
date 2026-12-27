import type { Metadata } from "next";
import { DM_Serif_Display, Space_Grotesk } from "next/font/google";
import type { ReactNode } from "react";
import "leaflet/dist/leaflet.css";
import "./globals.css";
import { AuthProvider } from "@/components/AuthProvider";
import { BrowseLocationProvider } from "@/components/BrowseLocationProvider";
import { CartProvider } from "@/components/CartProvider";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { ThemeProvider } from "@/components/ThemeProvider";
import { APP_NAME, APP_TAGLINE } from "@/lib/brand";

const display = DM_Serif_Display({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-display"
});

const sans = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-sans"
});

export const metadata: Metadata = {
  title: `${APP_NAME} | ${APP_TAGLINE}`,
  description: "Location-aware food ordering platform with multi-vendor discovery and live order tracking."
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning className={`${display.variable} ${sans.variable}`}>
      <body className="font-sans text-ink antialiased">
        <ThemeProvider>
          <BrowseLocationProvider>
            <AuthProvider>
              <CartProvider>
                <Header />
                {children}
                <Footer />
              </CartProvider>
            </AuthProvider>
          </BrowseLocationProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
