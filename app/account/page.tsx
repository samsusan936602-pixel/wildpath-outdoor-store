import type { Metadata } from "next";
import { AccountDashboard } from "@/components/account-dashboard";
import { CartDrawer } from "@/components/cart-drawer";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = { title: "Your account | ORSC MAKEYON" };

export default function AccountPage() {
  return <>
    <SiteHeader solid />
    <main className="page-shell"><AccountDashboard /></main>
    <CartDrawer />
    <SiteFooter />
  </>;
}
