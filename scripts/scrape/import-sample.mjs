import fs from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const auditPath = path.join(root, "data", "sources", "source-audit.json");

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

const audit = await readJson(auditPath);
const approvedSources = (audit.sources ?? []).filter(
  (source) => source.approvedForScrape && source.approvedForImageLocalization,
);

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

console.log(
  `Ready to import up to ${perCategoryLimit} products per category from ${approvedSources.length} approved source(s).`,
);

let plannedFiles = 0;

for (const source of approvedSources) {
  const categories = Array.isArray(source.allowedCategories)
    ? source.allowedCategories.filter(Boolean)
    : [];

  if (categories.length === 0) {
    console.error(
      `Approved source "${source.id}" does not list any allowedCategories. Update data/sources/source-audit.json before importing.`,
    );
    process.exit(1);
  }

  const sourceDir = path.join(root, "data", "raw", source.id);
  await fs.mkdir(sourceDir, { recursive: true });

  for (const category of categories) {
    const slug = slugify(category);
    if (!slug) {
      console.error(
        `Approved source "${source.id}" has an invalid category value: ${JSON.stringify(category)}`,
      );
      process.exit(1);
    }

    const targetPath = path.join(sourceDir, `${slug}.json`);
    const rawPayload = {
      sourceId: source.id,
      baseUrl: source.baseUrl ?? null,
      category,
      categorySlug: slug,
      perCategoryLimit,
      importedAt: new Date().toISOString(),
      records: [],
      blockedReason:
        "Fetching product pages is not implemented in sample mode without an approved source-specific importer.",
    };

    await fs.writeFile(targetPath, `${JSON.stringify(rawPayload, null, 2)}\n`);
    plannedFiles += 1;
  }
}

console.error(
  `Import scaffold stopped before any network fetch. ${plannedFiles} raw file(s) were initialized, but no product records were collected.`,
);
process.exit(1);
