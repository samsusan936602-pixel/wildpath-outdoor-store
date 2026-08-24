const amazonDomainByCountry = {
  AE: "amazon.ae",
  AU: "amazon.com.au",
  BR: "amazon.com.br",
  CA: "amazon.ca",
  DE: "amazon.de",
  ES: "amazon.es",
  FR: "amazon.fr",
  GB: "amazon.co.uk",
  IN: "amazon.in",
  IT: "amazon.it",
  JP: "amazon.co.jp",
  MX: "amazon.com.mx",
  NL: "amazon.nl",
  SA: "amazon.sa",
  SE: "amazon.se",
  SG: "amazon.sg",
  UK: "amazon.co.uk",
  US: "amazon.com",
};

const brandAliases = new Map([
  ["amazon basics", "Amazon Basics"],
  ["amazonbasics", "Amazon Basics"],
  ["amazonベーシック", "Amazon Basics"],
  ["eono", "Eono"],
  ["amazonベーシック(amazonbasics)", "Amazon Basics"],
  ["amazon brand - solimo", "Solimo"],
  ["strathwood by amazon.com", "Strathwood"],
  ["umi", "Umi"],
]);

const firstString = (...values) => {
  for (const value of values) {
    if (typeof value === "string" && value.trim()) return value.trim();
  }
  return "";
};

const getDatasetValue = (record, name) =>
  firstString(
    ...(Array.isArray(record.rawSpecifications) ? record.rawSpecifications : [])
      .filter((specification) => specification?.group === "Dataset" && specification?.name === name)
      .map((specification) => specification.value),
  );

export const canonicalizeAboBrand = (brand) => {
  const trimmed = firstString(brand);
  return brandAliases.get(trimmed.toLowerCase()) ?? trimmed;
};

export const cleanAboTitle = (title) =>
  firstString(title)
    .replaceAll("&amp;", "&")
    .replaceAll("&quot;", '"')
    .replaceAll("&apos;", "'")
    .replaceAll("，", ", ")
    .replace(/(?:…|\.\.\.)\s*$/, "")
    .replace(/\s+,/g, ",")
    .replace(/\s+/g, " ")
    .trim();

export const buildAmazonProductUrl = (country, itemId) => {
  const normalizedCountry = firstString(country).toUpperCase();
  const normalizedItemId = firstString(itemId).toUpperCase();
  const domain = amazonDomainByCountry[normalizedCountry] ?? amazonDomainByCountry.US;
  return normalizedItemId ? `https://www.${domain}/dp/${normalizedItemId}` : "";
};

export const curateAboRecord = (record, curation) => {
  const rawProduct = record.rawProduct ?? {};
  const productId = firstString(rawProduct.id);
  const override = curation?.products?.[productId] ?? {};
  if (override.qualityStatus === "exclude") return null;
  const itemId = firstString(
    getDatasetValue(record, "Source item id"),
    productId.replace(/^abo-/i, ""),
  );
  const country = getDatasetValue(record, "Country");
  const provenanceUrl = firstString(
    record.provenanceUrl,
    rawProduct.provenanceUrl,
    record.sourceUrl,
    rawProduct.sourceUrl,
  );
  const sourceUrl = firstString(
    override.sourceUrl,
    buildAmazonProductUrl(country, itemId),
    record.sourceUrl,
  );
  const brand = firstString(
    override.brand,
    canonicalizeAboBrand(rawProduct.brand),
    canonicalizeAboBrand(rawProduct.vendor),
  );
  const name = firstString(override.name, cleanAboTitle(rawProduct.name));
  const category = firstString(override.category, rawProduct.category, record.category);

  return {
    ...record,
    sourceUrl,
    provenanceUrl,
    category,
    rawProduct: {
      ...rawProduct,
      brand,
      vendor: brand,
      name,
      category,
      sourceUrl,
      provenanceUrl,
    },
  };
};
