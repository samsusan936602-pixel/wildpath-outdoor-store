"use client";

import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import { ProductCard } from "@/components/product-card";
import type { Product } from "@/lib/types";

const sortOptions = [
  { label: "Featured", value: "featured" },
  { label: "Price: Low to High", value: "price-asc" },
  { label: "Price: High to Low", value: "price-desc" },
  { label: "Top Rated", value: "rating-desc" }
] as const;

type SortValue = (typeof sortOptions)[number]["value"];

export function CollectionBrowser({
  categories,
  products
}: {
  categories: string[];
  products: Product[];
}) {
  const [activeCategory, setActiveCategory] = useState("All Gear");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortValue>("featured");

  const filteredProducts = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    const matches = products.filter((product) => {
      const matchesCategory =
        activeCategory === "All Gear" || product.category === activeCategory;
      const haystack = [
        product.name,
        product.brand,
        product.vendor,
        product.category,
        product.shortDescription
      ]
        .join(" ")
        .toLowerCase();

      return matchesCategory && (!normalizedQuery || haystack.includes(normalizedQuery));
    });

    return [...matches].sort((a, b) => {
      if (sort === "price-asc") return a.price - b.price;
      if (sort === "price-desc") return b.price - a.price;
      if (sort === "rating-desc") return (b.rating ?? 0) - (a.rating ?? 0);
      return products.indexOf(a) - products.indexOf(b);
    });
  }, [activeCategory, products, query, sort]);

  const tabs = ["All Gear", ...categories];

  return (
    <section className="collection-browser" aria-label="Product browser">
      <div className="collection-controls">
        <div className="search-field">
          <Search size={18} aria-hidden="true" />
          <input
            aria-label="Search products"
            placeholder="Search tents, packs, lighting..."
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>
        <select
          aria-label="Sort products"
          className="select-field"
          value={sort}
          onChange={(event) => setSort(event.target.value as SortValue)}
        >
          {sortOptions.map((option) => (
            <option value={option.value} key={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
      <div className="tabs" aria-label="Collection categories">
        {tabs.map((category) => (
          <button
            className={`tab ${category === activeCategory ? "active" : ""}`}
            type="button"
            key={category}
            onClick={() => setActiveCategory(category)}
          >
            {category}
          </button>
        ))}
      </div>
      <div className="collection-results-top">
        <h2>{activeCategory}</h2>
        <span>{filteredProducts.length} items</span>
      </div>
      {filteredProducts.length > 0 ? (
        <div className="product-grid">
          {filteredProducts.map((product) => (
            <ProductCard product={product} key={product.id} />
          ))}
        </div>
      ) : (
        <div className="empty-collection">
          <h3>No gear found</h3>
          <p>Try a different search or collection.</p>
        </div>
      )}
    </section>
  );
}
