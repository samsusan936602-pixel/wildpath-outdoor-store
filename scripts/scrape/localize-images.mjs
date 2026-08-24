import fs from "node:fs/promises";
import { execFile } from "node:child_process";
import { randomUUID } from "node:crypto";
import path from "node:path";
import { promisify } from "node:util";
import sharp from "sharp";
import { writeCatalogImage } from "./image-output.mjs";
import { createIdSelector, selectSourcesById } from "./source-selection.mjs";
import { resolveImageInputRoot } from "./candidate-paths.mjs";

const execFileAsync = promisify(execFile);
const minimumWidth = 700;
const minimumHeight = 700;
const minimumBytes = 50000;
const maxImagesPerProduct = Number.parseInt(process.env.IMAGE_LIMIT_PER_PRODUCT ?? "2", 10);
const localizationConcurrency = Number.parseInt(process.env.IMAGE_LOCALIZE_CONCURRENCY ?? "4", 10);
const allowedExtensions = new Set([".jpg", ".jpeg", ".png", ".webp"]);
const blockedImageTokens = [
  "watermark",
  "review",
  "user",
  "thumbnail",
  "thumb",
  "icon",
  "sprite",
  "logo",
  "badge",
  "swatch",
];

const root = process.cwd();
const auditPath = path.join(root, "data", "sources", "source-audit.json");
const rawRoot = resolveImageInputRoot({
  root,
  configuredRoot: process.env.IMAGE_INPUT_ROOT?.trim(),
});
const publicRoot = path.join(root, "public");
const downloadCacheRoot = path.join(root, "data", "cache", "image-downloads");
const aboCurationPath = path.join(root, "data", "products", "abo-curation.json");

const readJson = async (filePath) =>
  JSON.parse(await fs.readFile(filePath, "utf8"));

const slugify = (value) =>
  `${value}`
    .trim()
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120)
    .replace(/-+$/, "");

const firstString = (...values) => {
  for (const value of values) {
    if (typeof value === "string" && value.trim()) return value.trim();
  }
  return "";
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const sanitizeUrl = (url) => {
  if (!url) return "";
  try {
    const parsed = new URL(url);
    parsed.searchParams.delete("content_token");
    parsed.searchParams.delete("api-token");
    parsed.searchParams.delete("content-token");
    return parsed.toString();
  } catch {
    return "";
  }
};

const getDownloadUrl = (imageUrl) => {
  const parsed = new URL(imageUrl);
  const contentToken = process.env.ICECAT_CONTENT_TOKEN?.trim();
  if (
    contentToken &&
    parsed.hostname === "images.icecat.biz" &&
    !parsed.searchParams.has("content_token")
  ) {
    parsed.searchParams.set("content_token", contentToken);
  }
  return parsed.toString();
};

const downloadImageWithCurl = async (imageUrl) => {
  await fs.mkdir(downloadCacheRoot, { recursive: true });
  const extension = path.extname(new URL(imageUrl).pathname) || ".img";
  const tempPath = path.join(downloadCacheRoot, `${randomUUID()}${extension}`);
  try {
    await execFileAsync("curl.exe", [
      "-L",
      "--silent",
      "--show-error",
      "--fail",
      "--max-time",
      "90",
      imageUrl,
      "-o",
      tempPath,
    ]);
    return await fs.readFile(tempPath);
  } finally {
    await fs.rm(tempPath, { force: true });
  }
};

const getApprovedSources = (audit) =>
  (audit.sources ?? []).filter(
    (source) => source.approvedForScrape && source.approvedForImageLocalization,
  );

const getApprovedOrigins = (sources) =>
  new Set(
    sources.flatMap((source) => {
      const urls = [source.baseUrl, ...(Array.isArray(source.imageOrigins) ? source.imageOrigins : [])];
      return urls.map((url) => {
        try {
          return new URL(url).origin;
        } catch {
          throw new Error(`Approved source "${source.id}" has invalid image origin.`);
        }
      });
    }),
  );

const assertAllowedImageUrl = (imageUrl, approvedOrigins) => {
  let url;
  try {
    url = new URL(imageUrl);
  } catch {
    throw new Error(`Image source is not a valid URL: ${imageUrl}`);
  }

  if (!approvedOrigins.has(url.origin)) {
    throw new Error(`Image source is not from an approved source: ${imageUrl}`);
  }

  const extension = path.extname(url.pathname).toLowerCase();
  if (!allowedExtensions.has(extension)) {
    throw new Error(`Image extension is not allowed: ${imageUrl}`);
  }

  const lowerUrl = imageUrl.toLowerCase();
  const blockedToken = blockedImageTokens.find((token) => lowerUrl.includes(token));
  if (blockedToken) {
    throw new Error(`Image URL contains blocked token "${blockedToken}": ${imageUrl}`);
  }

  return url;
};

const fetchImageBuffer = async (imageUrl) => {
  let lastError = null;
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      const response = await fetch(getDownloadUrl(imageUrl), {
        headers: { "User-Agent": "WILDPATHCatalogImageLocalizer/1.0" },
        signal: AbortSignal.timeout(25000),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const buffer = Buffer.from(await response.arrayBuffer());
      if (buffer.byteLength < minimumBytes) {
        throw new Error(`downloaded image is below ${minimumBytes} bytes`);
      }

      return buffer;
    } catch (error) {
      lastError = error;
      await sleep(650 * attempt);
    }
  }

  try {
    const buffer = await downloadImageWithCurl(getDownloadUrl(imageUrl));
    if (buffer.byteLength < minimumBytes) {
      throw new Error(`downloaded image is below ${minimumBytes} bytes`);
    }
    return buffer;
  } catch (error) {
    throw new Error(
      `Failed to download image ${imageUrl}: ${error?.message ?? lastError?.message ?? "unknown error"}`,
    );
  }
};

const localizeImage = async ({
  image,
  index,
  approvedOrigins,
  categorySlug,
  productHandle,
  productName,
  sourceUrl,
}) => {
  const originalSrc = firstString(image.sourceImageUrl, image.originalSrc, image.url, image.imageUrl, image.src);
  if (!originalSrc) {
    throw new Error(`Product "${productHandle}" has an image without a source URL.`);
  }

  assertAllowedImageUrl(originalSrc, approvedOrigins);
  const buffer = await fetchImageBuffer(originalSrc);
  const metadata = await sharp(buffer).metadata();

  if (
    !metadata.width ||
    metadata.width < minimumWidth ||
    !metadata.height ||
    metadata.height < minimumHeight
  ) {
    throw new Error(
      `Image is below ${minimumWidth}x${minimumHeight}: ${originalSrc}`,
    );
  }

  const fileStem = index === 0 ? "main" : `gallery-${index}`;
  const outputBaseRelativePath = `/images/products/${categorySlug}/${productHandle}/${fileStem}`;
  const outputBasePath = path.join(
    publicRoot,
    outputBaseRelativePath.replace(/^\//, ""),
  );
  const output = await writeCatalogImage({
    buffer,
    outputBasePath,
    minimumBytes,
    minimumDimension: Math.max(minimumWidth, minimumHeight),
  });
  const outputRelativePath = `${outputBaseRelativePath}${output.extension}`;
  const outputMetadata = output.metadata;

  return {
    ...image,
    src: outputRelativePath,
    alt: firstString(image.alt, image.title, productName),
    width: outputMetadata.width,
    height: outputMetadata.height,
    url: sanitizeUrl(originalSrc),
    sourceUrl: sanitizeUrl(firstString(image.sourceUrl, sourceUrl, originalSrc)),
    sourceImageUrl: sanitizeUrl(originalSrc),
  };
};

const localizeRecordImages = async (record, approvedOrigins, fallbackCategory, curation) => {
  const rawProduct =
    record.rawProduct && typeof record.rawProduct === "object" ? record.rawProduct : {};
  const productHandle = slugify(firstString(rawProduct.handle, rawProduct.slug, rawProduct.id));
  const curatedCategory = firstString(
    curation?.products?.[rawProduct.id]?.category,
    rawProduct.category,
    record.category,
    fallbackCategory,
  );
  const categorySlug = slugify(curatedCategory);
  const productName = firstString(rawProduct.name, rawProduct.title, productHandle);
  const sourceUrl = firstString(record.sourceUrl, rawProduct.sourceUrl);

  if (!productHandle || !categorySlug) {
    throw new Error("Raw product record is missing handle/id or category for image localization.");
  }

  const rawImages = Array.isArray(record.rawImages) ? record.rawImages : [];
  if (rawImages.length === 0) {
    throw new Error(`Product "${productHandle}" has no rawImages to localize.`);
  }

  const localizedImages = [];
  let lastError = null;
  for (const image of rawImages.slice(0, maxImagesPerProduct)) {
    try {
      localizedImages.push(
        await localizeImage({
          image,
          index: localizedImages.length,
          approvedOrigins,
          categorySlug,
          productHandle,
          productName,
          sourceUrl,
        }),
      );
    } catch (error) {
      lastError = error;
      console.warn(`Skipped image candidate for ${productHandle}: ${error.message}`);
    }
  }

  if (localizedImages.length === 0) throw lastError ?? new Error(`Product "${productHandle}" has no usable image candidates.`);

  return {
    ...record,
    rawImages: localizedImages,
  };
};

const audit = await readJson(auditPath);
const aboCuration = await readJson(aboCurationPath);
const excludedAboProductIds = new Set(
  Object.entries(aboCuration.products ?? {})
    .filter(([, product]) => product?.qualityStatus === "exclude")
    .map(([productId]) => productId),
);
const approvedSources = selectSourcesById(
  getApprovedSources(audit),
  process.env.IMAGE_SOURCE_IDS,
);
const shouldProcessProduct = createIdSelector(process.env.IMAGE_PRODUCT_IDS);

if (approvedSources.length === 0) {
  console.error(
    "No approved sources. Run source audit and manually approve permitted sources before localizing images.",
  );
  process.exit(1);
}

const approvedOrigins = getApprovedOrigins(approvedSources);
let localizedCount = 0;

for (const source of approvedSources) {
  const sourceId =
    typeof source.id === "string" && source.id.trim() ? source.id.trim() : "";
  if (!sourceId) {
    console.error("Approved source is missing a non-empty id.");
    process.exit(1);
  }

  const sourceDir = path.join(rawRoot, sourceId);
  let entries;
  try {
    entries = await fs.readdir(sourceDir, { withFileTypes: true });
  } catch (error) {
    if (error && error.code === "ENOENT") {
      console.error(`No raw product files found for approved source "${sourceId}".`);
      process.exit(1);
    }
    throw error;
  }

  for (const entry of entries) {
    if (!entry.isFile() || !entry.name.endsWith(".json")) continue;

    const rawPath = path.join(sourceDir, entry.name);
    const payload = await readJson(rawPath);
    const records = Array.isArray(payload.records) ? payload.records : payload;
    if (!Array.isArray(records) || records.length === 0) {
      throw new Error(`Raw file ${path.relative(root, rawPath)} has no records.`);
    }

    const localizedRecords = [];
    for (let index = 0; index < records.length; index += localizationConcurrency) {
      const batch = records.slice(index, index + localizationConcurrency);
      const localizedBatch = await Promise.all(
        batch.map(async (record) => {
          const productId = firstString(
            record.rawProduct?.id,
            record.rawProduct?.handle,
          );
          if (!shouldProcessProduct(productId) || excludedAboProductIds.has(productId)) {
            return { record, localizedImageCount: 0 };
          }
          const localizedRecord = await localizeRecordImages(
            record,
            approvedOrigins,
            payload.category ?? "",
            aboCuration,
          );
          console.log(`Localized ${localizedRecord.rawProduct?.handle ?? localizedRecord.rawProduct?.id ?? "product"}`);
          return {
            record: localizedRecord,
            localizedImageCount: localizedRecord.rawImages.length,
          };
        }),
      );
      localizedRecords.push(...localizedBatch.map((result) => result.record));
      localizedCount += localizedBatch.reduce(
        (sum, result) => sum + result.localizedImageCount,
        0,
      );
    }

    const nextPayload = Array.isArray(payload)
      ? localizedRecords
      : { ...payload, records: localizedRecords };
    await fs.writeFile(rawPath, `${JSON.stringify(nextPayload, null, 2)}\n`);
  }
}

console.log(`Localized ${localizedCount} image(s).`);
