# WILDPATH Product Image Presentation B Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Unify home, Collections, and product-detail imagery with warm neutral contain stages and deterministic visual-occupancy classes without changing reviewed image files or catalog data.

**Architecture:** Add one pure presentation helper that maps existing image geometry to a stable `standard` or `airy` density class. The shared `ProductCard` applies the class so home and Collections stay identical; product-detail gallery keeps its interaction model while sharing stage tokens. Final evidence comes from the real static export and a reference-versus-render comparison.

**Tech Stack:** Next.js 16.2.10, React 19.2.7, TypeScript 5.7.2, existing CSS/Tailwind 4.1.11, Node test runner, Playwright CLI, local reviewed WebP/JPEG assets.

## Global constraints

- Preserve all existing tracked and untracked user work.
- Do not reset, restore, clean, switch branches, create a worktree, stage, commit, push, or create a PR.
- Do not edit `data/products/catalog.json`, image-review files, source-audit data, curation data, or anything under `public/images/products/`.
- Do not replace, generate, remotely hotlink, or destructively crop product images.
- Do not change product copy, prices, filtering, sorting, navigation, cart identity, cart storage, or checkout wording.
- Use TDD: confirm each focused test fails for the intended missing behavior before implementation.
- Use the production static export for final browser evidence.

## File map

- Create `lib/product-image-presentation.ts`: pure density classification.
- Create `lib/product-image-presentation.test.ts`: helper and source-contract tests.
- Modify `components/product-card.tsx`: apply density class to shared card media.
- Modify `app/globals.css`: shared card and gallery stage tokens, contain framing, responsive padding.
- Modify `lib/product-detail.test.ts`: retain gallery presentation and accessibility contracts.
- Create `design-product-image-presentation-b-qa.md`: independent implementation QA.
- Create evidence under `output/playwright/product-image-presentation-b/`.

---

### Task 1: Pure product-image density presentation

**Files:**
- Create: `lib/product-image-presentation.ts`
- Create: `lib/product-image-presentation.test.ts`

- [ ] **Step 1: Write the failing density tests**

Create typed geometry fixtures and require only two stable classes:

```ts
import assert from "node:assert/strict";
import test from "node:test";
import { getProductImageDensity } from "./product-image-presentation.ts";

test("classifies normal source geometry as standard", () => {
  assert.equal(getProductImageDensity({ width: 900, height: 900 }), "standard");
  assert.equal(getProductImageDensity({ width: 1200, height: 1000 }), "standard");
});

test("gives long subjects the airy edge allowance", () => {
  assert.equal(getProductImageDensity({ width: 1800, height: 900 }), "airy");
  assert.equal(getProductImageDensity({ width: 700, height: 1400 }), "airy");
});

test("invalid geometry falls back to standard", () => {
  assert.equal(getProductImageDensity({ width: 0, height: 900 }), "standard");
});
```

- [ ] **Step 2: Confirm RED**

Run:

```powershell
node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --experimental-strip-types --test lib/product-image-presentation.test.ts
```

Expected: exit 1 because `lib/product-image-presentation.ts` does not exist.

- [ ] **Step 3: Implement the minimal pure helper**

```ts
export type ProductImageDensity = "standard" | "airy";

export const getProductImageDensity = ({
  width,
  height
}: {
  width: number;
  height: number;
}): ProductImageDensity => {
  if (width <= 0 || height <= 0) return "standard";
  const ratio = width / height;
  return ratio >= 1.45 || ratio <= 0.69 ? "airy" : "standard";
};
```

- [ ] **Step 4: Confirm GREEN and checkpoint**

```powershell
node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --experimental-strip-types --test lib/product-image-presentation.test.ts
npm run test:storefront
git diff --check -- lib/product-image-presentation.ts lib/product-image-presentation.test.ts
git status --short -- lib/product-image-presentation.ts lib/product-image-presentation.test.ts
```

Expected: focused tests and storefront regression pass; files remain unstaged.

---

### Task 2: Shared home and Collections product-card stage

**Files:**
- Modify: `components/product-card.tsx`
- Modify: `app/globals.css`
- Modify: `lib/product-image-presentation.test.ts`

- [ ] **Step 1: Write the failing shared-card source contract**

Read the component and CSS as source, then require the helper/class and forbid destructive framing:

```ts
test("shared product cards use non-destructive density framing", () => {
  const card = readSource("../components/product-card.tsx");
  const css = readSource("../app/globals.css");

  assert.match(card, /getProductImageDensity/);
  assert.match(card, /product-media-density-/);
  assert.match(css, /\.product-media img[\s\S]*object-fit:\s*contain/);
  assert.doesNotMatch(css, /\.product-media img[\s\S]*object-fit:\s*cover/);
  assert.doesNotMatch(css, /\.product-media img[\s\S]*scale\(1\.16\)/);
  assert.match(css, /\.product-media-density-airy/);
});
```

Also assert both `app/page.tsx` and `components/collection-browser.tsx` still render the shared `ProductCard`, rather than creating separate image rules.

- [ ] **Step 2: Confirm RED**

```powershell
node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --experimental-strip-types --test --test-name-pattern="shared product cards" lib/product-image-presentation.test.ts
```

Expected: exit 1 because the shared card still uses cover plus `scale(1.16)` and has no density class.

- [ ] **Step 3: Apply the density class in ProductCard**

Import the helper and add one stable class to the existing link:

```tsx
const imageDensity = getProductImageDensity(mainImage);

<Link
  className={`product-media product-media-density-${imageDensity}`}
  href={`/products/${product.handle}/`}
  prefetch={false}
  aria-label={`View ${product.name}`}
>
```

Do not change the Image source, alt, link, product body, or cart merchandise.

- [ ] **Step 4: Replace destructive card CSS with approved B framing**

```css
.product-media {
  display: grid;
  place-items: center;
  height: 238px;
  overflow: hidden;
  padding: clamp(18px, 2.2vw, 28px);
  background: #eee9df;
}

.product-media img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  transform: none;
  mix-blend-mode: multiply;
}

.product-media-density-standard img {
  max-width: 82%;
  max-height: 82%;
}

.product-media-density-airy img {
  max-width: 92%;
  max-height: 92%;
}
```

At 640px keep the current 320px media height, but use 24–30px responsive padding and the same density classes.

- [ ] **Step 5: Confirm GREEN and regression**

```powershell
node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --experimental-strip-types --test lib/product-image-presentation.test.ts
npm run test:storefront
npm run lint
git diff --check -- components/product-card.tsx app/globals.css lib/product-image-presentation.test.ts
```

Expected: helper/source tests, storefront tests, and lint pass.

---

### Task 3: Align product-detail gallery tokens without changing behavior

**Files:**
- Modify: `app/globals.css`
- Modify: `lib/product-detail.test.ts`

- [ ] **Step 1: Write the failing gallery alignment contract**

Extend the existing gallery contract:

```ts
test("gallery uses the shared non-destructive product-image stage", () => {
  const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");
  assert.match(css, /\.product-media,\s*\.product-hero-media,\s*\.product-thumb[\s\S]*background:\s*#eee9df/);
  assert.match(css, /\.product-hero-media img,[\s\S]*object-fit:\s*contain/);
  assert.match(css, /\.product-thumb[\s\S]*padding:\s*8px/);
});
```

Retain the existing source contract for `aria-label="Product gallery"`, thumbnail names, `aria-pressed`, image-error state, and `images.length > 1`.

- [ ] **Step 2: Confirm RED**

```powershell
node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --experimental-strip-types --test --test-name-pattern="shared non-destructive product-image stage" lib/product-detail.test.ts
```

Expected: exit 1 because the card and gallery stages do not yet share one token selector.

- [ ] **Step 3: Make the minimal gallery-token adjustment**

Keep the existing gallery component untouched unless a failing test proves otherwise. Consolidate only duplicated stage declarations needed for one visual system:

```css
.product-media,
.product-hero-media,
.product-thumb {
  background: #eee9df;
}
```

Preserve the main stage's larger padding and thumbnail 8px padding.

- [ ] **Step 4: Confirm GREEN**

```powershell
node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --experimental-strip-types --test --test-name-pattern="gallery" lib/product-detail.test.ts
npm run test:storefront
npm run lint
git diff --check -- app/globals.css lib/product-detail.test.ts
```

---

### Task 4: Production static-export visual acceptance and QA

**Files:**
- Create: `design-product-image-presentation-b-qa.md`
- Create evidence: `output/playwright/product-image-presentation-b/`

- [ ] **Step 1: Record frozen-scope hashes before final browser work**

Use read-only hashes for catalog, image-review, and approved image files so the report can prove they were not altered by this phase:

```powershell
Get-FileHash data/products/catalog.json, data/products/image-review.json
Get-ChildItem public/images/products -Recurse -File | Get-FileHash | Sort-Object Path
```

- [ ] **Step 2: Build and serve the latest static export**

```powershell
npm run build
Start-Process -FilePath python -ArgumentList @('-m','http.server','3101','--bind','127.0.0.1','--directory','out') -WindowStyle Hidden
```

Expected: 147 static pages. Reuse port 3101 only when it serves the freshly rebuilt `out/`.

- [ ] **Step 3: Capture same-state reference comparison**

At the same wide desktop viewport as the supplied screenshot, capture Collections with at least five adjacent cards. Save:

- `01-collections-reference.png`: copied supplied reference screenshot;
- `02-collections-after-desktop.png`: latest production render.

Open both with `view_image` in the same QA pass. Compare subject completeness, visual occupancy, stage color, padding, card alignment, and any remaining edge contact.

- [ ] **Step 4: Inspect representative density classes**

Use real product cards for:

- tight crop;
- built-in white space;
- long horizontal subject;
- tall subject;
- dark/full-frame subject.

Record computed `object-fit`, transform, media padding, density class, image/client dimensions, natural dimensions, broken state, and bounding boxes. Require no `cover`, no scale transform, and no subject-obscuring overflow.

- [ ] **Step 5: Verify home and Collections responsive behavior**

At 1440×1024 and 390×844:

- capture home featured products and Collections;
- confirm card rows remain aligned;
- confirm `scrollWidth === clientWidth`;
- confirm product links and Add to kit remain operable;
- confirm console 0 errors and 0 warnings;
- confirm no broken loaded image.

Save `03-home-desktop.png`, `04-collections-mobile.png`, and any repair-loop captures.

- [ ] **Step 6: Verify one-image and multi-image detail pages**

Recheck the accepted A1 handles:

- multi-image cookware handle from the Editorial A1 QA;
- one-image Centrino hiking-shoe handle from the Editorial A1 QA.

Confirm main stage/thumbnail visual tokens, single-image reduction, mouse and keyboard switching, `aria-pressed`, meaningful main alt, visible focus, local Add to kit, and approved cart boundary.

- [ ] **Step 7: Load all 140 Collections images**

Incrementally scroll the production Collections page until every product image has entered the viewport. Require and record:

```text
total: 140
loaded: 140
unloaded: 0
broken: 0
```

- [ ] **Step 8: Run the complete final baseline**

```powershell
npm run validate:catalog-image-reviews
npm run validate:catalog-sample-mode
npm run test:scrape
npm run test:storefront
npm run lint
npm run build
git diff --check
git status --short
```

Expected: 140 validated products, 28/28 scrape tests, all storefront tests, lint/build pass, 147 pages, and only existing line-ending warnings.

- [ ] **Step 9: Write the independent QA report**

Include the supplied reference, accepted screenshots, representative density evidence, five-point fidelity ledger, responsive/console/overflow/broken-image results, 140-image counts, frozen-scope hashes, accessibility limits, and confirmation that WILDPATH remains a static catalog with a local cart.

- [ ] **Step 10: Final no-Git-write checkpoint**

```powershell
git diff --check
git status --short
```

Expected: all work remains unstaged; no commit, push, PR, worktree, reset, restore, or clean operation occurred.
