# WILDPATH Cart P0-B Design

## Objective

Complete the local WILDPATH demo cart as a truthful, testable, accessible storefront experience without implying that Shopify, checkout, payment, inventory, shipping, or order processing exists.

The milestone must preserve the current static-export architecture and all existing tracked and untracked work. It must not install Shopify CLI, contact a Shopify store, write remote data, or create a real checkout.

## Scope

### Included

- Variant-aware cart lines containing product ID, variant ID, variant title, effective unit price, and quantity.
- A default-variant add path from product cards and an explicit selected-variant add path from product detail pages.
- Increase, decrease, set-quantity, and remove-line behavior.
- Accurate total quantity, per-line totals, and subtotal.
- A versioned localStorage schema with hydration, refresh recovery, invalid-data rejection, and cross-tab synchronization.
- Empty-cart behavior and synchronized header count.
- An accessible modal cart drawer with Escape and backdrop close, focus trapping, focus restoration, scroll locking, dialog labelling, and aria-live announcements.
- Responsive desktop and mobile behavior without horizontal or drawer overflow.
- A visibly unavailable demo checkout boundary with no payment, inventory, shipping, tax, discount, or order-success claims.
- Automated tests, lint, static build, and current-run desktop/mobile browser evidence.

### Excluded

- Shopify Storefront, Admin, Cart, or Checkout API integration.
- Shopify CLI installation or store creation.
- Real checkout, payment, inventory, shipping, taxes, discounts, orders, accounts, or fulfillment.
- Catalog expansion, bulk image review, policy-page remediation, SEO expansion, or unrelated visual redesign.

## Architecture

### `lib/commerce/types.ts`

Defines the local commerce boundary. A cart merchandise input contains the product and variant identity, variant title, effective unit price, currency, and the display data the cart needs. This boundary is deliberately compatible with a future adapter but contains no Shopify-specific identifiers or API assumptions.

### `lib/cart.ts`

Contains pure cart-domain functions. It owns line identity, merging, quantity changes, removal, totals, storage serialization, and storage validation. It must not import React, browser globals, or catalog lookup functions.

Line identity is the combination of `productId` and `variantId`. Two variants of one product remain separate lines; repeated additions of the same variant merge quantities.

Unit price is captured from the selected catalog variant when the line is added. Totals use that stored effective price, so cart calculations do not silently switch variants or fall back to another product price.

### `components/cart-provider.tsx`

Owns React state, drawer open state, persistence effects, storage-event synchronization, and the context API. It delegates every cart mutation and calculation to `lib/cart.ts`.

The provider exposes add, increase, decrease, set quantity, remove line, open, and close operations. Opening records the triggering element so closing can restore focus.

Hydration occurs after the client mounts. Missing storage produces an empty cart. Invalid JSON, unknown schema versions, structurally invalid lines, non-positive quantities, invalid prices, and unsupported currency values are rejected safely as an empty cart. A valid storage event replaces local lines so tabs converge.

### Product add flows

Product cards add the catalog's real default variant: the first available catalog variant used by the existing effective-price helper. They do not invent a SKU, availability, or variant.

Product detail pages render an interactive variant selector backed by the product's real variants. The displayed price and add action use the selected variant. If no valid selection exists, the add action remains unavailable and exposes a clear error state rather than guessing.

### `components/cart-drawer.tsx`

The drawer is a labelled modal dialog. Its backdrop and Escape key close it. Focus moves into the drawer on open, cycles within the drawer, and returns to the opening control on close. The document body is scroll-locked only while the drawer is open and its previous overflow value is restored afterward.

Each line shows the real product image and name, saved variant title, unit/line price, quantity controls, and a distinct remove-line action. Quantity controls have unambiguous accessible names and touch-safe targets.

An aria-live region announces additions, removals, and quantity changes without moving focus. The empty state remains inside the same dialog and provides an obvious close/continue-browsing action.

The checkout control is disabled and labelled `Checkout unavailable — demo catalog`. Supporting text states that WILDPATH does not yet process payments or orders. It does not mention shipping, discounts, taxes, accepted payment methods, inventory, or successful checkout.

## Storage Contract

The storage key is stable and WILDPATH-specific. The payload has this shape:

```ts
{
  version: 1,
  lines: CartLine[]
}
```

The validator accepts only exact, finite, safe values required by the current schema. Unknown fields do not grant capabilities. Unknown versions and malformed payloads are discarded, not migrated speculatively.

Writes happen only after initial hydration, preventing the server/default empty state from overwriting an existing browser cart. Storage failures are non-fatal; the in-memory cart remains usable.

## Interaction and Accessibility Requirements

- The header cart button exposes the current total quantity.
- Add controls pass the actual clicked element as the focus-return target.
- The drawer has `role="dialog"`, `aria-modal="true"`, and a stable title relationship.
- The close icon has an explicit accessible name.
- Escape and backdrop close the drawer.
- Tab and Shift+Tab remain inside the open drawer.
- Closing restores focus when the original trigger is still connected.
- Background page scrolling is locked while open and restored afterward.
- Status changes are announced through a polite aria-live region.
- Mobile controls meet a practical 44-pixel touch target where they are primary actions.
- The drawer and its scrolling line-item region fit 390 x 844 without page-level horizontal overflow.
- Reduced-motion preferences remain respected by the site's existing global rule.

## Error Handling

- Unknown product or variant IDs are never synthesized into cart lines.
- Invalid requested quantities are normalized through the pure cart API; zero removes the line and invalid/non-finite values leave state unchanged.
- Corrupt or obsolete storage becomes an empty cart without throwing.
- Browser storage access failures do not block adding or editing items in memory.
- Missing focus targets fall back to focusing the drawer close control when opening and require no unsafe focus restoration on close.

## Test Strategy

### RED/GREEN unit tests

`lib/cart.test.ts` will first prove missing behavior by failing against the wished-for pure API. Tests cover:

- Same-variant merge and different-variant separation.
- Increase, decrease, set quantity, zero removal, and explicit remove.
- Total quantity, line totals, and subtotal.
- Serialization and valid restoration.
- Rejection of bad JSON, old versions, malformed lines, invalid quantities, and invalid prices.

Each production behavior is implemented only after its corresponding test fails for the expected reason.

### Integration/static checks

- Existing storefront and scrape tests.
- Sample catalog validation.
- Full catalog validation, expected to remain red only for the separately documented catalog-count and human-image-review requirements.
- ESLint.
- Next.js static export build.

### Browser QA

Use a current production static export at 1440 x 1024 and 390 x 844. Capture and inspect the actual cart flow: empty state, default-variant add, selected-variant add, merged quantity, different variants, quantity changes, remove line, persistence after refresh, Escape close, backdrop close, keyboard focus trap/return, scroll lock, disabled demo checkout, and mobile overflow.

Record console and page errors from the same run. Browser screenshots support visual evidence; DOM/focus/storage observations support interaction and accessibility claims that screenshots alone cannot prove.

## Acceptance Boundary

P0-B is complete only when the cart behavior, accessibility interactions, persistence, truthful checkout boundary, automated verification, lint, build, desktop evidence, mobile evidence, and console evidence all pass in the current worktree.

The separate full-catalog threshold remains an acknowledged expected failure and must not be weakened or presented as completed. The site remains a static demo with no real Shopify or payment backend.
