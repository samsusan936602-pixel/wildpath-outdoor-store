# WILDPATH Cart P0-B Design and Browser QA

- Current-run date: July 11, 2026
- Static export URL: `http://127.0.0.1:3100/`
- Collection route: `http://127.0.0.1:3100/collections/`
- Product route: `http://127.0.0.1:3100/products/amazonbasics-amazonbasics-pre-seasoned-cast-iron-5-piece-kitchen-cookware-set-pots-and-pans-b073q9gt4n/`
- Desktop viewport: 1440 x 1024
- Mobile viewport: 390 x 844
- Browser: Chromium controlled through Playwright CLI

## Accepted screenshots

- Desktop populated cart: `D:\codex-project\web6\output\playwright\cart-desktop-populated.png`
- Desktop product-detail selected variant cart: `D:\codex-project\web6\output\playwright\cart-desktop-detail-variant.png`
- Desktop empty cart: `D:\codex-project\web6\output\playwright\cart-desktop-empty.png`
- Mobile populated cart: `D:\codex-project\web6\output\playwright\cart-mobile-populated.png`
- Mobile empty cart: `D:\codex-project\web6\output\playwright\cart-mobile-empty.png`

Every screenshot above was opened at original resolution after capture. The accepted files show the intended route and state, complete drawer chrome, visible quantity controls, real local catalog imagery, the disabled demo checkout boundary, and no blank/loading/cropped evidence.

## Flow results

### 1. Empty cart

Health: passed.

- Header exposed `Open cart, 0 items`.
- The modal displayed `Your trail cart is empty`, a `Continue browsing` action, `$0.00`, and the disabled demo checkout boundary.
- Removing the last line transitioned to the empty state without closing the dialog.
- Corrupt storage (`{broken`) was discarded on reload and rewritten as a valid empty version-1 payload.

### 2. Catalog-card add and line identity

Health: passed.

- The first real catalog card added product `abo-b073q9gt4n` and variant `abo-b073q9gt4n-default`.
- Stored line data contained the real product name, `Default` variant title, local catalog image, USD price `33.95`, and quantity.
- Repeated same-variant additions/quantity changes remained one line.
- The header count changed with total quantity.
- The catalog currently has no product with more than one real variant, so two real variants cannot be shown simultaneously in browser evidence. Pure cart tests prove that different real variant IDs remain separate line identities without inventing catalog data.

### 3. Product-detail variant path

Health: passed.

- The real `Default` radio option was selected.
- The displayed price was sourced from the selected catalog variant.
- Adding from the detail page saved the same real variant ID and increased the matching line to quantity 4.
- Missing SKU continued to display as `SKU unavailable from source`; no SKU was fabricated.

### 4. Quantity, removal, and totals

Health: passed.

- Increase changed quantity from 1 to 2.
- The subtotal changed from `$33.95` to `$67.90`.
- The number input reflected the saved quantity after reload.
- Decrease, explicit remove, and set-quantity behavior are covered by the pure domain tests; browser interaction covered increase and explicit removal through the visible controls.

### 5. Persistence and cross-tab synchronization

Health: passed.

- Storage payload was `version: 1` with product ID, variant ID/title, local image, effective unit price, currency, and quantity.
- Reload restored quantity 2 and the header count.
- A second tab initially restored quantity 2.
- Increasing in the first tab updated the second tab header to `Open cart, 3 items` through the native storage event.
- Invalid and old storage shapes are rejected by automated tests; corrupt JSON recovery was additionally verified in the browser.

### 6. Modal accessibility and focus

Health: passed for the tested keyboard flow.

- Drawer exposed `role="dialog"`, `aria-modal="true"`, and `aria-labelledby="cart-drawer-title"`.
- Initial focus moved to `Close shopping cart`.
- Tab and Shift+Tab wrapped at the dialog boundary in the inspected state.
- Escape closed the dialog and returned focus to `Open cart, 2 items` on desktop.
- Backdrop close returned focus to the original `Add to kit` trigger.
- Mobile Escape returned focus to the original `Add to kit` trigger after the next animation frame.
- Opening set `document.body.style.overflow` to `hidden`; closing restored the previous empty value.
- Quantity changes are announced through a polite atomic live region.

This is interaction evidence, not a claim of complete screen-reader certification or full WCAG conformance.

### 7. Responsive layout

Health: passed.

- Desktop document width: `scrollWidth 1440`, `clientWidth 1440`.
- Mobile document width: `scrollWidth 390`, `clientWidth 390`.
- Mobile drawer width: `scrollWidth 390`, `clientWidth 390`.
- Mobile drawer height: `scrollHeight 844`, `clientHeight 844` in the inspected one-line state.
- Primary quantity controls measured 44 x 44 CSS pixels after the QA fix.
- The line region is independently scrollable for longer carts and the page has no horizontal overflow.

### 8. Checkout truthfulness

Health: passed.

- Checkout control is disabled and reads `Checkout unavailable — demo catalog`.
- Supporting copy reads `WILDPATH is a demo catalog and does not process payments or orders.`
- The cart does not state or imply shipping calculations, discounts, taxes, accepted payment methods, inventory, payment success, or order success.
- There is still no Shopify store, Storefront token, Cart API, Checkout API, payment processor, or order backend.

## Console and asset results

- Desktop console: 0 errors, 0 warnings in the inspected final flow.
- Mobile console: 0 errors, 0 warnings in the inspected final flow.
- Real local product image rendered in the drawer; no remote hotlink was introduced.

## Automated verification

- RED 1: storefront test exited 1 because `lib/cart.ts` did not exist.
- RED 2: provider contract failed because versioned persistence and explicit mutation APIs were absent.
- RED 3: add-path contract failed because the button accepted only a product ID.
- RED 4: drawer contract failed because modal semantics and truthful checkout copy were absent.
- GREEN: `npm run test:storefront` passed 16/16.
- Scrape/catalog tests: `npm run test:scrape` passed 21/21.
- Sample catalog: 162 products, passed.
- Lint: passed.
- Static build: passed and generated 169 pages.
- `git diff --check`: passed with existing LF/CRLF conversion warnings only.

## Expected non-P0-B failures and remaining risks

- Full catalog validation remains intentionally red: Camp Kitchen 23/25, Coolers 11/25, catalog 162/175, 134 missing image reviews, plus already recorded product-match/background-clean failures.
- The catalog contains only single-variant products, limiting browser proof of side-by-side variant separation.
- Commercial promise and policy truthfulness outside the cart is the separate P0-C milestone and remains unresolved.
- The site remains a static demo and cannot complete a real transaction.

final result: passed
