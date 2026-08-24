import fs from "node:fs/promises";
import path from "node:path";
import { curateAboRecord } from "./abo-curation.mjs";
import { curateIcecatRecord } from "./icecat-curation.mjs";

const root = process.cwd();
const auditPath = path.join(root, "data", "sources", "source-audit.json");
const aboCurationPath = path.join(root, "data", "products", "abo-curation.json");
const icecatCurationPath = path.join(root, "data", "products", "icecat-curation.json");
const rawRoot = path.join(root, "data", "raw");
const outputPath = path.join(root, "data", "products", "catalog.json");

const readJson = async (filePath) =>
  JSON.parse(await fs.readFile(filePath, "utf8"));

const uniqueStrings = (values) =>
  [...new Set(values.filter((value) => typeof value === "string" && value.trim()))];

const firstString = (...values) => {
  for (const value of values) {
    if (typeof value === "string" && value.trim()) return value.trim();
  }

  return "";
};

const firstFiniteNumber = (...values) => {
  for (const value of values) {
    if (typeof value === "number" && Number.isFinite(value)) return value;
    if (typeof value === "string" && value.trim()) {
      const parsed = Number.parseFloat(value);
      if (Number.isFinite(parsed)) return parsed;
    }
  }

  return null;
};

const normalizeTextArray = (value) => {
  if (!Array.isArray(value)) return [];
  return value
    .map((entry) => (typeof entry === "string" ? entry.trim() : ""))
    .filter(Boolean);
};

const getApprovedSources = (audit) =>
  (audit.sources ?? []).filter(
    (source) => source.approvedForScrape && source.approvedForImageLocalization,
  );

const validateImagePath = (src, rawFile, productId) => {
  if (!src.startsWith("/images/products/")) {
    throw new Error(
      `Cannot normalize ${rawFile}: product "${productId}" has a non-local image path "${src}". Localized images under /images/products/ are required.`,
    );
  }
};

const normalizeSpecifications = (record) => {
  const rawSpecifications = Array.isArray(record.rawSpecifications)
    ? record.rawSpecifications
    : [];

  return rawSpecifications
    .map((specification) => {
      if (!specification || typeof specification !== "object") return null;

      const group = firstString(specification.group, specification.section);
      const name = firstString(specification.name, specification.label, specification.key);
      const value = firstString(
        specification.value,
        specification.text,
        specification.description,
      );

      if (!group || !name || !value) return null;
      return { group, name, value };
    })
    .filter(Boolean);
};

const normalizeImages = (record, rawFile, productId, productName) => {
  const rawImages = Array.isArray(record.rawImages) ? record.rawImages : [];

  if (rawImages.length === 0) {
    throw new Error(
      `Cannot normalize ${rawFile}: product "${productId}" is missing rawImages. Localized images are required before normalization.`,
    );
  }

  return rawImages.map((image, index) => {
    if (!image || typeof image !== "object") {
      throw new Error(
        `Cannot normalize ${rawFile}: product "${productId}" contains an invalid rawImages entry.`,
      );
    }

    const src = firstString(image.src, image.url, image.imageUrl);
    if (!src) {
      throw new Error(
        `Cannot normalize ${rawFile}: product "${productId}" has an image without src.`,
      );
    }

    validateImagePath(src, rawFile, productId);

    const width = firstFiniteNumber(image.width);
    const height = firstFiniteNumber(image.height);

    if (width === null || width < 700 || height === null || height < 700) {
      throw new Error(
        `Cannot normalize ${rawFile}: product "${productId}" image "${src}" must include localized dimensions at least 700x700.`,
      );
    }

    const alt = firstString(image.alt, image.title, productName);
    if (!alt) {
      throw new Error(
        `Cannot normalize ${rawFile}: product "${productId}" image "${src}" is missing alt text.`,
      );
    }

    return {
      src,
      alt,
      width,
      height,
      role: index === 0 ? "main" : "gallery",
      sourceUrl: firstString(image.sourceUrl, record.sourceUrl),
    };
  });
};

const buildDefaultVariant = (
  productId,
  fallbackPrice,
  fallbackPriceSource,
  imageSrc,
  rawFile,
) => {
  if (fallbackPrice === null || fallbackPrice <= 0) {
    throw new Error(
      `Cannot normalize ${rawFile}: product "${productId}" is missing a positive price required for default variant fallback.`,
    );
  }

  return {
    id: `${productId}-default`,
    sku: "",
    missingSku: true,
    title: `Default (${fallbackPrice.toFixed(2)} USD)`,
    optionValues: {},
    price: fallbackPrice,
    priceSource: fallbackPriceSource,
    compareAtPrice: null,
    available: null,
    imageSrc,
  };
};

const normalizeVariants = (
  record,
  rawFile,
  productId,
  fallbackPrice,
  fallbackPriceSource,
  imageSrc,
) => {
  const rawVariants = Array.isArray(record.rawVariants) ? record.rawVariants : [];

  if (rawVariants.length === 0) {
    return [
      buildDefaultVariant(
        productId,
        fallbackPrice,
        fallbackPriceSource,
        imageSrc,
        rawFile,
      ),
    ];
  }

  return rawVariants.map((variant, index) => {
    if (!variant || typeof variant !== "object") {
      throw new Error(
        `Cannot normalize ${rawFile}: product "${productId}" contains an invalid rawVariants entry.`,
      );
    }

    const sku = firstString(variant.sku);
    const price = firstFiniteNumber(variant.price, fallbackPrice);
    const priceSource = firstString(variant.priceSource, fallbackPriceSource);
    if (price === null || price <= 0) {
      throw new Error(
        `Cannot normalize ${rawFile}: product "${productId}" variant ${index} is missing a positive price.`,
      );
    }

    const compareAtPrice = firstFiniteNumber(variant.compareAtPrice);
    const imageSource = firstString(variant.imageSrc, variant.imageUrl) || imageSrc;
    if (imageSource) {
      validateImagePath(imageSource, rawFile, productId);
    }

    const id =
      firstString(variant.id, variant.sku, variant.title) || `${productId}-variant-${index + 1}`;
    const title = firstString(variant.title, variant.name) || `Variant ${index + 1}`;
    const optionValues =
      variant.optionValues && typeof variant.optionValues === "object"
        ? Object.fromEntries(
            Object.entries(variant.optionValues).filter(
              ([key, value]) =>
                typeof key === "string" && key && typeof value === "string" && value.trim(),
            ),
          )
        : {};

    return {
      id,
      sku,
      missingSku: sku === "",
      title,
      optionValues,
      price,
      priceSource,
      compareAtPrice,
      available: typeof variant.available === "boolean" ? variant.available : null,
      imageSrc: imageSource || null,
    };
  });
};

const normalizeRecord = (rawFile, record, fallbackCategory) => {
  if (!record || typeof record !== "object") {
    throw new Error(`Invalid raw record in ${rawFile}: expected an object.`);
  }

  const rawProduct =
    record.rawProduct && typeof record.rawProduct === "object" ? record.rawProduct : {};
  const name = firstString(rawProduct.name, rawProduct.title);
  const productId = firstString(rawProduct.id, rawProduct.handle, rawProduct.slug);
  const handle = firstString(rawProduct.handle, rawProduct.slug);
  const brand = firstString(rawProduct.brand, rawProduct.vendor, rawProduct.manufacturer);
  const vendor = firstString(rawProduct.vendor, rawProduct.brand, rawProduct.manufacturer);
  const category = firstString(rawProduct.category, fallbackCategory);
  const description = firstString(rawProduct.description, rawProduct.longDescription);
  const shortDescription = firstString(
    rawProduct.shortDescription,
    rawProduct.subtitle,
    rawProduct.summary,
  );
  const price = firstFiniteNumber(rawProduct.price, rawProduct.currentPrice);
  const priceSource = firstString(rawProduct.priceSource);
  const compareAtPrice = firstFiniteNumber(
    rawProduct.compareAtPrice,
    rawProduct.originalPrice,
    rawProduct.msrp,
  );
  const rating = firstFiniteNumber(rawProduct.rating, rawProduct.averageRating);
  const reviews = firstFiniteNumber(rawProduct.reviews, rawProduct.reviewCount);
  const specs = normalizeTextArray(rawProduct.specs);
  const specifications = normalizeSpecifications(record);
  const colors = uniqueStrings(
    Array.isArray(rawProduct.colors) ? rawProduct.colors : [],
  );
  const sourceUrl = firstString(record.sourceUrl, rawProduct.sourceUrl);
  const provenanceUrl = firstString(
    record.provenanceUrl,
    rawProduct.provenanceUrl,
    sourceUrl,
  );
  const scrapedAt = firstString(record.fetchedAt);

  const missingFields = [
    ["rawProduct.id", productId],
    ["rawProduct.handle", handle],
    ["rawProduct.name", name],
    ["rawProduct.brand/vendor", brand || vendor],
    ["rawProduct.category", category],
    ["rawProduct.price", price],
    ["rawProduct.priceSource", priceSource],
    ["sourceUrl", sourceUrl],
    ["fetchedAt", scrapedAt],
  ].filter(([, value]) => value === "" || value === null);

  if (missingFields.length > 0) {
    const fields = missingFields.map(([field]) => field).join(", ");
    throw new Error(`Cannot normalize ${rawFile}: missing required fields ${fields}.`);
  }

  const images = normalizeImages(record, rawFile, productId, name);
  const imageSrc = images[0]?.src ?? "";
  const variants = normalizeVariants(
    record,
    rawFile,
    productId,
    price,
    priceSource,
    imageSrc,
  );

  return {
    id: productId,
    handle,
    brand: brand || vendor,
    vendor: vendor || brand,
    name,
    category,
    currency: "USD",
    price,
    priceSource,
    compareAtPrice,
    rating,
    reviews,
    ratingSourceUrl:
      rating === null || reviews === null
        ? null
        : firstString(rawProduct.ratingSourceUrl, sourceUrl),
    imageSrc,
    colors,
    shortDescription,
    description,
    specs,
    specifications,
    images,
    variants,
    sourceUrl,
    provenanceUrl,
    scrapedAt,
  };
};

const audit = await readJson(auditPath);
const aboCuration = await readJson(aboCurationPath);
const icecatCuration = await readJson(icecatCurationPath);
const approvedSources = getApprovedSources(audit);

if (approvedSources.length === 0) {
  console.error(
    "No approved sources. Run source audit and manually approve permitted sources before normalizing.",
  );
  process.exit(1);
}

const rawFiles = [];

for (const source of approvedSources) {
  const sourceId =
    typeof source.id === "string" && source.id.trim() ? source.id.trim() : "";
  if (!sourceId) {
    console.error("Approved source is missing a non-empty id.");
    process.exit(1);
  }

  const sourceDir = path.join(rawRoot, sourceId);
  try {
    const entries = await fs.readdir(sourceDir, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.isFile() && entry.name.endsWith(".json")) {
        rawFiles.push(path.join(sourceDir, entry.name));
      }
    }
  } catch (error) {
    if (error && error.code === "ENOENT") continue;
    throw error;
  }
}

if (rawFiles.length === 0) {
  console.error(
    "No raw product files found for approved sources. Run npm run import:sample after approved local raw inputs are configured.",
  );
  process.exit(1);
}

const catalog = [];

for (const rawFile of rawFiles.sort()) {
  const payload = await readJson(rawFile);
  const records = Array.isArray(payload.records) ? payload.records : payload;
  if (!Array.isArray(records) || records.length === 0) {
    throw new Error(
      `Cannot normalize ${path.relative(root, rawFile)}: expected a non-empty records array.`,
    );
  }

  for (const record of records) {
    let curatedRecord = record;
    if (rawFile.includes(`${path.sep}amazon-berkeley-objects${path.sep}`)) {
      curatedRecord = curateAboRecord(record, aboCuration);
    } else if (rawFile.includes(`${path.sep}open-icecat${path.sep}`)) {
      curatedRecord = curateIcecatRecord(record, icecatCuration);
    }
    if (!curatedRecord) continue;
    catalog.push(
      normalizeRecord(
        path.relative(root, rawFile),
        curatedRecord,
        payload.category ?? "",
      ),
    );
  }
}

if (catalog.length === 0) {
  console.error("No raw product records found to normalize.");
  process.exit(1);
}

await fs.mkdir(path.dirname(outputPath), { recursive: true });
await fs.writeFile(outputPath, `${JSON.stringify(catalog, null, 2)}\n`);

console.log(`Normalized ${catalog.length} product(s) to data/products/catalog.json`);
