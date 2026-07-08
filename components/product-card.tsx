"use client";

import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { useCart } from "@/components/cart-provider";
import { formatPrice } from "@/lib/catalog";
import type { Product } from "@/lib/types";

export function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart();

  return (
    <article className="product-card">
      <div className="product-media">
        <Image
          src={product.imageSrc}
          alt={product.name}
          width={900}
          height={900}
        />
      </div>
      <div className="product-body">
        <div className="vendor">{product.vendor}</div>
        <h3>{product.name}</h3>
        <div className="rating" aria-label={`${product.rating} out of 5`}>
          ***** <span className="muted">({product.reviews})</span>
        </div>
        <div className="price">{formatPrice(product.price)}</div>
        <div className="swatches" aria-label="Available colors">
          {product.colors.map((color) => (
            <span
              className="swatch"
              key={color}
              style={{ background: color }}
            />
          ))}
        </div>
        <button
          className="button button-dark"
          type="button"
          onClick={() => addItem(product.id)}
          style={{ width: "100%", marginTop: 16 }}
        >
          Add to kit <ArrowRight size={16} />
        </button>
      </div>
    </article>
  );
}
