# WILDPATH Product Import Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the mock WILDPATH catalog with at least 175 traceable real outdoor products, with at least 25 unique products in each existing category.

**Architecture:** Keep the Next.js static export app lightweight by moving product records into JSON under `data/products/`, validating them before build, and adapting them through `lib/catalog.ts`. Scraping/import work is source-audited, rate-limited, saved as raw JSON first, normalized second, and blocked unless images are localized and verified.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript 5, local JSON catalog imports, Node.js scripts, Sharp for image metadata validation, ESLint, static export.

## Global Constraints

- Project path: `D:\codex-project\web6`.
- Branch: `codex/wildpath-static-store`.
- Existing categories: `New Arrivals`, `Tents & Shelters`, `Packs & Bags`, `Camp Kitchen`, `Lighting`, `Coolers`, `Hike & Explore`.
- Import at least `25` unique real products per category.
- Import at least `175` total products.
- Do not count the same product toward multiple category minimums unless it is independently sold as a distinct kit, bundle, or variant product.
- Do not fabricate SKU, variant, specification, price, inventory, rating, review count, brand, or product copy.
- If a source lacks SKU, store an empty SKU and set `missingSku: true`.
- Store raw scrape JSON in `data/raw/<source>/<category>.json`.
- Store normalized product data in `data/products/catalog.json`.
- Store localized product images under `public/images/products/<category-slug>/<product-handle>/`.
- Do not hotlink product images.
- Product images must be high resolution, openable, watermark-free by review, complete-subject, and clean-background enough for product cards.
- Product cards must align image, brand, title, rating state, price, swatches, and button across long product names.
- Detail pages must show multiple images, variants, SKU state, specifications, source traceability, and description.
- `npm run lint` must pass.
- `npm run build` must pass and static export must generate product detail pages.
- Screenshot-check homepage product section, collections page, and product detail page before completion.
- Source access must respect robots.txt, site terms, copyright, rate limits, and public-page boundaries.
- If a product source does not permit crawling or image reuse, stop using that source and use permitted brand feeds, affiliate feeds, supplier assets, or manually provided assets.

---

## Current Repo Map

- Modify: `lib/types.ts` for expanded product, image, variant, and specification types.
- Modify: `lib/catalog.ts` to import normalized JSON, export categories, expose lookup helpers, and keep UI-compatible price/image helpers.
- Create: `data/products/catalog.json` as the normalized catalog.
- Create: `data/products/sample-catalog.json` for the first 3-5 products per category validation pass.
- Create: `data/raw/<source>/<category>.json` during scraping/import.
- Create: `data/sources/source-audit.json` to record robots, terms, source policy, and approved category mappings.
- Create: `scripts/validate-catalog.mjs` for schema, count, uniqueness, traceability, and image checks.
- Create: `scripts/scrape/audit-source.mjs` to capture source permissions before scraping.
- Create: `scripts/scrape/import-sample.mjs` to fetch only 3-5 products per category from approved sources.
- Create: `scripts/scrape/normalize-products.mjs` to transform raw records into `data/products/catalog.json`.
- Modify: `package.json` to add `validate:catalog`, `import:sample`, and `normalize:products` scripts.
- Modify: `components/product-card.tsx` for fixed-height alignment and richer product fields.
- Modify: `components/cart-drawer.tsx` and `components/cart-provider.tsx` only if price/image helpers change their call sites.
- Modify: `app/page.tsx` to avoid rendering all 175 products on the homepage.
- Modify: `app/collections/page.tsx` to group/filter the full catalog by category.
- Modify: `app/products/[handle]/page.tsx` to render gallery, variants, SKU state, specifications, and source link.
- Modify: `app/globals.css` for stable product card and detail layouts.

---

### Task 1: Catalog Types And Compatibility Helpers

**Files:**
- Modify: `lib/types.ts`
- Modify: `lib/catalog.ts`
- Create: `data/products/sample-catalog.json`

**Interfaces:**
- Produces: `ProductImage`, `ProductVariant`, `ProductSpecification`, `Product`, `getProductMainImage(product)`, `getProductPrice(product)`, `getProductVendor(product)`, `getProductSwatches(product)`.
- Consumes: existing UI imports from `@/lib/catalog` and `@/lib/types`.

- [ ] **Step 1: Expand product types**

Replace the `Product` type in `lib/types.ts` with this structure and keep `Trip` and `CartLine` below it:

```ts
export type ProductImageRole = "main" | "gallery" | "variant" | "detail";

export type ProductImage = {
  src: string;
  alt: string;
  width: number;
  height: number;
  role: ProductImageRole;
  sourceUrl: string;
};

export type ProductVariant = {
  id: string;
  sku: string;
  missingSku: boolean;
  title: string;
  optionValues: Record<string, string>;
  price: number;
  compareAtPrice: number | null;
  available: boolean | null;
  imageSrc: string | null;
};

export type ProductSpecification = {
  group: string;
  name: string;
  value: string;
};

export type ProductRating = {
  value: number | null;
  reviews: number | null;
  sourceUrl: string | null;
};

export type Product = {
  id: string;
  handle: string;
  brand: string;
  vendor: string;
  name: string;
  category: string;
  currency: "USD";
  price: number;
  compareAtPrice: number | null;
  rating: number | null;
  reviews: number | null;
  ratingSourceUrl: string | null;
  imageSrc: string;
  colors: string[];
  shortDescription: string;
  description: string;
  specs: string[];
  specifications: ProductSpecification[];
  images: ProductImage[];
  variants: ProductVariant[];
  sourceUrl: string;
  scrapedAt: string;
};
```

- [ ] **Step 2: Create a sample catalog JSON**

Create `data/products/sample-catalog.json` with the existing five mock records converted into the new shape. Mark them as sample data using source URLs that point to their current mock status:

```json
[
  {
    "id": "tent-osmo-2p",
    "handle": "dragonfly-osmo-2p-tent",
    "brand": "NEMO",
    "vendor": "NEMO",
    "name": "Dragonfly OSMO 2P Tent",
    "category": "Tents & Shelters",
    "currency": "USD",
    "price": 499.95,
    "compareAtPrice": null,
    "rating": 4.9,
    "reviews": 124,
    "ratingSourceUrl": null,
    "imageSrc": "/images/products/tent.png",
    "colors": ["#314433", "#8f9b8b", "#d9c36b"],
    "shortDescription": "A freestanding shelter with fast setup, generous vestibules, and a quieter fabric feel in wind.",
    "description": "Sample product retained from the mock catalog until source-approved real catalog data replaces it.",
    "specs": ["3 lb 2 oz trail weight", "Two vestibules", "Recycled ripstop"],
    "specifications": [
      { "group": "Sample", "name": "Trail weight", "value": "3 lb 2 oz" },
      { "group": "Sample", "name": "Vestibules", "value": "Two" },
      { "group": "Sample", "name": "Fabric", "value": "Recycled ripstop" }
    ],
    "images": [
      {
        "src": "/images/products/tent.png",
        "alt": "Dragonfly OSMO 2P Tent",
        "width": 900,
        "height": 900,
        "role": "main",
        "sourceUrl": "mock://wildpath/sample/tent-osmo-2p"
      }
    ],
    "variants": [
      {
        "id": "tent-osmo-2p-default",
        "sku": "",
        "missingSku": true,
        "title": "Default",
        "optionValues": {},
        "price": 499.95,
        "compareAtPrice": null,
        "available": null,
        "imageSrc": "/images/products/tent.png"
      }
    ],
    "sourceUrl": "mock://wildpath/sample/tent-osmo-2p",
    "scrapedAt": "2026-07-08T00:00:00.000Z"
  }
]
```

Add the other four existing mock products in the same shape before running validation. Keep them only for the schema migration task; the real import task replaces them.

- [ ] **Step 3: Wire `lib/catalog.ts` to JSON through helpers**

Change `lib/catalog.ts` so it imports `sample-catalog.json` during the schema migration. After the sample import passes, change the import path to `catalog.json` in the same file:

```ts
import catalogData from "@/data/products/sample-catalog.json";
import type { Product, Trip } from "@/lib/types";

export const products = catalogData satisfies Product[];

export const findProduct = (id: string) =>
  products.find((product) => product.id === id);

export const findProductByHandle = (handle: string) =>
  products.find((product) => product.handle === handle);

export const getProductMainImage = (product: Product) =>
  product.images.find((image) => image.role === "main") ?? product.images[0];

export const getProductPrice = (product: Product) =>
  product.variants[0]?.price ?? product.price;

export const getProductVendor = (product: Product) =>
  product.brand || product.vendor;

export const getProductSwatches = (product: Product) => product.colors;
```

- [ ] **Step 4: Run checks**

Run:

```bash
npm run lint
npm run build
```

Expected: both commands pass, and the build still lists the current product detail paths.

- [ ] **Step 5: Commit**

```bash
git add lib/types.ts lib/catalog.ts data/products/sample-catalog.json
git commit -m "feat: add rich catalog product schema"
```

---

### Task 2: Catalog Validation Script

**Files:**
- Modify: `package.json`
- Create: `scripts/validate-catalog.mjs`

**Interfaces:**
- Consumes: `data/products/sample-catalog.json` or `data/products/catalog.json`.
- Produces: `npm run validate:catalog` with non-zero exit on invalid data.

- [ ] **Step 1: Add validation scripts**

Add these scripts to `package.json`:

```json
{
  "validate:catalog": "node scripts/validate-catalog.mjs data/products/catalog.json",
  "validate:catalog-sample-mode": "node scripts/validate-catalog.mjs data/products/catalog.json --sample",
  "validate:sample-catalog": "node scripts/validate-catalog.mjs data/products/sample-catalog.json"
}
```

- [ ] **Step 2: Create `scripts/validate-catalog.mjs`**

Implement these exact validation rules:

```js
import fs from "node:fs";
import path from "node:path";

const catalogPath = process.argv[2];
const sampleMode = catalogPath.includes("sample-catalog") || process.argv.includes("--sample");
const enforceMinimums = !sampleMode;
const root = process.cwd();
const records = JSON.parse(fs.readFileSync(catalogPath, "utf8"));
const errors = [];
const ids = new Set();
const handles = new Set();
const sourceUrls = new Set();

const requiredCategories = [
  "New Arrivals",
  "Tents & Shelters",
  "Packs & Bags",
  "Camp Kitchen",
  "Lighting",
  "Coolers",
  "Hike & Explore"
];

const minimums = {
  "New Arrivals": 25,
  "Tents & Shelters": 25,
  "Packs & Bags": 25,
  "Camp Kitchen": 25,
  Lighting: 25,
  Coolers: 25,
  "Hike & Explore": 25
};

const counts = Object.fromEntries(requiredCategories.map((category) => [category, 0]));

for (const product of records) {
  if (ids.has(product.id)) errors.push(`Duplicate id: ${product.id}`);
  ids.add(product.id);
  if (handles.has(product.handle)) errors.push(`Duplicate handle: ${product.handle}`);
  handles.add(product.handle);
  if (!requiredCategories.includes(product.category)) errors.push(`Invalid category for ${product.id}: ${product.category}`);
  if (requiredCategories.includes(product.category)) counts[product.category] += 1;
  if (!product.sourceUrl) errors.push(`Missing sourceUrl: ${product.id}`);
  if (sourceUrls.has(product.sourceUrl)) errors.push(`Duplicate sourceUrl: ${product.sourceUrl}`);
  sourceUrls.add(product.sourceUrl);
  if (product.currency !== "USD") errors.push(`Invalid currency for ${product.id}: ${product.currency}`);
  if (!Number.isFinite(product.price) || product.price <= 0) errors.push(`Invalid price for ${product.id}`);
  if (!product.imageSrc.startsWith("/images/products/")) errors.push(`Main image must be local: ${product.id}`);
  if (product.images.length === 0) errors.push(`Missing images: ${product.id}`);
  if (product.variants.length === 0) errors.push(`Missing variants: ${product.id}`);
  for (const image of product.images) {
    if (!image.src.startsWith("/images/products/")) errors.push(`Hotlinked image: ${product.id} ${image.src}`);
    if (!image.alt) errors.push(`Missing image alt: ${product.id} ${image.src}`);
    if (!Number.isFinite(image.width) || image.width < 700) errors.push(`Image width too small: ${product.id} ${image.src}`);
    if (!Number.isFinite(image.height) || image.height < 700) errors.push(`Image height too small: ${product.id} ${image.src}`);
    const diskPath = path.join(root, "public", image.src.replace(/^\//, ""));
    if (!fs.existsSync(diskPath)) errors.push(`Image file missing: ${diskPath}`);
    const stat = fs.existsSync(diskPath) ? fs.statSync(diskPath) : null;
    if (stat && stat.size < 50000) errors.push(`Image file too small: ${diskPath}`);
  }
  for (const variant of product.variants) {
    if (!variant.id) errors.push(`Missing variant id: ${product.id}`);
    if (!variant.title) errors.push(`Missing variant title: ${product.id}`);
    if (!Number.isFinite(variant.price) || variant.price <= 0) errors.push(`Invalid variant price: ${product.id} ${variant.id}`);
    if (variant.sku === "" && variant.missingSku !== true) errors.push(`Empty SKU must set missingSku: ${product.id} ${variant.id}`);
    if (variant.sku !== "" && variant.missingSku === true) errors.push(`SKU present but missingSku true: ${product.id} ${variant.id}`);
  }
}

if (enforceMinimums) {
  for (const [category, minimum] of Object.entries(minimums)) {
    if (counts[category] < minimum) errors.push(`${category} has ${counts[category]} products, expected at least ${minimum}`);
  }
  if (records.length < 175) errors.push(`Catalog has ${records.length} products, expected at least 175`);
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}

console.log(`Catalog valid: ${records.length} products`);
```

- [ ] **Step 3: Run sample validation**

Run:

```bash
npm run validate:sample-catalog
```

Expected: passes after all five migrated mock products are present in `sample-catalog.json`.

- [ ] **Step 4: Commit**

```bash
git add package.json scripts/validate-catalog.mjs
git commit -m "chore: validate catalog data"
```

---

### Task 3: Source Audit Before Any Scrape

**Files:**
- Create: `data/sources/source-audit.json`
- Create: `scripts/scrape/audit-source.mjs`

**Interfaces:**
- Produces: a source audit record with `approvedForScrape`, `approvedForImageLocalization`, `robotsUrl`, `termsUrl`, `checkedAt`, and category coverage.
- Consumes: public source URLs only.

- [ ] **Step 1: Create source audit schema**

Create `data/sources/source-audit.json`:

```json
{
  "checkedAt": "2026-07-08T00:00:00.000Z",
  "sources": []
}
```

Each source added by the audit must use this shape:

```json
{
  "id": "source-id",
  "baseUrl": "https://example.com",
  "robotsUrl": "https://example.com/robots.txt",
  "termsUrl": "https://example.com/terms",
  "approvedForScrape": false,
  "approvedForImageLocalization": false,
  "rateLimitMs": 3000,
  "allowedCategories": [],
  "blockedReason": "Manual review not completed"
}
```

- [ ] **Step 2: Create source audit script**

Create `scripts/scrape/audit-source.mjs` to fetch `robots.txt`, write a timestamped audit note, and leave approval as `false` until terms are manually reviewed:

```js
import fs from "node:fs/promises";

const sourceUrl = process.argv[2];
if (!sourceUrl) {
  console.error("Usage: node scripts/scrape/audit-source.mjs https://example.com");
  process.exit(1);
}

const url = new URL(sourceUrl);
const robotsUrl = `${url.origin}/robots.txt`;
const response = await fetch(robotsUrl, {
  headers: { "User-Agent": "WILDPATHCatalogAudit/1.0" }
});
const robotsText = await response.text();

await fs.mkdir("data/sources", { recursive: true });
await fs.writeFile(
  `data/sources/${url.hostname.replaceAll(".", "-")}-robots.txt`,
  robotsText
);

console.log(JSON.stringify({
  id: url.hostname.replace(/^www\./, "").replaceAll(".", "-"),
  baseUrl: url.origin,
  robotsUrl,
  termsUrl: `${url.origin}/terms`,
  approvedForScrape: false,
  approvedForImageLocalization: false,
  rateLimitMs: 3000,
  allowedCategories: [],
  blockedReason: "robots.txt fetched; terms and image reuse still require manual approval",
  checkedAt: new Date().toISOString()
}, null, 2));
```

- [ ] **Step 3: Run source audits**

Run one source at a time:

```bash
node scripts/scrape/audit-source.mjs https://www.example-outdoor-brand.com
```

Expected: the script writes `data/sources/<host>-robots.txt` and prints a JSON record. A human reviewer then updates `data/sources/source-audit.json` only for sources that allow the intended use.

- [ ] **Step 4: Commit**

```bash
git add data/sources scripts/scrape/audit-source.mjs
git commit -m "chore: add product source audit workflow"
```

---

### Task 4: Sample Import Pipeline, 3-5 Products Per Category

**Files:**
- Modify: `package.json`
- Create: `scripts/scrape/import-sample.mjs`
- Create: `scripts/scrape/normalize-products.mjs`
- Create: `data/raw/<source>/<category>.json`
- Create or update: `data/products/catalog.json`

**Interfaces:**
- Consumes: approved source audit records.
- Produces: raw JSON and normalized catalog records.

- [ ] **Step 1: Add import scripts**

Add these scripts to `package.json`:

```json
{
  "import:sample": "node scripts/scrape/import-sample.mjs",
  "normalize:products": "node scripts/scrape/normalize-products.mjs"
}
```

- [ ] **Step 2: Enforce source approval in the importer**

Create `scripts/scrape/import-sample.mjs` with a hard gate:

```js
import fs from "node:fs/promises";

const audit = JSON.parse(await fs.readFile("data/sources/source-audit.json", "utf8"));
const approvedSources = audit.sources.filter(
  (source) => source.approvedForScrape && source.approvedForImageLocalization
);

if (approvedSources.length === 0) {
  console.error("No approved sources. Run source audit and manually approve permitted sources before importing.");
  process.exit(1);
}

const perCategoryLimit = Number(process.env.PER_CATEGORY_LIMIT ?? 5);
if (perCategoryLimit > 5) {
  console.error("Sample import cannot fetch more than 5 products per category.");
  process.exit(1);
}

console.log(`Ready to import up to ${perCategoryLimit} products per category from ${approvedSources.length} approved source(s).`);
```

- [ ] **Step 3: Save raw data before normalization**

For each approved source and category, write raw data to:

```text
data/raw/<source-id>/<category-slug>.json
```

Each raw record must include:

```json
{
  "sourceUrl": "https://source.example/product",
  "fetchedAt": "2026-07-08T00:00:00.000Z",
  "rawProduct": {},
  "rawVariants": [],
  "rawSpecifications": [],
  "rawImages": []
}
```

- [ ] **Step 4: Normalize raw data**

Create `scripts/scrape/normalize-products.mjs` so every normalized product includes the fields from `Product`. If a SKU is missing from the source, write:

```json
{
  "sku": "",
  "missingSku": true
}
```

If rating or reviews are missing from the source, write:

```json
{
  "rating": null,
  "reviews": null,
  "ratingSourceUrl": null
}
```

- [ ] **Step 5: Validate the sample catalog**

Run:

```powershell
$env:PER_CATEGORY_LIMIT = "5"
npm run import:sample
npm run normalize:products
Remove-Item Env:PER_CATEGORY_LIMIT
npm run validate:catalog-sample-mode
```

Expected for the sample pass: schema, traceability, variant, and image checks run while the full 25-per-category and 175-total minimums are relaxed.

- [ ] **Step 6: Commit**

```bash
git add package.json scripts/scrape data/raw data/products/catalog.json
git commit -m "feat: import sample product catalog"
```

---

### Task 5: Localize And Verify Images

**Files:**
- Create: `scripts/scrape/localize-images.mjs`
- Modify: `scripts/validate-catalog.mjs`
- Create: `public/images/products/<category-slug>/<product-handle>/main.webp`

**Interfaces:**
- Consumes: normalized image source URLs from raw products.
- Produces: local `.webp` files and catalog `images[].src` paths.

- [ ] **Step 1: Download only approved product images**

Create `scripts/scrape/localize-images.mjs` with these rules:

```js
const minimumWidth = 700;
const minimumHeight = 700;
const minimumBytes = 50000;
const allowedExtensions = new Set([".jpg", ".jpeg", ".png", ".webp"]);
```

Reject images when:

```text
source URL is not from an approved source
file extension is not jpg, jpeg, png, or webp
downloaded file is below 50000 bytes
image metadata is below 700x700
image cannot be opened by Sharp
image filename or URL contains watermark, review, user, thumbnail, thumb, icon, sprite, logo, badge, or swatch
```

- [ ] **Step 2: Store images in stable product folders**

Write images to:

```text
public/images/products/<category-slug>/<product-handle>/main.webp
public/images/products/<category-slug>/<product-handle>/gallery-1.webp
public/images/products/<category-slug>/<product-handle>/gallery-2.webp
```

Use Sharp to convert to webp with:

```js
await sharp(buffer)
  .resize({ width: 1200, height: 1200, fit: "inside", withoutEnlargement: true })
  .webp({ quality: 86 })
  .toFile(outputPath);
```

- [ ] **Step 3: Require manual visual review**

Add an `imageReview` object to each normalized product:

```json
{
  "imageReview": {
    "reviewedAt": "2026-07-08T00:00:00.000Z",
    "mainImageWatermarkFree": true,
    "mainImageSubjectComplete": true,
    "reviewer": "codex"
  }
}
```

Extend `Product` only if this field is retained in the app. Otherwise keep it in `data/products/image-review.json` and make `validate-catalog.mjs` read that file.

- [ ] **Step 4: Validate image files**

Run:

```bash
node scripts/scrape/localize-images.mjs
npm run validate:catalog
```

Expected: every catalog image is local, openable, at least 700x700 in recorded dimensions, and at least 50000 bytes on disk.

- [ ] **Step 5: Commit**

```bash
git add scripts/scrape/localize-images.mjs scripts/validate-catalog.mjs public/images/products data/products
git commit -m "feat: localize catalog product images"
```

---

### Task 6: Product Card And Listing Layout

**Files:**
- Modify: `components/product-card.tsx`
- Modify: `app/page.tsx`
- Modify: `app/collections/page.tsx`
- Modify: `app/globals.css`

**Interfaces:**
- Consumes: `Product`, `getProductMainImage`, `getProductPrice`, `getProductVendor`, `getProductSwatches`.
- Produces: aligned product cards across long names, missing rating states, and full catalog lists.

- [ ] **Step 1: Update product card fields**

Use helper calls instead of direct legacy fields:

```tsx
const mainImage = getProductMainImage(product);
const price = getProductPrice(product);
const vendor = getProductVendor(product);
const swatches = getProductSwatches(product);
```

Render rating without fabrication:

```tsx
{product.rating === null || product.reviews === null ? (
  <div className="rating muted">Not rated yet</div>
) : (
  <div className="rating" aria-label={`${product.rating} out of 5`}>
    {product.rating.toFixed(1)} <span className="muted">({product.reviews})</span>
  </div>
)}
```

- [ ] **Step 2: Keep card layout fixed**

Set product card CSS to stable rows:

```css
.product-card {
  display: grid;
  grid-template-rows: 238px minmax(262px, 1fr);
  min-height: 500px;
}

.product-body {
  display: grid;
  grid-template-rows: 16px 58px 22px 25px 24px 56px;
  gap: 10px;
}

.product-body h3 {
  display: -webkit-box;
  min-height: 58px;
  overflow: hidden;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}
```

- [ ] **Step 3: Limit homepage products**

In `app/page.tsx`, display a curated subset instead of all 175 products:

```ts
const featuredProducts = products.slice(0, 10);
```

Map `featuredProducts` in the homepage grid. Keep `collections` as the full catalog entry point.

- [ ] **Step 4: Group collections by category**

In `app/collections/page.tsx`, render category sections:

```ts
const productsByCategory = categories.map((category) => ({
  category,
  products: products.filter((product) => product.category === category)
}));
```

Each section renders a heading and a `.product-grid`.

- [ ] **Step 5: Run visual and build checks**

Run:

```bash
npm run lint
npm run build
```

Start the dev server and screenshot:

```bash
npm run dev
```

Capture `/`, `/collections/`, and one `/products/<handle>/` page at desktop and mobile widths. Fix any card height, text clipping, image crop, or button alignment problem before committing.

- [ ] **Step 6: Commit**

```bash
git add components/product-card.tsx app/page.tsx app/collections/page.tsx app/globals.css
git commit -m "feat: support expanded catalog layouts"
```

---

### Task 7: Product Detail Page

**Files:**
- Modify: `app/products/[handle]/page.tsx`
- Modify: `app/globals.css`

**Interfaces:**
- Consumes: `findProductByHandle`, `Product.images`, `Product.variants`, `Product.specifications`.
- Produces: static detail pages with gallery, variants, SKU state, specifications, and source traceability.

- [ ] **Step 1: Use handle helper**

Replace inline lookup:

```ts
const product = findProductByHandle(handle);
```

- [ ] **Step 2: Render product gallery**

Render `product.images` with `main` image first:

```tsx
const images = [...product.images].sort((a, b) =>
  a.role === "main" ? -1 : b.role === "main" ? 1 : 0
);
```

Use the first image as the large media area and the rest as thumbnails below.

- [ ] **Step 3: Render variants and SKU state**

Show every variant:

```tsx
{product.variants.map((variant) => (
  <div className="variant-row" key={variant.id}>
    <strong>{variant.title}</strong>
    <span>{formatPrice(variant.price)}</span>
    <span>{variant.missingSku ? "SKU unavailable from source" : `SKU ${variant.sku}`}</span>
  </div>
))}
```

- [ ] **Step 4: Render grouped specifications**

Group `product.specifications` by `group` and render definition rows:

```tsx
const specificationGroups = product.specifications.reduce<Record<string, typeof product.specifications>>(
  (groups, spec) => {
    groups[spec.group] = [...(groups[spec.group] ?? []), spec];
    return groups;
  },
  {}
);
```

- [ ] **Step 5: Render source traceability**

Add a source link:

```tsx
<a href={product.sourceUrl} rel="noreferrer" target="_blank">
  View original product source
</a>
```

Do not render source links for `mock://` sample products after real import begins; sample products must be removed before acceptance.

- [ ] **Step 6: Run checks**

```bash
npm run lint
npm run build
```

Expected: product routes are statically generated for every handle in `data/products/catalog.json`.

- [ ] **Step 7: Commit**

```bash
git add app/products/[handle]/page.tsx app/globals.css
git commit -m "feat: render rich product detail pages"
```

---

### Task 8: Full Catalog Expansion To 25 Per Category

**Files:**
- Modify: `data/products/catalog.json`
- Add: `data/raw/<source>/<category>.json`
- Add: `public/images/products/<category-slug>/<product-handle>/*.webp`

**Interfaces:**
- Consumes: approved sources and sample importer.
- Produces: at least 175 validated real products.

- [ ] **Step 1: Remove sample/mock products**

Before expansion, remove records whose `sourceUrl` starts with:

```text
mock://
```

- [ ] **Step 2: Expand one category at a time**

For each category, import and validate at least 25 unique products:

```powershell
$env:CATEGORY = "Tents & Shelters"
$env:PER_CATEGORY_LIMIT = "25"
npm run import:sample
npm run normalize:products
Remove-Item Env:CATEGORY
Remove-Item Env:PER_CATEGORY_LIMIT
npm run validate:catalog
```

Keep the importer name if desired, but remove the five-product cap only after the sample pass has been reviewed and committed.

- [ ] **Step 3: Enforce unique product counting**

For each category, compare:

```text
brand + normalized product name + sourceUrl
```

If two records match, keep one product record. If they are different kits, bundles, or independently sold variant products, ensure the name, source URL, variant title, and specifications prove the distinction.

- [ ] **Step 4: Validate final catalog**

Run:

```bash
npm run validate:catalog
```

Expected: at least 25 products in each required category and at least 175 products total.

- [ ] **Step 5: Commit each category batch**

Use one commit per category:

```bash
git add data/raw data/products/catalog.json public/images/products
git commit -m "data: import tents and shelters products"
```

Use matching messages for packs, kitchen, lighting, coolers, hike, and new arrivals.

---

### Task 9: Final Verification And Handoff

**Files:**
- No required source changes unless verification finds defects.

**Interfaces:**
- Consumes: final catalog and UI.
- Produces: lint/build proof and screenshot review notes.

- [ ] **Step 1: Run final validation**

```bash
npm run validate:catalog
npm run lint
npm run build
```

Expected: all pass.

- [ ] **Step 2: Check static output**

Confirm product pages exist:

```bash
Get-ChildItem -Directory out/products | Measure-Object
```

Expected: count is at least 175 after `npm run build`.

- [ ] **Step 3: Screenshot homepage**

Run the dev server:

```bash
npm run dev
```

Capture homepage desktop and mobile. Verify:

```text
hero still frames correctly
homepage product section renders only the curated subset
product card images align
brand rows align
title rows align
rating rows align, including missing-rating products
price rows align
swatches align
Add to kit buttons align
```

- [ ] **Step 4: Screenshot collections page**

Capture `/collections/` desktop and mobile. Verify:

```text
each category section is visible
each category has at least 25 products in data
long titles do not change card height
images are sharp and not visibly watermarked
grid does not create horizontal overflow
```

- [ ] **Step 5: Screenshot product detail page**

Capture one product from each category. Verify:

```text
main image is sharp
gallery thumbnails render
variants render
SKU unavailable state appears only when missingSku is true
specification groups render
source link points to sourceUrl
layout works on mobile
```

- [ ] **Step 6: Final git check**

```bash
git status --short
```

Expected: only intended files are modified or staged.

- [ ] **Step 7: Final handoff**

Report:

```text
catalog product count
per-category product counts
number of localized images
validation command results
lint result
build result
screenshot pages checked
sources used and source-audit status
known missing SKU counts
known missing rating/review counts
```

---

## Self-Review

- Spec coverage: the plan covers schema expansion, raw JSON retention, normalized catalog output, local image storage, source traceability, missing SKU handling, no fabricated ratings/reviews, 3-5 sample validation, 25 per category expansion, static build, and screenshot QA.
- Source/legal gap handling: the plan intentionally blocks scraping and image localization until a source audit record is manually approved.
- Type consistency: product fields in `lib/types.ts`, validator rules, UI helpers, card rendering, and detail rendering all use the same names.
- Risk note: the current app has no committed baseline and all files are untracked, so execution should commit carefully and avoid unrelated cleanup.
