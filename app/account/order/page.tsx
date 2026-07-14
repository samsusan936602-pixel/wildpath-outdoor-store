import type { Metadata } from "next";
import { CartDrawer } from "@/components/cart-drawer";
import { OrderDetail } from "@/components/order-detail";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = { title: "Order details | ORSC MAKEYON" };

export default function OrderPage() {
  return <>
    <SiteHeader solid />
    <main className="page-shell"><OrderDetail /></main>
    <CartDrawer />
    <SiteFooter />
  </>;
}
