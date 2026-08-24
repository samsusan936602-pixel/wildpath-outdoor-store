# WILDPATH Commercial Truthfulness P0-C QA

- Current-run date: July 12, 2026
- Static export: `http://127.0.0.1:3100/`
- Notices route: `http://127.0.0.1:3100/policies/`
- Browser: Chromium controlled through Playwright CLI
- Viewports: 1440 x 1024 desktop and 390 x 844 mobile

## Accepted evidence

- Desktop storefront facts: `D:\codex-project\web6\output\playwright\truth-home-desktop-facts.png`
- Desktop email boundary: `D:\codex-project\web6\output\playwright\truth-home-desktop-email.png`
- Desktop footer: `D:\codex-project\web6\output\playwright\truth-home-desktop-footer.png`
- Desktop notices: `D:\codex-project\web6\output\playwright\truth-notices-desktop.png`
- Mobile storefront facts: `D:\codex-project\web6\output\playwright\truth-home-mobile-facts.png`
- Mobile email boundary: `D:\codex-project\web6\output\playwright\truth-home-mobile-email.png`
- Mobile footer: `D:\codex-project\web6\output\playwright\truth-home-mobile-footer.png`
- Mobile commerce boundary: `D:\codex-project\web6\output\playwright\truth-home-mobile-commerce-boundary.png`
- Mobile notices: `D:\codex-project\web6\output\playwright\truth-notices-mobile.png`

Each accepted file was opened at original resolution. An earlier mobile-footer capture was rejected because the local-storage notice covered the footer; it was recaptured after a normal `Dismiss` interaction.

## Audit steps

### 1. Header and task entry

Health: passed.

- The nonfunctional email/account-style icon is gone.
- Search, cart, navigation, and mobile menu remain.
- No visible account or subscription capability is implied.

### 2. Storefront fact strip

Health: passed.

- Unsupported free-shipping, return-window, warranty, and support promises are gone.
- Four visible cards now state facts supported by the current build: 162 sourced products, a local demo cart, category-policy pricing, and no live checkout.
- Desktop retains the established four-column rhythm; mobile reflows to a readable single column.

### 3. Email surface

Health: passed.

- The form and consent checkbox are gone.
- The section states `Email updates unavailable` and says the static demo does not collect email addresses or send marketing messages.
- The remaining action navigates to the notices page instead of pretending to subscribe.

### 4. Footer

Health: passed.

- Payment brands, secure-payment claim, country selector, order tracking, returns, sustainability, careers, affiliate program, and fake contact entry are gone.
- The footer states `Static demo storefront` and `No checkout, payments, accounts, or orders.`
- The footer links only to working catalog, journal, and demo-notice destinations.
- Browser text query found zero payment-brand labels.

### 5. Local-storage notice

Health: passed.

- The notice describes local browser storage rather than cookies or analytics consent.
- It explicitly says no checkout, account, email, or analytics service is connected.
- Dismiss hides the notice and persists that UI preference locally.

### 6. Demo Storefront Notices

Health: passed.

- The page is plainly labelled as prototype behavior, not merchant policy or legal terms.
- Five sections cover demo status, local cart storage, catalog provenance/pricing, unavailable transactions, and prerequisites for live commerce.
- The page names Amazon Berkeley Objects and Open Icecat, and preserves the exact WILDPATH category price-source boundary.
- It does not claim shipping, returns, refunds, payment, inventory, order, warranty, account, email, review, analytics, advertising, or fulfillment capability.
- The desktop sticky section navigation and mobile stacked navigation both remain readable.

### 7. Responsive and console checks

Health: passed.

- Mobile home document measured `scrollWidth 375`, `clientWidth 375` inside the 390-pixel browser viewport; the difference is the browser scrollbar, not horizontal overflow.
- Mobile notices measured `scrollWidth 375`, `clientWidth 375`.
- Desktop and mobile console checks reported 0 errors and 0 warnings.
- No blank, loading, wrong-route, or materially cropped screenshot was accepted.

## Automated evidence

- RED: truthfulness tests failed on `Free Shipping $75+` and missing Demo disclosure.
- GREEN: storefront suite passed 18/18, including two commercial-truthfulness tests.
- Existing cart and collection tests remained green.
- Lint passed.
- Static build passed and generated 169 pages.

## Remaining boundaries

- WILDPATH remains a static catalog with a local demo cart.
- There is no Shopify store, Storefront token, Cart API, Checkout API, payment processor, fulfillment system, merchant identity, verified privacy tool, or order backend.
- Real merchant policies still require merchant identity, contact, launch-region, fulfillment, payment, privacy, return, and warranty inputs.
- Full catalog validation remains a separate expected failure until catalog counts and genuine image reviews are complete.

final result: passed
