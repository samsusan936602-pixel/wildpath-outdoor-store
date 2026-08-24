"use client";

import { Search } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { ProductCard } from "@/components/product-card";
import {
  defaultCollectionState,
  filterAndSortProducts,
  getActiveFilterCount,
  getCollectionHistoryMode,
  parseCollectionState,
  serializeCollectionState,
  type CollectionSort,
  type CollectionState
} from "@/lib/collection-filters";
import type { Product } from "@/lib/types";

const sortOptions = [
  { label: "Featured", value: "featured" },
  { label: "Price: Low to High", value: "price-asc" },
  { label: "Price: High to Low", value: "price-desc" },
  { label: "Top Rated", value: "rating-desc" }
] as const;

export function CollectionBrowser({
  categories,
  products
}: {
  categories: string[];
  products: Product[];
}) {
  const [state, setState] = useState<CollectionState>(defaultCollectionState);
  const [urlReady, setUrlReady] = useState(false);
  const nextHistoryMode = useRef<"push" | "replace">("replace");
  const tabs = useMemo(() => ["All Gear", ...categories], [categories]);

  const filteredProducts = useMemo(() => {
    return filterAndSortProducts(products, state);
  }, [products, state]);

  useEffect(() => {
    const readUrl = () => {
      nextHistoryMode.current = "replace";
      const next = parseCollectionState(new URLSearchParams(window.location.search));
      setState({
        ...next,
        category: tabs.includes(next.category) ? next.category : "All Gear"
      });
      setUrlReady(true);
    };

    readUrl();
    window.addEventListener("popstate", readUrl);
    return () => window.removeEventListener("popstate", readUrl);
  }, [tabs]);

  useEffect(() => {
    if (!urlReady) return;
    const query = serializeCollectionState(state).toString();
    const nextUrl = `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`;
    if (nextHistoryMode.current === "push") {
      window.history.pushState(null, "", nextUrl);
    } else {
      window.history.replaceState(null, "", nextUrl);
    }
    nextHistoryMode.current = "replace";
  }, [state, urlReady]);

  const updateState = <Key extends keyof CollectionState>(
    key: Key,
    value: CollectionState[Key]
  ) => {
    nextHistoryMode.current = getCollectionHistoryMode(key);
    setState((current) => ({ ...current, [key]: value }));
  };

  const clearFilters = () => {
    nextHistoryMode.current = "push";
    setState(defaultCollectionState);
  };

  const hasActiveFilters =
    serializeCollectionState({ ...state, sort: "featured" }).size > 0;
  const activeFilterCount = getActiveFilterCount(state);

  return (
    <section className="collection-browser" aria-label="Product browser">
      <div className="collection-controls">
        <div className="search-field">
          <Search size={18} aria-hidden="true" />
          <input
            aria-label="Search products"
            placeholder="Search tents, packs, lighting..."
            type="search"
            value={state.query}
            onChange={(event) => updateState("query", event.target.value)}
          />
        </div>
        <div className="price-filter" aria-label="Filter by price range">
          <label>
            <span>Min $</span>
            <input
              inputMode="decimal"
              min="0"
              type="number"
              value={state.minPrice}
              onChange={(event) => updateState("minPrice", event.target.value)}
            />
          </label>
          <span aria-hidden="true">–</span>
          <label>
            <span>Max $</span>
            <input
              inputMode="decimal"
              min="0"
              type="number"
              value={state.maxPrice}
              onChange={(event) => updateState("maxPrice", event.target.value)}
            />
          </label>
        </div>
        <select
          aria-label="Sort products"
          className="select-field"
          value={state.sort}
          onChange={(event) => updateState("sort", event.target.value as CollectionSort)}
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
            className={`tab ${category === state.category ? "active" : ""}`}
            type="button"
            key={category}
            onClick={() => updateState("category", category)}
          >
            {category}
          </button>
        ))}
      </div>
      <div className="collection-results-top">
        <div className="active-filter-summary">
          <h2>{state.category}</h2>
          {activeFilterCount > 0 ? (
            <span>{activeFilterCount} active</span>
          ) : null}
        </div>
        <div className="collection-result-meta">
          <span aria-live="polite">{filteredProducts.length} items</span>
          {hasActiveFilters ? (
            <button type="button" onClick={clearFilters}>
              Clear filters
            </button>
          ) : null}
        </div>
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
          <p>Try widening your price range or clearing a filter.</p>
          <button
            className="button button-dark"
            type="button"
            onClick={clearFilters}
          >
            Clear all filters
          </button>
        </div>
      )}
    </section>
  );
}
