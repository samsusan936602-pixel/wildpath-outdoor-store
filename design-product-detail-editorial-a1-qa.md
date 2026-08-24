# WILDPATH Product Detail Editorial A1 Implementation QA

Date: 2026-07-12

## Outcome and boundary

Editorial A1 was implemented only for `/products/[handle]/` and directly supporting product-detail logic. WILDPATH remains a static catalog backed by local JSON and reviewed local images, with a browser-local cart. It does not process payments or create orders, and no Shopify or real transaction architecture was added.

Frozen surfaces were preserved: the implementation did not edit the home page, Collections page/component, shared product card, featured products, `data/products/catalog.json`, or any approved product image.

## TDD checkpoints

- Task 1 RED: `ERR_MODULE_NOT_FOUND` for the intentionally absent `lib/product-detail.ts`. GREEN: 6/6 focused helpers and 25/25 then-current storefront tests.
- Task 2 RED: missing product gallery component assertion. GREEN: 2/2 gallery tests and lint; React effect lint issue was removed before the checkpoint passed.
- Task 3 RED: missing `getVariantPresentation` and missing approved checkout copy. GREEN: 3/3 focused tests and 27/27 storefront tests.
- Task 4 RED: missing A1 helper/page contract. GREEN: 5/5 focused tests, 29/29 storefront tests, lint, and a 147-page production build.
- Production regression RED: the static server exposed a missing RSC prefetch request from the product back-link. GREEN: `prefetch={false}` contract passed, the site was rebuilt, and the clean Playwright session reported 0 console errors and 0 warnings.

## Production static-export evidence

Served the latest `out/` at `127.0.0.1:3101` and tested it with Playwright CLI in Chromium. No development-server evidence was used.

Representative products:

- Multi-image: `amazonbasics-amazonbasics-pre-seasoned-cast-iron-5-piece-kitchen-cookware-set-pots-and-pans-b073q9gt4n` (2 distinct valid local images).
- One-image: `centrino-centrino-men-s-s5530-olive-hiking-shoes-6-uk-40-eu-7-us-s5530-01-b0869nj5r7` (1 valid local image).

Accepted screenshots:

- `output/playwright/product-detail-editorial-a1/01-multi-image-desktop.png` — 1440×1024 source viewport, full page.
- `output/playwright/product-detail-editorial-a1/02-one-image-desktop.png` — 1440×1024 source viewport, full page.
- `output/playwright/product-detail-editorial-a1/03-multi-image-mobile.png` — 390×844 source viewport, full page.
- `output/playwright/product-detail-editorial-a1/04-mobile-cart.png` — actual 390×844 viewport.

## Browser and accessibility spot checks

- Multi-image pointer and keyboard activation each changed `aria-pressed` to `true`; every thumbnail has a unique `View image N of 2` name.
- One-image product rendered zero thumbnail buttons; multi-image product rendered two.
- Main image alt retained the original meaningful product identity; thumbnail images are decorative inside named buttons.
- Exactly one `h1`; downstream headings are `h2` and specification groups are `h3`.
- Mobile document and visual order measured: summary at 104px, gallery at 611px, commerce at 1083px, specifications at 1191px, Product information at 1500px.
- Mobile thumbnail targets measured 76×76px; Add to kit measured 362×48px.
- Desktop and mobile both had `scrollWidth === clientWidth`; inspected product images had zero broken loaded images.
- At 200% page zoom, the 390px viewport remained `scrollWidth === clientWidth === 390`.
- Cart opened as a dialog with focus on `Close shopping cart`; Escape returned focus to `Add to kit` with `:focus-visible` true.
- The cart retained real product name, local image, variant identity, quantity, unit price, and subtotal. It showed `Online checkout is not available` and `This site does not process payments or create orders.`
- Clean production session console: 0 errors, 0 warnings.
- This is an accessibility spot check, not a claim of complete WCAG conformance.

## Collections image regression

Playwright incrementally scrolled the real production Collections page at 390×844 until every lazy image had entered the viewport:

- total product images: 140
- loaded: 140
- unloaded: 0
- broken: 0
- horizontal width: 390 / 390
- console: 0 errors, 0 warnings

## Fidelity ledger

1. Layout: balanced desktop image/summary columns and mobile summary-first order match the approved A1 specification.
2. Typography: one editorial serif product title, compact uppercase brand/category, readable body and deliberate control typography.
3. Palette and imagery: warm neutral stage, stable internal padding, `object-fit: contain`, and no replacement or crop of reviewed assets.
4. Interaction: single-image reduction, real button thumbnails, selected border plus `aria-pressed`, visible keyboard focus, and working local cart.
5. Content hierarchy: shopper summary and price precede imagery on mobile; raw dataset fields are absent; only Original product and Catalog source remain at the bottom.
6. Copy diff: no new unapproved eyebrow, badge, availability, shipping, returns, payment, order, rating, or waiting-for-data copy. Required transaction-boundary copy matches exactly.
7. Responsive behavior: 1440×1024 and 390×844 inspected with no horizontal overflow; targets and 200% zoom passed the recorded spot checks.

The initial evidence captures with an open cart/stale scroll position were rejected and replaced. The four accepted captures were reopened with `view_image`; no material P0/P1/P2 fidelity mismatch remained. `final result: passed`.
