import { XMLParser } from "fast-xml-parser";

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "",
  trimValues: true,
});

const storefrontVerticals = new Map([
  ["Lighting", 2332],
  ["New Arrivals", 1960],
  ["Tents & Shelters", 1960],
  ["Packs & Bags", 1960],
  ["Camp Kitchen", 1960],
  ["Coolers", 1960],
  ["Hike & Explore", 1960],
]);

const storefrontCategoryByIcecatId = new Map([
  ["1171", "Lighting"],
]);

const firstString = (...values) => {
  for (const value of values) {
    if (typeof value === "string" && value.trim()) return value.trim();
    if (typeof value === "number" && Number.isFinite(value)) return `${value}`;
  }
  return "";
};

const ensureArray = (value) => {
  if (value === undefined || value === null) return [];
  return Array.isArray(value) ? value : [value];
};

const toNumber = (value) => {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim()) {
    const parsed = Number.parseFloat(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return null;
};

export const buildVerticalIndexUrl = ({
  baseUrl,
  accessLevel,
  locale,
  verticalId,
}) =>
  new URL(
    `/export/${accessLevel}/${locale}/${verticalId}.vertical.files.index.xml.gz`,
    baseUrl,
  ).toString();

export const extractCompleteFileElements = (input) => {
  const startMarker = "<file ";
  const elements = [];
  let remainder = `${input ?? ""}`;

  while (true) {
    const start = remainder.indexOf(startMarker);
    if (start < 0) {
      const maximumPartialLength = Math.min(
        startMarker.length - 1,
        remainder.length,
      );
      let partialStart = "";
      for (let length = maximumPartialLength; length > 0; length -= 1) {
        const suffix = remainder.slice(-length);
        if (startMarker.startsWith(suffix)) {
          partialStart = suffix;
          break;
        }
      }
      remainder = partialStart;
      break;
    }

    if (start > 0) remainder = remainder.slice(start);
    const closingTag = remainder.indexOf("</file>");
    const selfClosingTag = remainder.indexOf("/>");
    const isSelfClosing =
      selfClosingTag >= 0 && (closingTag < 0 || selfClosingTag < closingTag);
    const end = isSelfClosing ? selfClosingTag + 2 : closingTag + 7;

    if ((!isSelfClosing && closingTag < 0) || end <= 0) break;
    elements.push(remainder.slice(0, end));
    remainder = remainder.slice(end);
  }

  return { elements, remainder };
};

export const parseIcecatFileElement = (element) => {
  const file = parser.parse(element)?.file;
  if (!file || typeof file !== "object") {
    throw new Error("Invalid Icecat vertical index file element.");
  }

  const countryMarkets = ensureArray(file.Country_Markets?.Country_Market)
    .map((entry) => firstString(entry?.Value, entry))
    .filter(Boolean)
    .join(";");

  return {
    path: firstString(file.path),
    product_id: firstString(file.Product_ID),
    supplier_id: firstString(file.Supplier_id),
    prod_id: firstString(file.Prod_ID),
    catid: firstString(file.Catid),
    updated: firstString(file.Updated),
    quality: firstString(file.Quality),
    on_market: firstString(file.On_Market),
    Limited: firstString(file.Limited),
    country_market: countryMarkets,
    model_name: firstString(file.Model_Name),
    high_pic: firstString(file.HighPic),
    high_pic_size: firstString(file.HighPicSize),
    high_pic_width: firstString(file.HighPicWidth),
    high_pic_height: firstString(file.HighPicHeight),
  };
};

export const isEligibleIcecatIndexRow = (row, { markets = [] } = {}) => {
  if (firstString(row.quality).toUpperCase() !== "ICECAT") return false;
  if (firstString(row.on_market) !== "1") return false;
  if (firstString(row.Limited).toLowerCase() === "yes") return false;
  if (!firstString(row.high_pic)) return false;

  const imageSize = toNumber(row.high_pic_size);
  if (imageSize === null || imageSize < 50000) return false;

  if (markets.length > 0) {
    const allowedMarkets = new Set(markets.map((market) => market.toUpperCase()));
    const rowMarkets = firstString(row.country_market)
      .split(";")
      .map((market) => market.trim().toUpperCase())
      .filter(Boolean);
    if (!rowMarkets.some((market) => allowedMarkets.has(market))) return false;
  }

  return true;
};

export const getMappedStorefrontCategory = (row, allowedCategories) => {
  const category = storefrontCategoryByIcecatId.get(firstString(row.catid)) ?? "";
  return allowedCategories.includes(category) ? category : "";
};

export const rankIcecatCandidates = (rows, { maxPerSupplier = 6 } = {}) => {
  const sorted = [...rows].sort((left, right) => {
    const updatedOrder = firstString(right.updated).localeCompare(firstString(left.updated));
    if (updatedOrder !== 0) return updatedOrder;
    return Number.parseInt(firstString(right.product_id) || "0", 10)
      - Number.parseInt(firstString(left.product_id) || "0", 10);
  });
  const supplierCounts = new Map();
  const selected = [];
  const deferred = [];

  for (const row of sorted) {
    const supplierId = firstString(row.supplier_id) || `unknown:${firstString(row.product_id)}`;
    const count = supplierCounts.get(supplierId) ?? 0;
    if (count < maxPerSupplier) {
      selected.push(row);
      supplierCounts.set(supplierId, count + 1);
    } else {
      deferred.push(row);
    }
  }

  return [...selected, ...deferred];
};

export const getVerticalIndexTargets = (categories) => {
  const targets = new Map();
  for (const category of categories) {
    const verticalId = storefrontVerticals.get(category);
    if (!verticalId) continue;
    const targetCategories = targets.get(verticalId) ?? [];
    targetCategories.push(category);
    targets.set(verticalId, targetCategories);
  }

  return [2332, 1960]
    .filter((verticalId) => targets.has(verticalId))
    .map((verticalId) => ({
      verticalId,
      categories: targets.get(verticalId),
    }));
};
