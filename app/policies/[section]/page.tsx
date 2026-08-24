import { notFound } from "next/navigation";
import { CartDrawer } from "@/components/cart-drawer";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { findPolicySection, policySections } from "../policy-content";

export function generateStaticParams() {
  return policySections.map(({ slug }) => ({ section: slug }));
}

export default async function PolicySectionPage({
  params
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  const policy = findPolicySection(section);

  if (!policy) notFound();

  return (
    <main className="page-shell">
      <SiteHeader solid />
      <section className="policy-page">
        <div className="container policy-article-layout">
          <nav className="policy-nav" aria-label="Policies and support">
            {policySections.map((item) => (
              <a
                aria-current={item.slug === policy.slug ? "page" : undefined}
                href={`/policies/${item.slug}/`}
                key={item.slug}
              >
                {item.title}
              </a>
            ))}
          </nav>
          <article className="policy-article">
            <span className="policy-kicker">ORSC MAKEYON policies</span>
            <h1 className="section-heading">{policy.title}</h1>
            <p className="policy-updated">Last updated: {policy.updated}</p>
            <p className="muted policy-intro">{policy.summary}</p>
            {policy.sections.map((item) => (
              <section className="policy-card" key={item.heading}>
                <h2>{item.heading}</h2>
                {item.paragraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
                {item.linkLabel && item.linkHref ? (
                  <a href={item.linkHref}>{item.linkLabel}</a>
                ) : null}
              </section>
            ))}
          </article>
        </div>
      </section>
      <SiteFooter />
      <CartDrawer />
    </main>
  );
}
