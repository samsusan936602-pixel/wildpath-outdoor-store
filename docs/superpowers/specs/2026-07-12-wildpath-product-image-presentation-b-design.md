# WILDPATH Product Image Presentation B Design

Date: 2026-07-12

## Goal

Unify product-image presentation across the home-page product cards, Collections product cards, and product-detail gallery without replacing, editing, or destructively cropping any reviewed product image.

The approved direction is **B: consistent visual occupancy**. Every surface uses a warm neutral stage and non-destructive `contain` framing. Product-card imagery uses deterministic density classes so source images with very different built-in whitespace feel similarly scaled.

## Evidence and problem

The supplied Collections screenshot shows adjacent products cropped at handles, lids, rims, and outer edges. The current shared product-card CSS uses `object-fit: cover` plus `transform: scale(1.16)`, forcing every source image to fill a fixed slot even when its composition is tight.

The product-detail Editorial A1 gallery already demonstrates the safer direction: a warm neutral stage, stable padding, and `contain` framing.

## Approved scope

- Home-page product cards rendered through the shared `ProductCard`.
- Collections product cards rendered through the shared `ProductCard`.
- Product-detail main gallery and thumbnail stage.
- Product-image-specific helper logic, source contracts, styles, and QA evidence.

## Non-goals

- No product-image replacement, editing, generation, remote hotlink, or new review result.
- No catalog JSON, curation, image-review, source-audit, or approved-image-file changes.
- No changes to product copy, pricing, filters, sorting, category navigation, cart identity, cart storage, or checkout boundary.
- No Shopify or real transaction architecture.
- No redesign of card information hierarchy or product-detail content hierarchy.

## Visual system

### Shared stage

- Use the existing WILDPATH warm neutral palette, border weight, and restrained radius.
- Keep stable card and gallery aspect ratios so loading and image switching do not move surrounding content.
- Use `object-fit: contain` for all product imagery.
- Remove product-card `object-fit: cover` and `transform: scale(1.16)`.
- Never crop a subject merely to make the card feel full.

### Product-card occupancy

- Keep an outer safe area of approximately 10% around the available media slot.
- Limit the typical visible subject to approximately 78–82% of the media slot.
- Assign one deterministic density class from intrinsic/source composition metadata:
  - `standard`: normal contain treatment for tightly framed source images;
  - `airy`: modestly larger contain treatment for images whose source canvas contains unusually large built-in whitespace.
- Density classification must be pure, predictable, and shared by home and Collections cards.
- Do not add per-product CSS selectors, manual handle lists, or mutable catalog flags.

### Product-detail gallery

- Preserve Editorial A1's larger, more relaxed stage.
- Align stage color, border, radius, and `contain` behavior with product cards.
- Main media keeps more breathing room than cards.
- Thumbnails use less padding than the main stage so alternate views remain identifiable.
- Single-image and multi-image behavior remains unchanged.

## Component boundaries

### Pure presentation helper

Add a testable helper that returns the image-density presentation class from existing immutable image dimensions/composition inputs. It must not mutate product or image records.

### Shared ProductCard

- Apply the density class to the existing media container or image.
- Preserve link semantics, alternative text, product identity, card content, and add-to-cart behavior.
- Home and Collections inherit the same rule automatically.

### ProductGallery

- Keep active-image state, error handling, accessible thumbnail names, and selected state unchanged.
- Only align image-stage presentation tokens and padding behavior.

## Responsive behavior

- Desktop card grids retain their current column counts and card heights unless a small media-height adjustment is required to prevent excessive empty space.
- Mobile cards retain one-column Collections behavior and the existing responsive product-detail order.
- No horizontal overflow at 390px.
- Image subjects remain complete at desktop, mobile, and 200% zoom.

## Error handling and accessibility

- A failed image remains detectable and does not receive a generated or remote replacement.
- Meaningful main-image alternative text is preserved.
- Named thumbnail buttons and `aria-pressed` remain unchanged.
- Image presentation must not create new focus targets or change reading order.
- Visual review does not by itself claim complete WCAG conformance.

## TDD strategy

Write failing tests before implementation for:

1. shared product-card sources no longer use `object-fit: cover` or `scale(1.16)`;
2. card imagery uses `contain` and a warm neutral stage;
3. the density classifier returns only deterministic `standard` or `airy` classes;
4. home and Collections continue to use the shared ProductCard;
5. product-detail gallery retains `contain`, accessible selection, and single-image reduction;
6. product/catalog/image files remain outside the changed contract.

## Production verification

Use the real production static export, not the development server.

- Inspect home product cards, Collections, one-image detail, and multi-image detail.
- Check desktop 1440×1024 and mobile 390×844.
- Compare the supplied crop-heavy reference screenshot with the same Collections viewport after implementation.
- Inspect at least five representative source densities: tight crop, built-in whitespace, long horizontal subject, tall subject, and dark/full-frame subject.
- Confirm no subject is destructively cropped, no card overflows, and product-card alignment remains coherent.
- Recheck mouse/keyboard gallery selection, focus, alternative text, selected state, cart behavior, console, and broken images.
- Incrementally scroll all 140 Collections product images: require 140 loaded, 0 unloaded, and 0 broken.
- Run catalog validations, scrape/storefront tests, lint, build, `git diff --check`, and `git status --short`.

## Acceptance criteria

- Home, Collections, and product-detail imagery form one coherent warm-neutral presentation system.
- Product-card subjects are fully visible and no longer forced into edge-to-edge crops.
- Visual occupancy is more consistent across differing source canvases without modifying image files.
- Existing card, gallery, filter, navigation, and local-cart behavior remains intact.
- Catalog data, approved image files, and review records remain unchanged.
- Production browser, responsive, console, overflow, broken-image, and automated checks pass or any limitation is reported explicitly.

