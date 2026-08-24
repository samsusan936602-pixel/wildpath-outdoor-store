"use client";

import Link from "next/link";
import { Search, ShoppingCart, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { AccountEntry } from "@/components/account-entry";
import { useCart } from "@/components/cart-provider";
import { products } from "@/lib/catalog";
import { getShopperTitle } from "@/lib/product-detail";

const nav = [
  { label: "New Arrivals", href: "/collections/?category=New%20Arrivals" },
  { label: "Tents & Shelters", href: "/collections/?category=Tents%20%26%20Shelters" },
  { label: "Packs & Bags", href: "/collections/?category=Packs%20%26%20Bags" },
  { label: "Camp Kitchen", href: "/collections/?category=Camp%20Kitchen" },
  { label: "Lighting", href: "/collections/?category=Lighting" },
  { label: "Coolers", href: "/collections/?category=Coolers" },
  { label: "Hike & Explore", href: "/collections/?category=Hike%20%26%20Explore" },
  { label: "Journal", href: "/journal/" }
];

export function SiteHeader({ solid = false }: { solid?: boolean }) {
  const { openCart, totalQuantity } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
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
        <Link className="brand" href="/" prefetch={false} aria-label="ORSC MAKEYON home">
          ORSC MAKEYON
        </Link>
        <nav className="nav-links" aria-label="Main navigation">
          {nav.map((item) => (
            <Link href={item.href} prefetch={false} key={item.label}>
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
          <button
            className="icon-button"
            type="button"
            aria-label={`Open cart, ${totalQuantity} items`}
            onClick={(event) => openCart(event.currentTarget)}
          >
            <ShoppingCart size={21} strokeWidth={2} />
            {totalQuantity > 0 ? (
              <span className="cart-count">{totalQuantity}</span>
            ) : null}
          </button>
          <AccountEntry />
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
                  prefetch={false}
                  key={product.id}
                  onClick={() => setSearchOpen(false)}
                >
                  <span>{product.category}</span>
                  <strong>{getShopperTitle(product)}</strong>
                </Link>
              ))}
              {searchResults.length === 0 ? (
                <p>No matching gear found.</p>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}
