import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { CartDrawer } from "@/components/cart-drawer";
import { formatPrice, products } from "@/lib/catalog";

export function generateStaticParams() {
  return products.map((product) => ({ handle: product.handle }));
}

export default async function ProductPage({
  params
}: {
  params: Promise<{ handle: string }>;
}) {
  const { handle } = await params;
  const product = products.find((item) => item.handle === handle);

  if (!product) {
    notFound();
  }

  return (
    <main className="page-shell">
      <SiteHeader solid />
      <section className="gear-section" style={{ paddingTop: 140 }}>
        <div
          className="container"
          style={{
            display: "grid",
            gridTemplateColumns: "minmax(0, .9fr) minmax(320px, .75fr)",
            gap: 48,
            alignItems: "start"
          }}
        >
          <div className="product-media" style={{ borderRadius: 8 }}>
            <Image
              src={product.imageSrc}
              alt={product.name}
              width={900}
              height={900}
              priority
            />
          </div>
          <div>
            <div className="vendor">{product.vendor}</div>
            <h1 className="section-heading">{product.name}</h1>
            <p className="muted">{product.shortDescription}</p>
            <p className="price">{formatPrice(product.price)}</p>
            <ul>
              {product.specs.map((spec) => (
                <li key={spec}>{spec}</li>
              ))}
            </ul>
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
