import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";

test("candidate import roots stay inside data/candidates", async () => {
  const { resolveImportOutputRoot } = await import("./candidate-paths.mjs");
  const root = await fs.mkdtemp(path.join(os.tmpdir(), "wildpath-candidates-"));
  try {
    assert.equal(
      resolveImportOutputRoot({
        root,
        sourceId: "open-icecat",
        configuredRoot: "data/candidates/open-icecat",
      }),
      path.join(root, "data", "candidates", "open-icecat"),
    );
    assert.throws(
      () => resolveImportOutputRoot({ root, sourceId: "open-icecat", configuredRoot: "../escape" }),
      /data\/candidates/,
    );
  } finally {
    await fs.rm(root, { recursive: true, force: true });
  }
});

test("raw import refuses to overwrite an existing category without candidate output", async () => {
  const { assertRawCategoryWritable } = await import("./candidate-paths.mjs");
  const root = await fs.mkdtemp(path.join(os.tmpdir(), "wildpath-raw-"));
  try {
    const outputRoot = path.join(root, "data", "raw", "open-icecat");
    await fs.mkdir(outputRoot, { recursive: true });
    await fs.writeFile(path.join(outputRoot, "coolers.json"), "existing\n");
    await assert.rejects(
      assertRawCategoryWritable({ outputRoot, categorySlug: "coolers", candidateMode: false }),
      /refusing to overwrite/i,
    );
  } finally {
    await fs.rm(root, { recursive: true, force: true });
  }
});

test("image input roots default to raw and candidate roots cannot escape", async () => {
  const { resolveImageInputRoot } = await import("./candidate-paths.mjs");
  const root = path.resolve("fixture-root");
  assert.equal(resolveImageInputRoot({ root }), path.join(root, "data", "raw"));
  assert.equal(
    resolveImageInputRoot({ root, configuredRoot: "data/candidates" }),
    path.join(root, "data", "candidates"),
  );
  assert.throws(
    () => resolveImageInputRoot({ root, configuredRoot: "data/raw" }),
    /data\/candidates/,
  );
});

const approvedRecord = (id, title = `Camping Cooler ${id}`) => ({
  sourceUrl: `https://example.test/${id}`,
  fetchedAt: "2026-07-12T00:00:00.000Z",
  rawProduct: {
    id,
    handle: title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
    name: title,
    brand: "Trail Brand",
    vendor: "Trail Brand",
    category: "Coolers",
    price: 99.95,
    priceSource: "wildpath-category-price-policy",
    rating: null,
    reviews: null,
  },
  rawVariants: [{
    id: `${id}-default`,
    sku: "",
    title: "Default",
    price: 99.95,
    priceSource: "wildpath-category-price-policy",
    available: null,
  }],
  rawImages: [{
    src: `/images/products/coolers/${id}/main.webp`,
    sourceUrl: `https://example.test/${id}.jpg`,
    width: 900,
    height: 900,
    alt: title,
  }],
});

const admissionFor = (record) => ({
  products: {
    [record.rawProduct.id]: {
      catalogAdmission: "approved",
      catalogAdmissionNote: "Outdoor cooler title, category, source, brand, and localized main image checked.",
      catalogReviewedAt: "2026-07-12T00:00:00.000Z",
    },
  },
});

const reviewFor = (record) => [{
  productId: record.rawProduct.id,
  imageSrc: record.rawImages[0].src,
  reviewedAt: "2026-07-12T00:00:00.000Z",
  reviewer: "codex-visual-review",
  mainImageWatermarkFree: true,
  mainImageSubjectComplete: true,
  mainImageBackgroundClean: true,
  mainImageMatchesProduct: true,
}];

test("promotion appends only explicitly selected approved local records", async () => {
  const { buildPromotedPayload } = await import("./candidate-promotion.mjs");
  const existing = approvedRecord("existing-1", "Existing Ice Chest");
  const selected = approvedRecord("candidate-1");
  const ignored = approvedRecord("candidate-2");
  const next = buildPromotedPayload({
    existingPayload: { category: "Coolers", records: [existing] },
    candidatePayload: { category: "Coolers", records: [selected, ignored] },
    selectedIds: new Set(["candidate-1"]),
    curation: admissionFor(selected),
    imageReviews: reviewFor(selected),
  });
  assert.deepEqual(next.records.map((record) => record.rawProduct.id), ["existing-1", "candidate-1"]);
  assert.equal(next.records[1].rawVariants[0].sku, "");
  assert.equal(next.records[1].rawProduct.priceSource, "wildpath-category-price-policy");
});

test("promotion rejects duplicate ids and normalized titles", async () => {
  const { buildPromotedPayload } = await import("./candidate-promotion.mjs");
  const existing = approvedRecord("existing-1", "Trail Cooler 25 L");
  const duplicateId = approvedRecord("existing-1", "Different Cooler");
  assert.throws(() => buildPromotedPayload({
    existingPayload: { records: [existing] },
    candidatePayload: { records: [duplicateId] },
    selectedIds: new Set(["existing-1"]),
    curation: admissionFor(duplicateId),
    imageReviews: reviewFor(duplicateId),
  }), /duplicate product id/i);

  const duplicateTitle = approvedRecord("candidate-2", " trail COOLER, 25 l ");
  assert.throws(() => buildPromotedPayload({
    existingPayload: { records: [existing] },
    candidatePayload: { records: [duplicateTitle] },
    selectedIds: new Set(["candidate-2"]),
    curation: admissionFor(duplicateTitle),
    imageReviews: reviewFor(duplicateTitle),
  }), /duplicate normalized title/i);
});

test("promotion requires admission and a matching approved human image review", async () => {
  const { buildPromotedPayload } = await import("./candidate-promotion.mjs");
  const record = approvedRecord("candidate-1");
  assert.throws(() => buildPromotedPayload({
    existingPayload: { records: [] }, candidatePayload: { records: [record] },
    selectedIds: new Set(["candidate-1"]), curation: { products: {} }, imageReviews: reviewFor(record),
  }), /catalog admission/i);
  const failedReview = reviewFor(record);
  failedReview[0].mainImageMatchesProduct = false;
  assert.throws(() => buildPromotedPayload({
    existingPayload: { records: [] }, candidatePayload: { records: [record] },
    selectedIds: new Set(["candidate-1"]), curation: admissionFor(record), imageReviews: failedReview,
  }), /approved image review/i);
  record.rawImages[0].src = "https://example.test/remote.jpg";
  assert.throws(() => buildPromotedPayload({
    existingPayload: { records: [] }, candidatePayload: { records: [record] },
    selectedIds: new Set(["candidate-1"]), curation: admissionFor(record), imageReviews: reviewFor(record),
  }), /localized image/i);
});
