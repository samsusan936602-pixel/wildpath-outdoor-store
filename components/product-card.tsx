"use client";

import Image from "next/image";
import Link from "next/link";
import { AddToCartButton } from "@/components/add-to-cart-button";
import {
  formatPrice,
  getProductMainImage,
  getProductPrice,
  getProductSwatches,
  getProductVendor
} from "@/lib/catalog";
import type { Product } from "@/lib/types";

export function ProductCard({ product }: { product: Product }) {
  const mainImage = getProductMainImage(product);
  const price = getProductPrice(product);
  const vendor = getProductVendor(product);
  const swatches = getProductSwatches(product);

  return (
    <article className="product-card">
      <Link
        className="product-media"
        href={`/products/${product.handle}/`}
        aria-label={`View ${product.name}`}
      >
        <Image
          src={mainImage.src}
          alt={mainImage.alt}
          width={900}
          height={900}
        />
      </Link>
      <div className="product-body">
        <div className="vendor">{vendor}</div>
        <h3>
          <Link href={`/products/${product.handle}/`}>{product.name}</Link>
        </h3>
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
        <AddToCartButton productId={product.id} />
      </div>
    </article>
  );
}
