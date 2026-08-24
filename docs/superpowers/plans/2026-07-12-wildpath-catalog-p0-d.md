# WILDPATH Catalog P0-D Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Safely bring Camp Kitchen and Coolers to at least 25 truthful, relevant, locally imaged products and the deduplicated catalog to at least 175 products.

**Architecture:** Importers write reviewable payloads beneath `data/candidates/<source-id>/` and refuse to overwrite existing raw catalog files. Image localization can read the candidate tree, while a promotion command appends only explicitly selected, curated, image-reviewed local records into `data/raw`. Normalization remains the single catalog builder.

**Tech Stack:** Node.js ESM scripts and test runner, JSON data, Sharp, Next.js 16 static export.

## Global Constraints

- Preserve all existing tracked and untracked work; do not reset, restore, clean, stage, commit, push, switch branches, or create worktrees.
- Use only Amazon Berkeley Objects (CC BY 4.0) and Open Icecat.
- Keep `sku: ""` with `missingSku: true` where the source lacks SKU.
- Keep `priceSource: "wildpath-category-price-policy"`.
- Never invent products, identifiers, ratings, reviews, inventory, merchant prices, or image-review outcomes.
- Do not connect Shopify, install Shopify CLI, create checkout, or write remote data.

---

### Task 1: Non-destructive candidate paths

**Files:**
- Create: `scripts/scrape/candidate-paths.mjs`
- Create: `scripts/scrape/candidate-workflow.test.mjs`
- Modify: `scripts/scrape/import-abo.mjs`
- Modify: `scripts/scrape/import-icecat-index.mjs`
- Modify: `scripts/scrape/localize-images.mjs`

**Interfaces:**
- Produce `resolveImportOutputRoot({ root, sourceId, configuredRoot })` and `resolveImageInputRoot({ root, configuredRoot })`.
- Reject paths outside `data/candidates`; reject raw overwrite when `IMPORT_OUTPUT_ROOT` is absent and a target raw category exists.

- [ ] Write tests for safe roots, path escape rejection, and existing raw overwrite refusal.
- [ ] Run `node --test scripts/scrape/candidate-workflow.test.mjs` and record the expected missing-module failure.
- [ ] Implement the path helpers and wire both importers plus image localization.
- [ ] Re-run the focused test and `npm run test:scrape`.

### Task 2: Selective promotion

**Files:**
- Create: `scripts/scrape/promote-candidates.mjs`
- Modify: `scripts/scrape/candidate-workflow.test.mjs`
- Modify: `package.json`

**Interfaces:**
- Consume `PROMOTE_SOURCE_ID`, `PROMOTE_CATEGORY`, and `PROMOTE_PRODUCT_IDS`.
- Append selected records only after checking candidate admission, matching human image review, local images, duplicate IDs, and normalized titles.

- [ ] Add focused tests for append-only behavior and every rejection boundary.
- [ ] Run the focused test and record the expected missing-export failure.
- [ ] Implement the promotion API and CLI with atomic file replacement.
- [ ] Re-run focused and full scrape tests.

### Task 3: Curate and promote catalog additions

**Files:**
- Modify: `data/products/abo-curation.json`
- Modify: `data/products/icecat-curation.json`
- Modify: `data/products/image-review.json`
- Modify: `data/raw/amazon-berkeley-objects/*.json`
- Modify: `data/raw/open-icecat/*.json`
- Create: `data/candidates/**`
- Create: `public/images/products/coolers/**`
- Create: `public/images/products/camp-kitchen/**`

- [ ] Exclude the identified false-positive Coolers and preserve kettlebell exclusions.
- [ ] Import at least 30 Cooler and 10 Camp Kitchen candidates without touching raw files.
- [ ] Review metadata; localize only a shortlist.
- [ ] Open each main image and record only genuine manual decisions.
- [ ] Add admission fields only for reviewed, relevant candidates.
- [ ] Promote the minimum approved set needed for category and total thresholds.

### Task 4: Normalize, verify, and browser-QA

**Files:**
- Modify: `data/products/catalog.json`
- Create: `design-catalog-p0-d-qa.md`
- Create: `output/playwright/catalog-p0-d-*.png`

- [ ] Normalize and run sample validation after each promotion batch.
- [ ] Run storefront tests, scrape tests, sample/full catalog validation, lint, build, `git diff --check`, and `git status --short`.
- [ ] Inspect Coolers, Camp Kitchen, a new product detail, provenance, missing SKU, cart, overflow, local images, and console at 1440×1024 and 390×844.
- [ ] Open every screenshot at original resolution and document exact evidence plus remaining historical P0-E image reviews.
