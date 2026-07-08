import { SiteHeader } from "@/components/site-header";
import { CartDrawer } from "@/components/cart-drawer";

const policies = [
  {
    id: "privacy",
    title: "Privacy Policy",
    body: [
      "WILDPATH collects account, order, payment, device, and preference information only as needed to operate the storefront, fulfill orders, prevent fraud, provide support, and improve shopping experiences.",
      "Customers may request access, correction, deletion, opt-out of sale or sharing where applicable, and limit certain uses of sensitive personal information. Regional privacy rights are honored for California, US state privacy laws, the EEA, UK, and similar jurisdictions.",
      "We do not sell customer data for money. Advertising and analytics partners may receive limited identifiers only when permitted by consent and applicable law."
    ]
  },
  {
    id: "cookie-policy",
    title: "Cookie Policy",
    body: [
      "Essential cookies support cart, security, region, and accessibility preferences. Analytics, personalization, and advertising cookies are used only where allowed and can be managed from the cookie notice.",
      "Browser controls may also block or delete cookies. Some site functions, including cart persistence, may not work without essential storage."
    ]
  },
  {
    id: "shipping",
    title: "Shipping Policy",
    body: [
      "Orders ship from US fulfillment partners. Free standard shipping applies to eligible US orders of $75 or more before taxes and duties.",
      "Estimated delivery windows are shown before purchase. If an item cannot ship within the promised timeframe, we will notify you and provide the legally required cancellation and refund options."
    ]
  },
  {
    id: "returns",
    title: "Returns & Refunds",
    body: [
      "Unused gear may be returned within 60 days with original tags and packaging. Final sale, hygiene, and customized items are excluded unless defective or required by law.",
      "Refunds return to the original payment method after inspection. Return shipping fees are disclosed before the return is confirmed."
    ]
  },
  {
    id: "reviews",
    title: "Review Authenticity",
    body: [
      "Reviews must reflect genuine customer experiences. We do not buy fake reviews, suppress negative reviews because they are negative, or display endorsements without material disclosures.",
      "Incentivized reviews, field-test samples, or affiliate relationships must be clearly labeled."
    ]
  },
  {
    id: "terms",
    title: "Terms of Service",
    body: [
      "The site is provided for browsing and purchasing outdoor gear. Product information, pricing, availability, and promotions may change, but confirmed orders are handled according to the terms presented at checkout.",
      "Do not misuse the site, attempt unauthorized access, scrape personal information, or interfere with checkout, reviews, or security features."
    ]
  },
  {
    id: "accessibility",
    title: "Accessibility",
    body: [
      "WILDPATH aims to provide a usable storefront for all customers, including keyboard navigation, visible focus states, meaningful alt text, readable contrast, and reduced-motion support.",
      "If you experience a barrier, contact support with the page, device, browser, and assistive technology used so we can investigate quickly."
    ]
  },
  {
    id: "warranty",
    title: "Warranty",
    body: [
      "Manufacturer warranties vary by product. WILDPATH helps route eligible warranty questions to the correct partner and supports defective-on-arrival claims according to consumer protection rules.",
      "Normal wear, misuse, unauthorized modifications, and cosmetic damage from trail use may not be covered."
    ]
  }
];

export default function PoliciesPage() {
  return (
    <main className="page-shell">
      <SiteHeader solid />
      <section className="policy-page">
        <div className="container policy-layout">
          <aside className="policy-nav" aria-label="Policy sections">
            {policies.map((policy) => (
              <a href={`#${policy.id}`} key={policy.id}>
                {policy.title}
              </a>
            ))}
          </aside>
          <div>
            <h1 className="section-heading">Store Policies</h1>
            <p className="muted">
              Effective July 7, 2026. These pages are drafted as strict static
              storefront disclosures and should be reviewed before launch.
            </p>
            {policies.map((policy) => (
              <section className="policy-card" id={policy.id} key={policy.id}>
                <h2>{policy.title}</h2>
                {policy.body.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </section>
            ))}
          </div>
        </div>
      </section>
      <CartDrawer />
    </main>
  );
}
