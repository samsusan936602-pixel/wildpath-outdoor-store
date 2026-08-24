import Image from "next/image";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { CartDrawer } from "@/components/cart-drawer";

export default function JournalPage() {
  return (
    <main className="page-shell">
      <SiteHeader solid />
      <article className="journal-section" style={{ paddingTop: 92 }}>
        <div className="journal-copy">
          <small>Field Notes</small>
          <h1 className="section-heading">Sunsets, Stove Meals & Good Company</h1>
          <p className="muted">
            Build a weekend kit around the three moments that matter most:
            arrival, the shared meal, and the quiet morning before the trail
            back.
          </p>
          <p className="muted">
            This static article page is ready for a CMS feed later. For now it
            establishes the editorial rhythm behind the ORSC MAKEYON brand.
          </p>
        </div>
        <div className="journal-image">
          <Image
            src="/images/hero-camp.png"
            alt="Outdoor camp at golden hour"
            width={1200}
            height={900}
            priority
          />
        </div>
      </article>
      <SiteFooter />
      <CartDrawer />
    </main>
  );
}
