import { franc } from "franc-min";
import type { Product, ProductSpecification } from "./types.ts";

const CJK = /[\u3040-\u30ff\u3400-\u9fff\uf900-\ufaff]/u;
const MARKETPLACE = /\b(?:Amazon[A-Za-z]*(?:\s+Brand)?|Solimo|Eono\s+by\s+Amazon)\b/gi;
const HTML = /<[^>]+>/g;
const WORD = /[A-Za-z]+(?:['’-][A-Za-z]+)?/g;
const SHORT_ENGLISH_WORDS = new Set([
  "a", "an", "the", "and", "for", "with", "of", "to", "in", "on",
  "camp", "camping", "outdoor", "gear", "set", "pack", "bag", "mug",
  "cast", "iron", "steel", "light", "black", "white", "green", "blue",
  "size", "color", "capacity", "material", "construction", "compact",
  "durable", "portable", "water", "cook", "kitchen", "tent", "shelter",
  "trail", "stove", "non", "stick", "renewed", "premium", "stainless",
  "saucepan", "flashlight", "chair", "hammock", "pillow", "cooler"
]);

const normalizeText = (value: string) =>
  value
    .replace(HTML, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s{2,}/g, " ")
    .trim();

export const containsNonEnglishCustomerText = (value: string): boolean => {
  const normalized = normalizeText(value);
  if (!normalized) return false;
  if (CJK.test(normalized)) return true;

  const words = normalized.match(WORD) ?? [];
  if (words.length === 1) return false;

  const englishAnchors = words.filter((word) =>
    SHORT_ENGLISH_WORDS.has(word.toLowerCase())
  ).length;
  if (englishAnchors >= 2) return false;

  if (words.length < 5) {
    return englishAnchors === 0 && franc(normalized, { minLength: 3 }) !== "eng";
  }

  return franc(normalized, { minLength: 3 }) !== "eng";
};

const cleanMarketplaceText = (value: string) =>
  normalizeText(value)
    .replace(MARKETPLACE, "")
    .replace(/\s+[\-–—]\s+/g, " ")
    .replace(/\s{2,}/g, " ")
    .replace(/^\s*[-–—,:]+\s*|\s*[-–—,:]+\s*$/g, "")
    .trim();

const usableEnglish = (value: string): string | null => {
  const cleaned = cleanMarketplaceText(value);
  return cleaned && !containsNonEnglishCustomerText(cleaned) ? cleaned : null;
};

const escapeRegExp = (value: string) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const getEnglishShopperTitle = (product: Product): string => {
  let title = cleanMarketplaceText(product.name);
  const brand = cleanMarketplaceText(product.brand);
  const vendor = cleanMarketplaceText(product.vendor);
  const labels = [brand, brand.split(/[\s:–—-]+/)[0] ?? "", vendor]
    .filter((label) => label.length >= 3);

  for (const label of labels) {
    title = title
      .replace(new RegExp(`\\bby\\s+${escapeRegExp(label)}\\b`, "gi"), "")
      .replace(new RegExp(escapeRegExp(label), "gi"), "");
  }

  title = title
    .replace(/\bby\s*$/i, "")
    .replace(/\s{2,}/g, " ")
    .trim();
  return title && !containsNonEnglishCustomerText(title)
    ? title
    : `${product.category} Gear`;
};

export const getEnglishShopperSummary = (product: Product): string | null =>
  usableEnglish(product.shortDescription) ?? usableEnglish(product.description);

export const getEnglishShopperSpecifications = (
  product: Product
): ProductSpecification[] =>
  product.specifications.filter(({ group, name, value }) =>
    [group, name, value].every((entry) => Boolean(usableEnglish(entry)))
  );
