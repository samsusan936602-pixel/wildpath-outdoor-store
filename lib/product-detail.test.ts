import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";
import {
  getExternalProductLinks,
  getProductGalleryImages,
  getShopperSpecificationGroups,
  getShopperSummary,
  getShopperTitle,
  getVariantOptionSummary,
  getVariantPresentation,
  getVerifiedOptionGroups,
  isVariantOptionValueSelectable,
  resolveSelectedVariant
} from "./product-detail.ts";
import type { Product, ProductVariant } from "./types.ts";

const catalogProducts = JSON.parse(
  readFileSync(new URL("../data/products/catalog.json", import.meta.url), "utf8")
) as Product[];

const variant = (overrides: Partial<ProductVariant> = {}): ProductVariant => ({
  id: "product-1-default",
  sku: "",
  missingSku: true,
  title: "Default",
  optionValues: {},
  price: 42,
  priceSource: "wildpath-category-price-policy",
  compareAtPrice: null,
  available: null,
  imageSrc: null,
  ...overrides
});

const product = (overrides: Partial<Product> = {}): Product => ({
  id: "product-1",
  handle: "product-1",
  brand: "Trail Co.",
  vendor: "Trail Co.",
  name: "Trail Co. Camp Mug",
  category: "Camp Kitchen",
  currency: "USD",
  price: 42,
  priceSource: "wildpath-category-price-policy",
  compareAtPrice: null,
  rating: null,
  reviews: null,
  ratingSourceUrl: null,
  imageSrc: "/images/products/x/main.webp",
  colors: [],
  shortDescription: "  A compact camp mug.  ",
  description: "A longer description.",
  specs: [],
  specifications: [],
  images: [],
  variants: [variant()],
  sourceUrl: "https://example.com/product",
  provenanceUrl: "https://example.com/catalog",
  scrapedAt: "2026-07-12T00:00:00.000Z",
  ...overrides
});

test("single variant with empty option values hides all selectors", () => {
  assert.deepEqual(getVerifiedOptionGroups([variant({ optionValues: {} })]), []);
});

test("verified option groups use buttons for four values or fewer", () => {
  const variants = [
    variant({ id: "black-2", optionValues: { Color: "Matte Black", Capacity: "2 QT" } }),
    variant({ id: "green-2", optionValues: { Color: "Forest Green", Capacity: "2 QT" } }),
    variant({ id: "black-4", optionValues: { Color: "Matte Black", Capacity: "4 QT" } })
  ];

  assert.deepEqual(getVerifiedOptionGroups(variants), [
    { name: "Color", values: ["Matte Black", "Forest Green"], control: "buttons" },
    { name: "Capacity", values: ["2 QT", "4 QT"], control: "buttons" }
  ]);
});

test("verified option groups use a select for five values or more", () => {
  const variants = ["1 L", "2 L", "3 L", "4 L", "5 L"].map((Capacity, index) =>
    variant({ id: `v-${index}`, optionValues: { Capacity } })
  );

  assert.equal(getVerifiedOptionGroups(variants)[0]?.control, "select");
});

test("selection resolves only an exact verified combination", () => {
  const variants = [
    variant({ id: "black-2", optionValues: { Color: "Matte Black", Capacity: "2 QT" } }),
    variant({ id: "green-4", optionValues: { Color: "Forest Green", Capacity: "4 QT" } })
  ];

  assert.equal(
    resolveSelectedVariant(variants, { Color: "Forest Green", Capacity: "4 QT" })?.id,
    "green-4"
  );
  assert.equal(resolveSelectedVariant(variants, { Color: "Matte Black", Capacity: "4 QT" }), null);
  assert.equal(
    isVariantOptionValueSelectable(variants, { Color: "Matte Black" }, "Capacity", "4 QT"),
    false
  );
  assert.equal(getVariantOptionSummary(variants[1]), "Forest Green / 4 QT");
});

test("keeps the main local image first and removes invalid, remote, and duplicate gallery paths", () => {
  const item = product({
    images: [
      { src: "/images/products/x/gallery.webp", alt: "Side", width: 800, height: 800, role: "gallery", sourceUrl: "https://example.com/side" },
      { src: "https://example.com/remote.webp", alt: "Remote", width: 800, height: 800, role: "gallery", sourceUrl: "https://example.com/remote" },
      { src: "/images/products/x/main.webp", alt: "Main", width: 800, height: 800, role: "main", sourceUrl: "https://example.com/main" },
      { src: "/images/products/x/main.webp", alt: "Duplicate", width: 800, height: 800, role: "gallery", sourceUrl: "https://example.com/duplicate" },
      { src: "/images/products/x/empty.webp", alt: "Invalid", width: 0, height: 800, role: "gallery", sourceUrl: "https://example.com/invalid" }
    ]
  });

  assert.deepEqual(getProductGalleryImages(item).map((image) => image.src), [
    "/images/products/x/main.webp",
    "/images/products/x/gallery.webp"
  ]);
  assert.equal(item.images.length, 5);
});

test("removes supplier branding from the shopper title", () => {
  assert.equal(getShopperTitle(product()), "Camp Mug");
  assert.equal(
    getShopperTitle(product({ name: "Camp Mug by Trail Co." })),
    "Camp Mug"
  );
  assert.equal(
    getShopperTitle(product({ brand: "A+B", name: "A+B   Trail Stove" })),
    "Trail Stove"
  );
  assert.equal(
    getShopperTitle(product({
      brand: "Amazon Basics",
      vendor: "Amazon Basics",
      name: "AmazonBasics Premium Enameled Cast Iron Oven"
    })),
    "Premium Enameled Cast Iron Oven"
  );
  assert.equal(
    getShopperTitle(product({
      brand: "Solimo",
      vendor: "Solimo",
      name: "Amazon Brand - Solimo Premium Stainless Steel Saucepan"
    })),
    "Premium Stainless Steel Saucepan"
  );
  assert.equal(
    getShopperTitle(product({
      brand: "Solimo",
      vendor: "Solimo",
      name: "(Renewed) Amazon Brand - Solimo Non Stick Appam Patra"
    })),
    "(Renewed) Non Stick Appam Patra"
  );
  assert.equal(
    getShopperTitle(product({
      brand: "Philips Lighting",
      vendor: "Icecat Supplier",
      name: "Philips Flashlights SFL4010 flashlight"
    })),
    "Flashlights SFL4010 flashlight"
  );
  assert.equal(
    getShopperTitle(product({
      brand: "Amazon Basics",
      vendor: "Amazon Basics",
      name: "Cooler Bag by Amazon"
    })),
    "Cooler Bag"
  );
});

test("all catalog shopper titles omit supplier brands and Amazon source markers", () => {
  for (const item of catalogProducts) {
    const shopperTitle = getShopperTitle(item).toLowerCase();
    assert.ok(!shopperTitle.includes("amazon"), `Amazon remains in ${item.handle}`);
    for (const label of [item.brand, item.vendor]) {
      const normalizedLabel = label.trim().toLowerCase();
      if (normalizedLabel.length < 2) continue;
      assert.ok(
        !shopperTitle.includes(normalizedLabel),
        `${label} remains in ${item.handle}: ${getShopperTitle(item)}`
      );
    }
    const primaryBrand = item.brand.trim().toLowerCase().split(/[\s:–—-]+/)[0] ?? "";
    if (primaryBrand.length >= 3) {
      assert.ok(
        !shopperTitle.includes(primaryBrand),
        `${primaryBrand} remains in ${item.handle}: ${getShopperTitle(item)}`
      );
    }
  }
});

test("returns a trimmed short summary, description fallback, or null", () => {
  assert.equal(getShopperSummary(product()), "A compact camp mug.");
  assert.equal(
    getShopperSummary(product({ shortDescription: " ", description: "  Useful at camp.  " })),
    "Useful at camp."
  );
  assert.equal(
    getShopperSummary(product({ shortDescription: " ", description: " " })),
    null
  );
});

test("groups non-empty shopper specifications and excludes raw dataset and category groups", () => {
  assert.deepEqual(getShopperSpecificationGroups([
    { group: "Dataset", name: "Marketplace", value: "Amazon" },
    { group: "Category", name: "Node", value: "Kitchen" },
    { group: "Material", name: "Material", value: "Cast iron" },
    { group: "Material", name: "Empty", value: " " },
    { group: "Dimensions", name: "Width", value: "12 in" }
  ]), [
    { group: "Material", specifications: [{ group: "Material", name: "Material", value: "Cast iron" }] },
    { group: "Dimensions", specifications: [{ group: "Dimensions", name: "Width", value: "12 in" }] }
  ]);
});

test("presents zero, one, and multiple real variants truthfully", () => {
  const defaultVariant = variant();
  const secondVariant = variant({ id: "product-1-blue", title: "Blue", price: 46 });

  assert.deepEqual(getVariantPresentation([]), { selectedVariant: null, showSelector: false });
  assert.deepEqual(getVariantPresentation([defaultVariant]), { selectedVariant: defaultVariant, showSelector: false });
  assert.deepEqual(getVariantPresentation([defaultVariant, secondVariant]), { selectedVariant: defaultVariant, showSelector: true });
});

test("returns distinct valid HTTP(S) original-product and catalog-source links", () => {
  assert.deepEqual(getExternalProductLinks(product()), [
    { label: "Original product", href: "https://example.com/product" },
    { label: "Catalog source", href: "https://example.com/catalog" }
  ]);
  assert.deepEqual(getExternalProductLinks(product({
    sourceUrl: "javascript:alert(1)",
    provenanceUrl: "https://example.com/catalog"
  })), [{ label: "Catalog source", href: "https://example.com/catalog" }]);
  assert.deepEqual(getExternalProductLinks(product({
    sourceUrl: "https://example.com/same",
    provenanceUrl: "https://example.com/same"
  })), [{ label: "Original product", href: "https://example.com/same" }]);
});

test("gallery exposes truthful selectable images and a failed-source state", () => {
  const galleryUrl = new URL("../components/product-gallery.tsx", import.meta.url);
  assert.ok(existsSync(galleryUrl), "product gallery component is missing");
  const source = readFileSync(galleryUrl, "utf8");

  for (const contract of [
    '"use client"',
    'aria-label="Product gallery"',
    "images.length > 1",
    "aria-pressed",
    "setActiveIndex(index)",
    "failedSources",
    "Image unavailable",
    "View image "
  ]) {
    assert.ok(source.includes(contract), `gallery contract is missing: ${contract}`);
  }
});

test("gallery uses the shared non-destructive product-image stage", () => {
  const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");

  assert.match(
    css,
    /\.product-media,\s*\.product-hero-media,\s*\.product-thumb\s*\{[\s\S]*?background:\s*#eee9df/
  );
  assert.match(css, /\.product-hero-media img,\s*\.product-thumb img\s*\{[\s\S]*?object-fit:\s*contain/);
  assert.match(css, /\.product-thumb\s*\{[\s\S]*?padding:\s*8px/);
});

test("purchase panel uses real variant presentation without shopper filler", () => {
  const source = readFileSync(
    new URL("../components/product-purchase-panel.tsx", import.meta.url),
    "utf8"
  );

  for (const contract of [
    "getVerifiedOptionGroups",
    "getVariantOptionSummary",
    "selectedVariant",
    "productId: product.id"
  ]) {
    assert.ok(source.includes(contract), `purchase panel contract is missing: ${contract}`);
  }

  for (const filler of [
    "Price set by WILDPATH category pricing.",
    "SKU unavailable from source",
    "demo product",
    "Add unavailable"
  ]) {
    assert.ok(!source.includes(filler), `purchase panel filler remains: ${filler}`);
  }
});

test("purchase panel renders adaptive controls only for verified option groups", () => {
  const panel = readFileSync(
    new URL("../components/product-purchase-panel.tsx", import.meta.url),
    "utf8"
  );

  assert.match(panel, /getVerifiedOptionGroups/);
  assert.match(panel, /resolveSelectedVariant/);
  assert.match(panel, /group\.control === "buttons"/);
  assert.match(panel, /<select/);
  assert.match(panel, /isVariantOptionValueSelectable/);
  assert.match(panel, /getVariantOptionSummary/);
  assert.doesNotMatch(panel, /SKU /);

  const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");
  assert.match(css, /\.variant-button-grid\s*\{/);
  assert.match(css, /\.variant-choice\[aria-pressed="true"\]\s*\{/);
  assert.match(css, /\.variant-select-field\s+select\s*\{/);
  assert.match(css, /\.selected-variant-summary\s*\{/);
});

test("A1 hierarchy keeps the shopper summary before gallery and provenance", () => {
  const source = readFileSync(
    new URL("../app/products/[handle]/page.tsx", import.meta.url),
    "utf8"
  );

  for (const contract of [
    "getProductGalleryImages",
    "getShopperTitle",
    "getShopperSummary",
    "getShopperSpecificationGroups",
    "getExternalProductLinks",
    'className="product-summary"',
    "<ProductGallery",
    'className="product-commerce"',
    'className="product-specifications"',
    'className="product-information"'
  ]) {
    assert.ok(source.includes(contract), `A1 page contract is missing: ${contract}`);
  }

  const summary = source.indexOf('className="product-summary"');
  const gallery = source.indexOf("<ProductGallery");
  const commerce = source.indexOf('className="product-commerce"');
  const information = source.indexOf('className="product-information"');
  assert.ok(summary < gallery && gallery < commerce && commerce < information);
  assert.ok(source.includes('prefetch={false}'), "static product back-link must not request an unavailable RSC payload");
});
