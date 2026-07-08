import { products } from "@/lib/catalog";

export async function getFeaturedProducts() {
  return products;
}

export const storefrontIntegrationNotes = {
  products:
    "Replace getFeaturedProducts with a Shopify Storefront products query or a backend /products endpoint.",
  cart:
    "Map local cart lines to Storefront cartCreate, cartLinesAdd, and checkoutUrl when live commerce is enabled.",
  policy:
    "Keep policy pages static, but source effective dates and regional disclosures from CMS or backend when available."
};
