"use client";

import Link from "next/link";
import { Menu, Search, ShoppingCart, User, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useCart } from "@/components/cart-provider";
import { products } from "@/lib/catalog";

const nav = [
  { label: "New Arrivals", href: "/collections/" },
  { label: "Tents & Shelters", href: "/collections/" },
  { label: "Packs & Bags", href: "/collections/" },
  { label: "Camp Kitchen", href: "/collections/" },
  { label: "Lighting", href: "/collections/" },
  { label: "Coolers", href: "/collections/" },
  { label: "Hike & Explore", href: "/collections/" },
  { label: "Journal", href: "/journal/" }
];

export function SiteHeader({ solid = false }: { solid?: boolean }) {
  const { openCart, totalQuantity } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState("");

  const searchResults = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) return products.slice(0, 4);

    return products
      .filter((product) =>
        [
          product.name,
          product.brand,
          product.vendor,
          product.category,
          product.shortDescription
        ]
          .join(" ")
          .toLowerCase()
          .includes(normalizedQuery)
      )
      .slice(0, 6);
  }, [query]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={`site-header ${solid || scrolled ? "scrolled" : ""}`}>
      <div className="container header-inner">
        <Link className="brand" href="/" aria-label="WILDPATH home">
          WILDPATH
        </Link>
        <nav className="nav-links" aria-label="Main navigation">
          {nav.map((item) => (
            <Link href={item.href} key={item.label}>
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="header-actions">
          <button
            className="icon-button"
            type="button"
            aria-label={searchOpen ? "Close search" : "Search"}
            onClick={() => setSearchOpen((isOpen) => !isOpen)}
          >
            {searchOpen ? (
              <X size={20} strokeWidth={2} />
            ) : (
              <Search size={20} strokeWidth={2} />
            )}
          </button>
          <Link
            className="icon-button"
            href="/#newsletter"
            aria-label="Join WILDPATH email list"
          >
            <User size={20} strokeWidth={2} />
          </Link>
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
          <button
            className="icon-button"
            type="button"
            aria-label={menuOpen ? "Close menu" : "Menu"}
            onClick={() => setMenuOpen((isOpen) => !isOpen)}
          >
            {menuOpen ? (
              <X size={21} strokeWidth={2} />
            ) : (
              <Menu size={21} strokeWidth={2} />
            )}
          </button>
        </div>
      </div>
      {searchOpen ? (
        <div className="header-panel search-panel">
          <div className="container">
            <div className="search-field header-search-field">
              <Search size={18} aria-hidden="true" />
              <input
                autoFocus
                aria-label="Search products"
                placeholder="Search tents, packs, lighting..."
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </div>
            <div className="search-results">
              {searchResults.map((product) => (
                <Link
                  href={`/products/${product.handle}/`}
                  key={product.id}
                  onClick={() => setSearchOpen(false)}
                >
                  <span>{product.brand}</span>
                  <strong>{product.name}</strong>
                </Link>
              ))}
              {searchResults.length === 0 ? (
                <p>No matching gear found.</p>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
      {menuOpen ? (
        <nav className="header-panel mobile-menu" aria-label="Mobile navigation">
          <div className="container">
            {nav.map((item) => (
              <Link
                href={item.href}
                key={item.label}
                onClick={() => setMenuOpen(false)}
              >
                {item.label}
              </Link>
            ))}
          </div>
        </nav>
      ) : null}
    </header>
  );
}
