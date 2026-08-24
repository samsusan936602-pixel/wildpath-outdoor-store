# WILDPATH Product Detail Editorial A1 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (\`- [ ]\`) syntax for tracking.

**Goal:** Upgrade all product-detail pages with balanced editorial imagery, an accessible truthful gallery, summary-first mobile hierarchy, shopper-facing specifications, and a quiet unavailable-checkout boundary.

**Architecture:** Add pure presentation helpers, then compose one client gallery and the existing local-cart purchase panel inside a server-rendered page. CSS grid preserves shopper-first DOM order on mobile and creates a two-column desktop layout. Final evidence comes from the real static export.

**Tech Stack:** Next.js 16.2.10, React 19.2.7, TypeScript 5.7.2, existing CSS/Tailwind 4.1.11, Node test runner, Playwright CLI, local JSON and images.

## Global Constraints

- Product-detail route and directly supporting logic only.
- No home, Collections, shared card, featured product, catalog record, or approved-image changes.
- No Shopify or real transaction architecture.
- No invented product, inventory, delivery, warranty, rating, or policy claims.
- Use reviewed local images only.
- Omit missing values instead of showing Default, unavailable SKU, unrated, demo, or waiting-for-data filler.
- Preserve the local cart and state truthfully that online checkout is unavailable.
- Preserve all existing tracked/untracked user work.
- No reset, restore, clean, branch switch, worktree, stage, commit, push, or PR.
- Tasks end with verification checkpoints, not commits.

## File Map

- Create \`lib/product-detail.ts\`: pure presentation rules.
- Create \`lib/product-detail.test.ts\`: unit and source-contract tests.
- Create \`components/product-gallery.tsx\`: interactive gallery.
- Modify \`components/product-purchase-panel.tsx\`: variant presentation.
- Modify \`components/cart-drawer.tsx\`: approved checkout-boundary copy.
- Modify \`app/products/[handle]/page.tsx\`: A1 composition.
- Modify \`app/globals.css\`: product-detail-only styling.
- Modify \`lib/cart.test.ts\` and \`lib/commerce-truthfulness.test.ts\`.
- Create \`design-product-detail-editorial-a1-qa.md\`.

---

### Task 1: Pure product-detail presentation rules

**Files:**
- Create: \`lib/product-detail.ts\`
- Create: \`lib/product-detail.test.ts\`

**Interfaces:**
- \`getProductGalleryImages(product: Product): ProductImage[]\`
- \`getShopperTitle(product): string\`
- \`getShopperSummary(product): string | null\`
- \`getShopperSpecificationGroups(specs): Array<{ group; specifications }>\`
- \`getVariantPresentation(variants): { selectedVariant; showSelector }\`
- \`getExternalProductLinks(product): Array<{ label; href }>\`

- [ ] **Step 1: Write failing tests**

Test real rules with typed fixtures:

\`\`\`ts
assert.deepEqual(
  getProductGalleryImages(productWithMainDuplicateRemoteAndGallery).map((x) => x.src),
  ["/images/products/x/main.webp", "/images/products/x/gallery.webp"]
);
assert.deepEqual(getShopperSpecificationGroups([
  { group: "Dataset", name: "Marketplace", value: "Amazon" },
  { group: "Material", name: "Material", value: "Cast iron" },
  { group: "Material", name: "Empty", value: " " }
]), [{
  group: "Material",
  specifications: [{ group: "Material", name: "Material", value: "Cast iron" }]
}]);
assert.deepEqual(getVariantPresentation([defaultVariant]), {
  selectedVariant: defaultVariant,
  showSelector: false
});
\`\`\`

Also test: main image first; invalid/remote/duplicate paths removed; duplicated leading brand removed without changing a non-leading brand; trimmed summary fallback/null; zero and multiple variants; distinct valid HTTP(S) links only.

- [ ] **Step 2: Confirm RED**

\`\`\`powershell
node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --experimental-strip-types --test lib/product-detail.test.ts
\`\`\`

Expected: exit 1 because \`lib/product-detail.ts\` is absent.

- [ ] **Step 3: Implement minimal helpers**

Core rules:

\`\`\`ts
export const getProductGalleryImages = (product: Product) => {
  const seen = new Set<string>();
  return [...product.images]
    .sort((a, b) => a.role === "main" ? -1 : b.role === "main" ? 1 : 0)
    .filter((image) => {
      const valid = image.src.startsWith("/images/") && image.width > 0 && image.height > 0;
      if (!valid || seen.has(image.src)) return false;
      seen.add(image.src);
      return true;
    });
};

export const getVariantPresentation = (variants: ProductVariant[]) => ({
  selectedVariant: variants[0] ?? null,
  showSelector: variants.length > 1
});
\`\`\`

Group only non-empty specs and exclude Dataset/Category. Escape the brand before a whitespace-tolerant leading-prefix regex. Return trimmed shortDescription, then description, then null. Parse URLs and allow only HTTP(S).

- [ ] **Step 4: Confirm GREEN and checkpoint**

\`\`\`powershell
node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --experimental-strip-types --test lib/product-detail.test.ts
npm run test:storefront
git diff --check -- lib/product-detail.ts lib/product-detail.test.ts
git status --short -- lib/product-detail.ts lib/product-detail.test.ts
\`\`\`

Expected: tests pass, no whitespace errors, files unstaged.

---

### Task 2: Accessible product gallery

**Files:**
- Create: \`components/product-gallery.tsx\`
- Modify: \`lib/product-detail.test.ts\`
- Modify: \`app/globals.css\`

**Interface:** \`ProductGallery({ images, productName })\`.

- [ ] **Step 1: Add a failing source contract**

Require: client component; thumbnails only when \`images.length > 1\`; Product gallery label; unique thumbnail names; \`aria-pressed\`; active-index updates; failed-source state; Image unavailable state.

- [ ] **Step 2: Confirm RED**

\`\`\`powershell
node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --experimental-strip-types --test --test-name-pattern="gallery exposes" lib/product-detail.test.ts
\`\`\`

- [ ] **Step 3: Implement the gallery**

Use \`useState(0)\` and a failed-source \`Set\`; reset when images change. Render active Next Image or:

\`\`\`tsx
<div className="product-image-error" role="status">
  <strong>Image unavailable</strong>
  <span>{productName}</span>
</div>
\`\`\`

For every distinct image when count > 1:

\`\`\`tsx
<button
  className="product-thumb"
  type="button"
  aria-label={"View image " + (index + 1) + " of " + images.length}
  aria-pressed={activeIndex === index}
  onClick={() => setActiveIndex(index)}
>
  <Image src={image.src} alt="" width={image.width} height={image.height} />
</button>
\`\`\`

- [ ] **Step 4: Add editorial-stage CSS**

\`\`\`css
.product-gallery { display:grid; grid-area:gallery; gap:12px; min-width:0; }
.product-hero-media {
  display:grid; place-items:center; aspect-ratio:1; overflow:hidden;
  border:1px solid rgba(23,26,23,.08); border-radius:12px;
  padding:clamp(22px,4vw,54px); background:#eee9df;
}
.product-hero-media img, .product-thumb img {
  width:100%; height:100%; object-fit:contain; mix-blend-mode:multiply;
}
.product-thumbs {
  display:grid; grid-template-columns:repeat(auto-fit,minmax(72px,88px)); gap:10px;
}
.product-thumb[aria-pressed="true"] {
  border-color:var(--gold); box-shadow:inset 0 0 0 1px var(--gold);
}
.product-thumb:focus-visible { outline:3px solid var(--gold); outline-offset:3px; }
\`\`\`

- [ ] **Step 5: Confirm GREEN**

\`\`\`powershell
node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --experimental-strip-types --test --test-name-pattern="gallery" lib/product-detail.test.ts
npm run lint
git diff --check -- components/product-gallery.tsx lib/product-detail.test.ts app/globals.css
\`\`\`

---

### Task 3: Purchase panel and cart boundary

**Files:**
- Modify: \`components/product-purchase-panel.tsx\`
- Modify: \`components/cart-drawer.tsx\`
- Modify: \`lib/product-detail.test.ts\`
- Modify: \`lib/cart.test.ts\`

- [ ] **Step 1: Write failing contracts**

Require \`getVariantPresentation\` and \`showSelector\`. Forbid category-price explanation, missing-SKU filler, demo-product filler, and Add unavailable. Change cart contract to require:

\`\`\`ts
"Online checkout is not available",
"This site does not process payments or create orders."
\`\`\`

- [ ] **Step 2: Confirm RED**

\`\`\`powershell
node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --experimental-strip-types --test --test-name-pattern="purchase panel|cart drawer exposes" lib/product-detail.test.ts lib/cart.test.ts
\`\`\`

- [ ] **Step 3: Implement purchase rules**

Initialize from \`getVariantPresentation\`; return null with zero variants. Always render effective price and existing AddToCartButton. Render fieldset only for multiple variants. Render SKU only when real. Preserve productId, variantId, original productName, variantTitle, local image, effective unitPrice, and USD currency.

- [ ] **Step 4: Replace only checkout-boundary copy**

\`\`\`tsx
<button className="cart-checkout" disabled type="button">
  Online checkout is not available
</button>
<p className="cart-demo-note">
  This site does not process payments or create orders.
</p>
\`\`\`

Do not alter modal, focus, quantity, storage, or totals.

- [ ] **Step 5: Confirm GREEN**

\`\`\`powershell
node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --experimental-strip-types --test --test-name-pattern="purchase panel|cart drawer exposes|storefront add paths" lib/product-detail.test.ts lib/cart.test.ts
npm run test:storefront
git diff --check -- components/product-purchase-panel.tsx components/cart-drawer.tsx lib/product-detail.test.ts lib/cart.test.ts
\`\`\`

---

### Task 4: A1 page composition and responsive styling

**Files:**
- Modify: \`app/products/[handle]/page.tsx\`
- Modify: \`app/globals.css\`
- Modify: \`lib/product-detail.test.ts\`
- Modify: \`lib/commerce-truthfulness.test.ts\`

- [ ] **Step 1: Write failing A1 contracts**

Require all Task 1 helpers and source order: product-summary, ProductGallery, product-commerce, optional product-specifications, optional product-information. Assert summary precedes gallery. Forbid missing-data filler and unsupported stock/shipping/returns language in detail and purchase sources.

- [ ] **Step 2: Confirm RED**

\`\`\`powershell
node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --experimental-strip-types --test --test-name-pattern="A1 hierarchy|product detail avoids" lib/product-detail.test.ts lib/commerce-truthfulness.test.ts
\`\`\`

- [ ] **Step 3: Recompose the server page**

Compute gallery, shopper title, optional summary, shopper spec groups, and links. Render semantic order:

\`\`\`tsx
<header className="product-summary">...</header>
<ProductGallery images={galleryImages} productName={product.name} />
<div className="product-commerce"><ProductPurchasePanel product={product} /></div>
{specificationGroups.length ? <section className="product-specifications">...</section> : null}
{productLinks.length ? <section className="product-information">...</section> : null}
<Link className="button button-dark product-back-link" href="/collections/">Back to gear</Link>
\`\`\`

Product information contains only Original product and Catalog source external links.

- [ ] **Step 4: Add responsive grid areas**

\`\`\`css
.product-detail-layout {
  display:grid;
  grid-template-columns:minmax(0,1.08fr) minmax(340px,.92fr);
  grid-template-areas:
    "gallery summary" "gallery commerce" "gallery specifications"
    "gallery information" "gallery back";
  gap:20px 52px; align-items:start;
}
.product-summary { grid-area:summary; }
.product-commerce { grid-area:commerce; border-block:1px solid var(--line); padding:18px 0; }
.product-specifications { grid-area:specifications; }
.product-information { grid-area:information; border-top:1px solid var(--line); padding-top:18px; }
.product-back-link { grid-area:back; }
@media (max-width:1000px) {
  .product-detail-layout {
    grid-template-columns:minmax(0,1fr);
    grid-template-areas:"summary" "gallery" "commerce" "specifications" "information" "back";
    gap:22px;
  }
}
\`\`\`

At 640px: 104px top padding, 36–52px title, 24px media padding, 64–76px thumbnails, and responsive spec columns.

- [ ] **Step 5: Confirm GREEN, lint, and build**

\`\`\`powershell
node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --experimental-strip-types --test --test-name-pattern="A1 hierarchy|product detail avoids|purchase panel|gallery" lib/product-detail.test.ts lib/commerce-truthfulness.test.ts
npm run test:storefront
npm run lint
npm run build
git diff --check -- app/products/[handle]/page.tsx app/globals.css lib/product-detail.test.ts lib/commerce-truthfulness.test.ts
\`\`\`

Expected: tests/lint/build pass; 147 pages.

---

### Task 5: Production browser and final QA

**Files:**
- Create: \`design-product-detail-editorial-a1-qa.md\`
- Create evidence: \`output/playwright/product-detail-editorial-a1/\`

- [ ] **Step 1: Select real one-image and multi-image products**

Read catalog JSON, de-duplicate valid local paths, print handles with one or at least two images, and record selected real handles.

- [ ] **Step 2: Serve latest \`out/\`**

\`\`\`powershell
Start-Process -FilePath python -ArgumentList @('-m','http.server','3101','--bind','127.0.0.1','--directory','out') -WindowStyle Hidden
\`\`\`

Reuse a verified latest static server if present; do not use dev-server evidence.

- [ ] **Step 3: Multi-image desktop at 1440×1024**

Playwright: snapshot; confirm page identity/nonblank/no overlay; pointer and keyboard thumbnail switching; selected state; add-to-kit; 1440 width equality; no broken loaded image; console 0/0; capture and inspect \`01-multi-image-desktop.png\`.

- [ ] **Step 4: One-image desktop**

Confirm real contained image, no thumbnail rail, no filler, clean optional groups, no overflow/broken image/console message; capture \`02-one-image-desktop.png\`.

- [ ] **Step 5: A1 mobile at 390×844**

Confirm summary/title/price precede gallery, gallery and add-to-kit are reachable, specs reflow, source is low-emphasis, targets ≥44px, focus visible, width equality, console 0/0; capture \`03-multi-image-mobile.png\`.

- [ ] **Step 6: Mobile cart**

Confirm dialog focus, real line identity/image/price/quantity/subtotal, approved checkout wording, no transaction claims, Escape and focus restoration; capture \`04-mobile-cart.png\`.

- [ ] **Step 7: Accessibility spot checks**

Record one h1, logical headings, meaningful main alt, unique thumbnail names/selected state, keyboard order, visible focus, non-color cue, target size, 200% zoom resilience, and dialog behavior. Do not claim full WCAG certification.

- [ ] **Step 8: Image and frozen-scope regression**

Incrementally scroll production Collections until all 140 images load: require 140 loaded, 0 unloaded, 0 broken. Prove this phase introduced no changes to home, Collections, shared cards, catalog JSON, or approved images.

- [ ] **Step 9: Complete final baseline**

\`\`\`powershell
npm run validate:catalog-image-reviews
npm run validate:catalog-sample-mode
npm run test:scrape
npm run test:storefront
npm run lint
npm run build
git diff --check
git status --short
\`\`\`

Expected: 140 image reviews, 140 sample products, 28/28 scrape tests, all storefront tests, lint/build pass, 147 pages, only existing line-ending warnings.

- [ ] **Step 10: Write independent QA**

Report scope, RED/GREEN, counts, handles, screenshots, gallery interactions, A1 order, filler scan, accessibility limits, console/overflow/target/zoom/broken-image evidence, frozen-scope proof, and static/local-cart boundary.

- [ ] **Step 11: Final no-Git-write checkpoint**

\`\`\`powershell
git diff --check
git status --short
\`\`\`

Expected: work unstaged; no commit/push/branch/worktree/PR/reset/restore/clean.

