# WILDPATH Collection Page Design QA

- Source visual truth: `C:\Users\app\.codex\generated_images\019f4f45-0559-7471-97a9-41f247b7c40a\exec-09e4f043-f26c-413a-921b-d9c8688ab2ed.png`
- Implementation route: `http://127.0.0.1:3100/collections/` from the production static export
- Desktop implementation screenshot: `C:\Users\app\AppData\Local\Temp\wildpath-qa\collections-after-desktop.png`
- Mobile implementation screenshot: `C:\Users\app\AppData\Local\Temp\wildpath-qa\collections-after-mobile.png`
- Filtered-state screenshot: `C:\Users\app\AppData\Local\Temp\wildpath-qa\collections-filtered-desktop.png`
- Empty/focus-state screenshot: `C:\Users\app\AppData\Local\Temp\wildpath-qa\collections-empty-desktop.png`
- Viewports: 1440 × 1024 desktop and 390 × 844 mobile
- States: default catalog, filtered results, empty results, keyboard focus, URL reload, Back, and Forward

## Full-view comparison evidence

The source and final implementation screenshots were opened in the same comparison input at matching desktop dimensions, followed by the mobile implementation and interaction-state captures. The implementation retains the selected editorial command-bar direction, warm paper background, dark green brand chrome, restrained gold accents, compact category navigation, clear result summary, and four-column desktop product rhythm.

The source contains fictional product imagery, categories, prices, a `2 Person` attribute, and a Filters button without a defined real behavior. The implementation intentionally uses the real 162-product catalog, its seven real categories, real catalog prices and images, and only implemented controls. Those are truthful product constraints rather than design mismatches.

## Focused region comparison evidence

- Command bar: search, brand, min/max price, and sort remain grouped in one bordered editorial surface on desktop. On mobile, search and price remain full width while brand and sort share a compact row.
- Category navigation: desktop remains a single scan line; mobile uses a horizontal, touch-sized scroller rather than wrapping into a tall block.
- Product grid: four columns at 1440 px, two columns through the tablet breakpoint, and one full-width card at 390 px.
- Result and empty states: item count, active-filter count, clear action, empty message, and recovery action remain visible and aligned.
- Keyboard focus: the focused search field has a visible gold focus ring; buttons, links, inputs, and selects retain a consistent focus-visible outline.
- Product imagery: locally hosted catalog images load without broken assets; crop and scale are consistent across the grid.

## Required fidelity surfaces

- Fonts and typography: existing WILDPATH serif/sans hierarchy is preserved; heading, command-bar labels, tabs, result count, and card copy remain readable without unintended truncation in the inspected viewports.
- Spacing and layout rhythm: command bar, tabs, result divider, and grid maintain the source hierarchy. Mobile control height fell from 255 px to 197 px, moving results to y=539 and the first product to y=590.
- Colors and visual tokens: warm paper, charcoal, forest green, and restrained gold accents match the accepted WILDPATH direction with visible state contrast.
- Image quality and asset fidelity: real local catalog images are used. No mock products, CSS art, placeholder imagery, remote hotlinks, or invented image-review claims were introduced.
- Copy and content: collection intro, filter labels, result counts, empty-state guidance, and clear actions are coherent and catalog-backed.
- Icons and affordances: Lucide icons remain consistent; all visible controls tested as interactive controls.

## Primary interactions tested

- Search across the catalog and restore search state after reload.
- Category selection and real category count (`Camp Kitchen`: 23 items).
- Brand selection.
- Minimum and maximum price filtering.
- Featured, price, and rating sort selection.
- Clear filters and clear-all recovery.
- Empty results.
- URL serialization.
- Browser Back and Forward restoration between category changes.
- Keyboard focus visibility.
- Desktop and mobile horizontal overflow.
- Desktop four-column and mobile one-column grid behavior.
- Local image loading.
- Browser console and page errors.

## Comparison history

### Initial evidence

- [P1] Search, select, and price inputs had no visible keyboard focus indicator.
- [P1] Filter changes used `history.replaceState`, so Back could not restore the previous category.
- [P1] Mobile controls and wrapped category tabs pushed the result summary to y=854 and the first product to y=913, below the 844 px viewport.
- [P1] Desktop rendered five narrow product columns while the accepted visual direction used four.

### First fix iteration

- Added a tested history policy: discrete category, brand, and sort changes push history; typed search and price edits replace the current entry.
- Added visible focus styling for links, buttons, inputs, selects, search, and price groups.
- Changed the collection desktop grid to four columns and increased the collection image region to a near-square editorial crop.
- Compacted the mobile intro, command bar, and category navigation.
- Post-fix browser evidence confirmed history restoration, visible focus, no horizontal overflow, and results/products in the first mobile viewport.

### Second fix iteration

- [P1] Visual comparison found the collection-specific four-column selector overriding the generic mobile breakpoint, producing four narrow product slivers.
- Added collection-specific tablet and mobile grid overrides and placed brand/sort on one mobile row.
- Disabled automatic prefetch for the large static catalog link set and header links, preventing generic static hosts from issuing unsupported Next RSC prefetch requests while preserving normal navigation.
- Post-fix evidence: desktop grid columns = 4; mobile grid columns = 1; mobile command bar height = 197 px; result summary y=539; first product y=590; no browser console errors.

## Findings

No actionable P0, P1, or P2 findings remain in the inspected collection-page states.

## Follow-up polish

- [P3] The desktop mock uses a wider content frame and condensed display type. The implementation intentionally retains the established WILDPATH container and typography system for consistency with the rest of the current site.

## Verification

- Playwright collection QA: 3/3 passed.
- Storefront tests: 6/6 passed.
- Scrape/catalog tests: 21/21 passed.
- Sample catalog validation: passed for 162 products.
- Lint: passed.
- Production build: passed; 169 static pages generated.
- Full catalog validation remains outside this P0-A milestone and truthfully fails on catalog minimums and incomplete human image review; its rules were not weakened.

final result: passed
