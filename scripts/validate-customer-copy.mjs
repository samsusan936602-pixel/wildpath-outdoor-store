import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  containsNonEnglishCustomerText,
  getEnglishShopperSpecifications,
  getEnglishShopperSummary,
  getEnglishShopperTitle
} from "../lib/customer-copy.ts";

const products = JSON.parse(
  readFileSync(new URL("../data/products/catalog.json", import.meta.url), "utf8")
);

for (const product of products) {
  const values = [
    getEnglishShopperTitle(product),
    getEnglishShopperSummary(product) ?? "",
    ...getEnglishShopperSpecifications(product).flatMap(({ group, name, value }) => [
      group,
      name,
      value
    ])
  ].filter(Boolean);

  for (const value of values) {
    assert.equal(
      containsNonEnglishCustomerText(value),
      false,
      `Non-English customer copy: ${product.handle}: ${value}`
    );
    assert.doesNotMatch(
      value,
      /Amazon|Solimo|WILDPATH/i,
      `Marketplace brand in customer copy: ${product.handle}`
    );
  }
}

console.log(`Validated English customer copy for ${products.length} products.`);
