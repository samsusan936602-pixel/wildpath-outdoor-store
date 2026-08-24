# WILDPATH Product Image Presentation B QA

Date: 2026-07-13

## Scope and boundary

The approved B direction was implemented across the shared home/Collections `ProductCard` and the product-detail image stage. WILDPATH remains a static catalog with reviewed local images and a browser-local cart. No Shopify or real transaction system was added.

No catalog record, image-review record, source-audit record, curation record, or file under `public/images/products/` was intentionally changed in this phase.

## TDD checkpoints

- Task 1 RED: `lib/product-image-presentation.ts` was absent. GREEN: 3/3 density-helper tests and then-current 32/32 storefront tests.
- Task 2 RED: the shared card lacked `getProductImageDensity`, density classes, and non-destructive framing. GREEN: 4/4 focused tests, 33/33 storefront tests, and lint. The source contract was corrected to follow the real `Home -> HomeProductShowcase -> ProductCard` chain.
- Task 3 RED: card, main gallery, and thumbnail backgrounds did not share one stage selector. GREEN: 4/4 gallery-focused tests, 34/34 storefront tests, and lint.
- Visual repair RED: same-state screenshot comparison showed that 28px padding plus 82/92% maximum dimensions made real subjects too small. A new failing contract required 14–20px responsive padding and 92/100% density limits. GREEN: focused source test and production rebuild passed before recapture.

## Production static-export method

The latest `out/` was rebuilt and served through Python HTTP server on `127.0.0.1:3101`. Playwright CLI controlled a real Chromium session; no development-server evidence was used.

Evidence:

- `output/playwright/product-image-presentation-b/01-collections-reference.png`
- `output/playwright/product-image-presentation-b/02-collections-after-desktop.png`
- `output/playwright/product-image-presentation-b/03-home-desktop.png`
- `output/playwright/product-image-presentation-b/04-collections-mobile.png`
- `output/playwright/product-image-presentation-b/05-multi-detail-desktop.png`
- `output/playwright/product-image-presentation-b/06-one-detail-desktop.png`

The supplied reference and latest Collections render were opened together with `view_image`. The first implementation capture was rejected because subjects were undersized; the final accepted capture uses the repaired scale.

## Browser evidence

### Collections desktop

- 1845px viewport: `scrollWidth === clientWidth === 1845`.
- First five cards included four `airy` images and one `standard` image.
- Computed image values: `object-fit: contain`, `transform: none`.
- Final desktop card padding: 20px at the wide viewport.
- Tight cookware, long handled pans, square cookware, dark products, and products with built-in whitespace remained complete.
- Console: 0 errors, 0 warnings.

### Home desktop

- 1440×1024 viewport.
- Ten featured product cards used the shared ProductCard rule.
- All featured product images computed to `contain`.
- 0 broken loaded product images and no horizontal overflow.
- The existing local-storage notice was dismissed before the accepted screenshot so it did not obscure the comparison.

### Collections mobile

- 390×844 viewport with `scrollWidth === clientWidth === 390`.
- Product media measured 360×320 with 20px padding.
- Computed image values: `object-fit: contain`, `transform: none`.
- Card content and Add to kit remained reachable without horizontal clipping.

### Product details and cart

- Multi-image product: cookware Editorial A1 handle, two thumbnails.
- Pointer and keyboard activation each produced `aria-pressed="true"` on the selected thumbnail.
- Main image computed to `contain`, retained meaningful product alt text, had 0 broken images, and 1440/1440 width equality.
- Add to kit opened the dialog with focus on `Close shopping cart`; the cart retained product, variant, local image, unit price, quantity, subtotal, and the approved transaction-boundary wording.
- One-image Centrino product rendered 0 thumbnails, used `contain`, had 0 broken images, and 1440/1440 width equality.
- Console: 0 errors, 0 warnings.

### All 140 Collections images

Playwright incrementally scrolled the real mobile Collections page until every lazy image entered the viewport:

- total: 140
- loaded: 140
- unloaded: 0
- broken: 0
- object-fit values: `contain` only
- transform values: `none` only
- horizontal width: 390 / 390
- console: 0 errors, 0 warnings

## Frozen-scope hashes

Recorded before final browser verification:

- `data/products/catalog.json`: `1EFA9B4CF5E3F8248E17D66023BABDE0827C8394C828C10332D34CFEF3C9FCE3`
- `data/products/image-review.json`: `0849621D3971E7E527BEDC59E2AAC7F8E835DE2D99F457544CF2CE067C2DB033`
- reviewed product-image files: 421
- aggregate product-image SHA-256: `1B8373759BD3F048A6604A2A21FCACBDFD1B3136F325AEAC22823271A7307676`

The same hashes are required at the final checkpoint.

## Fidelity ledger

1. **Subject completeness:** reference showed cropped rims, handles, and cookware edges; final render keeps full subjects visible.
2. **Visual occupancy:** first pass was too small; final 92/100% density limits and 14–20px padding match the approved B balance more closely.
3. **Stage system:** home, Collections, main gallery, and thumbnails share `#eee9df`, while detail media keeps its larger editorial breathing room.
4. **Container rhythm:** card media dimensions remain stable; home and Collections retain existing grid/card anatomy and information order.
5. **Asset treatment:** reviewed local assets are reused unchanged, with `contain`, no scale transform, no replacement image, and no remote hotlink.
6. **Responsive behavior:** desktop and 390px mobile remain overflow-free; mobile card images are complete rather than edge-cropped.
7. **Copy and interaction:** no visible copy, card CTA, filter, product identity, gallery control, or cart boundary was redesigned.

Above-the-fold copy diff: no product-card or product-detail copy was added, removed, renamed, or reordered by this image-presentation phase.

Accessibility evidence is limited to semantics, meaningful main alt, named thumbnail buttons, selected state, keyboard activation, focus movement, target visibility, and responsive overflow spot checks. This report does not claim full WCAG conformance.

Final visual result: passed after one material scale repair; no remaining fixable P0/P1/P2 image-presentation mismatch was observed in the accepted screenshots.
