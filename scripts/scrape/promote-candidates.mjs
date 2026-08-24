import fs from "node:fs/promises";
import path from "node:path";
import { buildPromotedPayload } from "./candidate-promotion.mjs";

const root = process.cwd();
const sourceId = process.env.PROMOTE_SOURCE_ID?.trim();
const category = process.env.PROMOTE_CATEGORY?.trim();
const selectedIds = new Set(
  (process.env.PROMOTE_PRODUCT_IDS ?? "").split(",").map((id) => id.trim()).filter(Boolean),
);
if (!sourceId || !category || selectedIds.size === 0) {
  throw new Error("PROMOTE_SOURCE_ID, PROMOTE_CATEGORY, and PROMOTE_PRODUCT_IDS are required.");
}
if (!new Set(["amazon-berkeley-objects", "open-icecat"]).has(sourceId)) {
  throw new Error(`Unsupported promotion source: ${sourceId}`);
}

const slug = category.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const candidatePath = path.join(root, "data", "candidates", sourceId, `${slug}.json`);
const rawPath = path.join(root, "data", "raw", sourceId, `${slug}.json`);
const curationPath = path.join(
  root,
  "data",
  "products",
  sourceId === "amazon-berkeley-objects" ? "abo-curation.json" : "icecat-curation.json",
);
const reviewPath = path.join(root, "data", "products", "image-review.json");
const readJson = async (filePath) => JSON.parse(await fs.readFile(filePath, "utf8"));
const [candidatePayload, existingPayload, curation, imageReviews] = await Promise.all([
  readJson(candidatePath),
  readJson(rawPath).catch((error) => error?.code === "ENOENT" ? { sourceId, category, categorySlug: slug, records: [] } : Promise.reject(error)),
  readJson(curationPath),
  readJson(reviewPath),
]);
const next = buildPromotedPayload({ existingPayload, candidatePayload, selectedIds, curation, imageReviews });
await fs.mkdir(path.dirname(rawPath), { recursive: true });
const tempPath = `${rawPath}.tmp`;
await fs.writeFile(tempPath, `${JSON.stringify(next, null, 2)}\n`);
await fs.rename(tempPath, rawPath);
console.log(`Promoted ${selectedIds.size} candidate(s) into ${path.relative(root, rawPath)}.`);
