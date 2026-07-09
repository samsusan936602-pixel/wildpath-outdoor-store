import fs from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const auditPath = path.join(root, "data", "sources", "source-audit.json");
const rawRoot = path.join(root, "data", "raw", "open-icecat");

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

const readJson = async (filePath) =>
  JSON.parse(await fs.readFile(filePath, "utf8"));

const firstString = (...values) => {
  for (const value of values) {
    if (typeof value === "string" && value.trim()) return value.trim();
  }
  return "";
};

const firstLocalized = (value, locale = "en_US") => {
  if (typeof value === "string" && value.trim()) return value.trim();
  if (!Array.isArray(value)) return "";

  const exact = value.find(
    (entry) => entry?.language_tag === locale && typeof entry.value === "string",
  );
  if (exact?.value?.trim()) return exact.value.trim();

  const english = value.find(
    (entry) =>
      typeof entry?.language_tag === "string" &&
      entry.language_tag.startsWith("en") &&
      typeof entry.value === "string",
  );
  if (english?.value?.trim()) return english.value.trim();

  const fallback = value.find((entry) => typeof entry?.value === "string");
  return fallback?.value?.trim() ?? "";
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

const priceEnding = (value) => {
  const rounded = Math.max(1, Math.round(value));
  return rounded - 0.05;
};

const getMerchantPrice = ({ item, category, productKey }) => {
  const explicitPrice = toNumber(item.price);
  if (explicitPrice !== null && explicitPrice > 0) {
    return {
      price: explicitPrice,
      priceSource: "merchant-feed",
    };
  }

  if (process.env.ICECAT_ALLOW_CATEGORY_PRICING !== "1") {
    throw new Error(
      `Assortment item "${productKey}" is missing price. Set ICECAT_ALLOW_CATEGORY_PRICING=1 to use WILDPATH category prices.`,
    );
  }

  const range = categoryPricePolicy[category];
  if (!range) {
    throw new Error(`No WILDPATH category price policy for ${category}.`);
  }

  const bucket = hashString(`${category}:${productKey}`) % 1000;
  const ratio = bucket / 999;
  const price = priceEnding(range.min + (range.max - range.min) * ratio);

  return {
    price,
    priceSource: "wildpath-category-price-policy",
  };
};

const getApprovedIcecatSource = async () => {
  const audit = await readJson(auditPath);
  const source = (audit.sources ?? []).find((entry) => entry.id === "open-icecat");
  if (!source) {
    throw new Error("open-icecat is missing from data/sources/source-audit.json.");
  }

  if (!source.approvedForScrape || !source.approvedForImageLocalization) {
    throw new Error(
      "open-icecat is still disabled in source-audit.json. Enable it only after confirming account access, Fair Use compliance, and a merchant price feed.",
    );
  }

  return source;
};

const readAssortment = async (filePath) => {
  const payload = await readJson(path.isAbsolute(filePath) ? filePath : path.join(root, filePath));
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload.records)) return payload.records;
  throw new Error("ICECAT_ASSORTMENT_PATH must point to an array or an object with records[].");
};

const requireEnv = (name) => {
  const value = process.env[name];
  if (!value?.trim()) {
    throw new Error(`${name} is required for Open Icecat import.`);
  }
  return value.trim();
};

const buildIcecatUrl = ({ apiBaseUrl, shopname, item }) => {
  const url = new URL("/api", apiBaseUrl);
  url.searchParams.set("lang", process.env.ICECAT_LANG ?? "EN");
  url.searchParams.set("shopname", shopname);
  url.searchParams.set("content", "");

  if (item.icecatId) {
    url.searchParams.set("icecat_id", `${item.icecatId}`.trim());
  } else if (item.gtin) {
    url.searchParams.set("GTIN", `${item.gtin}`.trim());
  } else {
    const brand = firstString(item.brand, item.vendor);
    const productCode = firstString(item.productCode, item.sku, item.mpn);
    if (!brand || !productCode) {
      throw new Error(
        `Assortment item must provide icecatId, gtin, or brand + productCode: ${JSON.stringify(item)}`,
      );
    }
    url.searchParams.set("Brand", brand);
    url.searchParams.set("ProductCode", productCode);
  }

  return url;
};

const fetchIcecatProduct = async ({ source, shopname, apiToken, contentToken, item }) => {
  const url = buildIcecatUrl({
    apiBaseUrl: source.apiBaseUrl ?? "https://live.icecat.biz",
    shopname,
    item,
  });

  const response = await fetch(url, {
    headers: {
      "User-Agent": "WILDPATHOpenIcecatImporter/1.0",
      "api-token": apiToken,
      "content-token": contentToken,
    },
  });

  if (!response.ok) {
    throw new Error(`Open Icecat request failed ${response.status}: ${url}`);
  }

  const payload = await response.json();
  if (payload.msg && payload.msg !== "OK") {
    throw new Error(`Open Icecat returned ${payload.msg}: ${JSON.stringify(payload.ContentErrors ?? "")}`);
  }

  return { payload, requestUrl: url.toString() };
};

const imageUrlWithContentToken = (url, contentToken) => {
  if (!url) return "";
  const parsed = new URL(url);
  if (!parsed.searchParams.has("content_token")) {
    parsed.searchParams.set("content_token", contentToken);
  }
  return parsed.toString();
};

const normalizeIcecatImages = (data, contentToken) => {
  const images = [];
  const mainImage = firstString(data.Image?.HighPic, data.Image?.Pic, data.Image?.Original);
  if (mainImage) {
    images.push({
      url: imageUrlWithContentToken(mainImage, contentToken),
      alt: firstString(data.GeneralInfo?.Title, data.GeneralInfo?.ProductName),
      sourceUrl: mainImage,
    });
  }

  for (const image of data.Gallery ?? []) {
    const imageUrl = firstString(image.Pic, image.HighPic, image.Original);
    if (!imageUrl || images.some((entry) => entry.sourceUrl === imageUrl)) continue;
    images.push({
      url: imageUrlWithContentToken(imageUrl, contentToken),
      alt: firstString(image.Title, data.GeneralInfo?.Title, data.GeneralInfo?.ProductName),
      sourceUrl: imageUrl,
    });
  }

  return images;
};

const normalizeIcecatSpecifications = (data) => {
  const specs = [];
  for (const group of data.FeaturesGroups ?? []) {
    const groupName = firstString(group.FeatureGroup?.Name?.Value, group.FeatureGroup?.Name);
    for (const feature of group.Features ?? []) {
      const name = firstString(feature.Feature?.Name?.Value, feature.Feature?.Name);
      const value = firstString(
        feature.PresentationValue,
        feature.LocalValue,
        feature.RawValue,
        feature.Value,
      );
      if (groupName && name && value) {
        specs.push({ group: groupName, name, value });
      }
    }
  }
  return specs;
};

const mapAssortmentToRawRecord = ({ item, payload, requestUrl, contentToken }) => {
  const data = payload.data ?? {};
  const info = data.GeneralInfo ?? {};
  const category = firstString(item.category);
  const productKey = firstString(item.gtin, item.productCode, item.icecatId, info.IcecatId);

  if (!requiredCategories.includes(category)) {
    throw new Error(`Invalid WILDPATH category for Icecat item: ${category}`);
  }

  const { price, priceSource } = getMerchantPrice({ item, category, productKey });

  const brand = firstString(info.Brand, item.brand, item.vendor);
  const productCode = firstString(info.BrandPartCode, item.productCode, item.sku, item.mpn);
  const title = firstString(info.Title, info.ProductName, item.name, productCode);
  const handle = slugify(firstString(item.handle, `${brand}-${title}-${productCode}`));
  const description = firstString(
    info.Description?.LongDesc,
    info.SummaryDescription?.LongSummaryDescription,
    item.description,
  );
  const bulletPoints = Array.isArray(info.BulletPoints?.Values)
    ? info.BulletPoints.Values.map((entry) => firstString(entry.Value, entry)).filter(Boolean)
    : [];

  return {
    sourceUrl: firstString(item.sourceUrl, requestUrl),
    fetchedAt: new Date().toISOString(),
    category,
    rawProduct: {
      id: firstString(item.id, `icecat-${info.IcecatId ?? productCode}`),
      handle,
      name: title,
      brand,
      vendor: brand,
      category,
      price,
      priceSource,
      compareAtPrice: toNumber(item.compareAtPrice),
      rating: toNumber(item.rating),
      reviews: toNumber(item.reviews),
      ratingSourceUrl: firstString(item.ratingSourceUrl),
      colors: Array.isArray(item.colors) ? item.colors : [],
      shortDescription: firstString(info.SummaryDescription?.ShortSummaryDescription, bulletPoints[0], description),
      description,
      specs: bulletPoints,
      sourceUrl: firstString(item.sourceUrl, requestUrl),
    },
    rawVariants: [
      {
        id: firstString(item.variantId, productCode, `icecat-${info.IcecatId}-default`),
        sku: firstString(item.sku, productCode),
        title: firstString(item.variantTitle, "Default"),
        optionValues: item.optionValues && typeof item.optionValues === "object" ? item.optionValues : {},
        price,
        priceSource,
        compareAtPrice: toNumber(item.compareAtPrice),
        available: typeof item.available === "boolean" ? item.available : null,
      },
    ],
    rawSpecifications: normalizeIcecatSpecifications(data),
    rawImages: normalizeIcecatImages(data, contentToken),
  };
};

const source = await getApprovedIcecatSource();
const shopname = requireEnv("ICECAT_SHOPNAME");
const apiToken = requireEnv("ICECAT_API_TOKEN");
const contentToken = requireEnv("ICECAT_CONTENT_TOKEN");
const assortmentPath = requireEnv("ICECAT_ASSORTMENT_PATH");
const perCategoryLimit = Number.parseInt(process.env.PER_CATEGORY_LIMIT ?? "5", 10);

if (!Number.isInteger(perCategoryLimit) || perCategoryLimit <= 0) {
  throw new Error("PER_CATEGORY_LIMIT must be a positive integer.");
}

const recordsByCategory = new Map(requiredCategories.map((category) => [category, []]));
const assortment = await readAssortment(assortmentPath);

await fs.mkdir(rawRoot, { recursive: true });

for (const item of assortment) {
  const category = firstString(item.category);
  if (!recordsByCategory.has(category)) continue;
  if (recordsByCategory.get(category).length >= perCategoryLimit) continue;

  const result = await fetchIcecatProduct({
    source,
    shopname,
    apiToken,
    contentToken,
    item,
  });
  recordsByCategory
    .get(category)
    .push(mapAssortmentToRawRecord({ item, contentToken, ...result }));

  await sleep(Number(source.rateLimitMs ?? 1500));
}

let written = 0;
for (const [category, records] of recordsByCategory) {
  if (records.length === 0) continue;

  const categorySlug = slugify(category);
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

if (written === 0) {
  throw new Error("No Open Icecat records were imported. Check assortment categories and identifiers.");
}

console.log(`Imported ${written} Open Icecat raw record(s).`);
