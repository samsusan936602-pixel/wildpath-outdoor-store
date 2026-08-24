# WILDPATH Commerce Truthfulness P0-C Design

## Objective

Remove or clearly bound every visible claim that could make a visitor believe the static WILDPATH demo has verified fulfillment, returns, warranty, payment, account, email, privacy-tooling, or order capabilities.

## Truth Rules

- Keep only statements proved by the current code or catalog.
- Remove payment-brand badges, fulfillment thresholds, return windows, warranty routing, order tracking, account/email signup, country-market, and unsupported company-program links.
- Preserve the accepted WILDPATH visual system while replacing the home trust strip with factual demo capabilities.
- Replace formal-looking policies with a plainly titled demo notice covering local cart storage, catalog provenance, category pricing, absent transaction capabilities, and launch prerequisites.
- Do not present legal advice or merchant policies; do not invent a company identity, contact channel, privacy workflow, shipping plan, or payment provider.

## Surfaces

- `app/page.tsx`: truthful capability strip, no newsletter form, no payment badges, no unsupported footer links or country selector.
- `components/site-header.tsx`: remove the nonfunctional user/email entry.
- `components/cookie-banner.tsx`: if retained, describe local browser storage only; do not imply analytics or consent tooling that does not exist.
- `app/policies/page.tsx`: render demo storefront notices instead of launch-ready policies.
- `app/globals.css`: adapt existing sections without introducing a new visual direction.

## Verification

- A failing source audit first proves unsupported claims are currently visible.
- Automated tests prevent the banned claims and require the key demo disclosures.
- Existing storefront/scrape tests, sample validation, lint, build, and expected full-catalog failure remain unchanged.
- Current-run desktop and mobile browser screenshots verify the home/footer and notices page; console must remain clean.

## Boundary

This milestone does not create real policies or commerce. WILDPATH remains a static catalog with a local demo cart and no Shopify/payment backend.
