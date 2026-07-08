import type { Metadata } from "next";
import "./globals.css";
import { CartProvider } from "@/components/cart-provider";

export const metadata: Metadata = {
  title: "WILDPATH Outdoor Gear",
  description:
    "Premium camping, hiking, and trail gear for weekends that turn into stories.",
  metadataBase: new URL("https://wildpath.example"),
  openGraph: {
    title: "WILDPATH Outdoor Gear",
    description:
      "Trail-ready camping, hiking, and outdoor gear built for better weekends.",
    images: ["/images/hero-camp.png"]
  }
};

export default function RootLayout({
  children
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  );
}
