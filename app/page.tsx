import Image from "next/image";
import {
  ArrowRight,
  Box,
  MessageCircle,
  ShieldCheck,
  Truck
} from "lucide-react";
import { CartDrawer } from "@/components/cart-drawer";
import { CookieBanner } from "@/components/cookie-banner";
import { HomeProductShowcase } from "@/components/home-product-showcase";
import { FadeIn } from "@/components/motion";
import { SiteHeader } from "@/components/site-header";
import { categories, products, trips } from "@/lib/catalog";

const footerColumns = [
  {
    title: "Shop",
    links: [
      { label: "New Arrivals", href: "/collections/" },
      { label: "Tents & Shelters", href: "/collections/" },
      { label: "Packs & Bags", href: "/collections/" },
      { label: "Camp Kitchen", href: "/collections/" },
      { label: "Lighting", href: "/collections/" },
      { label: "Coolers", href: "/collections/" },
      { label: "Hike & Explore", href: "/collections/" }
    ]
  },
  {
    title: "Learn",
    links: [
      { label: "Journal", href: "/journal/" },
      { label: "Buying Guides", href: "/journal/" },
      { label: "Gear Care", href: "/journal/" },
      { label: "Adventure Stories", href: "/journal/" }
    ]
  },
  {
    title: "Help",
    links: [
      { label: "Contact Us", href: "/#newsletter" },
      { label: "FAQs", href: "/policies/#terms" },
      { label: "Order Tracking", href: "/policies/#shipping" },
      { label: "Returns & Exchanges", href: "/policies/#returns" }
    ]
  },
  {
    title: "Company",
    links: [
      { label: "About Us", href: "/journal/" },
      { label: "Sustainability", href: "/journal/" },
      { label: "Careers", href: "/#newsletter" },
      { label: "Affiliate Program", href: "/#newsletter" }
    ]
  }
];

const trust = [
  {
    icon: Truck,
    title: "Free Shipping $75+",
    copy: "Fast, reliable shipping on all eligible orders."
  },
  {
    icon: Box,
    title: "60-Day Returns",
    copy: "Not quite right? Send it back within 60 days."
  },
  {
    icon: ShieldCheck,
    title: "Built to Last",
    copy: "Quality gear backed by warranty support."
  },
  {
    icon: MessageCircle,
    title: "Real People. Real Help.",
    copy: "Hikers and campers answer your questions."
  }
];

const featuredProducts = products.slice(0, 10);

export default function Home() {
  return (
    <main className="page-shell" id="top">
      <SiteHeader />
      <section className="hero" aria-label="WILDPATH hero">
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

      <section className="trust-strip" aria-label="Store promises">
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

      <section className="newsletter" id="newsletter" aria-label="Newsletter signup">
        <div className="container newsletter-inner">
          <h2>Get trail-ready inspiration and early access to new gear.</h2>
          <form className="newsletter-form">
            <div className="newsletter-row">
              <input
                className="input"
                type="email"
                placeholder="Enter your email"
                aria-label="Email address"
              />
              <button className="button button-primary" type="submit">
                Subscribe
              </button>
            </div>
            <label className="checkbox-line">
              <input type="checkbox" defaultChecked />
              <span>
                Yes, I would like to receive emails from WILDPATH with gear
                guides, new arrivals, and exclusive offers. I can unsubscribe
                anytime.
              </span>
            </label>
          </form>
        </div>
      </section>

      <footer className="site-footer">
        <div className="container">
          <div className="footer-grid">
            <div>
              <div className="brand">WILDPATH</div>
              <p>
                Thoughtful gear for the trail and the moments that matter.
              </p>
            </div>
            {footerColumns.map((column) => (
              <div key={column.title}>
                <h3>{column.title}</h3>
                {column.links.map((link) => (
                  <a href={link.href} key={link.label}>
                    {link.label}
                  </a>
                ))}
              </div>
            ))}
          </div>
          <div className="footer-commerce">
            <div className="payment-methods" aria-label="Accepted payment methods">
              <span className="payment-title">Secure payment</span>
              <div className="payment-rail">
                <span className="payment-badge visa">Visa</span>
                <span className="payment-badge mastercard" aria-label="Mastercard">
                  <span />
                  <span />
                </span>
                <span className="payment-badge amex">Amex</span>
                <span className="payment-badge paypal">PayPal</span>
                <span className="payment-badge apple">Apple Pay</span>
              </div>
            </div>
            <div className="footer-region">
              <span>Country</span>
              <strong>United States</strong>
            </div>
            <a className="privacy-choice" href="/policies/#cookie-policy">
              Privacy choices
            </a>
          </div>
          <div className="footer-bottom">
            <span className="footer-links">
              <a href="/policies/#shipping">Shipping</a>
              <a href="/policies/#returns">Returns</a>
              <a href="/policies/#privacy">Privacy</a>
              <a href="/policies/#terms">Terms</a>
              <a href="/policies/#accessibility">Accessibility</a>
              <a href="/policies/#warranty">Warranty</a>
            </span>
            <span className="footer-rights">(c) 2026 WILDPATH. All rights reserved.</span>
          </div>
        </div>
      </footer>
      <CartDrawer />
      <CookieBanner />
    </main>
  );
}
