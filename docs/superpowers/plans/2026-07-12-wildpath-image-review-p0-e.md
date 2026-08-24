# WILDPATH Image Review P0-E Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give every retained catalog main image a genuine four-criterion human review, replacing or excluding failures until strict catalog image validation passes.

**Architecture:** Treat `data/products/catalog.json` as the review queue and `data/products/image-review.json` as an append-only audit log keyed by product ID and current main-image path. Review locally hosted images category by category, preserve failed decisions, and use curation exclusions plus normalization only when no compliant replacement exists.

**Tech Stack:** Local JSON catalog, Node validation scripts, Codex image viewer, Sharp-backed localized assets.

## Global Constraints

- Review only images actually opened in this run.
- Record all four booleans: watermark-free, subject complete, background clean, and product match.
- Never bulk-mark approval, invent an image decision, or delete a failed review to make validation green.
- Preserve all existing tracked/untracked work; do not stage, commit, push, switch branches, or create a worktree.
- Do not change product quantities except to exclude a demonstrably mismatched product that has no compliant replacement.
- Do not connect Shopify or change storefront features.

---

### Task 1: Establish the review queue and contract

**Files:**
- Modify: `data/products/image-review.json`
- Test: `scripts/scrape/catalog-curation.test.mjs`

- [x] Recompute missing and failed reviews from the current normalized catalog.
- [x] Confirm the validator rejects missing, stale, incomplete, and failed reviews.
- [x] Preserve existing review records and their timestamps.

### Task 2: Review catalog images by category

**Files:**
- Modify: `data/products/image-review.json`
- Potentially modify: `data/products/abo-curation.json`
- Potentially modify: `data/products/icecat-curation.json`

- [x] Open every missing main image in Camp Kitchen and Coolers; record four decisions per image.
- [x] Open every missing main image in Hike & Explore and Lighting; record four decisions per image.
- [x] Open every missing main image in New Arrivals, Packs & Bags, and Tents & Shelters; record four decisions per image.
- [x] For a failure, preserve the failed review and either select a genuine localized replacement or exclude the product with a specific curation note.

### Task 3: Normalize and verify

**Files:**
- Modify: `data/products/catalog.json` only if curation exclusions or replacements require normalization.
- Create: `design-catalog-p0-e-qa.md`

- [x] Run `npm run validate:catalog-image-reviews` after each category batch.
- [x] Run `npm run test:scrape`, `npm run test:storefront`, `npm run validate:catalog-sample-mode`, and `npm run validate:catalog`.
- [x] Run `npm run lint`, `npm run build`, `git diff --check`, and `git status --short`.
- [x] Document reviewed IDs, failures, replacements/exclusions, final review counts, and any remaining validator failures.
