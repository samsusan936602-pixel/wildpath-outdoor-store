import Link from "next/link";
import { notFound } from "next/navigation";
import { CartDrawer } from "@/components/cart-drawer";
import { ProductGallery } from "@/components/product-gallery";
import { ProductPurchasePanel } from "@/components/product-purchase-panel";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { findProductByHandle, formatPrice, products } from "@/lib/catalog";
import { getEnglishShopperSpecifications } from "@/lib/customer-copy";
import {
  getExternalProductLinks,
  getProductGalleryImages,
  getShopperSpecificationGroups,
  getShopperSummary,
  getShopperTitle
} from "@/lib/product-detail";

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

  if (!product) notFound();

  const galleryImages = getProductGalleryImages(product);
  const shopperTitle = getShopperTitle(product);
  const shopperSummary = getShopperSummary(product);
  const specificationGroups = getShopperSpecificationGroups(
    getEnglishShopperSpecifications(product)
  );
  const productLinks = getExternalProductLinks(product);
  const initialPrice = product.variants[0]?.price ?? product.price;

  return (
    <main className="page-shell">
      <SiteHeader solid />
      <section className="gear-section product-detail-section">
        <div className="container product-detail-layout">
          <header className="product-summary">
            <p className="product-context">
              <span>{product.category}</span>
            </p>
            <h1 className="section-heading">{shopperTitle}</h1>
            {shopperSummary ? <p className="product-summary-copy">{shopperSummary}</p> : null}
            <p className="price product-summary-price">{formatPrice(initialPrice)}</p>
          </header>

          <ProductGallery images={galleryImages} productName={product.name} />

          <div className="product-commerce">
            <ProductPurchasePanel product={product} />
          </div>

          {specificationGroups.length ? (
            <section className="product-specifications" aria-labelledby="product-specifications-title">
              <h2 id="product-specifications-title">Specifications</h2>
              <div className="specification-list">
                {specificationGroups.map(({ group, specifications }) => (
                  <section className="specification-group" key={group}>
                    <h3>{group}</h3>
                    <dl>
                      {specifications.map((specification) => (
                        <div className="specification-row" key={`${group}-${specification.name}`}>
                          <dt>{specification.name}</dt>
                          <dd>{specification.value}</dd>
                        </div>
                      ))}
                    </dl>
                  </section>
                ))}
              </div>
            </section>
          ) : null}

          {productLinks.length ? (
            <section className="product-information" aria-labelledby="product-information-title">
              <h2 id="product-information-title">Product information</h2>
              <div className="source-trace">
                {productLinks.map((link) => (
                  <a href={link.href} rel="noreferrer" target="_blank" key={link.href}>
                    {link.label}
                  </a>
                ))}
              </div>
            </section>
          ) : null}

          <Link className="button button-dark product-back-link" href="/collections/" prefetch={false}>
            Back to gear
          </Link>
        </div>
      </section>
      <SiteFooter />
      <CartDrawer />
    </main>
  );
}
