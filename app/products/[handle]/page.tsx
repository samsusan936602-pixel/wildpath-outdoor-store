import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AddToCartButton } from "@/components/add-to-cart-button";
import { SiteHeader } from "@/components/site-header";
import { CartDrawer } from "@/components/cart-drawer";
import {
  findProductByHandle,
  formatPrice,
  getProductPrice,
  getProductVendor,
  products
} from "@/lib/catalog";

export function generateStaticParams() {
  return products.map((product) => ({ handle: product.handle }));
}

export default async function ProductPage({
  params
}: {
  params: Promise<{ handle: string }>;
}) {
  const { handle } = await params;
  const product = findProductByHandle(handle);

  if (!product) {
    notFound();
  }

  const images = [...product.images].sort((a, b) =>
    a.role === "main" ? -1 : b.role === "main" ? 1 : 0
  );
  const mainImage = images[0];
  const specificationGroups = product.specifications.reduce<
    Record<string, typeof product.specifications>
  >((groups, spec) => {
    groups[spec.group] = [...(groups[spec.group] ?? []), spec];
    return groups;
  }, {});
  const sourceIsExternal = /^https?:\/\//.test(product.sourceUrl);

  return (
    <main className="page-shell">
      <SiteHeader solid />
      <section className="gear-section" style={{ paddingTop: 140 }}>
        <div className="container product-detail-layout">
          <div className="product-gallery">
            <div className="product-hero-media">
              <Image
                src={mainImage.src}
                alt={mainImage.alt}
                width={mainImage.width}
                height={mainImage.height}
                priority
              />
            </div>
            {images.length > 1 ? (
              <div className="product-thumbs" aria-label="Product gallery">
                {images.slice(1).map((image) => (
                  <div className="product-thumb" key={image.src}>
                    <Image
                      src={image.src}
                      alt={image.alt}
                      width={image.width}
                      height={image.height}
                    />
                  </div>
                ))}
              </div>
            ) : null}
          </div>
          <div className="product-detail-panel">
            <div className="vendor">{getProductVendor(product)}</div>
            <h1 className="section-heading">{product.name}</h1>
            <p className="muted">{product.shortDescription}</p>
            <p className="price">{formatPrice(getProductPrice(product))}</p>
            <AddToCartButton productId={product.id} />
            <div className="variant-list" aria-label="Product variants">
              {product.variants.map((variant) => (
                <div className="variant-row" key={variant.id}>
                  <strong>{variant.title}</strong>
                  <span>{formatPrice(variant.price)}</span>
                  <span>
                    {variant.missingSku
                      ? "SKU unavailable from source"
                      : `SKU ${variant.sku}`}
                  </span>
                </div>
              ))}
            </div>
            <div className="specification-list">
              {Object.entries(specificationGroups).map(([group, specs]) => (
                <section className="specification-group" key={group}>
                  <h2>{group}</h2>
                  <dl>
                    {specs.map((spec) => (
                      <div className="specification-row" key={`${group}-${spec.name}`}>
                        <dt>{spec.name}</dt>
                        <dd>{spec.value}</dd>
                      </div>
                    ))}
                  </dl>
                </section>
              ))}
            </div>
            {sourceIsExternal ? (
              <div className="source-trace">
                <a href={product.sourceUrl} rel="noreferrer" target="_blank">
                  View original product source
                </a>
              </div>
            ) : null}
            <Link className="button button-dark" href="/#gear">
              Back to gear
            </Link>
          </div>
        </div>
      </section>
      <CartDrawer />
    </main>
  );
}
