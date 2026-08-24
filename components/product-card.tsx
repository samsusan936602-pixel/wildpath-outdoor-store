"use client";

import Image from "next/image";
import Link from "next/link";
import { AddToCartButton } from "@/components/add-to-cart-button";
import {
  formatPrice,
  getProductMainImage,
  getProductPrice,
  getProductSwatches
} from "@/lib/catalog";
import { getProductImageDensity } from "@/lib/product-image-presentation";
import { getShopperTitle } from "@/lib/product-detail";
import type { Product } from "@/lib/types";

export function ProductCard({ product }: { product: Product }) {
  const mainImage = getProductMainImage(product);
  const imageDensity = getProductImageDensity(mainImage);
  const price = getProductPrice(product);
  const shopperTitle = getShopperTitle(product);
  const swatches = getProductSwatches(product);
  const defaultVariant = product.variants[0] ?? null;

  return (
    <article className="product-card">
      <Link
        className={`product-media product-media-density-${imageDensity}`}
        href={`/products/${product.handle}/`}
        prefetch={false}
        aria-label={`View ${shopperTitle}`}
      >
        <Image
          src={mainImage.src}
          alt={shopperTitle}
          width={900}
          height={900}
        />
      </Link>
      <div className="product-body">
        <div className="product-card-kicker">{product.category}</div>
        <h3>
          <Link href={`/products/${product.handle}/`} prefetch={false}>
            {shopperTitle}
          </Link>
        </h3>
        <div className="price">{formatPrice(price)}</div>
        <div
          className="product-card-swatches swatches"
          aria-label={swatches.length > 0 ? "Available colors" : undefined}
        >
          {swatches.length > 0 ? (
            swatches.map((color) => (
              <span
                className="swatch"
                key={color}
                style={{ background: color }}
              />
            ))
          ) : null}
        </div>
        <div className="product-card-action">
          {defaultVariant ? (
            <AddToCartButton
              merchandise={{
                productId: product.id,
                variantId: defaultVariant.id,
                productName: shopperTitle,
                variantTitle: defaultVariant.title,
                imageSrc: defaultVariant.imageSrc ?? mainImage.src,
                unitPrice: defaultVariant.price,
                currency: product.currency
              }}
            />
          ) : null}
        </div>
      </div>
    </article>
  );
}
