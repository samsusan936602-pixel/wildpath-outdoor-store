# WILDPATH Production-Facing Content QA

Date: 2026-07-13

## Outcome and boundary

WILDPATH now presents the approved production-facing brand language across the home page, gear list, storage notice, footer, and information page. The home page keeps its existing section order, imagery, featured products, and category navigation.

Checkout, newsletter, and payment-network marks remain visual-only exactly as approved. Checkout and newsletter controls use native disabled semantics and produce no order, payment, subscription, or success state. No Shopify, payment processor, order, inventory, shipping, account, or email backend was added.

Product catalog JSON, image-review data, and reviewed product images were not intentionally modified by this phase.

## TDD evidence

- Public-copy RED: three focused tests failed on the old home, newsletter, and cart language. GREEN: approved trust/newsletter contracts passed.
- Payment/footer RED: the payment component was absent. GREEN: five package-supplied Simple Icons marks, neutral label, copyright, and information links passed.
- Gear-list/storage RED: old cart and storage copy failed focused contracts. GREEN: gear-list terminology, disabled Checkout, and concise storage copy passed.
- Information-page RED: Privacy, Terms, and Product Information anchors were absent. GREEN: all three local sections and links passed.
- Browser-discovered filler RED: product cards still rendered `Not rated yet`, `No colors`, and `Add unavailable`; the kit rendered `Default` and announced `added to cart`. GREEN: missing values are omitted, the default-only variant label is hidden, and live announcements use kit terminology.
- Final storefront result: 40/40 tests passed.

## Production static-export method

The latest `out/` was rebuilt and served at `http://127.0.0.1:3101/`. Playwright CLI controlled a real headless Chromium session because the Browser plugin was not available. No development-server evidence was used.

Accepted screenshots:

- `output/playwright/production-facing-content/01-home-footer-desktop.png` — 1440×1024 full home page.
- `output/playwright/production-facing-content/02-home-footer-mobile.png` — 390×844 full home page.
- `output/playwright/production-facing-content/03-kit-desktop.png` — desktop gear-list drawer.
- `output/playwright/production-facing-content/04-kit-mobile.png` — mobile gear-list drawer.
- `output/playwright/production-facing-content/05-information-page.png` — mobile Privacy, Terms, and Product Information page.

Each accepted screenshot was opened with `view_image` before acceptance.

## Browser evidence

### Home and footer

- Page identity: `WILDPATH Outdoor Gear` at `/`.
- Four trust headings: Curated outdoor gear, Build your kit, Clear pricing, Product provenance.
- Newsletter input and Join the list button are visible and disabled.
- Five payment-network SVG marks render from local `simple-icons` package data.
- Footer links resolve to Privacy, Terms, and Product Information.
- Desktop width: 1440 / 1440; mobile width: 390 / 390.
- Newsletter mobile controls: 362×52px and 362×48px.
- Visible-text scan found zero approved forbidden launch-status terms.
- Product-card filler scan found zero `Not rated yet`, `No colors`, or `Add unavailable` strings.
- Inspected home images: zero broken.
- Console: 0 errors, 0 warnings.

### Gear list and Checkout

- A real catalog item retained its product identity, local image, unit price, quantity, line total, and subtotal.
- Default-only variant label was omitted.
- Quantity decrease/increase and Remove controls remained available.
- Drawer focus entered on Close shopping cart; Escape behavior and focus restoration remain covered by the existing source/browser contracts.
- Checkout is visible and natively disabled, with no inline handler, navigation, order state, payment state, or success state.
- Desktop and mobile screenshots show no clipping or horizontal overflow.

### Information links

- `/policies/#privacy`, `/policies/#terms`, and `/policies/#product-information` each loaded the matching real section.
- The page contains one `h1` and the three expected `h2` headings.
- Mobile width: 390 / 390.
- Visible-text forbidden scan: zero matches.
- Console: 0 errors, 0 warnings.

### Collections and product detail regression

Playwright incrementally scrolled the production Collections page until every card image entered the viewport:

- total: 140
- loaded: 140
- unloaded: 0
- broken: 0
- horizontal width: 390 / 390
- forbidden/filler text matches: 0
- console: 0 errors, 0 warnings

The representative multi-image product detail page had 390 / 390 width equality, zero broken images, zero forbidden launch-status terms, and console 0/0.

## Final automated verification

- `npm run validate:catalog-image-reviews`: passed, 140 products.
- `npm run validate:catalog-sample-mode`: passed, 140 products.
- `npm run test:scrape`: passed, 28/28.
- `npm run test:storefront`: passed, 40/40.
- `npm run lint`: passed.
- `npm run build`: passed, 147 static pages.
- `git diff --check`: passed; only existing LF/CRLF conversion warnings were reported.
- `git status --short`: inspected; all work remains unstaged among the pre-existing dirty-worktree entries.

`npm install` reported two moderate dependency-audit findings. No forced audit upgrade was applied because it would be an unrelated dependency change.

## Accessibility and limits

- Disabled visual-only controls expose native disabled semantics.
- Payment marks form one labeled, non-interactive group; internal SVGs are hidden from redundant accessibility exposure.
- Footer information links remain keyboard destinations.
- Existing cart dialog semantics, focus management, quantity labels, Escape handling, and live region remain intact.
- This is an accessibility spot check, not a claim of complete WCAG conformance.
- Browser coverage in this phase is Chromium only.

Final result: passed with fresh production-static-export and complete automated evidence.

## Follow-up: gear-list image subject completeness

A supplied mobile screenshot showed the gear-list product image cropping a wide cookware subject. Root-cause inspection found `.cart-line img` still used `object-fit: cover` while the approved product-image system used non-destructive `contain` framing.

- RED: the focused cart contract failed while the drawer CSS used `cover`.
- GREEN: `.cart-line img` now uses `contain`, 6px internal padding, and the shared warm-neutral image stage.
- Focused cart test: 1/1 passed.
- Storefront regression: 40/40 passed.
- Lint: passed.
- Production build: passed, 147 static pages.
- Production Playwright at 390×844: computed `object-fit: contain`, 64×64px box, 6px padding, natural source 1217×700, zero broken image, width 390/390, console 0 errors and 0 warnings.
- Accepted screenshot: `output/playwright/production-facing-content/06-kit-image-contain-mobile.png`.

## Follow-up: aligned brand-clean product cards

Supplied desktop screenshots showed product-card content slots drifting after missing rating/color filler was removed, while raw supplier branding remained visible in card labels and titles.

- Root cause: `.product-body` retained a six-row template while cards rendered a variable number of children; visible card/search/detail/cart copy also consumed raw `product.name`, `brand`, and `vendor` fields.
- RED: shopper-title fixtures failed for AmazonBasics and Amazon Brand/Solimo patterns; source contracts failed because card slots and shared title cleanup were absent.
- GREEN: cards now use fixed category/title/price/color/action slots; card, search, detail, purchase, and kit surfaces use the same shopper-title helper.
- Catalog contract: all 140 computed shopper titles omit each product's brand, vendor, primary brand token, and Amazon source markers.
- Storefront regression: 41/41 passed.
- Lint: passed.
- Production build: passed, 147 static pages.
- Production Playwright: home first five cards shared identical price, swatch-slot, and action Y positions; Collections returned zero AmazonBasics, Amazon Basics, Amazon Brand, Solimo, or Philips matches; width 1440/1440; console 0 errors and 0 warnings.
- Accepted screenshots: `output/playwright/production-facing-content/07-aligned-brand-clean-cards-desktop.png` and `08-home-aligned-brand-clean-cards-desktop.png`.
