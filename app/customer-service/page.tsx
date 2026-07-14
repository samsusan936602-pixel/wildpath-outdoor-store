import type { Metadata } from "next";
import { CartDrawer } from "@/components/cart-drawer";
import { CustomerServiceForm } from "@/components/customer-service-form";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { SupportHistory } from "@/components/support-history";

export const metadata: Metadata = { title: "Customer Service | ORSC MAKEYON" };

export default function CustomerServicePage() {
  return <>
    <SiteHeader solid />
    <main className="page-shell">
      <div className="support-layout">
        <header><p className="eyebrow">Customer Service</p><h1>How can we help?</h1><p className="muted">Send us the details and include images if they help explain your request.</p></header>
        <CustomerServiceForm />
        <SupportHistory />
      </div>
    </main>
    <CartDrawer />
    <SiteFooter />
  </>;
}
