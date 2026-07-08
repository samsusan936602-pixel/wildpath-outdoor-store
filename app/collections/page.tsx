import Image from "next/image";
import { SiteHeader } from "@/components/site-header";
import { CartDrawer } from "@/components/cart-drawer";
import { CollectionBrowser } from "@/components/collection-browser";
import { categories, products, trips } from "@/lib/catalog";

export default function CollectionsPage() {
  return (
    <main className="page-shell">
      <SiteHeader solid />
      <section className="gear-section" style={{ paddingTop: 140 }}>
        <div className="container">
          <h1 className="section-heading">Trail-tested collections</h1>
          <p className="muted">
            Find camp, trail, and travel gear by the way you get outside.
          </p>
          <div className="trip-grid" style={{ margin: "34px 0 56px" }}>
            {trips.map((trip) => (
              <article className="trip-card" key={trip.title}>
                <Image
                  src={trip.imageSrc}
                  alt={trip.title}
                  width={650}
                  height={850}
                />
                <div className="trip-card-content">
                  <h3>{trip.title}</h3>
                  <p>{trip.description}</p>
                </div>
              </article>
            ))}
          </div>
          <CollectionBrowser categories={categories} products={products} />
        </div>
      </section>
      <CartDrawer />
    </main>
  );
}
