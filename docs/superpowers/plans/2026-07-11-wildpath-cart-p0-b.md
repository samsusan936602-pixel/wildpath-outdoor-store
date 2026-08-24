# WILDPATH Cart P0-B Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a variant-aware, persistent, accessible local demo cart with truthful checkout boundaries and complete automated and browser evidence.

**Architecture:** Pure functions in `lib/cart.ts` own cart identity, mutations, totals, and storage validation. A thin React provider owns hydration and browser synchronization, while product controls supply real catalog variants and the drawer owns modal interaction and presentation.

**Tech Stack:** Next.js 16.2.10 static export, React 19.2.7, TypeScript 5.7.2, Node native test runner, CSS, Playwright-based browser QA.

## Global Constraints

- Preserve every existing tracked and untracked file; do not reset, restore, clean, overwrite, or delete unrelated work.
- Do not install Shopify CLI, access a Shopify store, or add a real checkout/payment integration.
- Do not claim inventory, shipping, discounts, taxes, payment methods, or order success.
- Do not invent SKU, GTIN, MPN, ratings, reviews, price provenance, or product data.
- Keep `priceSource: "wildpath-category-price-policy"` unchanged in catalog data.
- Do not weaken full-catalog validation or fabricate image-review records.
- Do not stage, commit, push, create a PR, or change branches without explicit user permission.
- Every behavior change follows RED, expected-failure confirmation, minimal GREEN implementation, and regression verification.

---

## File Map

- Create `lib/commerce/types.ts`: commerce boundary types used by the cart domain and UI.
- Create `lib/cart.ts`: pure line identity, mutation, totals, serialization, and parsing functions.
- Create `lib/cart.test.ts`: Node native tests for every pure cart behavior and invalid storage case.
- Modify `lib/types.ts`: remove the obsolete product-only `CartLine`; retain product/catalog types.
- Modify `components/cart-provider.tsx`: state, hydration, persistence, cross-tab synchronization, announcements, and focus-return target.
- Modify `components/add-to-cart-button.tsx`: accept a complete real merchandise input and preserve the clicked trigger.
- Create `components/product-purchase-panel.tsx`: client-side variant selection and selected price/add behavior for product details.
- Modify `app/products/[handle]/page.tsx`: render the purchase panel instead of a product-only add button and static variant rows.
- Modify `components/product-card.tsx`: construct the real default-variant merchandise input.
- Modify `components/site-header.tsx`: pass the cart button trigger and expose quantity in its accessible name.
- Modify `components/cart-drawer.tsx`: accessible dialog, quantity controls, line removal, truthful unavailable checkout, and focus handling.
- Modify `app/globals.css`: responsive drawer, scrollable lines, controls, focus, touch targets, and mobile overflow rules.
- Create `design-cart-qa.md`: current-run evidence, screenshots, console results, and remaining boundaries.

---

### Task 1: Pure cart domain and storage contract

**Files:**
- Create: `lib/commerce/types.ts`
- Create: `lib/cart.test.ts`
- Create: `lib/cart.ts`
- Modify: `lib/types.ts`

**Interfaces:**
- Produces `CartMerchandise`, `CartLine`, `StoredCart`, `CART_STORAGE_KEY`, `addCartLine`, `increaseCartLine`, `decreaseCartLine`, `setCartLineQuantity`, `removeCartLine`, `getCartTotalQuantity`, `getCartSubtotal`, `serializeCart`, and `parseStoredCart`.

- [ ] **Step 1: Write failing domain tests**

Create tests that import the wished-for API and assert:

```ts
const red = merchandise({ variantId: "red", unitPrice: 129.5 });
const blue = merchandise({ variantId: "blue", unitPrice: 139.5 });
assert.deepEqual(addCartLine(addCartLine([], red), red), [
  { ...red, quantity: 2 }
]);
assert.equal(addCartLine(addCartLine([], red), blue).length, 2);
assert.equal(getCartSubtotal([{ ...red, quantity: 2 }]), 259);
assert.deepEqual(parseStoredCart(serializeCart([{ ...red, quantity: 2 }])), [
  { ...red, quantity: 2 }
]);
assert.deepEqual(parseStoredCart('{"version":0,"lines":[]}'), []);
assert.deepEqual(parseStoredCart('{"version":1,"lines":[{"quantity":-1}]}'), []);
```

- [ ] **Step 2: Verify RED**

Run: `npm run test:storefront`

Expected: FAIL because `@/lib/cart` and its exported functions do not exist.

- [ ] **Step 3: Implement boundary types and pure functions**

Use exact line identity and immutable mutations:

```ts
export type CartMerchandise = {
  productId: string;
  variantId: string;
  productName: string;
  variantTitle: string;
  imageSrc: string;
  unitPrice: number;
  currency: "USD";
};

export type CartLine = CartMerchandise & { quantity: number };

export const getCartLineId = (line: Pick<CartLine, "productId" | "variantId">) =>
  `${line.productId}::${line.variantId}`;
```

`parseStoredCart` must return `[]` for missing input, invalid JSON, unknown versions, non-array lines, empty identifiers/names/images, non-finite or negative prices, non-integer/non-positive quantities, or non-USD currency. `serializeCart` emits `{ version: 1, lines }`.

- [ ] **Step 4: Verify GREEN and regression**

Run: `npm run test:storefront`

Expected: all collection and cart tests PASS.

- [ ] **Step 5: Record checkpoint without staging or committing**

Run: `git diff --check -- lib/commerce/types.ts lib/cart.ts lib/cart.test.ts lib/types.ts`

Expected: no whitespace errors.

---

### Task 2: Provider persistence and synchronization

**Files:**
- Modify: `components/cart-provider.tsx`

**Interfaces:**
- Consumes all pure functions and `CartMerchandise`/`CartLine` from Task 1.
- Produces `addItem(item, trigger?)`, `increaseLine(id)`, `decreaseLine(id)`, `setLineQuantity(id, quantity)`, `removeLine(id)`, `openCart(trigger?)`, `closeCart()`, `announcement`, and `returnFocusTarget` through context.

- [ ] **Step 1: Add source-level failure assertions**

Extend `lib/cart.test.ts` with a source contract that reads `components/cart-provider.tsx` and asserts the provider references `CART_STORAGE_KEY`, the `storage` event, and every explicit mutation. This is a static integration guard compatible with the current Node-only test stack.

- [ ] **Step 2: Verify RED**

Run: `npm run test:storefront`

Expected: FAIL because persistence, storage synchronization, and explicit mutation APIs are absent.

- [ ] **Step 3: Implement provider behavior**

Hydrate once in `useEffect`, then persist only after hydration. Catch storage exceptions. Subscribe to `window.storage` and parse only `CART_STORAGE_KEY`. Store the opening `HTMLElement` in a ref, update `announcement` for each mutation, and derive totals with pure functions.

- [ ] **Step 4: Verify GREEN**

Run: `npm run test:storefront`

Expected: all tests PASS.

- [ ] **Step 5: Type and lint checkpoint**

Run: `npm run lint`

Expected: PASS with no React hook or TypeScript lint errors.

---

### Task 3: Real variant add paths

**Files:**
- Modify: `components/add-to-cart-button.tsx`
- Create: `components/product-purchase-panel.tsx`
- Modify: `app/products/[handle]/page.tsx`
- Modify: `components/product-card.tsx`

**Interfaces:**
- Consumes `CartMerchandise`, `Product`, and provider `addItem`.
- Produces a default-variant card add path and selected-variant detail add path.

- [ ] **Step 1: Add failing source integration tests**

Assert that add controls accept `merchandise`, product cards pass `variantId` and `unitPrice`, and the detail page renders `ProductPurchasePanel` with the real product.

- [ ] **Step 2: Verify RED**

Run: `npm run test:storefront`

Expected: FAIL because add controls still accept only `productId` and the detail page has no interactive selector.

- [ ] **Step 3: Implement card default variant and detail selector**

Construct merchandise only from a real product and real variant:

```ts
const toCartMerchandise = (product: Product, variant: ProductVariant): CartMerchandise => ({
  productId: product.id,
  variantId: variant.id,
  productName: product.name,
  variantTitle: variant.title,
  imageSrc: variant.imageSrc ?? getProductMainImage(product).src,
  unitPrice: variant.price,
  currency: product.currency
});
```

The detail selector uses a labelled radio group, updates displayed price, preserves real missing-SKU copy, and adds only the selected real variant. The card uses `product.variants[0]`; if absent, its add control is disabled rather than synthesizing a variant.

- [ ] **Step 4: Verify GREEN**

Run: `npm run test:storefront`

Expected: all tests PASS.

- [ ] **Step 5: Static build checkpoint**

Run: `npm run build`

Expected: PASS and 169 static pages generated.

---

### Task 4: Accessible cart drawer

**Files:**
- Modify: `components/cart-drawer.tsx`
- Modify: `components/site-header.tsx`
- Modify: `app/globals.css`

**Interfaces:**
- Consumes provider mutations, announcement, and return-focus target.
- Produces modal dialog semantics and all keyboard/pointer cart interactions.

- [ ] **Step 1: Add failing source integration tests**

Assert the rendered source includes `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, `aria-live="polite"`, Escape handling, Tab trapping, body overflow restoration, explicit line removal, quantity controls, and the exact unavailable checkout copy.

- [ ] **Step 2: Verify RED**

Run: `npm run test:storefront`

Expected: FAIL because the existing drawer lacks these behaviors and contains misleading checkout copy.

- [ ] **Step 3: Implement modal behavior and truthful UI**

Use refs for the dialog and close button. On open, save `document.body.style.overflow`, set it to `hidden`, focus the close button, and attach a `keydown` listener. Escape closes; Tab wraps across enabled focusable elements. Cleanup restores overflow. Provider close restores the connected trigger after the drawer unmounts.

Render decrement/increment buttons, a labelled numeric quantity input or select, a distinct `Remove` button, line totals from stored prices, and a disabled button reading `Checkout unavailable — demo catalog`. Supporting text reads `WILDPATH is a demo catalog and does not process payments or orders.`

- [ ] **Step 4: Implement responsive styles**

Make `.cart-drawer-lines` vertically scrollable with `min-height: 0`; constrain width to `min(460px, 100vw)`; ensure controls are at least 44px; prevent long names from forcing horizontal overflow; use a single-column line layout where needed below 640px.

- [ ] **Step 5: Verify GREEN, lint, and build**

Run:

```text
npm run test:storefront
npm run lint
npm run build
```

Expected: all PASS; build generates 169 static pages.

---

### Task 5: Complete regression and truthful catalog gate

**Files:**
- No production file changes unless a regression is reproduced by a new failing test.

- [ ] **Step 1: Run full automated regression**

Run:

```text
npm run test:storefront
npm run test:scrape
npm run validate:catalog-sample-mode
npm run validate:catalog
npm run lint
npm run build
git diff --check
```

Expected: storefront, scrape, sample validation, lint, build, and diff check pass. Full catalog validation remains non-zero only for current category totals, total catalog count, and genuine missing/failed human image-review records.

- [ ] **Step 2: Recount catalog failures from current output**

Record current Camp Kitchen, Coolers, total-product, and missing-review results. Do not copy earlier counts if the data changed.

---

### Task 6: Current-run browser QA and evidence

**Files:**
- Create: `design-cart-qa.md`
- Create screenshots under a current local evidence directory without modifying catalog assets.

- [ ] **Step 1: Start the production static export**

Serve `out/` on an unused localhost port and confirm `/collections/` and a real product detail route load.

- [ ] **Step 2: Verify desktop flow at 1440 x 1024**

Check empty state, card default variant, detail selected variant, repeated merge, separate variants, increase/decrease/set/remove, subtotal, header count, refresh restoration, cross-tab storage event, Escape, backdrop, focus trap/return, scroll lock, disabled checkout, network image success, and console/page errors.

- [ ] **Step 3: Verify mobile flow at 390 x 844**

Repeat the primary add/edit/remove/close flow. Measure document and drawer scroll widths, verify line-list vertical scrolling, ensure primary controls are touch-sized, and confirm no page-level horizontal overflow.

- [ ] **Step 4: Capture and inspect evidence**

Save accepted screenshots for desktop populated cart, desktop focus/checkout boundary, mobile populated cart, and mobile empty state. Open every saved image and reject blank, loading, wrong-state, or cropped captures.

- [ ] **Step 5: Write QA record**

Document URLs, viewport sizes, tested states, DOM/focus/storage observations, screenshot paths, console results, all discovered/fixed issues, and the explicit boundary that no Shopify/payment backend exists.

---

### Task 7: Completion audit

**Files:**
- Review all files named in the file map and `design-cart-qa.md`.

- [ ] **Step 1: Map every design acceptance item to current evidence**

Mark each requirement proven, contradicted, or missing. Continue implementation for any contradicted or missing item.

- [ ] **Step 2: Re-run final verification after the last edit**

Run storefront tests, scrape tests, sample validation, expected full validation, lint, build, and `git diff --check` again if any file changed after Task 5.

- [ ] **Step 3: Confirm repository safety**

Run `git status --short` and confirm all pre-existing tracked/untracked work remains and no stage/commit/push/branch operation occurred.

- [ ] **Step 4: Prepare handoff**

Report changed files, new tests, RED and GREEN evidence, regression results, lint, build, desktop/mobile evidence, console state, current design/QA result, expected catalog risks, and the absence of Shopify/payment backend.
