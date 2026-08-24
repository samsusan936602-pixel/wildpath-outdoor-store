# WILDPATH Product Detail Editorial A1 Design

Date: 2026-07-12

## Goal

Upgrade the product-detail experience so it feels like a finished outdoor independent storefront while preserving the current truthful, non-transactional system boundary.

The approved direction is **A1: balanced editorial, summary first on mobile**. The design resolves the current mechanical image placement, weak gallery behavior, mobile information order, and data-oriented content hierarchy without changing the home page, Collections, shared product cards, featured products, or approved product images.

## Approved Scope

- Upgrade `/products/[handle]/` only.
- Add a coherent product-image stage and truthful gallery interaction.
- Reorder mobile content so the shopper summary and price appear before the gallery.
- Improve the desktop product hierarchy with a balanced two-column editorial layout.
- Replace data-pipeline language in the primary experience with shopper-facing content.
- Group available specifications into readable sections.
- Preserve the local demo cart and truthful non-transactional boundary without repeatedly calling the site a demo in the primary product experience.
- Preserve all 140 approved catalog products and their currently reviewed local images.

## Explicit Non-Goals

- No home-page design, layout, copy, imagery, animation, section-order, or featured-product changes.
- No Collections layout or shared product-card changes.
- No product-image replacement, generative image editing, invented lifestyle imagery, or fabricated image-review result.
- No Shopify, Storefront API, checkout, payment, inventory, order, tax, shipping, returns, account, review, CMS, analytics, or fulfillment integration.
- No invented product claims, stock state, delivery promise, warranty, popularity, rating, or merchant policy.
- No catalog expansion or validator downgrade.

## Experience Principles

1. The page should feel like a complete branded storefront, not a catalog-data inspector.
2. Missing data should disappear cleanly instead of producing placeholders or waiting-for-data language.
3. Product imagery should share a stable visual stage without destructive cropping.
4. Shopper information should precede provenance and implementation detail.
5. The page must remain honest about the absence of online checkout without allowing that limitation to dominate the browsing experience.

## Desktop Layout

The desktop page uses a balanced two-column layout.

### Left column: image stage

- Place the active image inside a warm neutral stage consistent with the existing WILDPATH paper and forest palette.
- Use a stable aspect ratio, internal padding, and `object-fit: contain` so products with different source framing retain breathing room.
- Do not stretch, upscale beyond a visibly reasonable limit, or crop the subject to fill the frame.
- Display thumbnails below or beside the main image only when at least two distinct, valid local gallery items exist.
- Do not repeat the active image as a decorative thumbnail when there is only one valid image.

### Right column: shopper summary

Present content in this order:

1. Brand and WILDPATH category.
2. Shopper-facing product title.
3. Short use-oriented summary derived only from existing catalog content.
4. Price.
5. Real variant selection when multiple meaningful variants exist.
6. Local `Add to kit` action.
7. Compact key details.
8. Full specification groups.
9. Low-emphasis Product information and source links.

The purchase panel may remain visually available while the shopper reviews the upper specification area on sufficiently tall desktop viewports, but it must not obscure footer content or create a scroll trap.

## Mobile Layout

The approved A1 mobile order is:

1. Brand and category.
2. Shopper-facing title.
3. Short use-oriented summary.
4. Price.
5. Image stage and truthful gallery controls.
6. Local add-to-kit action.
7. Key details and grouped specifications.
8. Product information and source links.

The title, summary, and price must appear before the large image so the shopper can judge relevance without scrolling through an oversized gallery first. The add-to-kit control must remain easy to reach after the gallery; a compact sticky treatment is permitted only if it does not cover content, duplicate misleading purchase capability, or reduce keyboard and zoom usability.

## Product Image System

### Image selection

- Consume only current local catalog gallery items.
- Keep their reviewed source files unchanged.
- De-duplicate gallery entries that resolve to the same local path.
- Omit missing, invalid, or empty paths.
- Preserve truthful alternative text derived from the product and gallery data.

### Gallery states

- **One valid image:** show one image stage and no thumbnail rail.
- **Two or more valid images:** show the active image and a thumbnail control for every distinct item.
- **Image load failure:** keep the product name available and show a restrained error state; do not fabricate or remotely hotlink a replacement.
- **No valid image:** preserve a readable product page and report the catalog defect through verification. Do not manufacture a placeholder asset.

### Interaction

- Clicking a thumbnail changes the active image.
- Thumbnail buttons expose an accessible name and selected state.
- Keyboard users can reach and activate every thumbnail.
- Focus styling uses the established visible WILDPATH treatment.
- The gallery has no autoplay, timer, infinite loop, or swipe-only dependency.
- Changing the image must not unexpectedly move focus or scroll the page.

## Shopper-Facing Content Rules

### Title

- Display a concise shopper-facing title when a deterministic shortening rule can remove duplicated brand prefixes or source noise without changing product identity.
- Preserve the original catalog name for source information, cart identity, and image alternative text where required.
- Do not use generative rewriting or invent missing product meaning.

### Summary

- Derive the short summary only from the existing short description, category, and verified specification data.
- Prefer a clear existing sentence over synthetic marketing copy.
- Do not claim performance, durability, suitability, safety, warranty, inventory, shipping, or availability unless the catalog explicitly provides support and the approved commercial boundary permits it.
- Hide the summary when no suitable truthful text exists.

### Missing values

The shopper-facing page must not display:

- `SKU unavailable from source`;
- `Default` as a visible choice when it is the only variant;
- empty specification groups;
- empty labels, null-like values, or pending-data language;
- `Not rated yet` or equivalent missing-review filler;
- wording that says the page is waiting for product data to be populated.

Missing optional values are omitted. Their absence must not leave unexplained gaps or broken separators.

## Variant and Purchase Presentation

- When exactly one meaningful purchasable variant exists, show its effective price and add-to-kit action without a radio group.
- When multiple meaningful variants exist, show an accessible selection control backed by the real variant IDs and effective prices.
- Preserve product-plus-variant cart identity and the current local-storage cart behavior.
- Do not display stock, delivery, payment, order, or checkout claims.
- The primary product surface should not repeatedly say `Demo catalog` or `Price set by WILDPATH category pricing`.
- The unavailable transaction boundary remains explicit in the cart. Use concise customer-facing wording such as `Online checkout is not available` with one supporting sentence. Do not use waiting-for-integration or waiting-for-data wording.

## Specifications and Product Information

### Shopper specifications

Group only available, meaningful fields under readable headings such as:

- Material;
- Dimensions;
- Product details.

Rules:

- Omit an empty group.
- Keep terms and values semantically paired.
- Preserve source units; do not silently convert or reinterpret values.
- Do not expose raw category paths as primary specifications.

### Product information

Place provenance at the bottom in a low-emphasis Product information section.

- Keep the original product link when valid.
- Keep the catalog provenance link when valid.
- Do not lead with Marketplace, Country, Source item ID, Product type, or raw Node data.
- Raw audit fields may remain in the catalog and tests without appearing in the primary shopper experience.
- `/policies/` remains the detailed explanation of the static, non-transactional storefront boundary.

## Component and Data Boundaries

### Product gallery component

Responsibilities:

- accept normalized local gallery items;
- manage active-image state;
- render the single-image and multi-image states;
- expose keyboard-operable thumbnail controls and selected state;
- preserve stable dimensions during image switching;
- render the restrained image-error state.

It must not own product pricing, variants, cart state, specification formatting, or source links.

### Purchase panel

Responsibilities:

- display effective price;
- hide the single default-variant control;
- render real multi-variant selection when present;
- add the selected real merchandise identity to the existing local cart;
- preserve truthful non-transactional language.

It must not create inventory, checkout, payment, shipping, or order state.

### Product-detail composition

Responsibilities:

- assemble the desktop and A1 mobile content order;
- render shopper summary, gallery, purchase panel, specifications, and Product information;
- preserve the existing header and site-level behavior.

### Pure presentation helpers

Use testable pure functions for:

- distinct valid gallery items;
- visible specification groups;
- single-versus-multiple variant presentation;
- deterministic removal of duplicated brand/source title noise when safe;
- omission of empty shopper-facing fields.

The helpers must not mutate catalog data.

## Accessibility

- Preserve one clear `h1` for the product title and a logical heading hierarchy below it.
- Keep meaningful image alternative text.
- Use real buttons for thumbnails and cart actions.
- Expose the active thumbnail through `aria-current`, `aria-pressed`, or an equivalently clear state.
- Maintain visible focus indicators.
- Ensure interactive targets are large enough for mobile use.
- Keep the DOM reading order aligned with the approved A1 mobile sequence.
- Do not use color alone to identify the selected image or variant.
- Avoid content-covering sticky UI at 200% zoom and narrow viewports.
- Announce material cart changes through the existing live-region behavior.

This design requires accessibility testing but does not claim complete WCAG conformance from automated checks alone.

## Error Handling

- Invalid gallery entries are filtered without mutating the product record.
- A failed image renders a readable, restrained state and remains detectable by browser QA.
- Missing optional specifications, SKU, review, rating, or description content are omitted.
- A product with no meaningful multi-variant choice remains addable through its real existing variant identity.
- Invalid source URLs are not rendered as links.
- No error path may suggest that checkout, inventory, payment, shipping, or orders are available.

## TDD Strategy

Write failing tests before implementation for:

1. one valid image produces no thumbnail rail;
2. multiple distinct images produce selectable gallery controls;
3. duplicate and invalid gallery paths are filtered;
4. a single default variant produces no visible choice control;
5. multiple real variants retain real IDs and effective prices;
6. missing SKU, rating, review, description, and empty specification groups produce no filler copy;
7. consumer content appears before Product information;
8. shopper surfaces do not contain waiting-for-data or unsupported commerce language;
9. add-to-kit preserves the existing real product and variant cart identity;
10. home and Collections source surfaces remain outside the changed contract.

## Production Verification

After implementation, run:

- focused RED/GREEN tests;
- `npm run test:storefront`;
- `npm run test:scrape`;
- `npm run validate:catalog-image-reviews`;
- `npm run validate:catalog-sample-mode`;
- `npm run lint`;
- `npm run build`;
- `git diff --check`;
- `git status --short`.

Browser verification must use the real production static export, not the development server.

Required browser evidence:

- a representative one-image product;
- a representative multi-image product;
- desktop at 1440 x 1024;
- mobile at 390 x 844;
- gallery switching by pointer and keyboard;
- single-variant omission and any available multi-variant behavior;
- local add-to-kit and truthful cart boundary;
- no horizontal overflow;
- no broken loaded images in the inspected routes;
- no relevant console errors or warnings;
- visible focus and logical focus order;
- heading, alternative-text, selected-state, target-size, and zoom-risk checks;
- confirmation that home, Collections, shared product cards, images, and featured products did not change.

The phase must produce its own Markdown QA report with accepted desktop and mobile screenshots. The report must continue to describe WILDPATH as a static catalog with a local cart and no real online transaction system.

## Acceptance Criteria

The phase is complete when:

- product-detail imagery has a consistent editorial stage without destructive fill cropping;
- single-image and multi-image products have truthful, accessible gallery behavior;
- mobile follows the approved summary-first A1 order;
- no shopper-facing missing-data or waiting-for-data filler appears on product detail pages;
- raw source fields no longer dominate the shopper experience;
- local cart behavior and commercial truthfulness remain intact;
- home, Collections, shared cards, featured products, catalog records, and approved image files remain unchanged;
- automated, production browser, responsive, accessibility, console, image, and build checks pass or any remaining limitation is explicitly reported.
