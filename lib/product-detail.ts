import type {
  Product,
  ProductImage,
  ProductSpecification,
  ProductVariant
} from "./types.ts";
import {
  getEnglishShopperSummary,
  getEnglishShopperTitle
} from "./customer-copy.ts";

export type ShopperSpecificationGroup = {
  group: string;
  specifications: ProductSpecification[];
};

export type VariantOptionGroup = {
  name: string;
  values: string[];
  control: "buttons" | "select";
};

export const getProductGalleryImages = (product: Product): ProductImage[] => {
  const seen = new Set<string>();

  return [...product.images]
    .sort((left, right) =>
      left.role === "main" ? -1 : right.role === "main" ? 1 : 0
    )
    .filter((image) => {
      const valid =
        image.src.startsWith("/images/") &&
        image.width > 0 &&
        image.height > 0;

      if (!valid || seen.has(image.src)) return false;
      seen.add(image.src);
      return true;
    });
};

const escapeRegExp = (value: string) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const getLegacyShopperTitle = (product: Product): string => {
  let title = product.name
    .trim()
    .replace(/Amazon\s*(?:Brand|Basics)?/gi, "");

  const normalizedBrand = product.brand.trim();
  const primaryBrand = normalizedBrand.split(/[\s:–—-]+/)[0] ?? "";
  const supplierLabels = [
    normalizedBrand,
    primaryBrand.length >= 3 ? primaryBrand : "",
    product.vendor.trim()
  ];

  for (const label of supplierLabels) {
    const normalizedLabel = label.trim();
    if (!normalizedLabel) continue;
    title = title
      .replace(new RegExp(`\\bby\\s+${escapeRegExp(normalizedLabel)}\\b`, "gi"), "")
      .replace(new RegExp(escapeRegExp(normalizedLabel), "gi"), "");
  }

  title = title
    .replace(/\s+[\-–—]\s+/g, " ")
    .replace(/\s*:\s*/g, " ")
    .replace(/\bby\s*$/i, "")
    .replace(/\s{2,}/g, " ")
    .replace(/^\s*[\-–—:,]+\s*|\s*[\-–—:,]+\s*$/g, "")
    .trim();

  return title || "Outdoor gear";
};

export const getShopperSummary = (product: Product): string | null =>
  getEnglishShopperSummary(product);

export const getShopperTitle = (product: Product): string =>
  getEnglishShopperTitle(product) || getLegacyShopperTitle(product);

export const getShopperSpecificationGroups = (
  specifications: ProductSpecification[]
): ShopperSpecificationGroup[] => {
  const groups = new Map<string, ProductSpecification[]>();

  for (const specification of specifications) {
    const group = specification.group.trim();
    if (
      !group ||
      /^(dataset|category)$/i.test(group) ||
      !specification.name.trim() ||
      !specification.value.trim()
    ) {
      continue;
    }

    const entries = groups.get(group) ?? [];
    entries.push(specification);
    groups.set(group, entries);
  }

  return [...groups].map(([group, groupedSpecifications]) => ({
    group,
    specifications: groupedSpecifications
  }));
};

export const getVariantPresentation = (variants: ProductVariant[]) => ({
  selectedVariant: variants[0] ?? null,
  showSelector: variants.length > 1
});

export const getVerifiedOptionGroups = (
  variants: ProductVariant[]
): VariantOptionGroup[] => {
  if (variants.length < 2) return [];

  const groups = new Map<string, string[]>();
  for (const variant of variants) {
    for (const [name, value] of Object.entries(variant.optionValues)) {
      const normalizedName = name.trim();
      const normalizedValue = value.trim();
      if (!normalizedName || !normalizedValue) continue;
      const values = groups.get(normalizedName) ?? [];
      if (!values.includes(normalizedValue)) values.push(normalizedValue);
      groups.set(normalizedName, values);
    }
  }

  return [...groups.entries()]
    .filter(([, values]) => values.length > 1)
    .map(([name, values]) => ({
      name,
      values,
      control: values.length >= 5 ? "select" : "buttons"
    }));
};

export const resolveSelectedVariant = (
  variants: ProductVariant[],
  selections: Record<string, string>
): ProductVariant | null =>
  variants.find((variant) => {
    const entries = Object.entries(variant.optionValues).filter(
      ([name, value]) => name.trim() && value.trim()
    );
    return (
      entries.length > 0 &&
      entries.length === Object.keys(selections).length &&
      entries.every(([name, value]) => selections[name] === value)
    );
  }) ?? null;

export const isVariantOptionValueSelectable = (
  variants: ProductVariant[],
  selections: Record<string, string>,
  optionName: string,
  optionValue: string
) => {
  const candidate = { ...selections, [optionName]: optionValue };
  return variants.some((variant) =>
    Object.entries(candidate).every(
      ([name, value]) => variant.optionValues[name] === value
    )
  );
};

export const getVariantOptionSummary = (variant: ProductVariant): string =>
  Object.values(variant.optionValues)
    .map((value) => value.trim())
    .filter(Boolean)
    .join(" / ");

const isHttpUrl = (value: string) => {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
};

export const getExternalProductLinks = (product: Product) => {
  const candidates = [
    { label: "Original product", href: product.sourceUrl },
    { label: "Catalog source", href: product.provenanceUrl }
  ];
  const seen = new Set<string>();

  return candidates.filter(({ href }) => {
    if (!isHttpUrl(href) || seen.has(href)) return false;
    seen.add(href);
    return true;
  });
};
