# WILDPATH Production-Facing Content Design

Date: 2026-07-13

## Goal

Make WILDPATH read and feel like a finished outdoor brand website by removing prototype, demo, testing, unavailable, and future-launch language from visitor-facing pages while preserving the current static architecture and truthful technical limits.

The approved direction is a production-facing brand catalog with a browser-local gear list. Checkout, newsletter subscription, and payment-network marks remain visible as presentation elements, but no payment, order, inventory, or email backend is added.

## Approved Scope

- Replace visitor-facing demo and prototype language across the home page, footer, local-storage notice, cart, and information pages.
- Keep the existing home-page visual structure, section order, imagery, animation, featured products, and category navigation.
- Keep the existing local cart behavior and present it as a gear list or kit rather than a demo cart.
- Keep a visible `Checkout` control with native disabled semantics and no order, payment, navigation, or success behavior.
- Keep the newsletter section as a polished visual layout without collecting, storing, or submitting email addresses.
- Add a production-style footer payment row showing Visa, Mastercard, American Express, PayPal, and Apple Pay marks under the neutral heading `Payment networks`.
- Add `© 2026 WILDPATH. All rights reserved.` and normal Privacy, Terms, and Product Information links.
- Reframe the existing notices page as normal visitor-facing information rather than a prototype-status explanation.
- Preserve the local catalog, reviewed product imagery, prices, product identity, filters, navigation, and product-detail presentation.

## Explicit Non-Goals

- No Shopify integration.
- No payment processor, hosted checkout, order creation, inventory, tax, shipping, fulfillment, refund, return, account, or authentication backend.
- No newsletter provider, mailing-list persistence, consent record, or success confirmation.
- No fabricated transaction, subscription, inventory, delivery, security, authorization, or merchant-policy result.
- No edits to product catalog JSON, image-review records, source-audit records, curation data, or reviewed product image files.
- No replacement or generated product imagery and no remote product-image hotlinks.
- No home-page redesign or unrelated component refactor.

## Content Principles

1. Visitor-facing language describes the WILDPATH brand and products, not the implementation state.
2. No public copy may use `demo`, `prototype`, `test`, `testing`, `static storefront`, `coming soon`, `waiting`, `not live`, or equivalent launch-status wording.
3. The interface must not report a payment, order, subscription, inventory, delivery, or account action as successful when no such backend exists.
4. Visual-only controls use correct disabled semantics instead of appearing actionable and silently failing.
5. Information pages use normal customer-facing titles and concise factual language.

## Home Page

### Trust strip

Keep the current four-item layout and icon treatment, but replace system-boundary copy with brand-facing themes:

- `Curated outdoor gear` — a concise statement about the catalog selection.
- `Build your kit` — selections can be organized in the browser-local gear list.
- `Clear pricing` — prices are presented consistently across the catalog.
- `Product provenance` — source information remains available on product pages.

The copy must not claim inventory, delivery, warranty, security certification, payment acceptance, or order fulfillment.

### Newsletter section

Keep the existing section geometry and visual prominence. Replace `Email updates unavailable` and the demo explanation with normal brand language such as `Stay on the trail` and a short editorial message.

Render an email field and subscription button as visual-only controls with native disabled semantics. They must not submit, store an address, display a success message, or imply that consent was recorded. Do not add visible launch-status or unavailable wording.

## Gear List and Checkout Presentation

- Preserve local product/variant identity, quantity changes, removal, clearing, subtotal calculation, versioned storage, cross-tab synchronization, modal focus behavior, and live-region updates.
- Replace `demo cart` and similar implementation language with `Your kit`, `Gear list`, or equivalent brand language.
- Keep the visible `Checkout` button.
- The Checkout button is a native disabled button. It has no click handler, navigation target, order creation, payment state, or success path.
- Remove paragraphs explaining that checkout, payments, or orders are unavailable.
- Do not add stock, delivery, shipping, tax, discount, return, warranty, or payment claims.

## Footer

### Navigation and brand

- Keep the existing WILDPATH identity and category navigation.
- Replace `Demo Storefront Notices` with customer-facing information links.
- Remove the technical status block and anchors such as Demo status, Local storage, Catalog data, and Transactions.

### Payment-network row

- Display Visa, Mastercard, American Express, PayPal, and Apple Pay marks.
- Use the neutral heading `Payment networks`; do not use `Accepted payments`, `We accept`, `Secure payments`, or authorization language.
- Treat the marks as visual brand references only. They do not activate checkout or assert processor integration.
- Use legitimate local logo assets or an established icon/brand asset package already permitted by the project. Do not hand-draw, approximate with text, use emoji, or remotely hotlink the marks.
- Give the group a concise accessible label without claiming payment acceptance. Decorative internal logo imagery should not create redundant focus targets.

### Legal row

- Add `© 2026 WILDPATH. All rights reserved.`
- Add links for Privacy, Terms, and Product Information.
- Links must resolve to real local content sections or pages; no dead `#` links.

## Information Pages

Rework `/policies/` into a production-facing information area with normal sections:

- Privacy;
- Terms;
- Product Information.

Remove prototype status, missing integrations, future merchant setup, unavailable transactions, demo pricing, and development-stage explanations. Keep only facts supportable by the current implementation, including concise disclosure of browser-local storage where needed for privacy transparency and factual product-source information where relevant.

Do not invent a legal entity, address, jurisdiction, payment policy, shipping policy, return policy, customer-support channel, or privacy-rights mechanism that does not exist.

## Component Boundaries

### Home content

`app/page.tsx` owns the revised trust-strip, newsletter presentation, footer navigation, payment row, copyright, and information links. It must not gain transaction or email-service state.

### Gear-list components

The existing cart provider and drawer continue to own local selection state. Only visitor-facing terminology and Checkout presentation change. Storage structure and merchandise identity remain unchanged unless a failing regression test proves a minimal adjustment is required.

### Information page

`app/policies/page.tsx` owns the customer-facing Privacy, Terms, and Product Information sections. It must not become a substitute for missing merchant policies or invent unsupported legal promises.

### Assets and styling

`app/globals.css` may add or adjust only styles required for the revised copy, newsletter controls, footer payment marks, legal row, and responsive behavior. Existing brand tokens, typography, spacing system, and dark footer treatment remain the visual source of truth.

## Accessibility and Interaction

- Disabled Checkout and newsletter controls use native `disabled` semantics and are not included as false actionable destinations.
- No active-looking control may silently swallow activation.
- Footer links remain keyboard reachable with visible focus.
- Payment marks do not become individual links unless real destinations are later supplied.
- Logo alternative text and group labels avoid repeating the same information to screen readers.
- Desktop and mobile layouts must remain free of horizontal overflow.
- Existing cart dialog focus trap, Escape behavior, focus restoration, accessible naming, and live-region behavior remain intact.

## Error Handling

- Visual-only Checkout and newsletter controls never generate synthetic success, order, payment, or subscription states.
- Missing payment assets fail verification; they are not replaced with text approximations, generated logos, or remote hotlinks.
- Information links must not ship with empty sections or dead destinations.
- Existing corrupt local gear-list data continues to be discarded through the current storage safeguards.

## TDD Strategy

Implementation must follow RED, minimum GREEN, then regression:

1. Add failing source/content tests that reject visitor-facing demo, prototype, testing, unavailable, waiting, and launch-status wording on public surfaces.
2. Add failing contracts for the four revised trust-strip themes and production-facing footer structure.
3. Add failing tests requiring a visible, natively disabled Checkout control with no transaction handler or success path.
4. Add failing tests requiring the newsletter layout to remain visible while preventing submission, persistence, and synthetic success.
5. Add failing tests for the payment-network group, five specified marks, neutral heading, and absence of payment-acceptance claims.
6. Add failing tests for copyright and working Privacy, Terms, and Product Information links.
7. Preserve all existing catalog, navigation, filtering, gallery, product-detail, and local gear-list regressions.

Tests must distinguish forbidden visitor-facing copy from internal test descriptions, source comments, and project documentation.

## Production Verification

Final acceptance must use a fresh production static export, never a development server.

- Inspect the home page, footer, information page, product detail, and gear-list drawer at 1440×1024 and 390×844.
- Verify no public demo, prototype, testing, unavailable, waiting, or launch-status language remains.
- Verify Checkout is visible, natively disabled, and cannot create an order or payment state.
- Verify the newsletter layout is visible, natively non-submitting, and cannot create a subscription success state.
- Verify all five payment marks render from local assets, the heading is neutral, and no payment-acceptance claim appears.
- Verify Privacy, Terms, and Product Information links resolve to meaningful local sections.
- Verify local gear-list add, quantity, removal, subtotal, persistence, focus, and Escape behavior.
- Verify no console errors or warnings, no broken inspected assets, no horizontal overflow, and visible keyboard focus.
- Incrementally load all 140 Collections product images and require 140 loaded, 0 unloaded, and 0 broken.
- Run catalog image-review and sample-mode validations, scrape tests, storefront tests, lint, production build, `git diff --check`, and `git status --short`.

## Acceptance Criteria

- Public pages read like a finished WILDPATH brand site rather than a prototype or test environment.
- The current visual hierarchy and reviewed catalog assets remain intact.
- The local cart reads as a gear list and keeps all existing local behavior.
- Checkout, newsletter, and payment marks remain visible exactly within the approved visual-only boundary.
- No unsupported backend result or commercial capability is reported as real.
- The footer contains the five approved payment-network marks, WILDPATH copyright, and working information links.
- Automated tests, production static-export browser checks, responsive checks, accessibility spot checks, console checks, and image checks pass.
- No product data, reviewed product image, Shopify integration, real transaction architecture, Git staging, commit, push, PR, reset, restore, clean, branch switch, or worktree operation is introduced.
