import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const minimumWidth = 700;
const minimumHeight = 700;
const minimumBytes = 50000;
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
const rawRoot = path.join(root, "data", "raw");
const publicRoot = path.join(root, "public");

const readJson = async (filePath) =>
  JSON.parse(await fs.readFile(filePath, "utf8"));

const slugify = (value) =>
  `${value}`
    .trim()
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const firstString = (...values) => {
  for (const value of values) {
    if (typeof value === "string" && value.trim()) return value.trim();
  }
  return "";
};

const getApprovedSources = (audit) =>
  (audit.sources ?? []).filter(
    (source) => source.approvedForScrape && source.approvedForImageLocalization,
  );

const getApprovedOrigins = (sources) =>
  new Set(
    sources.map((source) => {
      try {
        return new URL(source.baseUrl).origin;
      } catch {
        throw new Error(`Approved source "${source.id}" has invalid baseUrl.`);
      }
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
  const response = await fetch(imageUrl, {
    headers: { "User-Agent": "WILDPATHCatalogImageLocalizer/1.0" },
  });

  if (!response.ok) {
    throw new Error(`Failed to download image ${imageUrl}: HTTP ${response.status}`);
  }

  const buffer = Buffer.from(await response.arrayBuffer());
  if (buffer.byteLength < minimumBytes) {
    throw new Error(`Downloaded image is below ${minimumBytes} bytes: ${imageUrl}`);
  }

  return buffer;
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

  const fileName = index === 0 ? "main.webp" : `gallery-${index}.webp`;
  const outputRelativePath = `/images/products/${categorySlug}/${productHandle}/${fileName}`;
  const outputPath = path.join(publicRoot, outputRelativePath.replace(/^\//, ""));

  await fs.mkdir(path.dirname(outputPath), { recursive: true });
  await sharp(buffer)
    .resize({ width: 1200, height: 1200, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 86 })
    .toFile(outputPath);

  const outputMetadata = await sharp(outputPath).metadata();

  return {
    ...image,
    src: outputRelativePath,
    alt: firstString(image.alt, image.title, productName),
    width: outputMetadata.width,
    height: outputMetadata.height,
    sourceUrl: firstString(image.sourceUrl, sourceUrl, originalSrc),
    sourceImageUrl: originalSrc,
  };
};

const localizeRecordImages = async (record, approvedOrigins, fallbackCategory) => {
  const rawProduct =
    record.rawProduct && typeof record.rawProduct === "object" ? record.rawProduct : {};
  const productHandle = slugify(firstString(rawProduct.handle, rawProduct.slug, rawProduct.id));
  const categorySlug = slugify(firstString(rawProduct.category, record.category, fallbackCategory));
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
  for (const [index, image] of rawImages.entries()) {
    localizedImages.push(
      await localizeImage({
        image,
        index,
        approvedOrigins,
        categorySlug,
        productHandle,
        productName,
        sourceUrl,
      }),
    );
  }

  return {
    ...record,
    rawImages: localizedImages,
  };
};

const audit = await readJson(auditPath);
const approvedSources = getApprovedSources(audit);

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
    for (const record of records) {
      const localizedRecord = await localizeRecordImages(
        record,
        approvedOrigins,
        payload.category ?? "",
      );
      localizedRecords.push(localizedRecord);
      localizedCount += localizedRecord.rawImages.length;
    }

    const nextPayload = Array.isArray(payload)
      ? localizedRecords
      : { ...payload, records: localizedRecords };
    await fs.writeFile(rawPath, `${JSON.stringify(nextPayload, null, 2)}\n`);
  }
}

console.log(`Localized ${localizedCount} image(s).`);
