import type { Metadata } from "next";
import { Suspense } from "react";
import { CartDrawer } from "@/components/cart-drawer";
import { CheckoutComplete } from "@/components/checkout-complete";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = { title: "Order received | ORSC MAKEYON" };

export default function CheckoutCompletePage() {
  return (
    <>
      <SiteHeader solid />
      <main className="page-shell">
        <section className="checkout-page container">
          <Suspense fallback={<p role="status">Confirming your order.</p>}>
            <CheckoutComplete />
          </Suspense>
        </section>
      </main>
      <CartDrawer />
      <SiteFooter />
    </>
  );
}
