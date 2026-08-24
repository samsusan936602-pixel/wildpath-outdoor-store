# WILDPATH Product Detail Editorial A1 Handoff

Date: 2026-07-12  
Project: `D:\codex-project\web6`  
Branch: `codex/wildpath-static-store`

## Purpose

Continue the approved WILDPATH product-detail Editorial A1 implementation in a fresh Codex conversation. The design and implementation plan are approved. Do not restart brainstorming, redesign the home page, or broaden the work into Shopify or a real transaction system.

## Mandatory Skills

Before any implementation action, use:

- `@superpowers`
- `@product-design`
- Superpowers `executing-plans` for inline execution, or `subagent-driven-development` only if the user explicitly selects subagents
- Superpowers `test-driven-development`
- the relevant frontend implementation skill
- Playwright for production-browser acceptance
- verification-before-completion / the relevant verification skill

Use `@shopify` only if the user explicitly expands the work to Shopify or real transaction architecture. That expansion is not approved in this phase.

## Read First

Read these files completely before touching code:

1. `WILDPATH-HANDOFF-2026-07-12.md`
2. `WILDPATH-PRODUCT-DETAIL-A1-HANDOFF-2026-07-12.md`
3. `docs/superpowers/specs/2026-07-12-wildpath-product-detail-editorial-a1-design.md`
4. `docs/superpowers/plans/2026-07-12-wildpath-product-detail-editorial-a1.md`
5. `design-handoff-baseline-2026-07-12-qa.md`
6. `design-product-detail-editorial-a1-spec-qa.md`
7. `design-product-detail-editorial-a1-plan-qa.md`
8. `package.json`

Also consult the earlier QA documents listed by the main handoff when needed.

## Git and Workspace Safety

The workspace contains extensive tracked and untracked user work. Preserve all of it.

At the start, run only:

```powershell
git status --short
git branch --show-current
```

Forbidden unless the user explicitly requests it:

- `git reset --hard`
- `git checkout -- .`
- `git clean`
- using `git restore` to overwrite user files
- deleting unrelated files
- forcing a branch switch
- creating a worktree
- staging, committing, pushing, or creating a PR

Do not treat pre-existing modified or untracked files as disposable. Before each implementation task, compare the intended file scope with the current status and preserve overlapping user work.

## Current Product Boundary

WILDPATH is a high-fidelity static outdoor catalog:

- Next.js 16.2.10
- React 19.2.7
- TypeScript 5.7.2
- Tailwind CSS 4.1.11
- local JSON catalog
- local approved product images
- 140 static product-detail pages
- localStorage demo cart

It is not a real transaction system. It has no Shopify connection, checkout, payment, inventory, orders, tax, shipping, returns, accounts, fulfillment, reviews, CMS, or analytics backend.

The UI should feel like a finished independent storefront, but it must not imply unsupported transaction capabilities.

## Approved Design Decisions

The approved direction is Editorial A1.

- Product-detail route only.
- Home page, Collections, shared product cards, featured products, catalog records, and approved image files are frozen.
- Desktop uses a balanced two-column editorial layout.
- Images use a warm neutral stage, stable internal padding, and non-destructive contain framing.
- A thumbnail rail appears only for at least two distinct valid local images.
- Mobile order is summary first: brand/category, title, summary, price, gallery, add-to-kit, specifications, Product information.
- Missing shopper data is omitted, not displayed as Default, unavailable SKU, unrated, demo, pending, or waiting-for-data filler.
- Raw Dataset, Marketplace, Source item ID, Node, and similar audit data must not dominate the shopper experience.
- Product information at the bottom may retain valid original-product and provenance links.
- Cart behavior remains local.
- The cart should say `Online checkout is not available` and `This site does not process payments or create orders.`
- Do not invent availability, shipping, returns, payment, warranty, ratings, or merchant claims.

## Implementation Plan

Execute:

`docs/superpowers/plans/2026-07-12-wildpath-product-detail-editorial-a1.md`

The plan has five TDD tasks:

1. Pure product-detail presentation rules.
2. Accessible product gallery.
3. Purchase-panel and cart-boundary cleanup.
4. A1 page composition and responsive styling.
5. Production-browser and final QA.

Follow tasks in order. For every task:

1. Write the specified failing test.
2. Run it and capture the expected RED result.
3. Implement the minimum behavior.
4. Run focused and proportional regression checks.
5. Run `git diff --check` and inspect scoped status.
6. Do not commit.

## Fresh Baseline at Handoff

The latest fresh pre-implementation baseline passed:

- `npm run validate:catalog-image-reviews`: 140 products
- `npm run validate:catalog-sample-mode`: 140 products
- `npm run test:scrape`: 28/28
- `npm run test:storefront`: 19/19
- `npm run lint`: passed
- `npm run build`: passed
- static pages: 147
- `git diff --check`: passed with existing LF/CRLF warnings only

Production static-export browser evidence:

- homepage: 0 errors, 0 warnings, 0 broken loaded images
- Collections after real incremental mobile scroll: 140 loaded, 0 unloaded, 0 broken
- product detail desktop/mobile: no horizontal overflow, 0 console errors/warnings
- local add-to-kit and truthful disabled checkout worked

Do not use these historical results as completion evidence. Rerun relevant checks during implementation and the complete baseline at the end.

## Required Final Verification

Before claiming completion:

- run all commands in the plan
- build the production static export
- select real one-image and multi-image products
- verify desktop 1440×1024 and mobile 390×844
- verify pointer and keyboard gallery switching
- verify single-image reduction
- verify A1 mobile order
- verify local cart and approved checkout wording
- check focus, accessible names, selected state, target size, 200% zoom, heading order, and image alternatives
- check console errors/warnings
- check horizontal overflow
- incrementally load all 140 Collection images and confirm zero broken images
- prove this phase did not change frozen surfaces
- generate `design-product-detail-editorial-a1-qa.md`
- run `git diff --check` and `git status --short`
- do not stage or commit

## Existing Evidence

- `design-handoff-baseline-2026-07-12-qa.md`
- `design-product-detail-editorial-a1-spec-qa.md`
- `design-product-detail-editorial-a1-plan-qa.md`
- screenshots under `output/playwright/handoff-baseline-2026-07-12/`
- visual brainstorming artifacts under ignored `.superpowers/brainstorm/`

## Completion Standard

Continue until all five approved plan tasks are fully implemented and verified. Do not pause after editing code or after a passing build. Completion requires the independent QA report and fresh production-browser evidence.

Do not describe WILDPATH as a real online store. Do not broaden the scope.

