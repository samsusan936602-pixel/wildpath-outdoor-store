import type { Metadata } from "next";
import { CartDrawer } from "@/components/cart-drawer";
import { EmbeddedCheckoutForm } from "@/components/embedded-checkout";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = { title: "Checkout | ORSC MAKEYON" };

export default function CheckoutPage() {
  return (
    <>
      <SiteHeader solid />
      <main className="page-shell">
        <section className="checkout-page container">
          <EmbeddedCheckoutForm />
        </section>
      </main>
      <CartDrawer />
      <SiteFooter />
    </>
  );
}
