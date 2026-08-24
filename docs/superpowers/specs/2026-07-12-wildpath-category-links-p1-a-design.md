# WILDPATH Category Link Correction Design

Date: 2026-07-12

## Goal

Make every named product-category link in the site header and home-page footer open Collections with that category already selected.

## Approved Scope

- Correct the seven category links in the shared site header.
- Correct the seven category links in the home-page footer.
- Use the category query format already parsed by the Collections page.
- Preserve the current home-page design, layout, styling, imagery, animation, copy, product selection, and section order.

## Category Mapping

Each visible label maps to `/collections/?category=<URL-encoded category>`:

- New Arrivals
- Tents & Shelters
- Packs & Bags
- Camp Kitchen
- Lighting
- Coolers
- Hike & Explore

The visible label and query value must match an existing entry in `lib/catalog.ts` so that `CollectionBrowser` restores the selected state instead of falling back to `All Gear`.

## Implementation Boundary

- Reuse the current navigation and footer data structures.
- Do not add a new routing abstraction, curation module, fallback system, page, component, or dependency.
- Do not change Hero links, Journal links, cart behavior, search behavior, product data, or Shopify/commerce architecture.
- Preserve `prefetch={false}` where it is already used by the shared header.

## Expected Behavior

1. A user activates a named category link in the desktop header, mobile menu, or home footer.
2. The browser opens `/collections/` with the corresponding `category` query parameter.
3. Collections selects that category, updates its heading and item count, and shows only matching catalog products.
4. Reload, Back, and Forward retain the existing Collections URL-state behavior.

## Failure Handling

No new error UI is required. The existing Collections parser safely falls back to `All Gear` for invalid category values. Automated coverage must ensure the seven configured links use valid catalog category values.

## Verification

- Add or update a focused storefront contract test for all seven header and footer mappings.
- Run `npm run test:storefront`.
- Run `npm run lint` and `npm run build`.
- Run `git diff --check` and inspect `git status --short` without changing Git history.
- In production static export, verify at least one category link from the desktop header, mobile menu, and footer.
- Confirm the resulting URL, selected category, result count, console output, keyboard focus, desktop/mobile overflow, and visible product images.

## Explicit Non-Goals

- No home-page redesign or copy change.
- No change to the ten featured products.
- No new category landing pages.
- No SEO expansion, product-detail upgrade, Shopify integration, checkout, inventory, account, order, or payment work.
