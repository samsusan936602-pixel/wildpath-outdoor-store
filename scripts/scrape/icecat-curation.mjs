const firstString = (...values) => {
  for (const value of values) {
    if (typeof value === "string" && value.trim()) return value.trim();
  }
  return "";
};

export const curateIcecatRecord = (record, curation) => {
  const rawProduct = record.rawProduct ?? {};
  const override = curation?.products?.[rawProduct.id] ?? {};
  if (override.qualityStatus === "exclude") return null;
  const provenanceUrl = firstString(
    record.provenanceUrl,
    rawProduct.provenanceUrl,
    record.sourceUrl,
    rawProduct.sourceUrl,
  );
  const sourceUrl = firstString(override.sourceUrl, record.sourceUrl, rawProduct.sourceUrl);
  const name = firstString(override.name, rawProduct.name);

  return {
    ...record,
    sourceUrl,
    provenanceUrl,
    rawProduct: {
      ...rawProduct,
      name,
      sourceUrl,
      provenanceUrl,
    },
  };
};
