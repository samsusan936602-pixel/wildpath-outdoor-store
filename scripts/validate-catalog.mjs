import fs from "node:fs";
import path from "node:path";

const catalogPath = process.argv[2];
const sampleMode = catalogPath.includes("sample-catalog") || process.argv.includes("--sample");
const enforceMinimums = !sampleMode;
const requireImageReview = !sampleMode || process.argv.includes("--require-image-review");
const enforceImageApproval = !sampleMode;
const root = process.cwd();
const records = JSON.parse(fs.readFileSync(catalogPath, "utf8"));
const imageReviewPath = path.join(root, "data", "products", "image-review.json");
const imageReviews = fs.existsSync(imageReviewPath)
  ? JSON.parse(fs.readFileSync(imageReviewPath, "utf8"))
  : null;
const errors = [];
const ids = new Set();
const handles = new Set();
const sourceUrls = new Set();

const requiredCategories = [
  "New Arrivals",
  "Tents & Shelters",
  "Packs & Bags",
  "Camp Kitchen",
  "Lighting",
  "Coolers",
  "Hike & Explore"
];

const minimums = {
  "New Arrivals": 25,
  "Tents & Shelters": 25,
  "Packs & Bags": 25,
  "Camp Kitchen": 25,
  Lighting: 25,
  Coolers: 25,
  "Hike & Explore": 25
};

const counts = Object.fromEntries(requiredCategories.map((category) => [category, 0]));

const getImageReview = (product) => {
  if (product.imageReview) return product.imageReview;
  if (!imageReviews) return null;
  if (Array.isArray(imageReviews)) {
    return imageReviews.find((review) => review.productId === product.id) ?? null;
  }
  return imageReviews[product.id] ?? imageReviews[product.handle] ?? null;
};

for (const product of records) {
  if (ids.has(product.id)) errors.push(`Duplicate id: ${product.id}`);
  ids.add(product.id);
  if (handles.has(product.handle)) errors.push(`Duplicate handle: ${product.handle}`);
  handles.add(product.handle);
  if (!requiredCategories.includes(product.category)) errors.push(`Invalid category for ${product.id}: ${product.category}`);
  if (requiredCategories.includes(product.category)) counts[product.category] += 1;
  if (!product.sourceUrl) errors.push(`Missing sourceUrl: ${product.id}`);
  if (!product.provenanceUrl) errors.push(`Missing provenanceUrl: ${product.id}`);
  if (product.id.startsWith("abo-") && product.sourceUrl.includes("amazon-berkeley-objects")) {
    errors.push(`ABO sourceUrl must link to a product page: ${product.id}`);
  }
  if (product.id.startsWith("abo-") && !product.provenanceUrl?.includes("amazon-berkeley-objects")) {
    errors.push(`ABO provenanceUrl must retain dataset traceability: ${product.id}`);
  }
  if (sourceUrls.has(product.sourceUrl)) errors.push(`Duplicate sourceUrl: ${product.sourceUrl}`);
  sourceUrls.add(product.sourceUrl);
  if (product.currency !== "USD") errors.push(`Invalid currency for ${product.id}: ${product.currency}`);
  if (!Number.isFinite(product.price) || product.price <= 0) errors.push(`Invalid price for ${product.id}`);
  if (product.priceSource !== "wildpath-category-price-policy") errors.push(`Invalid priceSource for ${product.id}: ${product.priceSource}`);
  if (!product.imageSrc.startsWith("/images/products/")) errors.push(`Main image must be local: ${product.id}`);
  if (product.images.length === 0) errors.push(`Missing images: ${product.id}`);
  if (product.variants.length === 0) errors.push(`Missing variants: ${product.id}`);
  if (requireImageReview) {
    const imageReview = getImageReview(product);
    if (!imageReview) errors.push(`Missing image review: ${product.id}`);
    if (imageReview && imageReview.imageSrc !== product.imageSrc) errors.push(`Image review is stale for ${product.id}: ${imageReview.imageSrc ?? "missing imageSrc"}`);
    if (imageReview && typeof imageReview.mainImageWatermarkFree !== "boolean") errors.push(`Image review missing watermark decision: ${product.id}`);
    if (imageReview && typeof imageReview.mainImageSubjectComplete !== "boolean") errors.push(`Image review missing subject decision: ${product.id}`);
    if (imageReview && typeof imageReview.mainImageBackgroundClean !== "boolean") errors.push(`Image review missing background decision: ${product.id}`);
    if (imageReview && typeof imageReview.mainImageMatchesProduct !== "boolean") errors.push(`Image review missing product-match decision: ${product.id}`);
    if (enforceImageApproval && imageReview?.mainImageWatermarkFree !== true) errors.push(`Main image review must confirm watermark-free: ${product.id}`);
    if (enforceImageApproval && imageReview?.mainImageSubjectComplete !== true) errors.push(`Main image review must confirm complete subject: ${product.id}`);
    if (enforceImageApproval && imageReview?.mainImageBackgroundClean !== true) errors.push(`Main image review must confirm clean background: ${product.id}`);
    if (enforceImageApproval && imageReview?.mainImageMatchesProduct !== true) errors.push(`Main image review must confirm product match: ${product.id}`);
    if (imageReview && !imageReview.reviewedAt) errors.push(`Image review missing reviewedAt: ${product.id}`);
    if (imageReview && !imageReview.reviewer) errors.push(`Image review missing reviewer: ${product.id}`);
  }
  for (const image of product.images) {
    if (!image.src.startsWith("/images/products/")) errors.push(`Hotlinked image: ${product.id} ${image.src}`);
    if (!image.alt) errors.push(`Missing image alt: ${product.id} ${image.src}`);
    if (!Number.isFinite(image.width) || image.width < 700) errors.push(`Image width too small: ${product.id} ${image.src}`);
    if (!Number.isFinite(image.height) || image.height < 700) errors.push(`Image height too small: ${product.id} ${image.src}`);
    const diskPath = path.join(root, "public", image.src.replace(/^\//, ""));
    if (!fs.existsSync(diskPath)) errors.push(`Image file missing: ${diskPath}`);
    const stat = fs.existsSync(diskPath) ? fs.statSync(diskPath) : null;
    if (stat && stat.size < 50000) errors.push(`Image file too small: ${diskPath}`);
  }
  for (const variant of product.variants) {
    if (!variant.id) errors.push(`Missing variant id: ${product.id}`);
    if (!variant.title) errors.push(`Missing variant title: ${product.id}`);
    if (!Number.isFinite(variant.price) || variant.price <= 0) errors.push(`Invalid variant price: ${product.id} ${variant.id}`);
    if (variant.priceSource !== product.priceSource) errors.push(`Variant priceSource mismatch: ${product.id} ${variant.id}`);
    if (variant.sku === "" && variant.missingSku !== true) errors.push(`Empty SKU must set missingSku: ${product.id} ${variant.id}`);
    if (variant.sku !== "" && variant.missingSku === true) errors.push(`SKU present but missingSku true: ${product.id} ${variant.id}`);
  }
}

if (enforceMinimums) {
  for (const [category, minimum] of Object.entries(minimums)) {
    if (counts[category] < minimum) errors.push(`${category} has ${counts[category]} products, expected at least ${minimum}`);
  }
  if (records.length < 175) errors.push(`Catalog has ${records.length} products, expected at least 175`);
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}

console.log(`Catalog valid: ${records.length} products`);
