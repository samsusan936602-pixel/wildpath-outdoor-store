import fs from "node:fs/promises";
import { createReadStream, existsSync } from "node:fs";
import path from "node:path";
import readline from "node:readline";
import { Readable } from "node:stream";
import zlib from "node:zlib";
import { curateAboRecord } from "./abo-curation.mjs";
import {
  assertRawCategoryWritable,
  resolveImportOutputRoot,
} from "./candidate-paths.mjs";

const root = process.cwd();
const auditPath = path.join(root, "data", "sources", "source-audit.json");
const aboCurationPath = path.join(root, "data", "products", "abo-curation.json");
const configuredOutputRoot = process.env.IMPORT_OUTPUT_ROOT?.trim();
const rawRoot = resolveImportOutputRoot({
  root,
  sourceId: "amazon-berkeley-objects",
  configuredRoot: configuredOutputRoot,
});
const candidateMode = Boolean(configuredOutputRoot);
const cacheRoot = path.join(root, "data", "cache", "abo");
const baseUrl = "https://amazon-berkeley-objects.s3.amazonaws.com";

const requiredCategories = [
  "New Arrivals",
  "Tents & Shelters",
  "Packs & Bags",
  "Camp Kitchen",
  "Lighting",
  "Coolers",
  "Hike & Explore",
];
const targetCategories = process.env.ABO_TARGET_CATEGORIES
  ? process.env.ABO_TARGET_CATEGORIES.split(",").map((category) => category.trim()).filter(Boolean)
  : requiredCategories;
for (const category of targetCategories) {
  if (!requiredCategories.includes(category)) {
    throw new Error(`Unknown ABO_TARGET_CATEGORIES value: ${category}`);
  }
}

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
    include: /\b(tent|camp shelter|sun shelter|beach shelter|canopy|awning|tarp|gazebo)\b/i,
    exclude: /\b(toy|doll|costume|printer|camera|phone|baby play tent|umbrella|parasol|patio light|string light|bulb)\b/i,
  },
  {
    category: "Packs & Bags",
    include: /\b(backpack|daypack|rucksack|duffel|duffle|dry bag|dry sack|waist pack|hydration pack|travel pack|hiking pack)\b/i,
    exclude: /\b(laptop|ordinateur|camera bag|purse|handbag|school backpack|diaper)\b/i,
  },
  {
    category: "Camp Kitchen",
    include: /\b(camping stove|camp stove|portable stove|cookware|cast iron|camping grill|portable grill|campfire grill|mess kit|camping kettle|camping mug|camp kitchen|camping table|picnic basket|picnic backpack|tableware set)\b/i,
    exclude: /\b(built-in|microwave|range hood|toy|doll|printer|thermoelectric|voyager rucksack|rucksack|backpack(?!.*(picnic|tableware|crockery)))\b/i,
  },
  {
    category: "Lighting",
    include: /\b(flashlight|headlamp|head lamp|camping lantern|camping light|tactical light|torch|portable lantern)\b/i,
    exclude: /\b(desk lamp|floor lamp|ceiling|chandelier|projector|toy|printer|candle|decorative|diffuser|mobile cover|phone case|terrarium|clamp meter|multimeter|meter|humidor|cigar|cover|battery|batteries)\b/i,
  },
  {
    category: "Coolers",
    include: /\b(cooler bag|cool bag|coolbox|cool box|ice box|ice chest|insulated cooler|portable cooler|beverage cooler|soft cooler)\b/i,
    exclude: /\b(cpu|computer|wine refrigerator|fridge|freezer|fan|converter|inverter|voltage)\b/i,
  },
  {
    category: "Hike & Explore",
    include: /\b(hiking|trekking|walking pole|trekking pole|compass|binoculars|outdoor gps|survival kit|hiking boot|trail shoe|rain poncho|camping shovel)\b/i,
    exclude: /\b(toy|printer|phone case|costume|wine|primitivo|pet|cat|kitten)\b/i,
  },
  {
    category: "New Arrivals",
    include: /\b(sleeping bag|camping chair|camp chair|camping mat|camping mattress|air mattress|hammock|picnic blanket|camping blanket|camping pillow|outdoor blanket)\b/i,
    exclude: /\b(toy|doll|printer|phone|camera|indoor|pet|cat|kitten|perch|baby|yoga|pilates|gym)\b/i,
  },
];

const readJson = async (filePath) =>
  JSON.parse(await fs.readFile(filePath, "utf8"));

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

const localized = (entries, locale = "en_US") => {
  const values = ensureArray(entries);
  return (
    values.find((entry) => entry?.language_tag === locale && firstString(entry.value))?.value ??
    values.find((entry) => entry?.language_tag?.startsWith("en") && firstString(entry.value))?.value ??
    values.find((entry) => firstString(entry?.value))?.value ??
    ""
  ).trim();
};

const slugify = (value) =>
  `${value}`
    .trim()
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const hashString = (value) => {
  let hash = 0;
  for (const character of `${value}`) {
    hash = (hash * 31 + character.charCodeAt(0)) >>> 0;
  }
  return hash;
};

const priceEnding = (value) => Math.max(1, Math.round(value)) - 0.05;

const getMerchantPrice = ({ category, productKey }) => {
  if (process.env.ABO_ALLOW_CATEGORY_PRICING !== "1") {
    throw new Error("Set ABO_ALLOW_CATEGORY_PRICING=1 to use WILDPATH category prices for ABO content.");
  }

  const range = categoryPricePolicy[category];
  if (!range) throw new Error(`No WILDPATH category price policy for ${category}.`);
  const bucket = hashString(`${category}:${productKey}`) % 1000;
  return priceEnding(range.min + (range.max - range.min) * (bucket / 999));
};

const getApprovedSource = async () => {
  const audit = await readJson(auditPath);
  const source = (audit.sources ?? []).find((entry) => entry.id === "amazon-berkeley-objects");
  if (!source) {
    throw new Error("amazon-berkeley-objects is missing from data/sources/source-audit.json.");
  }
  if (!source.approvedForScrape || !source.approvedForImageLocalization) {
    throw new Error("amazon-berkeley-objects is disabled in source-audit.json.");
  }
  return source;
};

const cachePathForUrl = (url) => {
  const parsed = new URL(url);
  if (parsed.pathname.endsWith("/images/metadata/images.csv.gz")) {
    return path.join(cacheRoot, "images.csv.gz");
  }
  const listingMatch = parsed.pathname.match(/\/listings\/metadata\/(listings_\d+\.json\.gz)$/);
  if (listingMatch) return path.join(cacheRoot, listingMatch[1]);
  return "";
};

const fetchGzipLines = async (url) => {
  const cachedPath = cachePathForUrl(url);
  if (cachedPath && existsSync(cachedPath)) {
    return readline.createInterface({
      input: createReadStream(cachedPath).pipe(zlib.createGunzip()),
      crlfDelay: Infinity,
    });
  }

  const response = await fetch(url, {
    headers: { "User-Agent": "WILDPATHABOImporter/1.0" },
  });
  if (!response.ok) throw new Error(`Request failed ${response.status}: ${url}`);
  return readline.createInterface({
    input: Readable.fromWeb(response.body).pipe(zlib.createGunzip()),
    crlfDelay: Infinity,
  });
};

const loadImageMetadata = async () => {
  const url = `${baseUrl}/images/metadata/images.csv.gz`;
  const lines = await fetchGzipLines(url);
  const images = new Map();
  let isHeader = true;
  for await (const line of lines) {
    if (isHeader) {
      isHeader = false;
      continue;
    }
    const [imageId, height, width, imagePath] = line.split(",");
    if (!imageId || !imagePath) continue;
    images.set(imageId, {
      imageId,
      height: Number.parseInt(height, 10),
      width: Number.parseInt(width, 10),
      path: imagePath,
      url: `${baseUrl}/images/original/${imagePath}`,
    });
  }
  return images;
};

const productHaystack = (item) =>
  [
    localized(item.item_name),
    localized(item.item_keywords),
    localized(item.material),
    localized(item.style),
    ...ensureArray(item.node).map((node) => firstString(node.node_name, node.path)),
    ...ensureArray(item.product_type).map((type) => firstString(type.value)),
  ]
    .join(" ")
    .replace(/\s+/g, " ");

const pickCategory = (item, counts, limit) => {
  const haystack = productHaystack(item);
  for (const rule of categoryRules) {
    if (!targetCategories.includes(rule.category)) continue;
    if ((counts.get(rule.category) ?? 0) >= limit) continue;
    if (rule.include.test(haystack) && !rule.exclude.test(haystack)) return rule.category;
  }
  return "";
};

const normalizeDimension = (name, dimension) => {
  const value = dimension?.normalized_value?.value ?? dimension?.value;
  const unit = dimension?.normalized_value?.unit ?? dimension?.unit;
  if (value === undefined || value === null || !unit) return null;
  return { group: "Dimensions", name, value: `${value} ${unit}` };
};

const normalizeSpecifications = (item) => {
  const specs = [
    { group: "Dataset", name: "Marketplace", value: firstString(item.marketplace) },
    { group: "Dataset", name: "Country", value: firstString(item.country) },
    { group: "Dataset", name: "Source item id", value: firstString(item.item_id) },
    { group: "Dataset", name: "Product type", value: ensureArray(item.product_type).map((type) => firstString(type.value)).filter(Boolean).join(", ") },
    { group: "Category", name: "Node", value: ensureArray(item.node).map((node) => firstString(node.node_name, node.path)).filter(Boolean).join(" | ") },
    { group: "Material", name: "Material", value: localized(item.material) },
    { group: "Material", name: "Fabric", value: localized(item.fabric_type) },
    { group: "Material", name: "Finish", value: localized(item.finish_type) },
    { group: "Style", name: "Style", value: localized(item.style) },
    normalizeDimension("Height", item.item_dimensions?.height),
    normalizeDimension("Width", item.item_dimensions?.width),
    normalizeDimension("Length", item.item_dimensions?.length),
  ].filter(Boolean);

  const weight = ensureArray(item.item_weight)[0];
  const weightValue = weight?.normalized_value?.value ?? weight?.value;
  const weightUnit = weight?.normalized_value?.unit ?? weight?.unit;
  if (weightValue !== undefined && weightValue !== null && weightUnit) {
    specs.push({ group: "Dimensions", name: "Weight", value: `${weightValue} ${weightUnit}` });
  }

  return specs.filter((spec) => spec.value);
};

const normalizeImages = (item, imagesById, title) => {
  const imageIds = [item.main_image_id, ...ensureArray(item.other_image_id)].filter(Boolean);
  const seen = new Set();
  return imageIds
    .map((imageId) => imagesById.get(imageId))
    .filter((image) => {
      if (!image || seen.has(image.imageId)) return false;
      if (!Number.isFinite(image.width) || image.width < 700) return false;
      if (!Number.isFinite(image.height) || image.height < 700) return false;
      seen.add(image.imageId);
      return true;
    })
    .slice(0, 5)
    .map((image) => ({
      url: image.url,
      alt: title,
      sourceUrl: image.url,
    }));
};

const normalizeColors = (item) => {
  const colorCodes = ensureArray(item.color_code).filter((color) => /^#[0-9a-f]{6}$/i.test(color));
  if (colorCodes.length > 0) return [...new Set(colorCodes)].slice(0, 5);

  const color = localized(item.color).toLowerCase();
  const named = {
    black: "#1f1f1f",
    blue: "#295c8a",
    brown: "#7a5638",
    gray: "#8b8f8d",
    green: "#3f6f4e",
    grey: "#8b8f8d",
    orange: "#c96f2d",
    red: "#a7342f",
    silver: "#b8b8b8",
    white: "#f2f0ea",
    yellow: "#d7a92d",
  };
  return Object.entries(named)
    .filter(([name]) => color.includes(name))
    .map(([, hex]) => hex)
    .slice(0, 5);
};

const mapItemToRawRecord = ({ category, item, imagesById, sourceUrl }) => {
  const itemId = firstString(item.item_id);
  const brand = localized(item.brand);
  const title = localized(item.item_name);
  const description = localized(item.product_description);
  const bulletPoints = ensureArray(item.bullet_point)
    .map((point) => localized([point]))
    .filter(Boolean)
    .slice(0, 8);
  const shortDescription = firstString(bulletPoints[0], description);
  const images = normalizeImages(item, imagesById, title);
  const price = getMerchantPrice({ category, productKey: itemId });

  if (!itemId || !brand || !title || images.length === 0) {
    throw new Error(`ABO product is missing item id, brand, title, or usable image: ${itemId}`);
  }

  return curateAboRecord({
    sourceUrl,
    fetchedAt: new Date().toISOString(),
    category,
    rawProduct: {
      id: `abo-${itemId.toLowerCase()}`,
      handle: slugify(`${brand}-${title}-${itemId}`),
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
      colors: normalizeColors(item),
      shortDescription,
      description,
      specs: bulletPoints,
      sourceUrl,
    },
    rawVariants: [
      {
        id: `abo-${itemId.toLowerCase()}-default`,
        sku: "",
        title: "Default",
        optionValues: {},
        price,
        priceSource: "wildpath-category-price-policy",
        compareAtPrice: null,
        available: null,
      },
    ],
    rawSpecifications: normalizeSpecifications(item),
    rawImages: images,
  }, aboCuration);
};

await getApprovedSource();
const aboCuration = await readJson(aboCurationPath);

const limit = Number.parseInt(process.env.PER_CATEGORY_LIMIT ?? "5", 10);
const maxFiles = Number.parseInt(process.env.ABO_MAX_LISTING_FILES ?? "16", 10);
if (!Number.isInteger(limit) || limit <= 0) throw new Error("PER_CATEGORY_LIMIT must be positive.");

console.log("Loading ABO image metadata...");
const imagesById = await loadImageMetadata();
console.log(`Loaded ${imagesById.size.toLocaleString()} ABO image metadata rows.`);

const recordsByCategory = new Map(requiredCategories.map((category) => [category, []]));
const counts = new Map(requiredCategories.map((category) => [category, 0]));
const seenItems = new Set();
const seenTitles = new Set();

for (let index = 0; index < maxFiles; index += 1) {
  if (targetCategories.every((category) => (counts.get(category) ?? 0) >= limit)) break;
  const listingUrl = `${baseUrl}/listings/metadata/listings_${index}.json.gz`;
  console.log(`Scanning ${listingUrl}`);
  const lines = await fetchGzipLines(listingUrl);
  let scanned = 0;

  for await (const line of lines) {
    scanned += 1;
    if (!line.trim()) continue;
    let item;
    try {
      item = JSON.parse(line);
    } catch {
      continue;
    }

    const itemKey = `${item.domain_name}:${item.item_id}`;
    if (seenItems.has(itemKey)) continue;
    const titleKey = localized(item.item_name).toLowerCase().replace(/\W+/g, " ").trim();
    if (titleKey && seenTitles.has(titleKey)) continue;
    const category = pickCategory(item, counts, limit);
    if (!category) continue;

    try {
      const sourceUrl = `${listingUrl}#${encodeURIComponent(item.item_id)}`;
      const record = mapItemToRawRecord({ category, item, imagesById, sourceUrl });
      if (!record) continue;
      const curatedCategory = record.category;
      recordsByCategory.get(curatedCategory).push(record);
      counts.set(curatedCategory, counts.get(curatedCategory) + 1);
      seenItems.add(itemKey);
      if (titleKey) seenTitles.add(titleKey);
      console.log(`Imported ${curatedCategory}: ${record.rawProduct.name}`);
    } catch (error) {
      console.warn(`Skipped ${itemKey}: ${error.message}`);
    }

    if (targetCategories.every((categoryName) => (counts.get(categoryName) ?? 0) >= limit)) break;
  }

  console.log(`Scanned ${scanned.toLocaleString()} ABO listing rows in file ${index}.`);
}

await fs.mkdir(rawRoot, { recursive: true });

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
        sourceId: "amazon-berkeley-objects",
        category,
        categorySlug,
        importedAt: new Date().toISOString(),
        attribution: "Amazon Berkeley Objects dataset, CC BY 4.0. Credit: Amazon.com and the ABO dataset builders.",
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
    `ABO import finished with short categories: ${missing
      .map((category) => `${category} ${counts.get(category)}/${limit}`)
      .join(", ")}`,
  );
}

if (written === 0) throw new Error("No ABO records were imported.");

console.log(`Imported ${written} ABO raw record(s).`);
