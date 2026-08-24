import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { CartDrawer } from "@/components/cart-drawer";
import { CollectionBrowser } from "@/components/collection-browser";
import { categories, products } from "@/lib/catalog";

export default function CollectionsPage() {
  return (
    <main className="page-shell">
      <SiteHeader solid />
      <section className="collection-page">
        <div className="container">
          <div className="collection-intro">
            <span>Shop the catalog</span>
            <h1 className="section-heading">Trail-tested collections</h1>
            <p>
              Search and narrow outdoor gear by category, brand, and price.
            </p>
          </div>
          <CollectionBrowser categories={categories} products={products} />
        </div>
      </section>
      <SiteFooter />
      <CartDrawer />
    </main>
  );
}
