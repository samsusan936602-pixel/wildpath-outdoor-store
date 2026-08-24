import fs from "node:fs/promises";
import { createReadStream, createWriteStream, existsSync } from "node:fs";
import path from "node:path";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import zlib from "node:zlib";
import { XMLParser } from "fast-xml-parser";
import {
  assertRawCategoryWritable,
  resolveImportOutputRoot,
} from "./candidate-paths.mjs";
import {
  buildVerticalIndexUrl,
  extractCompleteFileElements,
  getMappedStorefrontCategory,
  getVerticalIndexTargets,
  isEligibleIcecatIndexRow,
  parseIcecatFileElement,
  rankIcecatCandidates,
} from "./icecat-index-utils.mjs";

const root = process.cwd();
const auditPath = path.join(root, "data", "sources", "source-audit.json");
const configuredOutputRoot = process.env.IMPORT_OUTPUT_ROOT?.trim();
const rawRoot = resolveImportOutputRoot({
  root,
  sourceId: "open-icecat",
  configuredRoot: configuredOutputRoot,
});
const candidateMode = Boolean(configuredOutputRoot);
const cacheRoot = path.join(root, "data", "cache", "icecat");

const requiredCategories = [
  "New Arrivals",
  "Tents & Shelters",
  "Packs & Bags",
  "Camp Kitchen",
  "Lighting",
  "Coolers",
  "Hike & Explore",
];

const categoryPricePolicy = {
  "New Arrivals": { min: 59.95, max: 349.95 },
  "Tents & Shelters": { min: 149.95, max: 599.95 },
  "Packs & Bags": { min: 69.95, max: 329.95 },
  "Camp Kitchen": { min: 24.95, max: 219.95 },
  Lighting: { min: 19.95, max: 149.95 },
  Coolers: { min: 39.95, max: 349.95 },
  "Hike & Explore": { min: 14.95, max: 249.95 },
};

const categoryRules = [
  {
    category: "Tents & Shelters",
    include: /\b(tent|shelter|canopy|awning|tarp|gazebo)\b/i,
    exclude: /\b(ink|toner|printer|server|laptop|tablet|phone|camera|cpu|processor)\b/i,
  },
  {
    category: "Packs & Bags",
    include: /\b(backpack|rucksack|daypack|duffel|duffle|dry bag|dry sack|waist pack|hydration pack|travel pack)\b/i,
    exclude: /\b(ink|toner|printer|sleeve|laptop bag|camera bag|phone)\b/i,
  },
  {
    category: "Camp Kitchen",
    include: /\b(camp stove|camping stove|portable stove|gas stove|camping cooker|cookware|camping grill|portable grill|camping kettle|camp kitchen|camping mug)\b/i,
    exclude: /\b(built-in|range hood|oven|microwave|printer|server|laptop|phone)\b/i,
  },
  {
    category: "Lighting",
    include: /\b(camping lantern|lantern|flashlight|headlamp|head torch|camping light|work light|torch)\b/i,
    exclude: /\b(projector|printer|toner|ink|bulb|lamp shade|desk lamp|ceiling|monitor|camera)\b/i,
  },
  {
    category: "Coolers",
    include: /\b(cool box|ice box|icebox|cooler bag|cool bag|coolbag|thermal bag|insulated cooler|portable cooler|beverage cooler)\b/i,
    exclude: /\b(cpu|processor|graphics card|server|computer|laptop|fan|refrigerator|fridge)\b/i,
  },
  {
    category: "Hike & Explore",
    include: /\b(hiking|trekking|walking pole|trekking pole|compass|binoculars|outdoor gps|survival kit|trail shoe|hiking boot)\b/i,
    exclude: /\b(ink|toner|printer|server|laptop|phone case)\b/i,
  },
  {
    category: "New Arrivals",
    include: /\b(sleeping bag|camping chair|camping mat|camping mattress|air mattress|hammock|picnic blanket|rain poncho|camping|outdoor adventure)\b/i,
    exclude: /\b(ink|toner|printer|server|laptop|phone|camera lens|cpu|processor)\b/i,
  },
];

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "",
  trimValues: true,
});

const readJson = async (filePath) =>
  JSON.parse(await fs.readFile(filePath, "utf8"));

const loadDotEnvLocal = async () => {
  const filePath = path.join(root, ".env.local");
  let content = "";
  try {
    content = await fs.readFile(filePath, "utf8");
  } catch (error) {
    if (error?.code === "ENOENT") return;
    throw error;
  }

  for (const line of content.split(/\r?\n/)) {
    if (!line.trim() || line.trim().startsWith("#") || !line.includes("=")) continue;
    const [key, ...rest] = line.split("=");
    if (!process.env[key.trim()]) {
      process.env[key.trim()] = rest.join("=").trim();
    }
  }
};

const ensureArray = (value) => {
  if (value === undefined || value === null) return [];
  return Array.isArray(value) ? value : [value];
};

const firstString = (...values) => {
  for (const value of values) {
    if (typeof value === "string" && value.trim()) return value.trim();
    if (typeof value === "number" && Number.isFinite(value)) return `${value}`;
  }
  return "";
};

const valueOf = (value) => {
  if (typeof value === "string") return value;
  if (typeof value === "number") return `${value}`;
  if (value && typeof value === "object") return firstString(value.Value, value.value, value.text);
  return "";
};

const toNumber = (value) => {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim()) {
    const parsed = Number.parseFloat(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return null;
};

const slugify = (value) =>
  `${value}`
    .trim()
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const hashString = (value) => {
  let hash = 0;
  for (const character of `${value}`) {
    hash = (hash * 31 + character.charCodeAt(0)) >>> 0;
  }
  return hash;
};

const priceEnding = (value) => Math.max(1, Math.round(value)) - 0.05;

const getMerchantPrice = ({ category, productKey }) => {
  if (process.env.ICECAT_ALLOW_CATEGORY_PRICING !== "1") {
    throw new Error(
      "Set ICECAT_ALLOW_CATEGORY_PRICING=1 to use WILDPATH category prices for Icecat content.",
    );
  }

  const range = categoryPricePolicy[category];
  if (!range) throw new Error(`No WILDPATH category price policy for ${category}.`);

  const bucket = hashString(`${category}:${productKey}`) % 1000;
  const ratio = bucket / 999;
  return priceEnding(range.min + (range.max - range.min) * ratio);
};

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

const getApprovedIcecatSource = async () => {
  const audit = await readJson(auditPath);
  const source = (audit.sources ?? []).find((entry) => entry.id === "open-icecat");
  if (!source) {
    throw new Error("open-icecat is missing from data/sources/source-audit.json.");
  }

  if (!source.approvedForScrape || !source.approvedForImageLocalization) {
    throw new Error(
      "open-icecat is disabled in source-audit.json. Enable it only after confirming permitted use.",
    );
  }

  return source;
};

const requireEnv = (name) => {
  const value = process.env[name];
  if (!value?.trim()) throw new Error(`${name} is required for Open Icecat import.`);
  return value.trim();
};

const icecatHeaders = () => ({
  "User-Agent": "WILDPATHOpenIcecatImporter/1.0",
  "api-token": requireEnv("ICECAT_API_TOKEN"),
  "content-token": requireEnv("ICECAT_CONTENT_TOKEN"),
});

const pickCategory = (row, counts, limit, allowedCategories) => {
  const mappedCategory = getMappedStorefrontCategory(row, allowedCategories);
  if (mappedCategory && (counts.get(mappedCategory) ?? 0) < limit) {
    return mappedCategory;
  }

  const allowed = new Set(allowedCategories);
  const haystack = `${row.model_name ?? ""} ${row.prod_id ?? ""}`.replace(/\s+/g, " ");
  for (const rule of categoryRules) {
    if (!allowed.has(rule.category)) continue;
    if ((counts.get(rule.category) ?? 0) >= limit) continue;
    if (rule.include.test(haystack) && !rule.exclude.test(haystack)) return rule.category;
  }
  return "";
};

const cacheVerticalIndex = async ({ source, locale, verticalId }) => {
  const indexUrl = buildVerticalIndexUrl({
    baseUrl: source.indexBaseUrl ?? "https://data.icecat.biz",
    accessLevel: "freexml",
    locale,
    verticalId,
  });
  const cachePath = path.join(
    cacheRoot,
    `${locale.toLowerCase()}-${verticalId}.vertical.files.index.xml.gz`,
  );

  if (existsSync(cachePath)) {
    const stat = await fs.stat(cachePath);
    if (stat.size > 0) {
      console.log(`Using cached Open Icecat vertical index: ${cachePath}`);
      return cachePath;
    }
  }

  await fs.mkdir(cacheRoot, { recursive: true });
  const partialPath = `${cachePath}.partial`;
  await fs.rm(partialPath, { force: true });
  console.log(`Downloading Open Icecat vertical index ${verticalId}: ${indexUrl}`);
  const response = await fetch(indexUrl, {
    headers: icecatHeaders(),
    signal: AbortSignal.timeout(15 * 60 * 1000),
  });
  if (!response.ok || !response.body) {
    throw new Error(`Open Icecat vertical index request failed ${response.status}: ${indexUrl}`);
  }

  try {
    await pipeline(Readable.fromWeb(response.body), createWriteStream(partialPath));
    await fs.rename(partialPath, cachePath);
  } catch (error) {
    await fs.rm(partialPath, { force: true });
    throw error;
  }

  const stat = await fs.stat(cachePath);
  console.log(`Cached Open Icecat vertical index ${verticalId} (${stat.size.toLocaleString()} bytes).`);
  return cachePath;
};

async function* readVerticalIndexRows(indexPath) {
  const stream = createReadStream(indexPath).pipe(zlib.createGunzip());
  let remainder = "";

  for await (const chunk of stream) {
    const extracted = extractCompleteFileElements(remainder + chunk.toString("utf8"));
    remainder = extracted.remainder;
    for (const element of extracted.elements) {
      yield parseIcecatFileElement(element);
    }
  }

  if (remainder.includes("<file ")) {
    throw new Error(`Open Icecat vertical index ended with an incomplete file element: ${indexPath}`);
  }
}

const buildXmlUrl = (source, row) => {
  const indexBase = source.indexBaseUrl ?? "https://data.icecat.biz";
  return new URL(row.path, `${indexBase.replace(/\/$/, "")}/`).toString();
};

const fetchXmlProduct = async (source, row) => {
  const url = buildXmlUrl(source, row);
  const response = await fetch(url, { headers: icecatHeaders() });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status} for ${url}`);
  }
  const payload = parser.parse(await response.text());
  const product = payload["ICECAT-interface"]?.Product;
  if (!product) throw new Error(`No Product node in ${url}`);
  return { product, url };
};

const featureGroupMap = (product) =>
  new Map(
    ensureArray(product.CategoryFeatureGroup)
      .map((group) => [
        firstString(group.ID),
        valueOf(group.FeatureGroup?.Name) || "Specifications",
      ])
      .filter(([id]) => id),
  );

const normalizeSpecifications = (product) => {
  const groups = featureGroupMap(product);
  return ensureArray(product.ProductFeature)
    .map((feature) => {
      const group = groups.get(firstString(feature.CategoryFeatureGroup_ID)) ?? "Specifications";
      const name = valueOf(feature.Feature?.Name);
      const value = firstString(
        feature.Presentation_Value,
        feature.PresentationValue,
        valueOf(feature.LocalValue),
        feature.Value,
      );
      if (!name || !value) return null;
      return { group, name, value };
    })
    .filter(Boolean)
    .slice(0, 48);
};

const normalizeBulletPoints = (product) =>
  ensureArray(product.BulletPoints?.BulletPoint)
    .map((point) => valueOf(point))
    .filter(Boolean)
    .slice(0, 8);

const normalizeImages = (product, title) => {
  const candidates = [
    {
      url: firstString(product.HighPic),
      width: toNumber(product.HighPicWidth),
      height: toNumber(product.HighPicHeight),
      alt: title,
    },
    ...ensureArray(product.ProductGallery?.ProductPicture).map((picture) => ({
      url: firstString(picture.Pic, picture.Original),
      width: toNumber(picture.PicWidth),
      height: toNumber(picture.PicHeight),
      alt: firstString(picture.Type, title),
    })),
  ];

  const seen = new Set();
  return candidates
    .map((image) => ({ ...image, url: sanitizeUrl(image.url) }))
    .filter((image) => {
      if (!image.url || seen.has(image.url)) return false;
      if (image.width !== null && image.width < 700) return false;
      if (image.height !== null && image.height < 700) return false;
      seen.add(image.url);
      return true;
    })
    .slice(0, 5)
    .map((image) => ({
      url: image.url,
      alt: image.alt || title,
      sourceUrl: image.url,
    }));
};

const mapXmlToRawRecord = ({ category, product, row, sourceUrl }) => {
  const productId = firstString(product.ID, row.product_id);
  const brand = firstString(product.Supplier?.Name, row.m_supplier_name, row.supplier_id);
  const productCode = firstString(product.Prod_id, row.prod_id, row.m_prod_id);
  const title = firstString(product.Title, product.Name, row.model_name, productCode);
  const handle = slugify(`${brand}-${title}-${productId}`);
  const bulletPoints = normalizeBulletPoints(product);
  const description = firstString(
    product.ProductDescription?.LongDesc,
    product.SummaryDescription?.LongSummaryDescription,
    product.ProductDescription?.ShortDesc,
    product.SummaryDescription?.ShortSummaryDescription,
  );
  const shortDescription = firstString(
    product.SummaryDescription?.ShortSummaryDescription,
    product.ProductDescription?.ShortDesc,
    bulletPoints[0],
    description,
  );
  const price = getMerchantPrice({ category, productKey: productId || productCode || title });
  const images = normalizeImages(product, title);

  if (!productId || !brand || !title || images.length === 0) {
    throw new Error(`Product ${sourceUrl} is missing id, brand, title, or usable images.`);
  }

  return {
    sourceUrl,
    fetchedAt: new Date().toISOString(),
    category,
    rawProduct: {
      id: `icecat-${productId}`,
      handle,
      name: title,
      brand,
      vendor: brand,
      category,
      price,
      priceSource: "wildpath-category-price-policy",
      compareAtPrice: null,
      rating: null,
      reviews: null,
      ratingSourceUrl: "",
      colors: [],
      shortDescription,
      description,
      specs: bulletPoints,
      sourceUrl,
    },
    rawVariants: [
      {
        id: productCode ? `icecat-${productId}-${slugify(productCode)}` : `icecat-${productId}-default`,
        sku: productCode,
        title: productCode ? `Default (${productCode})` : "Default",
        optionValues: {},
        price,
        priceSource: "wildpath-category-price-policy",
        compareAtPrice: null,
        available: null,
      },
    ],
    rawSpecifications: normalizeSpecifications(product),
    rawImages: images,
  };
};

await loadDotEnvLocal();

const source = await getApprovedIcecatSource();
const limit = Number.parseInt(process.env.PER_CATEGORY_LIMIT ?? "5", 10);
const maxRows = Number.parseInt(process.env.MAX_INDEX_ROWS ?? "0", 10);
const progressEvery = Number.parseInt(process.env.INDEX_PROGRESS_EVERY ?? "50000", 10);
const locale = (process.env.ICECAT_INDEX_LOCALE ?? "EN").trim().toUpperCase();
const targetCategories = process.env.ICECAT_TARGET_CATEGORIES
  ? process.env.ICECAT_TARGET_CATEGORIES.split(",").map((category) => category.trim()).filter(Boolean)
  : requiredCategories;
const targetMarkets = process.env.ICECAT_MARKETS
  ? process.env.ICECAT_MARKETS.split(",").map((market) => market.trim()).filter(Boolean)
  : [];
const maxPerSupplier = Number.parseInt(process.env.ICECAT_MAX_PER_SUPPLIER ?? "6", 10);

if (!Number.isInteger(limit) || limit <= 0) {
  throw new Error("PER_CATEGORY_LIMIT must be a positive integer.");
}
for (const category of targetCategories) {
  if (!requiredCategories.includes(category)) {
    throw new Error(`Unknown ICECAT_TARGET_CATEGORIES value: ${category}`);
  }
}

const indexTargets = getVerticalIndexTargets(targetCategories);
if (indexTargets.length === 0) {
  throw new Error("No Open Icecat vertical indexes match the requested categories.");
}

const recordsByCategory = new Map(requiredCategories.map((category) => [category, []]));
const candidateRowsByCategory = new Map(requiredCategories.map((category) => [category, []]));
const counts = new Map(requiredCategories.map((category) => [category, 0]));
const seenProducts = new Set();
await fs.mkdir(rawRoot, { recursive: true });

let scannedRows = 0;
let stopScanning = false;

for (const target of indexTargets) {
  if (targetCategories.every((category) => (counts.get(category) ?? 0) >= limit)) break;
  const indexPath = await cacheVerticalIndex({
    source,
    locale,
    verticalId: target.verticalId,
  });
  console.log(
    `Scanning Open Icecat vertical ${target.verticalId} for ${target.categories.join(", ")}.`,
  );

  for await (const row of readVerticalIndexRows(indexPath)) {
    if (maxRows > 0 && scannedRows >= maxRows) {
      stopScanning = true;
      break;
    }
    scannedRows += 1;
    if (progressEvery > 0 && scannedRows % progressEvery === 0) {
      const summary = targetCategories
        .map((category) => `${category}: ${candidateRowsByCategory.get(category).length} candidates`)
        .join(", ");
      console.log(`Scanned ${scannedRows.toLocaleString()} vertical index rows (${summary})`);
    }

    if (!isEligibleIcecatIndexRow(row, { markets: targetMarkets })) continue;

    const category = pickCategory(row, counts, limit, target.categories);
    if (!category) continue;
    candidateRowsByCategory.get(category).push(row);
  }

  for (const category of target.categories) {
    if ((counts.get(category) ?? 0) >= limit) continue;
    const candidates = rankIcecatCandidates(
      candidateRowsByCategory.get(category),
      { maxPerSupplier },
    );
    console.log(`Ranked ${candidates.length.toLocaleString()} ${category} candidate rows.`);

    for (const row of candidates) {
      if ((counts.get(category) ?? 0) >= limit) break;
      if (seenProducts.has(row.product_id)) continue;
      seenProducts.add(row.product_id);

      try {
        const { product, url } = await fetchXmlProduct(source, row);
        const record = mapXmlToRawRecord({ category, product, row, sourceUrl: url });
        recordsByCategory.get(category).push(record);
        counts.set(category, counts.get(category) + 1);
        console.log(`Imported ${category}: ${record.rawProduct.name}`);
      } catch (error) {
        console.warn(`Skipped ${row.product_id}: ${error.message}`);
      } finally {
        await sleep(Number(source.rateLimitMs ?? 1500));
      }
    }
  }

  if (stopScanning) break;
}

let written = 0;
for (const [category, records] of recordsByCategory) {
  if (records.length === 0) continue;
  const categorySlug = slugify(category);
  await assertRawCategoryWritable({
    outputRoot: rawRoot,
    categorySlug,
    candidateMode,
  });
  await fs.writeFile(
    path.join(rawRoot, `${categorySlug}.json`),
    `${JSON.stringify(
      {
        sourceId: "open-icecat",
        category,
        categorySlug,
        importedAt: new Date().toISOString(),
        records,
      },
      null,
      2,
    )}\n`,
  );
  written += records.length;
}

const missing = targetCategories.filter((category) => (counts.get(category) ?? 0) < limit);
if (missing.length > 0) {
  console.warn(
    `Open Icecat index scan finished with short categories: ${missing
      .map((category) => `${category} ${counts.get(category)}/${limit}`)
      .join(", ")}`,
  );
}

if (written === 0) {
  throw new Error("No Open Icecat records were imported from the index.");
}

console.log(`Imported ${written} Open Icecat raw record(s) from ${scannedRows.toLocaleString()} index rows.`);
