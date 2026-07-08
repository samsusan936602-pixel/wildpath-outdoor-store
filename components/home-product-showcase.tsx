"use client";

import { useMemo, useState } from "react";
import { ProductCard } from "@/components/product-card";
import type { Product } from "@/lib/types";

export function HomeProductShowcase({
  categories,
  products
}: {
  categories: string[];
  products: Product[];
}) {
  const [activeCategory, setActiveCategory] = useState("All Gear");

  const visibleProducts = useMemo(() => {
    if (activeCategory === "All Gear") return products;
    return products.filter((product) => product.category === activeCategory);
  }, [activeCategory, products]);

  const populatedCategories = categories.filter((category) =>
    products.some((product) => product.category === category)
  );
  const tabs = ["All Gear", ...populatedCategories];

  return (
    <>
      <div className="tabs" aria-label="Product categories">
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
      {visibleProducts.length > 0 ? (
        <div className="product-grid">
          {visibleProducts.map((product) => (
            <ProductCard product={product} key={product.id} />
          ))}
        </div>
      ) : (
        <div className="empty-collection">
          <h3>{activeCategory}</h3>
          <p>Fresh gear for this collection is on the way.</p>
        </div>
      )}
    </>
  );
}
