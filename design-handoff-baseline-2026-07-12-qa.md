# WILDPATH Handoff Baseline and Product-Image Presentation QA

Date: 2026-07-12

## Scope

- Re-ran the handoff automated baseline without changing storefront code or user-owned files.
- Audited the production static export in Chromium at 1440 x 1024 and 390 x 844.
- Inspected the home product section, full Collections catalog, one representative product detail page, and the mobile cart interaction.
- Evaluated the reported concern that product imagery feels visually forced into the storefront.

## Automated Baseline

- `npm run validate:catalog-image-reviews`: passed, 140 products.
- `npm run validate:catalog-sample-mode`: passed, 140 products.
- `npm run test:scrape`: passed, 28/28.
- `npm run test:storefront`: passed, 19/19.
- `npm run lint`: passed.
- `npm run build`: passed; 147 static pages generated.
- `git diff --check`: passed with existing LF/CRLF conversion warnings only.
- `git status --short`: preserved the pre-existing tracked and untracked work.

## Production Browser Evidence

Browser: Chromium controlled through Playwright CLI against `http://127.0.0.1:3101/`, served directly from `out/`.

Accepted screenshots:

- `output/playwright/handoff-baseline-2026-07-12/01-home-desktop.png`
- `output/playwright/handoff-baseline-2026-07-12/02-collections-desktop.png`
- `output/playwright/handoff-baseline-2026-07-12/03-collections-mobile.png`
- `output/playwright/handoff-baseline-2026-07-12/04-product-desktop.png`
- `output/playwright/handoff-baseline-2026-07-12/05-product-mobile.png`
- `output/playwright/handoff-baseline-2026-07-12/06-product-mobile-cart.png`

Checks:

- Home desktop: page identity correct, meaningful content rendered, 16/16 images loaded, 0 broken images, no horizontal overflow, 0 console errors, 0 warnings.
- Collections mobile after real incremental scrolling: 140/140 images loaded, 0 unloaded images, 0 broken images, `scrollWidth === clientWidth === 390`, 0 console errors, 0 warnings.
- Product desktop: 2/2 gallery images loaded, 0 broken images, `scrollWidth === clientWidth === 1440`, 0 console errors, 0 warnings.
- Product mobile: no horizontal overflow; product information and source-backed specification groups reflowed without clipping.
- Product mobile cart: `Add to kit` changed the header count from 0 to 1 and opened the truthful local-demo cart; checkout remained disabled.

The full-page Collections screenshots initially showed unloaded lazy-image regions because a screenshot alone does not scroll each product through the viewport. Those captures were not used as broken-image evidence. A separate incremental real-scroll pass loaded all 140 images before the final broken-image count was accepted.

## Product-Image Presentation Finding

Health: functional pass, visual-design issue confirmed.

The 140 retained main images are valid and load correctly, but image validity does not produce a coherent merchandising system. The current product cards place sources with very different subject scale and framing into one rigid image slot:

- some products are cropped tightly against one or more edges;
- some products occupy only a small portion of a large white field;
- dark full-frame products sit next to sparse white-background products;
- source backgrounds and subject density vary sharply from card to card;
- long catalog titles and identical card structure amplify the sense that assets were inserted mechanically.

The representative product-detail page shows the same issue at a larger scale: the main cookware image is enlarged into a dominant near-square block while the only thumbnail repeats the same source view. On mobile, the oversized gallery pushes the brand, title, price, and action well below the initial image area. The gallery has no meaningful alternate-view interaction in this inspected product.

This is primarily an image-presentation and product-detail hierarchy problem, not a failed image-review, missing-asset, console, responsive-overflow, or commerce-boundary problem.

## Accessibility Evidence and Limits

- Product images expose text alternatives in the inspected DOM.
- The cart opens as a dialog and moves focus to its close control in the inspected interaction.
- Native link, button, radio, term, and definition semantics are present in the inspected product flow.
- Screenshot and keyboard spot checks do not establish full WCAG conformance; screen-reader behavior, zoom resilience, contrast measurement, and complete keyboard traversal remain separate verification work.

## Commercial Boundary

WILDPATH remains a static catalog with local JSON data, local images, and a local demo cart. No Shopify store, checkout, payment, inventory, order, account, or fulfillment system was added or implied.

final result: automated baseline passed; production browser health passed; the reported product-image presentation problem is confirmed and should inform the next approved design phase.
