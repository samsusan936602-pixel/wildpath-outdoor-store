import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import {
  filterAndSortProducts,
  getActiveFilterCount,
  getCollectionHistoryMode,
  parseCollectionState,
  serializeCollectionState
} from "./collection-filters.ts";

const products = [
  {
    id: "tent",
    name: "Alpine Tent",
    brand: "Northline",
    vendor: "Northline",
    category: "Tents & Shelters",
    shortDescription: "A two-person shelter",
    price: 240,
    rating: 4.8,
    variants: []
  },
  {
    id: "lamp",
    name: "Camp Lantern",
    brand: "Trailworks",
    vendor: "Trailworks",
    category: "Lighting",
    shortDescription: "Warm campsite light",
    price: 55,
    rating: null,
    variants: [{ price: 45 }]
  }
] as never[];

test("parses supported collection URL state and ignores invalid values", () => {
  const state = parseCollectionState(
    new URLSearchParams("q=camp&category=Lighting&brand=Trailworks&min=20&max=80&sort=price-desc")
  );

  assert.deepEqual(state, {
    query: "camp",
    category: "Lighting",
    minPrice: "20",
    maxPrice: "80",
    sort: "price-desc"
  });
  assert.equal(
    parseCollectionState(new URLSearchParams("min=-1&max=nope&sort=random")).sort,
    "featured"
  );
});

test("serializes only active collection filters", () => {
  const params = serializeCollectionState({
    query: "lamp",
    category: "All Gear",
    minPrice: "",
    maxPrice: "100",
    sort: "featured"
  });

  assert.equal(params.toString(), "q=lamp&max=100");
});

test("filters across search, category and effective variant price without brand restriction", () => {
  const result = filterAndSortProducts(products, {
    query: "camp",
    category: "Lighting",
    minPrice: "40",
    maxPrice: "50",
    sort: "featured"
  });

  assert.deepEqual(result.map((product) => product.id), ["lamp"]);
});

test("sorts unrated products after rated products", () => {
  const result = filterAndSortProducts(products, {
    query: "",
    category: "All Gear",
    minPrice: "",
    maxPrice: "",
    sort: "rating-desc"
  });

  assert.deepEqual(result.map((product) => product.id), ["tent", "lamp"]);
});

test("counts shopper filters without treating sort as a filter", () => {
  assert.equal(
    getActiveFilterCount({
      query: "tent",
      category: "Tents & Shelters",
      minPrice: "",
      maxPrice: "300",
      sort: "price-asc"
    }),
    3
  );
});

test("records discrete filter changes in history without adding an entry per typed character", () => {
  assert.equal(getCollectionHistoryMode("category"), "push");
  assert.equal(getCollectionHistoryMode("sort"), "push");
  assert.equal(getCollectionHistoryMode("query"), "replace");
  assert.equal(getCollectionHistoryMode("minPrice"), "replace");
  assert.equal(getCollectionHistoryMode("maxPrice"), "replace");
});

test("Collections source removes the brand control and keeps search price and sort", () => {
  const source = readFileSync(
    new URL("../components/collection-browser.tsx", import.meta.url),
    "utf8"
  );

  assert.ok(!source.includes("Filter by brand"));
  assert.ok(!source.includes("const brands"));
  assert.ok(!source.includes("next.brand"));
  assert.match(source, /aria-label="Search products"/);
  assert.match(source, /aria-label="Filter by price range"/);
  assert.match(source, /aria-label="Sort products"/);
});
