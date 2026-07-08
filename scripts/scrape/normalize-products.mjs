import fs from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const auditPath = path.join(root, "data", "sources", "source-audit.json");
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

const normalizeImages = (record, productName) => {
  const rawImages = Array.isArray(record.rawImages) ? record.rawImages : [];

  return rawImages
    .map((image, index) => {
      if (!image || typeof image !== "object") return null;

      const src = firstString(image.src, image.url, image.imageUrl);
      if (!src) return null;

      const alt = firstString(image.alt, image.title, productName);
      const width = firstFiniteNumber(image.width);
      const height = firstFiniteNumber(image.height);

      return {
        src,
        alt,
        width: width ?? 0,
        height: height ?? 0,
        role: index === 0 ? "main" : "gallery",
        sourceUrl: firstString(image.sourceUrl, src, record.sourceUrl),
      };
    })
    .filter(Boolean);
};

const normalizeVariants = (record, fallbackPrice, imageSrc) => {
  const rawVariants = Array.isArray(record.rawVariants) ? record.rawVariants : [];

  if (rawVariants.length === 0) {
    return [
      {
        id: "",
        sku: "",
        missingSku: true,
        title: "",
        optionValues: {},
        price: fallbackPrice ?? 0,
        compareAtPrice: null,
        available: null,
        imageSrc,
      },
    ];
  }

  return rawVariants.map((variant, index) => {
    const sku = firstString(variant?.sku);
    const price = firstFiniteNumber(variant?.price, fallbackPrice) ?? 0;
    const compareAtPrice = firstFiniteNumber(variant?.compareAtPrice);
    const imageSource = firstString(variant?.imageSrc, variant?.imageUrl) || imageSrc;
    const id = firstString(variant?.id, variant?.sku, variant?.title) || `${index}`;
    const title = firstString(variant?.title, variant?.name) || "Default";
    const optionValues =
      variant?.optionValues && typeof variant.optionValues === "object"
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
      compareAtPrice,
      available: typeof variant?.available === "boolean" ? variant.available : null,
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
  const images = normalizeImages(record, name);
  const imageSrc = images[0]?.src ?? "";
  const variants = normalizeVariants(record, price, imageSrc);
  const sourceUrl = firstString(record.sourceUrl, rawProduct.sourceUrl);
  const scrapedAt = firstString(record.fetchedAt);

  const missingFields = [
    ["rawProduct.id", productId],
    ["rawProduct.handle", handle],
    ["rawProduct.name", name],
    ["rawProduct.brand/vendor", brand || vendor],
    ["rawProduct.category", category],
    ["rawProduct.price", price],
    ["sourceUrl", sourceUrl],
    ["fetchedAt", scrapedAt],
  ].filter(([, value]) => value === "" || value === null);

  if (missingFields.length > 0) {
    const fields = missingFields.map(([field]) => field).join(", ");
    throw new Error(`Cannot normalize ${rawFile}: missing required fields ${fields}.`);
  }

  return {
    id: productId,
    handle,
    brand: brand || vendor,
    vendor: vendor || brand,
    name,
    category,
    currency: "USD",
    price,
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
    scrapedAt,
  };
};

const audit = await readJson(auditPath);
const approvedSources = (audit.sources ?? []).filter(
  (source) => source.approvedForScrape && source.approvedForImageLocalization,
);

if (approvedSources.length === 0) {
  console.error(
    "No approved sources. Run source audit and manually approve permitted sources before normalizing.",
  );
  process.exit(1);
}

const rawFiles = [];

for (const source of approvedSources) {
  const sourceDir = path.join(rawRoot, source.id);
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
    "No raw product files found for approved sources. Run npm run import:sample after source-specific import support is available.",
  );
  process.exit(1);
}

const catalog = [];

for (const rawFile of rawFiles.sort()) {
  const payload = await readJson(rawFile);
  const records = Array.isArray(payload.records) ? payload.records : payload;
  if (!Array.isArray(records) || records.length === 0) {
    continue;
  }

  for (const record of records) {
    catalog.push(normalizeRecord(path.relative(root, rawFile), record, payload.category ?? ""));
  }
}

if (catalog.length === 0) {
  console.error(
    "No raw product records found to normalize. The importer scaffold does not fabricate catalog entries.",
  );
  process.exit(1);
}

await fs.mkdir(path.dirname(outputPath), { recursive: true });
await fs.writeFile(outputPath, `${JSON.stringify(catalog, null, 2)}\n`);

console.log(`Normalized ${catalog.length} product(s) to data/products/catalog.json`);
