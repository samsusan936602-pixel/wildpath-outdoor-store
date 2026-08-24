import Image from "next/image";
import {
  ArrowRight,
  Compass,
  Database,
  ShoppingCart,
  Tags
} from "lucide-react";
import { CartDrawer } from "@/components/cart-drawer";
import { CookieBanner } from "@/components/cookie-banner";
import { HomeProductShowcase } from "@/components/home-product-showcase";
import { FadeIn } from "@/components/motion";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { categories, products, trips } from "@/lib/catalog";

const trust = [
  {
    icon: Compass,
    title: "Curated outdoor gear",
    copy: `${products.length} sourced products selected for weekends outside.`
  },
  {
    icon: ShoppingCart,
    title: "Build your kit",
    copy: "Keep your selections organized in one place as you browse."
  },
  {
    icon: Tags,
    title: "Clear pricing",
    copy: "Consistent prices make it easier to compare every category."
  },
  {
    icon: Database,
    title: "Product provenance",
    copy: "Source information stays visible on every product page."
  }
];

const featuredProducts = products.slice(0, 10);

export default function Home() {
  return (
    <main className="page-shell" id="top">
      <SiteHeader />
      <section className="hero" aria-label="ORSC MAKEYON hero">
        <div className="hero-bg">
          <Image
            src="/images/hero-camp.png"
            alt="Golden-hour mountain camp with tent, backpack, chair, stove and lantern"
            fill
            priority
            sizes="100vw"
          />
        </div>
        <div className="container">
          <FadeIn>
            <div className="hero-content">
              <h1>Pack The Weekend Better</h1>
              <p>
                Thoughtful gear for less rush and more room to breathe. Built
                for the trail, ready for wherever it leads.
              </p>
              <div className="hero-actions">
                <a className="button button-primary" href="#gear">
                  Shop Camp Kits <ArrowRight size={17} />
                </a>
                <a className="button button-ghost" href="#journal">
                  Explore The Guide
                </a>
              </div>
              <svg
                className="route-line"
                viewBox="0 0 420 70"
                aria-hidden="true"
              >
                <path
                  d="M6 48 C62 18 94 22 132 48 S214 78 270 38 S356 2 414 32"
                  fill="none"
                  stroke="#E8B85A"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                <circle cx="132" cy="48" r="5" fill="#E8B85A" />
                <circle cx="270" cy="38" r="5" fill="#E8B85A" />
              </svg>
            </div>
          </FadeIn>
        </div>
      </section>

      <section className="trip-section" aria-labelledby="trip-heading">
        <div className="container">
          <div className="section-top">
            <div>
              <h2 className="section-heading" id="trip-heading">
                Shop by trip type
              </h2>
              <p className="dark-muted">
                Curation that fits the way you get out there.
              </p>
            </div>
            <a href="/collections/" style={{ color: "var(--trail)", fontWeight: 900 }}>
              View all trip guides <ArrowRight size={16} style={{ display: "inline" }} />
            </a>
          </div>
          <div className="trip-grid">
            {trips.map((trip, index) => (
              <FadeIn delay={index * 0.08} key={trip.title}>
                <article className="trip-card">
                  <Image
                    src={trip.imageSrc}
                    alt={trip.title}
                    width={650}
                    height={850}
                  />
                  <div className="trip-card-content">
                    <h3>{trip.title}</h3>
                    <p>{trip.description}</p>
                  </div>
                </article>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      <section className="gear-section" id="gear" aria-labelledby="gear-heading">
        <div className="container">
          <FadeIn>
            <h2 className="section-heading" id="gear-heading">
              Gear for every adventure
            </h2>
          </FadeIn>
          <HomeProductShowcase
            categories={categories}
            products={featuredProducts}
          />
        </div>
      </section>

      <section className="trust-strip" aria-label="ORSC MAKEYON shopping principles">
        <div className="container trust-grid">
          {trust.map((item) => {
            const Icon = item.icon;
            return (
              <div className="trust-item" key={item.title}>
                <Icon size={38} strokeWidth={1.6} />
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.copy}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="journal-section" id="journal">
        <div className="journal-copy">
          <small>On the journal</small>
          <h2 className="section-heading">Sunsets, Stove Meals & Good Company</h2>
          <p className="muted">
            A field guide to simple rituals that turn any weekend into
            something worth packing for.
          </p>
          <a className="button button-dark" href="/journal/">
            Read the Story <ArrowRight size={16} />
          </a>
        </div>
        <div className="journal-image">
          <Image
            src="/images/hero-camp.png"
            alt="Camp kitchen and friends enjoying a mountain sunset"
            width={1200}
            height={800}
          />
        </div>
      </section>

      <section className="newsletter" id="newsletter" aria-label="Email updates">
        <div className="container newsletter-inner">
          <div>
            <h2>Stay on the trail</h2>
            <p className="newsletter-copy">
              Field notes, thoughtful gear, and fresh ideas for your next
              weekend outside.
            </p>
          </div>
          <form className="newsletter-form">
            <div className="newsletter-row">
              <input
                className="input"
                type="email"
                placeholder="Email address"
                aria-label="Email address"
                disabled
              />
              <button className="button button-primary" type="submit" disabled>
                Join the list
              </button>
            </div>
          </form>
        </div>
      </section>

      <SiteFooter />
      <CartDrawer />
      <CookieBanner />
    </main>
  );
}
