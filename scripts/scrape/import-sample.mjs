import fs from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const auditPath = path.join(root, "data", "sources", "source-audit.json");
const rawRoot = path.join(root, "data", "raw");

const readJson = async (filePath) =>
  JSON.parse(await fs.readFile(filePath, "utf8"));

const toInteger = (value) => Number.parseInt(`${value}`, 10);

const slugify = (value) =>
  `${value}`
    .trim()
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const resolveLocalPath = (inputPath) => {
  if (typeof inputPath !== "string" || !inputPath.trim()) return "";
  return path.isAbsolute(inputPath) ? inputPath : path.join(root, inputPath);
};

const getApprovedSources = (audit) =>
  (audit.sources ?? []).filter(
    (source) => source.approvedForScrape && source.approvedForImageLocalization,
  );

const findSourceInputPath = (source) =>
  resolveLocalPath(source.sampleRawPath ?? source.rawProductsPath ?? "");

const ensureSourceShape = async (source) => {
  const sourceId =
    typeof source.id === "string" && source.id.trim() ? source.id.trim() : "";
  if (!sourceId) {
    throw new Error("Approved source is missing a non-empty id.");
  }

  const categories = Array.isArray(source.allowedCategories)
    ? source.allowedCategories
        .filter((value) => typeof value === "string" && value.trim())
        .map((value) => value.trim())
    : [];

  if (categories.length === 0) {
    throw new Error(
      `Approved source "${sourceId}" does not list any allowedCategories. Update data/sources/source-audit.json before importing.`,
    );
  }

  const rateLimitMs = Number(source.rateLimitMs);
  if (!Number.isFinite(rateLimitMs) || rateLimitMs <= 0) {
    throw new Error(
      `Approved source "${sourceId}" must define a positive rateLimitMs before importing.`,
    );
  }

  const inputPath = findSourceInputPath(source);
  if (!inputPath) {
    const hasFetchAdapter =
      typeof source.fetchAdapter === "string" && source.fetchAdapter.trim();
    if (hasFetchAdapter) {
      throw new Error(
        `Approved source "${sourceId}" references fetchAdapter "${source.fetchAdapter}", but sample import only supports explicit local raw input paths.`,
      );
    }

    throw new Error(
      `Approved source "${sourceId}" is missing sampleRawPath/rawProductsPath. Provide a local raw input path before importing.`,
    );
  }

  let stat;
  try {
    stat = await fs.stat(inputPath);
  } catch (error) {
    if (error && error.code === "ENOENT") {
      throw new Error(
        `Approved source "${sourceId}" raw input path does not exist: ${inputPath}`,
      );
    }

    throw error;
  }

  if (!stat.isFile()) {
    throw new Error(
      `Approved source "${sourceId}" raw input path must point to a JSON file: ${inputPath}`,
    );
  }

  return { sourceId, categories, inputPath, rateLimitMs };
};

const isRecordObject = (value) => value && typeof value === "object" && !Array.isArray(value);

const normalizeRecord = (record, sourceId) => {
  if (!isRecordObject(record)) {
    throw new Error(`Approved raw input for "${sourceId}" contains a non-object record.`);
  }

  return {
    ...record,
    rawProduct:
      isRecordObject(record.rawProduct) && !Array.isArray(record.rawProduct)
        ? record.rawProduct
        : {},
    rawVariants: Array.isArray(record.rawVariants) ? record.rawVariants : [],
    rawSpecifications: Array.isArray(record.rawSpecifications)
      ? record.rawSpecifications
      : [],
    rawImages: Array.isArray(record.rawImages) ? record.rawImages : [],
  };
};

const collectRecordsFromInput = (sourceId, payload) => {
  if (Array.isArray(payload)) {
    return payload.map((record) => normalizeRecord(record, sourceId));
  }

  if (!isRecordObject(payload)) {
    throw new Error(`Approved raw input for "${sourceId}" must be a JSON object or array.`);
  }

  if (Array.isArray(payload.records)) {
    return payload.records.map((record) => normalizeRecord(record, sourceId));
  }

  const collected = [];

  for (const [key, value] of Object.entries(payload)) {
    if (!Array.isArray(value)) continue;

    for (const record of value) {
      const normalized = normalizeRecord(record, sourceId);
      if (!normalized.category && !normalized.rawProduct.category) {
        normalized.category = key;
      }
      collected.push(normalized);
    }
  }

  if (collected.length > 0) return collected;

  throw new Error(
    `Approved raw input for "${sourceId}" did not contain a records array or category arrays.`,
  );
};

const getRecordCategory = (record) =>
  [
    record.category,
    record.rawProduct?.category,
    record.categoryName,
    record.rawProduct?.categoryName,
  ].find((value) => typeof value === "string" && value.trim())?.trim() ?? "";

const audit = await readJson(auditPath);
const approvedSources = getApprovedSources(audit);

if (approvedSources.length === 0) {
  console.error(
    "No approved sources. Run source audit and manually approve permitted sources before importing.",
  );
  process.exit(1);
}

const perCategoryLimit = toInteger(process.env.PER_CATEGORY_LIMIT ?? 5);
if (!Number.isInteger(perCategoryLimit) || perCategoryLimit <= 0) {
  console.error("PER_CATEGORY_LIMIT must be a positive integer.");
  process.exit(1);
}

if (perCategoryLimit > 5) {
  console.error("Sample import cannot fetch more than 5 products per category.");
  process.exit(1);
}

const validatedSources = [];

try {
  for (const source of approvedSources) {
    const validatedSource = await ensureSourceShape(source);
    const payload = await readJson(validatedSource.inputPath);
    const records = collectRecordsFromInput(validatedSource.sourceId, payload);
    validatedSources.push({ ...validatedSource, records });
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : `${error}`);
  process.exit(1);
}

let writtenFiles = 0;
let writtenRecords = 0;

for (const source of validatedSources) {
  const sourceDir = path.join(rawRoot, source.sourceId);
  await fs.mkdir(sourceDir, { recursive: true });

  for (const category of source.categories) {
    const slug = slugify(category);
    if (!slug) {
      console.error(
        `Approved source "${source.sourceId}" has an invalid category value: ${JSON.stringify(category)}`,
      );
      process.exit(1);
    }

    const categoryRecords = source.records
      .filter((record) => getRecordCategory(record) === category)
      .slice(0, perCategoryLimit);

    if (categoryRecords.length === 0) {
      console.error(
        `Approved source "${source.sourceId}" local raw input did not contain any records for allowed category "${category}".`,
      );
      process.exit(1);
    }

    const targetPath = path.join(sourceDir, `${slug}.json`);
    const rawPayload = {
      sourceId: source.sourceId,
      category,
      categorySlug: slug,
      rateLimitMs: source.rateLimitMs,
      importedAt: new Date().toISOString(),
      records: categoryRecords,
    };

    await fs.writeFile(targetPath, `${JSON.stringify(rawPayload, null, 2)}\n`);
    writtenFiles += 1;
    writtenRecords += categoryRecords.length;
  }
}

console.log(
  `Imported ${writtenRecords} record(s) across ${writtenFiles} raw file(s) from ${validatedSources.length} approved source(s).`,
);
