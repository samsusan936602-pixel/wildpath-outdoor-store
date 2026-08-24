# WILDPATH Catalog P0-D Engineering and Source QA

- Current-run date: July 12, 2026
- Result: passed with a product-owner-approved quantity exception on July 12, 2026. The accepted catalog contains 158 products; validator minimums remain unchanged and continue to report the original count targets.
- Safety: existing tracked/untracked work was preserved; no reset, restore, clean, stage, commit, push, branch switch, or worktree creation was performed.

## Completed engineering work

- Added a candidate-only import output boundary under `data/candidates/<source-id>`.
- Importers now refuse to overwrite an existing raw category unless `IMPORT_OUTPUT_ROOT` is explicitly configured.
- Image localization now supports `IMAGE_INPUT_ROOT`, defaulting to `data/raw` and permitting only configured roots within `data/candidates`.
- Added append-only candidate promotion with explicit product selection, duplicate ID/title rejection, local-image enforcement, catalog-admission enforcement, matching approved human-image-review enforcement, and truthful SKU/price/provenance checks.
- Added focused automated coverage for all of the above.

## RED / GREEN evidence

- RED 1: `candidate-workflow.test.mjs` failed 3/3 because `candidate-paths.mjs` did not exist.
- GREEN 1: focused candidate path tests passed 3/3; full scrape tests passed 24/24.
- RED 2: focused promotion tests failed 3/3 because `candidate-promotion.mjs` did not exist.
- GREEN 2: focused workflow tests passed 6/6.
- RED 3: after excluding the mismatched Eono Cooler, the legacy test failed because it still expected a failed image-review row for a product no longer in the catalog.
- GREEN 3: the test now proves that the mismatched product and six other known Cooler false positives stay excluded; full scrape tests passed 28/28.

## Existing Cooler corrections

Excluded during normalization:

- `abo-b07db67kh5`: medical insulin cooling bag.
- `abo-b07ttn59zw`: car trunk organizer.
- `abo-b07bjzwjvn`: school/office lunch bag.
- `abo-b07db667kt`: Eono metadata with an ALLCAMP-branded main image; no verified replacement.

Previously excluded and still excluded:

- `abo-b07d9k242b`
- `abo-b07nvh9hdd`
- `abo-b07nynwxbd`
- Camp Kitchen kettlebells `abo-b0731g364h` and `abo-b0731fzn5j`

## Approved-source candidate evidence

- Amazon Berkeley Objects remains approved under CC BY 4.0 with attribution to Amazon.com and the dataset builders.
- Open Icecat remains approved subject to its Fair Use, attribution/disclaimer, robots, and credential requirements.
- ABO candidate import inspected 10 valid listing shards and produced 30 Camp Kitchen candidates plus 7 Cooler candidates. All 7 Cooler records are already present in the existing raw catalog, so they do not provide promotable additions. Several Camp Kitchen candidates are duplicates, household cookware, a kettlebell, or a sump pump and are not admissible under the P0-D relevance rules.
- ABO listing shard 10 failed gzip validation (`Z_DATA_ERROR: incorrect header check`); the cached file was preserved and no raw file was overwritten.
- Open Icecat's currently configured approved vertical index ranked 0 Cooler and 0 Camp Kitchen candidate rows.
- No candidate was promoted, no admission approval was fabricated, and no image-review record was added.

## Accepted catalog and quantity decision

After truthful exclusions and normalization, the product owner confirmed that the resulting quantity is sufficient and that no further supplementation is required:

- Camp Kitchen: 23
- Coolers: 7
- Hike & Explore: 25
- Lighting: 25
- New Arrivals: 25
- Packs & Bags: 28
- Tents & Shelters: 25
- Total: 158

This is a milestone-level exception, not a validator downgrade: category and total minimums were not edited or bypassed. No weak candidates were admitted to satisfy the superseded count target.

There are 27 existing image-review rows for 158 products, leaving 131 products without image-review records. One retained historical review (`abo-b0865r5f7n`) correctly records a failed clean-background decision. These are P0-E facts; no bulk review was performed.

## Fresh verification

- `npm run test:storefront`: 18/18 passed.
- `npm run test:scrape`: 28/28 passed.
- `npm run validate:catalog-sample-mode`: passed for 158 products.
- `npm run validate:catalog`: expected failure; exact minimum failures are Camp Kitchen 23/25, Coolers 7/25, and catalog 158/175, plus 131 missing image reviews and the retained failed background review.
- `npm run lint`: passed.
- `npm run build`: passed; 165 static pages generated.
- `git diff --check`: passed with existing LF/CRLF conversion warnings only.

## Browser QA evidence

Real Chromium QA was performed against the production static export at 1440×1024 and 390×844.

- Desktop Coolers: `output/playwright/catalog-p0-d-coolers-desktop.png`
- Desktop Camp Kitchen: `output/playwright/catalog-p0-d-camp-kitchen-desktop.png`
- Desktop product detail: `output/playwright/catalog-p0-d-product-desktop.png`
- Desktop populated cart: `output/playwright/catalog-p0-d-cart-desktop.png`
- Mobile Coolers: `output/playwright/catalog-p0-d-coolers-mobile.png`
- Mobile Camp Kitchen: `output/playwright/catalog-p0-d-camp-kitchen-mobile.png`
- Mobile product detail: `output/playwright/catalog-p0-d-product-mobile.png`

Each final image was opened and visually inspected. Two initial mobile captures were rejected and recaptured because one contained the wrong route and one captured incomplete lazy-loaded content.

- Coolers rendered 7 truthful records; Camp Kitchen rendered 23.
- Desktop and mobile document `scrollWidth` equaled `clientWidth` (1440/1440 and 390/390).
- After full-page scrolling, both collections reported zero unloaded or broken images.
- Product detail exposed the local image, real source item ID, original product link, catalog provenance link, WILDPATH category-price disclosure, and `SKU unavailable from source`.
- `Add to kit` opened the cart with the correct product, default variant, `$33.95` effective price, quantity controls, subtotal, and disabled demo checkout boundary.
- Final desktop and mobile console checks: 0 errors, 0 warnings.

## Commerce boundary

WILDPATH remains a static demo catalog with a local-only cart. There is still no Shopify store, Storefront token, checkout, payment, inventory, order, or fulfillment backend.

final result: passed with an explicit product-owner quantity exception; standards and validator rules were not weakened.
