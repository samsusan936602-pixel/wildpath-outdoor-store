# ORSC MAKEYON Storefront QA

Date: 2026-07-13  
Production static export: `out/`  
Acceptance URL: `http://127.0.0.1:3102/`

## Result

PASS. The accepted ORSC MAKEYON footer, English customer-copy boundary, policy destinations, verified-only variant behavior, and existing local kit flow passed automated and rendered acceptance.

## Automated Verification

- `npm run validate:customer-copy`: PASS for 140 products.
- `npm test`: PASS, 59 storefront tests and 28 scrape/data tests.
- `npm run lint`: PASS, zero errors and warnings.
- `npm run build`: PASS, 154 production static pages.
- `git diff --check`: PASS. Git reported only existing Windows line-ending notices.

## Protected Data

- `data/products/catalog.json`: `1EFA9B4CF5E3F8248E17D66023BABDE0827C8394C828C10332D34CFEF3C9FCE3` before and after.
- `data/products/image-review.json`: `0849621D3971E7E527BEDC59E2AAC7F8E835DE2D99F457544CF2CE067C2DB033` before and after.
- Product image manifest: exact before/after match.
- No product catalog JSON, curation JSON, or approved product image was changed.

## Playwright Environment

- Browser plugin: not available in this session.
- Playwright CLI: used as explicitly required.
- Bundled Chromium installation completed, but its headless process exited during launch on this Windows host.
- Fallback: Playwright CLI with isolated Microsoft Edge channel and a temporary profile; no user browser profile or login state was used.
- Desktop viewport: 1440×1024.
- Mobile viewport: 390×844.

## Rendered Checks

| Check | Result | Evidence |
| --- | --- | --- |
| Page identity | PASS | `ORSC MAKEYON Outdoor Gear`; footer wordmark `ORSC MAKEYON` |
| Non-blank page / framework overlay | PASS | Meaningful home, product, policy, and cart DOM rendered |
| Console health | PASS | Zero error/warning messages in final acceptance run |
| Desktop overflow | PASS | `scrollWidth === clientWidth === 1440` |
| Mobile overflow | PASS | `scrollWidth === clientWidth === 390` |
| Policy navigation | PASS | Seven unique footer links; every destination returned 200 and the expected H1 |
| Static-host navigation | PASS | Privacy Choices performed a full document navigation to `/policies/privacy/` with zero console errors |
| Payment presentation | PASS | Five local marks under neutral `Payment networks` label |
| Newsletter boundary | PASS | Both visible newsletter controls disabled; no success state |
| Product copy | PASS | Representative title English-only; no Amazon, Solimo, WILDPATH, or CJK output |
| Current product variants | PASS | Representative product had one verified variant and rendered zero selectors |
| Variant fixtures | PASS | Unit tests cover button/select threshold, exact combinations, invalid values, price/summary mapping |
| Local kit | PASS | Add to kit opened dialog with one line; product image/title/price retained |
| Checkout boundary | PASS | Checkout visible and natively disabled |
| Touch target | PASS | Mobile Privacy Choices control measured 48px high |

## Policy Destinations

- Privacy → `Privacy Policy` — 200
- Terms → `Terms of Use and Sale` — 200
- Shipping → `Shipping Policy` — 200
- Returns & Refunds → `Returns and Refunds` — 200
- Customer Service → `Customer Service` — 200
- Accessibility → `Accessibility` — 200
- Product Information → `Product Information` — 200

## Evidence

- `output/playwright/orsc-makeyon-storefront/02-home-desktop-clean.png`
- `output/playwright/orsc-makeyon-storefront/03-product-cart-desktop.png`
- `output/playwright/orsc-makeyon-storefront/05-footer-mobile-full.png`
- `output/playwright/orsc-makeyon-storefront/06-returns-policy-desktop.png`

## Commerce Boundary

No Shopify, payment processing, order creation, inventory, tax, fulfillment, account, email, analytics, advertising, or privacy-request backend was added. Payment marks remain visual-only. Checkout and newsletter remain non-operational presentation controls. No stage, commit, push, pull request, branch switch, reset, restore, clean, or worktree operation was performed.
