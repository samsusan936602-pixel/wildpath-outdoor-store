# ORSC MAKEYON Storefront Upgrade Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. Do not use subagents or worktrees in this workspace.

**Goal:** Deliver the approved ORSC MAKEYON identity, Pacific Editorial footer, English-only customer experience, policy information architecture, and verified-only adaptive product-variable UI without changing catalog JSON or approved product images.

**Architecture:** Keep catalog provenance immutable and add customer-facing normalization at the presentation boundary. Split the work into independently testable identity/copy, footer, policy, and variant units; current single-variant products hide selectors, while typed test fixtures prove future verified variant behavior. Final acceptance comes from a fresh production static export served locally and exercised with Playwright.

**Tech Stack:** Next.js 16 static export, React 19, TypeScript, Node test runner, ESLint, Simple Icons, `franc-min` 6.2.0, Playwright.

## Global Constraints

- Customer-facing content is English only.
- Public brand is exactly `ORSC MAKEYON`; legal entity is exactly `ORSC MAKEYON INC`.
- Footer displays `San Francisco, California`; full legal disclosures belong only on policy pages.
- Payment marks are visual-only under the neutral heading `Payment networks`.
- Do not add Shopify, payment, order, inventory, tax, fulfillment, account, email, analytics, or privacy-request backends.
- Checkout and newsletter remain visible presentation controls with no synthetic success state.
- Render variant choices only from verified `ProductVariant.optionValues`; never infer purchasable options from colors, prose, specifications, filenames, or images.
- Do not modify `data/products/catalog.json`, any curation JSON, or approved product images.
- Do not use public `demo`, `test`, `coming soon`, `unavailable`, marketplace-brand, or launch-status language.
- Do not publish the legal representative's name, phone number, banking information, or a placeholder support email.
- Do not stage, commit, push, create a PR, switch branches, create a worktree, reset, restore, or clean.

## File Responsibility Map

- `lib/customer-copy.ts`: English/customer-brand presentation boundary.
- `lib/customer-copy.test.ts`: English-only and marketplace-brand unit contracts.
- `lib/product-detail.ts`: verified variant-group derivation and selection resolution.
- `lib/product-detail.test.ts`: variant fixtures and product-detail behavior contracts.
- `components/product-purchase-panel.tsx`: adaptive variant controls and selected merchandise state.
- `components/site-footer.tsx`: one reusable footer for all storefront routes.
- `components/payment-network-marks.tsx`: existing neutral local payment marks.
- `app/policies/policy-content.ts`: typed English policy content and navigation metadata.
- `app/policies/page.tsx`: policy index/sections and legal identity disclosure.
- `app/page.tsx`: home composition only; remove inline footer ownership.
- `app/layout.tsx`, `components/site-header.tsx`, `components/cart-drawer.tsx`: ORSC MAKEYON identity and English UI.
- `app/globals.css`: approved footer, policy, and adaptive-variant responsive styles.
- `lib/commerce-truthfulness.test.ts`: source-level brand, footer, policy, and capability boundaries.
- `scripts/validate-customer-copy.mjs`: build-time scan for prohibited customer-facing copy.
- `design-orsc-makeyon-storefront-qa.md`: final static-export evidence ledger.

---

### Task 1: Freeze Protected Assets and Add English Customer-Copy Contracts

**Files:**
- Create: `lib/customer-copy.ts`
- Create: `lib/customer-copy.test.ts`
- Create: `scripts/validate-customer-copy.mjs`
- Modify: `lib/product-detail.ts`
- Modify: `package.json`

**Interfaces:**
- Produces: `containsNonEnglishCustomerText(value: string): boolean`
- Produces: `getEnglishShopperTitle(product: Product): string`
- Produces: `getEnglishShopperSummary(product: Product): string | null`
- Produces: `getEnglishShopperSpecifications(product: Product): ProductSpecification[]`
- Consumes: immutable `Product` records from `data/products/catalog.json`.

The approved language decision uses `franc-min` 6.2.0 for longer Latin-script copy, combined with deterministic CJK detection and marketplace-brand removal. Short labels are accepted only from known English UI constants or curated field names; uncertain catalog prose is omitted rather than translated or invented.

- [ ] **Step 1: Record protected-data hashes before editing**

Run:

```powershell
Get-FileHash -Algorithm SHA256 data\products\catalog.json, data\products\image-review.json | Format-Table Path,Hash
Get-ChildItem public\images\products -Recurse -File | Sort-Object FullName | Get-FileHash -Algorithm SHA256 | Out-File output\orsc-makeyon-product-image-hashes-before.txt
```

Expected: two JSON hashes and a non-empty image hash manifest. Save the JSON hashes in the QA report when Task 6 begins.

- [ ] **Step 2: Write failing English-only unit tests**

Create `lib/customer-copy.test.ts` with fixtures proving:

```ts
import assert from "node:assert/strict";
import test from "node:test";
import {
  containsNonEnglishCustomerText,
  getEnglishShopperSummary,
  getEnglishShopperTitle
} from "./customer-copy.ts";
import type { Product } from "./types.ts";

const product = (overrides: Partial<Product>): Product => ({
  id: "p-1", handle: "camp-cook-set", brand: "Amazon Basics", vendor: "Amazon",
  name: "Amazon Basics Pre-Seasoned Cast Iron Cookware Set", category: "Camp Kitchen",
  currency: "USD", price: 229, priceSource: "wildpath-category-price-policy",
  compareAtPrice: null, rating: null, reviews: null, ratingSourceUrl: null,
  imageSrc: "/images/products/camp-kitchen/item/main.webp", colors: [],
  shortDescription: "预调味铸铁套装", description: "A durable cast iron set.", specs: [],
  specifications: [], images: [], variants: [], sourceUrl: "https://example.com/source",
  provenanceUrl: "https://example.com/provenance", scrapedAt: "2026-07-13T00:00:00.000Z",
  ...overrides
});

test("detects customer copy that contains CJK text", () => {
  assert.equal(containsNonEnglishCustomerText("预调味铸铁套装"), true);
  assert.equal(containsNonEnglishCustomerText("Pre-seasoned cast iron set"), false);
});

test("removes marketplace branding and keeps an English product subject", () => {
  assert.equal(getEnglishShopperTitle(product({})), "Pre-Seasoned Cast Iron Cookware Set");
});

test("falls back from a non-English short description to verified English description", () => {
  assert.equal(getEnglishShopperSummary(product({})), "A durable cast iron set.");
});

test("omits a summary when no verified English copy exists", () => {
  assert.equal(getEnglishShopperSummary(product({ description: "铸铁套装" })), null);
});
```

- [ ] **Step 3: Run the focused tests and confirm RED**

Run:

```powershell
node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --experimental-strip-types --test lib/customer-copy.test.ts
```

Expected: FAIL because `lib/customer-copy.ts` does not exist.

- [ ] **Step 4: Implement the minimal English presentation boundary**

Create `lib/customer-copy.ts` using deterministic checks:

```ts
import type { Product, ProductSpecification } from "./types.ts";

const CJK = /[\u3040-\u30ff\u3400-\u9fff\uf900-\ufaff]/u;
const MARKETPLACE = /\b(?:Amazon(?:\s+Basics|\s+Brand|Basics)?|Solimo|Eono\s+by\s+Amazon)\b/gi;

export const containsNonEnglishCustomerText = (value: string) => CJK.test(value);

const cleanMarketplaceText = (value: string) => value
  .replace(MARKETPLACE, "")
  .replace(/\s+[\-–—]\s+/g, " ")
  .replace(/\s{2,}/g, " ")
  .trim();

const usableEnglish = (value: string) => {
  const cleaned = cleanMarketplaceText(value.replace(/<[^>]+>/g, " "));
  return cleaned && !containsNonEnglishCustomerText(cleaned) ? cleaned : null;
};

export const getEnglishShopperTitle = (product: Product) =>
  usableEnglish(product.name) ?? `${product.category} Gear`;

export const getEnglishShopperSummary = (product: Product) =>
  usableEnglish(product.shortDescription) ?? usableEnglish(product.description);

export const getEnglishShopperSpecifications = (product: Product): ProductSpecification[] =>
  product.specifications.filter(({ group, name, value }) =>
    [group, name, value].every((entry) => Boolean(usableEnglish(entry)))
  );
```

Refactor `lib/product-detail.ts` to delegate title, summary, and specification input to these exports rather than maintaining a second marketplace-cleaning path.

- [ ] **Step 5: Add a build-time customer-copy validation script**

Create `scripts/validate-customer-copy.mjs` to load the catalog, pass every product through the customer-copy exports, and fail on CJK or shopper titles containing `Amazon`, `Solimo`, or `WILDPATH`. Add `"validate:customer-copy": "node scripts/validate-customer-copy.mjs"` to `package.json`.

- [ ] **Step 6: Run GREEN and regression checks**

Run:

```powershell
npm run validate:customer-copy
node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --experimental-strip-types --test lib/customer-copy.test.ts lib/product-detail.test.ts
npm run lint
```

Expected: validation passes, all focused tests pass, lint exits 0.

---

### Task 2: Migrate the Public Identity and Build the Approved Footer

**Files:**
- Create: `components/site-footer.tsx`
- Modify: `app/page.tsx`
- Modify: `app/layout.tsx`
- Modify: `components/site-header.tsx`
- Modify: `components/cart-drawer.tsx`
- Modify: `components/payment-network-marks.tsx`
- Modify: `app/globals.css`
- Modify: `lib/commerce-truthfulness.test.ts`

**Interfaces:**
- Produces: `SiteFooter(): JSX.Element` with one `Policies & Support` group.
- Consumes: existing local payment icon data from `PaymentNetworkMarks()`.

- [ ] **Step 1: Add failing identity and footer contracts**

Extend `lib/commerce-truthfulness.test.ts` to assert:

```ts
test("public identity and footer use the approved ORSC MAKEYON contract", () => {
  const sources = [readSource("../app/page.tsx"), readSource("../app/layout.tsx"),
    readSource("../components/site-header.tsx"), readSource("../components/site-footer.tsx")].join("\n");
  assert.match(sources, /ORSC MAKEYON/);
  assert.doesNotMatch(sources, />\s*WILDPATH\s*</);
  const footer = readSource("../components/site-footer.tsx");
  for (const label of ["Privacy", "Terms", "Shipping", "Returns & Refunds",
    "Customer Service", "Accessibility", "Product Information"]) {
    assert.equal(footer.split(`>${label}<`).length - 1, 1, `${label} must appear once`);
  }
  assert.match(footer, /San Francisco, California/);
  assert.match(footer, /© 2026 ORSC MAKEYON\. All rights reserved\./);
});
```

- [ ] **Step 2: Run the focused contract and confirm RED**

Run:

```powershell
node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --experimental-strip-types --test --test-name-pattern="public identity and footer" lib/commerce-truthfulness.test.ts
```

Expected: FAIL because `components/site-footer.tsx` does not exist.

- [ ] **Step 3: Implement the reusable footer structure**

Create `components/site-footer.tsx` with four semantic groups: brand, Shop, Explore, Policies & Support. Render policy links exactly once. Render `<PaymentNetworkMarks />`, `/policies/privacy` Privacy choices link, and copyright only in the utility row. Keep existing category query URLs unchanged.

- [ ] **Step 4: Replace inline footer and public identity**

Remove the inline footer data/markup from `app/page.tsx` and render `<SiteFooter />`. Replace shopper-visible WILDPATH identity in layout metadata, header, cart, newsletter, home headings, and accessibility labels with ORSC MAKEYON English copy. Do not change internal catalog provenance identifiers.

- [ ] **Step 5: Implement the approved responsive visual**

In `app/globals.css`, match the selected Pacific Editorial target: oversized wordmark, four-column desktop grid, two-column tablet navigation, stacked mobile layout, one divider before the utility row, 44px interactive targets, neutral payment rail, and no duplicated legal links.

- [ ] **Step 6: Run GREEN and focused regressions**

Run:

```powershell
node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --experimental-strip-types --test --test-name-pattern="public identity and footer|footer renders neutral|header and footer category" lib/commerce-truthfulness.test.ts
npm run lint
```

Expected: all focused tests pass and lint exits 0.

---

### Task 3: Replace the Placeholder Information Page with English Policy Destinations

**Files:**
- Create: `app/policies/policy-content.ts`
- Modify: `app/policies/page.tsx`
- Create: `app/policies/[section]/page.tsx`
- Modify: `app/globals.css`
- Modify: `lib/commerce-truthfulness.test.ts`

**Interfaces:**
- Produces: `policySections: readonly PolicySection[]`.
- Produces: `type PolicySection = { slug: string; title: string; updated: string; sections: readonly { heading: string; paragraphs: readonly string[] }[] }`.
- Consumes: footer routes `/policies/{slug}`.

- [ ] **Step 1: Write failing policy-route and policy-fact tests**

Add contracts that require slugs `privacy`, `terms`, `shipping`, `returns-refunds`, `customer-service`, `accessibility`, and `product-information`; the exact legal entity; both approved addresses only in policy content; US$75 free-shipping threshold; 1–2 day processing; 3–7 day delivery; seven-day return window; original-payment refunds; and 5–10 day refund initiation.

- [ ] **Step 2: Run the policy contracts and confirm RED**

Run:

```powershell
node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --experimental-strip-types --test --test-name-pattern="policy" lib/commerce-truthfulness.test.ts
```

Expected: FAIL because the typed policy content and dynamic routes do not exist.

- [ ] **Step 3: Create typed English policy content**

Implement `policy-content.ts` with the approved operational facts. State `ORSC MAKEYON INC`, Colorado corporation, entity ID `20261739934`, Denver legal address, and San Francisco brand office. Do not publish a personal name, phone, bank detail, or fake email. Customer Service should explain return initiation and order-support topics without rendering an empty contact field or claiming a working submission channel.

- [ ] **Step 4: Build static policy routes**

Use `generateStaticParams()` from `policySections`, return `notFound()` for unknown slugs, render semantic article headings and `Last updated: July 13, 2026`, and include `<SiteFooter />`. The policy index redirects or presents a clean English directory without duplicating the footer navigation inside the footer itself.

- [ ] **Step 5: Add readable policy styling**

Limit body copy to 65 characters per line, retain visible focus, use sticky section navigation only where it does not obscure content, and stack cleanly at 390px.

- [ ] **Step 6: Run GREEN and policy regressions**

Run:

```powershell
node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --experimental-strip-types --test --test-name-pattern="policy|public identity and footer" lib/commerce-truthfulness.test.ts
npm run lint
```

Expected: focused tests pass and lint exits 0.

---

### Task 4: Implement Verified-Only Adaptive Product Variables

**Files:**
- Modify: `lib/product-detail.ts`
- Modify: `lib/product-detail.test.ts`
- Modify: `components/product-purchase-panel.tsx`
- Modify: `components/cart-provider.tsx`
- Modify: `components/cart-drawer.tsx`
- Modify: `app/globals.css`

**Interfaces:**
- Produces: `getVerifiedOptionGroups(variants: ProductVariant[]): VariantOptionGroup[]`.
- Produces: `resolveSelectedVariant(variants: ProductVariant[], selections: Record<string, string>): ProductVariant | null`.
- Produces: `type VariantOptionGroup = { name: string; values: readonly string[]; control: "buttons" | "select" }`.
- Consumes: verified `ProductVariant.optionValues` and existing `CartMerchandise`.

- [ ] **Step 1: Write RED tests with isolated verified fixtures**

Add fixtures in `lib/product-detail.test.ts` proving:

```ts
test("single variant with empty option values hides all selectors", () => {
  assert.deepEqual(getVerifiedOptionGroups([variant({ optionValues: {} })]), []);
});

test("low-cardinality verified values use buttons", () => {
  const groups = getVerifiedOptionGroups([
    variant({ id: "black-2", optionValues: { Color: "Matte Black", Capacity: "2 QT" } }),
    variant({ id: "green-2", optionValues: { Color: "Forest Green", Capacity: "2 QT" } }),
    variant({ id: "black-4", optionValues: { Color: "Matte Black", Capacity: "4 QT" } })
  ]);
  assert.deepEqual(groups, [
    { name: "Color", values: ["Matte Black", "Forest Green"], control: "buttons" },
    { name: "Capacity", values: ["2 QT", "4 QT"], control: "buttons" }
  ]);
});

test("five or more verified values use a select", () => {
  const variants = ["1 L", "2 L", "3 L", "4 L", "5 L"].map((Capacity, index) =>
    variant({ id: `v-${index}`, optionValues: { Capacity } }));
  assert.equal(getVerifiedOptionGroups(variants)[0]?.control, "select");
});
```

Also test exact selection resolution, unavailable/null availability not being described as stock, price/image changes, and selected option summary passed to cart.

- [ ] **Step 2: Run variant tests and confirm RED**

Run:

```powershell
node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --experimental-strip-types --test --test-name-pattern="variant|verified values|single variant" lib/product-detail.test.ts
```

Expected: FAIL because adaptive helper exports do not exist.

- [ ] **Step 3: Implement pure variant grouping and resolution**

Group only non-empty `optionValues` on products with at least two variants. Preserve source order, deduplicate values, use buttons for 2–4 values and select for 5+, and resolve only exact option combinations. Return no groups for the current one-variant catalog.

- [ ] **Step 4: Implement adaptive accessible controls**

Refactor `ProductPurchasePanel` to render one fieldset per button group and one labelled select per high-cardinality group. Each color button includes visible English text. Maintain selection state as `Record<string, string>`, update the exact selected variant, price, local image reference, and cart merchandise. Never show raw SKU, inventory, or a selector for the current catalog.

- [ ] **Step 5: Preserve selected configuration in the cart**

Format `variantTitle` from verified selected option values, for example `Matte Black / 2 QT`; omit it when the product has no meaningful options. Confirm quantity changes and removal continue to key by exact variant ID.

- [ ] **Step 6: Match the selected Adaptive Commerce target**

Add restrained labelled buttons, text-backed swatches, a full-width select, selected summary, strong visible focus, 44px controls, responsive wrapping, and no extra cards.

- [ ] **Step 7: Run GREEN and cart regressions**

Run:

```powershell
node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --experimental-strip-types --test lib/product-detail.test.ts lib/cart.test.ts
npm run lint
```

Expected: all product-detail/cart tests pass and lint exits 0.

---

### Task 5: Shared Footer Coverage and Static Export Build

**Files:**
- Modify: storefront route files that currently end without `SiteFooter`
- Modify: `lib/commerce-truthfulness.test.ts`
- Modify: `package.json` only if the existing complete validation script needs the new copy validator.

**Interfaces:**
- Consumes: `SiteFooter`, policy routes, customer-copy helpers, adaptive variant helpers.
- Produces: one consistent footer and identity across every public static route.

- [ ] **Step 1: Add a failing route-coverage contract**

Assert every public page component imports/renders `SiteFooter`, every customer-facing metadata title uses ORSC MAKEYON, and the source set contains none of the banned public launch language.

- [ ] **Step 2: Run coverage contract and confirm RED**

Run the named `shared footer coverage` test and record the missing route list.

- [ ] **Step 3: Add `SiteFooter` to missing public routes**

Update only the missing route components; do not reorganize unrelated page logic.

- [ ] **Step 4: Run complete automated validation**

Run:

```powershell
npm run validate:customer-copy
npm test
npm run lint
npm run build
```

Expected: all tests and validators pass, lint exits 0, and Next.js produces a successful static export with all product and policy routes.

---

### Task 6: Production Static Export Playwright Acceptance

**Files:**
- Create: `design-orsc-makeyon-storefront-qa.md`
- Create: screenshots under `output/playwright/orsc-makeyon-storefront/`

**Interfaces:**
- Consumes: freshly generated `out/` static export.
- Produces: inspected visual and interaction evidence only; no development-server evidence is accepted.

- [ ] **Step 1: Serve the fresh static export**

Run the existing static-server command against `out/` on an unused localhost port. Confirm the served HTML timestamp matches the latest build. Do not use `next dev`.

- [ ] **Step 2: Verify desktop footer and policy routes**

At 1440×1024, verify ORSC MAKEYON identity, unique policy group, payment marks, Privacy choices, copyright, San Francisco location, every footer destination, no overflow, no broken images, and zero console errors/warnings. Capture the full footer and at least one policy article.

- [ ] **Step 3: Verify mobile footer and policy routes**

At 390×844, verify stacking order, 44px targets, readable policy line length, keyboard focus, `scrollWidth === clientWidth`, and no clipped marks or labels. Capture footer and policy evidence.

- [ ] **Step 4: Verify product details and English-only output**

Open representative products from every category. Confirm English-only title/summary/specification/alt content, no marketplace branding, complete product image containment, aligned purchase content, and no selector on the current single-variant products.

- [ ] **Step 5: Verify adaptive controls through a test fixture page or component harness**

Use the approved isolated fixture, not catalog edits, to exercise button and select groups, keyboard operation, exact combination resolution, price update, image update, Add to kit, cart option summary, quantity, and removal. Remove or exclude the harness from public static routes after acceptance if it is test-only.

- [ ] **Step 6: Perform visual comparison**

Compare the rendered footer screenshot with `exec-56701e1f-5253-45fb-b6ee-d11214c51e11.png` and the fixture product screenshot with `exec-3edede41-8fc4-4c3f-aac2-b3fc04d3bd6c.png` at matching aspect ratios. Fix hierarchy, typography, spacing, alignment, clipping, focus, and responsive discrepancies, then rebuild and recapture.

- [ ] **Step 7: Recheck protected data**

Run the Task 1 hash commands again and compare them byte-for-byte with the before manifests.

Expected: catalog JSON, image-review JSON, and every approved product image hash are unchanged.

- [ ] **Step 8: Run verification-before-completion suite**

Run fresh commands in this order:

```powershell
npm run validate:customer-copy
npm test
npm run lint
npm run build
git diff --check
git status --short
```

Expected: validator/tests/lint/build/diff check pass; Git remains dirty only with preserved user changes and this task's unstaged files.

- [ ] **Step 9: Complete the QA ledger**

Record exact commands, timestamps, URLs, viewports, tested states, screenshot paths, console results, accessibility observations, visual comparison findings/fixes, protected hashes, and explicit confirmation that no Shopify/payment/order/email backend or catalog/image mutation was introduced.
