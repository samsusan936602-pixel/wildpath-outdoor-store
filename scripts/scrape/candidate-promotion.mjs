const normalizeTitle = (value) =>
  `${value ?? ""}`.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

const recordId = (record) => record?.rawProduct?.id?.trim?.() ?? "";

const assertAdmission = (record, curation) => {
  const id = recordId(record);
  const admission = curation?.products?.[id];
  if (
    admission?.catalogAdmission !== "approved" ||
    !admission.catalogAdmissionNote?.trim?.() ||
    !admission.catalogReviewedAt?.trim?.()
  ) {
    throw new Error(`Candidate ${id} is missing approved catalog admission metadata.`);
  }
};

const assertImages = (record, imageReviews) => {
  const id = recordId(record);
  const images = Array.isArray(record.rawImages) ? record.rawImages : [];
  if (images.length === 0 || images.some((image) => !image?.src?.startsWith("/images/products/"))) {
    throw new Error(`Candidate ${id} must have a localized image before promotion.`);
  }
  const review = imageReviews.find((entry) => entry?.productId === id);
  const decisions = [
    "mainImageWatermarkFree",
    "mainImageSubjectComplete",
    "mainImageBackgroundClean",
    "mainImageMatchesProduct",
  ];
  if (
    !review ||
    review.imageSrc !== images[0].src ||
    !review.reviewedAt?.trim?.() ||
    !review.reviewer?.trim?.() ||
    decisions.some((field) => review[field] !== true)
  ) {
    throw new Error(`Candidate ${id} requires a matching approved image review.`);
  }
};

const assertTruthfulCommerceFields = (record) => {
  const id = recordId(record);
  if (record.rawProduct?.priceSource !== "wildpath-category-price-policy") {
    throw new Error(`Candidate ${id} has an invalid priceSource.`);
  }
  if (!record.sourceUrl?.trim?.() || !record.fetchedAt?.trim?.()) {
    throw new Error(`Candidate ${id} is missing provenance fields.`);
  }
  const variants = Array.isArray(record.rawVariants) ? record.rawVariants : [];
  if (variants.length === 0) throw new Error(`Candidate ${id} is missing variants.`);
  for (const variant of variants) {
    if (typeof variant.sku !== "string") throw new Error(`Candidate ${id} has an invalid SKU.`);
    if (variant.priceSource !== "wildpath-category-price-policy") {
      throw new Error(`Candidate ${id} variant has an invalid priceSource.`);
    }
  }
};

export const buildPromotedPayload = ({
  existingPayload,
  candidatePayload,
  selectedIds,
  curation,
  imageReviews,
}) => {
  if (!(selectedIds instanceof Set) || selectedIds.size === 0) {
    throw new Error("PROMOTE_PRODUCT_IDS must select at least one candidate.");
  }
  const existing = Array.isArray(existingPayload?.records) ? existingPayload.records : [];
  const candidates = Array.isArray(candidatePayload?.records) ? candidatePayload.records : [];
  const selected = candidates.filter((record) => selectedIds.has(recordId(record)));
  const foundIds = new Set(selected.map(recordId));
  for (const id of selectedIds) {
    if (!foundIds.has(id)) throw new Error(`Selected candidate ${id} was not found.`);
  }

  const ids = new Set(existing.map(recordId));
  const titles = new Set(existing.map((record) => normalizeTitle(record.rawProduct?.name)));
  for (const record of selected) {
    const id = recordId(record);
    const title = normalizeTitle(record.rawProduct?.name);
    if (!id || ids.has(id)) throw new Error(`Duplicate product id: ${id || "missing"}.`);
    if (!title || titles.has(title)) throw new Error(`Duplicate normalized title: ${title || "missing"}.`);
    assertAdmission(record, curation);
    assertImages(record, imageReviews);
    assertTruthfulCommerceFields(record);
    ids.add(id);
    titles.add(title);
  }

  return { ...existingPayload, records: [...existing, ...selected] };
};
