import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import {
  containsNonEnglishCustomerText,
  getEnglishShopperSpecifications,
  getEnglishShopperSummary,
  getEnglishShopperTitle
} from "./customer-copy.ts";
import type { Product } from "./types.ts";

const products = JSON.parse(
  readFileSync(new URL("../data/products/catalog.json", import.meta.url), "utf8")
) as Product[];

const product = (overrides: Partial<Product> = {}): Product => ({
  id: "p-1",
  handle: "camp-cook-set",
  brand: "Amazon Basics",
  vendor: "Amazon",
  name: "Amazon Basics Pre-Seasoned Cast Iron Cookware Set",
  category: "Camp Kitchen",
  currency: "USD",
  price: 229,
  priceSource: "wildpath-category-price-policy",
  compareAtPrice: null,
  rating: null,
  reviews: null,
  ratingSourceUrl: null,
  imageSrc: "/images/products/camp-kitchen/item/main.webp",
  colors: [],
  shortDescription: "预调味铸铁套装",
  description: "A durable cast iron set for camp cooking.",
  specs: [],
  specifications: [],
  images: [],
  variants: [],
  sourceUrl: "https://example.com/source",
  provenanceUrl: "https://example.com/provenance",
  scrapedAt: "2026-07-13T00:00:00.000Z",
  ...overrides
});

test("detects CJK and longer non-English Latin-script customer copy", () => {
  assert.equal(containsNonEnglishCustomerText("预调味铸铁套装"), true);
  assert.equal(
    containsNonEnglishCustomerText(
      "Mochila ligera para actividades al aire libre y viajes diarios."
    ),
    true
  );
  assert.equal(
    containsNonEnglishCustomerText(
      "Lichtgewicht rugzak voor dagelijks reizen en buitenactiviteiten."
    ),
    true
  );
  assert.equal(
    containsNonEnglishCustomerText(
      "A lightweight backpack for daily travel and outdoor activities."
    ),
    false
  );
});

test("removes marketplace branding and keeps an English product subject", () => {
  assert.equal(
    getEnglishShopperTitle(product()),
    "Pre-Seasoned Cast Iron Cookware Set"
  );
});

test("falls back from a non-English short description to verified English description", () => {
  assert.equal(
    getEnglishShopperSummary(product()),
    "A durable cast iron set for camp cooking."
  );
});

test("omits a summary when no verified English copy exists", () => {
  assert.equal(
    getEnglishShopperSummary(product({ description: "铸铁套装" })),
    null
  );
});

test("keeps only specifications whose group, name, and value are English", () => {
  const result = getEnglishShopperSpecifications(
    product({
      specifications: [
        { group: "Construction", name: "Material", value: "Cast iron" },
        { group: "Detalles", name: "Material", value: "Hierro fundido duradero" }
      ]
    })
  );

  assert.deepEqual(result, [
    { group: "Construction", name: "Material", value: "Cast iron" }
  ]);
});

test("all rendered catalog copy passes the English-only presentation boundary", () => {
  for (const item of products) {
    const values = [
      getEnglishShopperTitle(item),
      getEnglishShopperSummary(item) ?? "",
      ...getEnglishShopperSpecifications(item).flatMap(({ group, name, value }) => [
        group,
        name,
        value
      ])
    ];

    for (const value of values.filter(Boolean)) {
      assert.equal(
        containsNonEnglishCustomerText(value),
        false,
        `${item.handle}: ${value}`
      );
      assert.doesNotMatch(value, /Amazon|Solimo|WILDPATH/i, item.handle);
    }
  }
});

test("Node tests and Next.js share explicit TypeScript source imports", () => {
  const source = readFileSync(
    new URL("./product-detail.ts", import.meta.url),
    "utf8"
  );
  const tsconfig = JSON.parse(
    readFileSync(new URL("../tsconfig.json", import.meta.url), "utf8")
  );

  assert.match(source, /from\s+["']\.\/customer-copy\.ts["']/);
  assert.equal(tsconfig.compilerOptions.noEmit, true);
  assert.equal(tsconfig.compilerOptions.allowImportingTsExtensions, true);
});
