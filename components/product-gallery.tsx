"use client";

import Image from "next/image";
import { useState } from "react";
import type { ProductImage } from "@/lib/types";

export function ProductGallery({
  images,
  productName
}: {
  images: ProductImage[];
  productName: string;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [failedSources, setFailedSources] = useState<Set<string>>(new Set());

  const safeActiveIndex = activeIndex < images.length ? activeIndex : 0;
  const activeImage = images[safeActiveIndex];
  const activeImageFailed =
    !activeImage || failedSources.has(activeImage.src);

  const markImageFailed = (src: string) => {
    setFailedSources((current) => new Set(current).add(src));
  };

  return (
    <section className="product-gallery" aria-label="Product gallery">
      <div className="product-hero-media">
        {activeImageFailed ? (
          <div className="product-image-error" role="status">
            <strong>Image unavailable</strong>
            <span>{productName}</span>
          </div>
        ) : (
          <Image
            src={activeImage.src}
            alt={activeImage.alt || productName}
            width={activeImage.width}
            height={activeImage.height}
            priority
            onError={() => markImageFailed(activeImage.src)}
          />
        )}
      </div>
      {images.length > 1 ? (
        <div className="product-thumbs">
          {images.map((image, index) => (
            <button
              className="product-thumb"
              type="button"
              aria-label={`View image ${index + 1} of ${images.length}`}
              aria-pressed={safeActiveIndex === index}
              onClick={() => setActiveIndex(index)}
              key={image.src}
            >
              {failedSources.has(image.src) ? (
                <span aria-hidden="true">{index + 1}</span>
              ) : (
                <Image
                  src={image.src}
                  alt=""
                  width={image.width}
                  height={image.height}
                  onError={() => markImageFailed(image.src)}
                />
              )}
            </button>
          ))}
        </div>
      ) : null}
    </section>
  );
}
