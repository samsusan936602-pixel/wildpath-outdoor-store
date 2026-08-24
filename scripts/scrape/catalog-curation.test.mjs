import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";

const catalog = JSON.parse(
  fs.readFileSync(new URL("../../data/products/catalog.json", import.meta.url), "utf8"),
);

const reviewUrl = new URL("../../data/products/image-review.json", import.meta.url);
const aboCuration = JSON.parse(
  fs.readFileSync(new URL("../../data/products/abo-curation.json", import.meta.url), "utf8"),
);

test("ABO brands use canonical English storefront names", () => {
  const brands = new Set(catalog.map((product) => product.brand));

  assert.equal(brands.has("AmazonBasics"), false);
  assert.equal(brands.has("Amazon Basics"), true);
  assert.equal(brands.has("Amazonベーシック(AmazonBasics)"), false);
  assert.equal(brands.has("Amazon Brand - Solimo"), false);
  assert.equal(brands.has("Strathwood by Amazon.com"), false);
  assert.equal(brands.has("UMI"), false);
});

test("curated titles contain no encoded entities or truncation markers", () => {
  for (const product of catalog) {
    assert.doesNotMatch(product.name, /&(?:amp|quot|apos|lt|gt);/i, product.id);
    assert.doesNotMatch(product.name, /(?:…|\.\.\.)\s*$/, product.id);
  }
});

test("ABO products link to a marketplace product page and retain dataset provenance", () => {
  for (const product of catalog.filter((entry) => entry.id.startsWith("abo-"))) {
    assert.match(product.sourceUrl, /^https:\/\/www\.amazon\.[a-z.]+\/dp\/[A-Z0-9]{10}$/);
    assert.match(
      product.provenanceUrl,
      /^https:\/\/amazon-berkeley-objects\.s3\.amazonaws\.com\/listings\/metadata\/listings_\d+\.json\.gz#[A-Z0-9]{10}$/,
    );
  }
});

test("WILDPATH category pricing remains explicit after normalization", () => {
  for (const product of catalog) {
    assert.equal(product.priceSource, "wildpath-category-price-policy", product.id);
    for (const variant of product.variants) {
      assert.equal(variant.priceSource, "wildpath-category-price-policy", variant.id);
    }
  }
});

test("obvious merchandising false positives are recategorized", () => {
  const byId = new Map(catalog.map((product) => [product.id, product]));

  assert.equal(byId.get("abo-b07xynvf6l")?.category, "New Arrivals");
  assert.equal(aboCuration.products["abo-b0865r5f7n"]?.qualityStatus, "exclude");
  assert.equal(byId.has("abo-b0865r5f7n"), false);
});

test("Icecat Lighting titles are storefront-ready and retain supplier provenance", () => {
  const byId = new Map(catalog.map((product) => [product.id, product]));

  assert.equal(
    byId.get("icecat-122334355")?.name,
    "Sandberg Survivor AAA-Battery Flashlight",
  );
  for (const id of ["icecat-122334355", "icecat-122334356", "icecat-122334357"]) {
    const product = byId.get(id);
    assert.match(product.sourceUrl, /^https:\/\/sandberg\.world\/en-us\/(?:product|support)\//);
    assert.match(product.provenanceUrl, /^https:\/\/data\.icecat\.biz\/export\/freexml\/EN\/\d+\.xml$/);
  }
});

test("existing catalog image reviews have four criteria and current image paths", () => {
  assert.equal(fs.existsSync(reviewUrl), true, "image-review.json must exist");
  const reviews = JSON.parse(fs.readFileSync(reviewUrl, "utf8"));
  const byProductId = new Map(reviews.map((review) => [review.productId, review]));

  for (const review of reviews) {
    const product = catalog.find((candidate) => candidate.id === review.productId);
    const excluded = aboCuration.products[review.productId]?.qualityStatus === "exclude";
    assert.ok(product || excluded, `Review refers to unknown product ${review.productId}`);
    if (product) {
      assert.equal(review.imageSrc, product.imageSrc, `Stale review image for ${product.id}`);
    }
    assert.match(review.reviewedAt, /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
    assert.equal(typeof review.reviewer, "string");
    assert.notEqual(review.reviewer.trim(), "");
    assert.equal(typeof review.mainImageWatermarkFree, "boolean");
    assert.equal(typeof review.mainImageSubjectComplete, "boolean");
    assert.equal(typeof review.mainImageBackgroundClean, "boolean");
    assert.equal(typeof review.mainImageMatchesProduct, "boolean");
  }
});

test("known image defects are excluded or retained with a failed human review", () => {
  assert.equal(fs.existsSync(reviewUrl), true, "image-review.json must exist");
  const reviews = JSON.parse(fs.readFileSync(reviewUrl, "utf8"));
  const byProductId = new Map(reviews.map((review) => [review.productId, review]));

  assert.equal(aboCuration.products["abo-b07db667kt"]?.qualityStatus, "exclude");
  assert.equal(byProductId.has("abo-b07db667kt"), false);
  assert.equal(byProductId.get("abo-b0865r5f7n")?.mainImageBackgroundClean, false);
});

test("known cooler false positives remain excluded from normalization", () => {
  const byId = new Map(catalog.map((product) => [product.id, product]));
  for (const id of [
    "abo-b07db667kt",
    "abo-b07db67kh5",
    "abo-b07ttn59zw",
    "abo-b07bjzwjvn",
    "abo-b07d9k242b",
    "abo-b07nvh9hdd",
    "abo-b07nynwxbd",
  ]) {
    assert.equal(aboCuration.products[id]?.qualityStatus, "exclude", id);
    assert.equal(byId.has(id), false, id);
  }
});

test("localized catalog images meet the final 50 KB byte floor", () => {
  for (const product of catalog) {
    const imagePath = path.join(
      process.cwd(),
      "public",
      product.imageSrc.replace(/^\//, ""),
    );
    assert.ok(fs.statSync(imagePath).size >= 50000, product.id);
  }
});
