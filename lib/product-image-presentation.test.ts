import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { getProductImageDensity } from "./product-image-presentation.ts";

const readSource = (relativePath: string) =>
  readFileSync(new URL(relativePath, import.meta.url), "utf8");

test("classifies normal source geometry as standard", () => {
  assert.equal(getProductImageDensity({ width: 900, height: 900 }), "standard");
  assert.equal(getProductImageDensity({ width: 1200, height: 1000 }), "standard");
});

test("gives long subjects the airy edge allowance", () => {
  assert.equal(getProductImageDensity({ width: 1800, height: 900 }), "airy");
  assert.equal(getProductImageDensity({ width: 700, height: 1400 }), "airy");
});

test("invalid geometry falls back to standard", () => {
  assert.equal(getProductImageDensity({ width: 0, height: 900 }), "standard");
  assert.equal(getProductImageDensity({ width: 900, height: 0 }), "standard");
});

test("shared product cards use non-destructive density framing", () => {
  const card = readSource("../components/product-card.tsx");
  const css = readSource("../app/globals.css");
  const home = readSource("../app/page.tsx");
  const homeShowcase = readSource("../components/home-product-showcase.tsx");
  const collections = readSource("../components/collection-browser.tsx");
  const mediaRule = css.match(/\.product-media img\s*\{([\s\S]*?)\}/)?.[1] ?? "";

  assert.match(card, /getProductImageDensity/);
  assert.match(card, /product-media-density-/);
  assert.match(mediaRule, /object-fit:\s*contain/);
  assert.doesNotMatch(mediaRule, /object-fit:\s*cover/);
  assert.doesNotMatch(mediaRule, /scale\(1\.16\)/);
  assert.match(css, /\.product-media-density-airy img/);
  assert.match(css, /\.product-media\s*\{[\s\S]*?padding:\s*clamp\(14px,\s*1\.6vw,\s*20px\)/);
  assert.match(css, /\.product-media-density-standard img\s*\{[\s\S]*?max-width:\s*92%/);
  assert.match(css, /\.product-media-density-airy img\s*\{[\s\S]*?max-width:\s*100%/);
  assert.match(home, /<HomeProductShowcase/);
  assert.match(homeShowcase, /<ProductCard/);
  assert.match(collections, /<ProductCard/);
});
