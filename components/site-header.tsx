"use client";

import { Menu, Search, ShoppingCart, User } from "lucide-react";
import { useEffect, useState } from "react";
import { useCart } from "@/components/cart-provider";

const nav = [
  "Camp & Shelter",
  "Packs & Bags",
  "Apparel",
  "Camp Kitchen",
  "Lighting",
  "Coolers",
  "Hike & Explore",
  "Journal"
];

export function SiteHeader({ solid = false }: { solid?: boolean }) {
  const { openCart, totalQuantity } = useCart();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={`site-header ${solid || scrolled ? "scrolled" : ""}`}>
      <div className="container header-inner">
        <a className="brand" href="#top" aria-label="WILDPATH home">
          WILDPATH
        </a>
        <nav className="nav-links" aria-label="Main navigation">
          {nav.map((item) => (
            <a href="#gear" key={item}>
              {item}
            </a>
          ))}
        </nav>
        <div className="header-actions">
          <button className="icon-button" type="button" aria-label="Search">
            <Search size={20} strokeWidth={2} />
          </button>
          <button className="icon-button" type="button" aria-label="Account">
            <User size={20} strokeWidth={2} />
          </button>
          <button
            className="icon-button"
            type="button"
            aria-label="Open cart"
            onClick={openCart}
          >
            <ShoppingCart size={21} strokeWidth={2} />
            {totalQuantity > 0 ? (
              <span className="cart-count">{totalQuantity}</span>
            ) : null}
          </button>
          <button className="icon-button" type="button" aria-label="Menu">
            <Menu size={21} strokeWidth={2} />
          </button>
        </div>
      </div>
    </header>
  );
}
