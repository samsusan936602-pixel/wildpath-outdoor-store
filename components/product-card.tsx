"use client";

import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { useCart } from "@/components/cart-provider";
import {
  formatPrice,
  getProductMainImage,
  getProductPrice,
  getProductSwatches,
  getProductVendor
} from "@/lib/catalog";
import type { Product } from "@/lib/types";

export function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart();
  const mainImage = getProductMainImage(product);
  const price = getProductPrice(product);
  const vendor = getProductVendor(product);
  const swatches = getProductSwatches(product);

  return (
    <article className="product-card">
      <div className="product-media">
        <Image
          src={mainImage.src}
          alt={mainImage.alt}
          width={900}
          height={900}
        />
      </div>
      <div className="product-body">
        <div className="vendor">{vendor}</div>
        <h3>{product.name}</h3>
        {product.rating === null || product.reviews === null ? (
          <div className="rating muted">Not rated yet</div>
        ) : (
          <div className="rating" aria-label={`${product.rating} out of 5`}>
            {product.rating.toFixed(1)}{" "}
            <span className="muted">({product.reviews})</span>
          </div>
        )}
        <div className="price">{formatPrice(price)}</div>
        <div className="swatches" aria-label="Available colors">
          {swatches.length > 0 ? (
            swatches.map((color) => (
              <span
                className="swatch"
                key={color}
                style={{ background: color }}
              />
            ))
          ) : (
            <span className="swatch-empty">No colors</span>
          )}
        </div>
        <button
          className="button button-dark"
          type="button"
          onClick={() => addItem(product.id)}
          style={{ width: "100%" }}
        >
          Add to kit <ArrowRight size={16} />
        </button>
      </div>
    </article>
  );
}
