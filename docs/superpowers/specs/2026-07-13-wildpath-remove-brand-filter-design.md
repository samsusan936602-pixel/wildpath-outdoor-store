# WILDPATH Remove Brand Filter Design

Date: 2026-07-13

## Goal

Remove the Collections brand filter completely while preserving product brand labels and all other catalog browsing behavior.

## Approved scope

- Remove the brand select control from Collections.
- Remove brand state from the collection-filter model.
- Stop parsing and serializing the `brand` URL parameter.
- Remove brand matching, active-filter counting, and history-mode behavior.
- Reflow the remaining search, price, and sort controls across desktop and mobile.

## Preserved behavior

- Product brand/vendor labels remain visible on product cards and product detail pages.
- Search may continue matching existing searchable product text, including brand names; this is text search, not a brand filter.
- Category tabs, price filtering, sorting, result counts, Back/Forward restoration, empty state, and local cart remain unchanged.
- Product catalog data and approved images remain unchanged.

## URL behavior

- New collection URLs never emit `brand`.
- A legacy `?brand=...` parameter is ignored rather than restored.
- Other valid parameters continue to parse and serialize normally.
- Unknown parameters remain outside the collection state contract.

## Component changes

### `lib/collection-filters.ts`

- Delete `brand` from `CollectionState` and default state.
- Delete brand parsing and serialization.
- Delete brand from active-filter counting and filtering predicates.
- Delete the `brand` history-mode branch.

### `components/collection-browser.tsx`

- Delete the derived brand list.
- Delete brand-state normalization.
- Delete the `Filter by brand` select.
- Keep the remaining controls in their current logical order: search, price range, sort.

### `app/globals.css`

- Adjust Collections control-grid columns for three remaining controls.
- Preserve mobile stacking, 44px targets, and 390px overflow safety.

## Error handling and accessibility

- Legacy brand URLs degrade safely by ignoring only the removed parameter.
- Search, price, and sort labels remain programmatically associated.
- Keyboard order follows the visible control order.
- Removing the select must not leave an empty grid column, unexplained gap, or stale accessible label.

## TDD strategy

Write failing tests before implementation for:

1. `CollectionState` no longer contains brand;
2. legacy brand URLs are ignored;
3. serialized URLs never contain brand;
4. filtering no longer restricts by brand;
5. active-filter counts and history modes exclude brand;
6. Collections source has no brand select or brand-list computation;
7. search, price, sort, category, history, empty state, and cart regressions still pass.

## Production verification

- Build the real static export.
- Inspect Collections at 1440×1024 and 390×844.
- Confirm only search, price, and sort remain in the control panel.
- Confirm `?brand=Amazon%20Basics` is ignored and does not reappear in the URL.
- Confirm search, category, price, sorting, Back/Forward, empty state, and Add to kit still work.
- Confirm no horizontal overflow, broken images, or console errors/warnings.
- Incrementally load all 140 Collection product images.
- Run storefront/scrape tests, catalog validations, lint, build, `git diff --check`, and `git status --short`.

## Acceptance criteria

- No brand-filter control, state, URL behavior, count, predicate, or history branch remains.
- Product brand labels and brand text search remain available.
- Remaining controls reflow cleanly on desktop and mobile.
- Existing collection browsing and local-cart behavior remain intact.
- No catalog data or approved image file changes.

