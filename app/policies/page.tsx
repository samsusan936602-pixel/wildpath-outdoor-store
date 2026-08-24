import { CartDrawer } from "@/components/cart-drawer";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { policySections } from "./policy-content";

export default function PoliciesPage() {
  return (
    <main className="page-shell">
      <SiteHeader solid />
      <section className="policy-page">
        <div className="container policy-directory">
          <span className="policy-kicker">ORSC MAKEYON policies</span>
          <h1 className="section-heading">Policies and Support</h1>
          <p className="muted policy-intro">
            Clear information about privacy, shopping terms, delivery, returns,
            accessibility, and product details.
          </p>
          <div className="policy-directory-grid">
            {policySections.map((policy) => (
              <a href={`/policies/${policy.slug}/`} key={policy.slug}>
                <h2>{policy.title}</h2>
                <p>{policy.summary}</p>
              </a>
            ))}
          </div>
        </div>
      </section>
      <SiteFooter />
      <CartDrawer />
    </main>
  );
}
