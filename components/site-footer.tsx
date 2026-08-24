import { PaymentNetworkMarks } from "@/components/payment-network-marks";

const shopLinks = [
  ["New Arrivals", "/collections/?category=New%20Arrivals"],
  ["Tents & Shelters", "/collections/?category=Tents%20%26%20Shelters"],
  ["Packs & Bags", "/collections/?category=Packs%20%26%20Bags"],
  ["Camp Kitchen", "/collections/?category=Camp%20Kitchen"],
  ["Lighting", "/collections/?category=Lighting"],
  ["Coolers", "/collections/?category=Coolers"],
  ["Hike & Explore", "/collections/?category=Hike%20%26%20Explore"]
] as const;

const exploreLinks = [
  ["Journal", "/journal/"],
  ["Buying Guides", "/journal/"]
] as const;

const policyLinks = [
  ["Privacy", "/policies/privacy/"],
  ["Terms", "/policies/terms/"],
  ["Shipping", "/policies/shipping/"],
  ["Returns & Refunds", "/policies/returns-refunds/"],
  ["Customer Service", "/customer-service/"],
  ["Accessibility", "/policies/accessibility/"],
  ["Product Information", "/policies/product-information/"]
] as const;

const FooterLinks = ({ links }: { links: readonly (readonly [string, string])[] }) =>
  links.map(([label, href]) => (
    <a href={href} key={label}>
      {label}
    </a>
  ));

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand-block">
            <div className="footer-wordmark">ORSC MAKEYON</div>
            <p className="footer-tagline">Equipment for the long way outside.</p>
            <span className="footer-rule" aria-hidden="true" />
            <p className="footer-manifesto">
              Thoughtful gear built for durability, simplicity, and every mile
              in between.
            </p>
            <p className="footer-location">Denver, Colorado</p>
          </div>
          <nav className="footer-column" aria-label="Shop">
            <h2>Shop</h2>
            <FooterLinks links={shopLinks} />
          </nav>
          <nav className="footer-column" aria-label="Explore">
            <h2>Explore</h2>
            <FooterLinks links={exploreLinks} />
          </nav>
          <nav className="footer-column" aria-label="Policies and support">
            <h2>Policies &amp; Support</h2>
            <FooterLinks links={policyLinks} />
          </nav>
        </div>
        <div className="footer-commerce">
          <PaymentNetworkMarks />
          {/* Static export requires a document navigation on generic file hosts. */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a className="privacy-choice" href="/policies/privacy/">
            Privacy choices
          </a>
        </div>
        <div className="footer-bottom">
          <span>© 2026 ORSC MAKEYON. All rights reserved.</span>
        </div>
      </div>
    </footer>
  );
}
