# WILDPATH Remove Brand Filter Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Remove the Collections brand filter from state, URLs, filtering logic, UI, and responsive layout while preserving brand labels and text search.

**Architecture:** First narrow the pure collection-state contract and prove legacy brand parameters are ignored. Then remove the component control and reflow the remaining three controls. Verify the latest production static export in Chromium.

**Tech Stack:** Next.js 16.2.10, React 19.2.7, TypeScript 5.7.2, existing CSS/Tailwind 4.1.11, Node test runner, Playwright CLI.

## Constraints

- Preserve all existing tracked/untracked work.
- No reset, restore, clean, worktree, stage, commit, push, or PR.
- Do not modify product data, approved images, product cards, product details, or cart behavior.

### Task 1: Remove brand from the pure collection contract

**Files:**
- Modify: `lib/collection-filters.test.ts`
- Modify: `lib/collection-filters.ts`

- [ ] Write failing tests whose expected `CollectionState` omits brand, whose legacy `brand` URL is ignored, whose serializer emits no brand, whose filter result is not brand-restricted, and whose history-mode contract has no brand key.
- [ ] Run `node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --experimental-strip-types --test lib/collection-filters.test.ts`; expect type/runtime failures from the existing brand contract.
- [ ] Delete brand from the type, default state, parser, serializer, active count, predicate, and history behavior.
- [ ] Run the focused test and `npm run test:storefront`; expect all pass.
- [ ] Run `git diff --check -- lib/collection-filters.ts lib/collection-filters.test.ts`.

### Task 2: Remove the control and reflow Collections

**Files:**
- Modify: `components/collection-browser.tsx`
- Modify: `app/globals.css`
- Modify: `lib/collection-filters.test.ts`

- [ ] Add a failing source contract requiring no `Filter by brand`, no `brands` computation, and exactly the remaining search/price/sort source labels.
- [ ] Run the focused source test; expect failure while the brand select remains.
- [ ] Remove the brand memo, normalization, and select. Keep category normalization and other controls unchanged.
- [ ] Change desktop `.collection-controls` to three columns: `minmax(240px,1.25fr) minmax(210px,.9fr) minmax(160px,.7fr)`.
- [ ] Update mobile grid placement so search spans both columns, price spans both columns, and sort occupies a full-width final row without nth-child rules for the removed select.
- [ ] Run focused tests, storefront tests, lint, and scoped `git diff --check`.

### Task 3: Production browser and final verification

**Files:**
- Update: `design-product-image-presentation-b-qa.md` only if a relevant regression is found; otherwise create no new report.
- Create evidence: `output/playwright/remove-brand-filter/`.

- [ ] Build the production static export and serve the latest `out/`.
- [ ] At 1440×1024 and 390×844 confirm only search, price, and sort remain; no empty column or overflow.
- [ ] Navigate to `/collections/?brand=Amazon%20Basics`; confirm brand is ignored and removed from the current URL after hydration.
- [ ] Verify search, category, price, sort, Back/Forward, empty state, and Add to kit.
- [ ] Confirm console 0 errors/warnings and no broken loaded images.
- [ ] Incrementally scroll all 140 images: require 140 loaded, 0 unloaded, 0 broken.
- [ ] Run `npm run validate:catalog-image-reviews`, `npm run validate:catalog-sample-mode`, `npm run test:scrape`, `npm run test:storefront`, `npm run lint`, `npm run build`, `git diff --check`, and `git status --short`.

