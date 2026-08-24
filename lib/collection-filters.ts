import type { Product } from "./types";

export const collectionSortValues = [
  "featured",
  "price-asc",
  "price-desc",
  "rating-desc"
] as const;

export type CollectionSort = (typeof collectionSortValues)[number];

export type CollectionState = {
  query: string;
  category: string;
  minPrice: string;
  maxPrice: string;
  sort: CollectionSort;
};

export const defaultCollectionState: CollectionState = {
  query: "",
  category: "All Gear",
  minPrice: "",
  maxPrice: "",
  sort: "featured"
};

export type CollectionHistoryMode = "push" | "replace";

export function getCollectionHistoryMode(
  key: keyof CollectionState
): CollectionHistoryMode {
  return key === "query" || key === "minPrice" || key === "maxPrice"
    ? "replace"
    : "push";
}

const parsePrice = (value: string | null) => {
  if (!value) return "";
  const price = Number(value);
  return Number.isFinite(price) && price >= 0 ? String(price) : "";
};

export function parseCollectionState(params: URLSearchParams): CollectionState {
  const sort = params.get("sort");
  return {
    query: params.get("q")?.trim() ?? "",
    category: params.get("category")?.trim() || "All Gear",
    minPrice: parsePrice(params.get("min")),
    maxPrice: parsePrice(params.get("max")),
    sort: collectionSortValues.includes(sort as CollectionSort)
      ? (sort as CollectionSort)
      : "featured"
  };
}

export function serializeCollectionState(state: CollectionState) {
  const params = new URLSearchParams();
  if (state.query.trim()) params.set("q", state.query.trim());
  if (state.category !== "All Gear") params.set("category", state.category);
  if (state.minPrice) params.set("min", state.minPrice);
  if (state.maxPrice) params.set("max", state.maxPrice);
  if (state.sort !== "featured") params.set("sort", state.sort);
  return params;
}

export function getActiveFilterCount(state: CollectionState) {
  return [
    state.query.trim(),
    state.category === "All Gear" ? "" : state.category,
    state.minPrice,
    state.maxPrice
  ].filter(Boolean).length;
}

const effectivePrice = (product: Product) =>
  product.variants[0]?.price ?? product.price;

export function filterAndSortProducts(
  products: Product[],
  state: CollectionState
) {
  const query = state.query.trim().toLowerCase();
  const minPrice = state.minPrice === "" ? null : Number(state.minPrice);
  const maxPrice = state.maxPrice === "" ? null : Number(state.maxPrice);

  const matches = products.filter((product) => {
    const price = effectivePrice(product);
    const haystack = [
      product.name,
      product.brand,
      product.vendor,
      product.category,
      product.shortDescription
    ]
      .join(" ")
      .toLowerCase();

    return (
      (state.category === "All Gear" || product.category === state.category) &&
      (!query || haystack.includes(query)) &&
      (minPrice === null || price >= minPrice) &&
      (maxPrice === null || price <= maxPrice)
    );
  });

  return matches
    .map((product, index) => ({ product, index }))
    .sort((a, b) => {
      if (state.sort === "price-asc") {
        return effectivePrice(a.product) - effectivePrice(b.product);
      }
      if (state.sort === "price-desc") {
        return effectivePrice(b.product) - effectivePrice(a.product);
      }
      if (state.sort === "rating-desc") {
        return (b.product.rating ?? -1) - (a.product.rating ?? -1);
      }
      return a.index - b.index;
    })
    .map(({ product }) => product);
}
