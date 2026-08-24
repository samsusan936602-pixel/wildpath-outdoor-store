# ORSC MAKEYON Footer and Policy System Design

**Date:** 2026-07-13  
**Status:** Approved visual directions; awaiting written-spec review  
**Selected footer visual:** Pacific Editorial revision (`exec-56701e1f-5253-45fb-b6ee-d11214c51e11.png`)  
**Selected product-variable visual:** Adaptive Commerce (`exec-3edede41-8fc4-4c3f-aac2-b3fc04d3bd6c.png`)

## Goal

Replace the current WILDPATH footer with a polished ORSC MAKEYON footer, establish the policy information architecture required for a future United States ecommerce launch, make every customer-facing surface English-only, and provide an adaptive product-variable experience when verified purchasable variants exist. The public experience must look production-ready, while current code must not claim that a payment, order, email, fulfillment, or privacy-request backend exists before it is implemented.

## Brand and Entity Identity

- Public brand: `ORSC MAKEYON`.
- Legal entity: `ORSC MAKEYON INC`.
- Entity form and jurisdiction: Colorado corporation.
- Colorado entity ID: `20261739934`.
- Legal business address: `1800 Wazee St STE 301, Denver, Colorado 80202`.
- Public-facing brand office: `1 Letterman Drive, Building A, Suite A4-700, San Francisco, CA 94129`.
- Footer location treatment: `San Francisco, California` only.
- Full legal entity and both addresses belong in the legal/terms content, not the visual footer.
- Do not publish the legal representative's name, phone number, banking information, or an invented support email.

## Scope

### Included

- Replace visible WILDPATH footer branding with ORSC MAKEYON.
- Implement the selected Pacific Editorial footer layout responsively.
- Keep the existing category destinations and journal/buying-guide destinations working.
- Present Visa, Mastercard, American Express, PayPal, and Apple Pay marks as a neutral `Payment networks` group.
- Provide one policy-navigation group in the footer.
- Expand the current information surface into distinct, readable policy destinations.
- Remove non-English customer-facing titles, summaries, descriptions, specifications, controls, labels, notices, and alternative text.
- Add an adaptive product-variable presentation that renders only from verified variant records.
- Preserve the visual-only newsletter and Checkout controls already approved; do not connect services in this phase.
- Update visitor-facing brand references required to avoid mixed WILDPATH/ORSC MAKEYON identity.

### Excluded

- Shopify or any commerce platform integration.
- Payment processing, authorization, capture, refunds, orders, inventory, tax, shipping-label, fulfillment, authentication, or account services.
- Email collection or marketing delivery.
- A synthetic privacy request, cookie-consent, return, refund, or customer-service workflow.
- Changes to product catalog JSON or approved product imagery.
- Deriving purchasable variants from product prose, color arrays, image appearance, specifications, filenames, or model assumptions.

## Footer Information Architecture

The desktop footer uses four columns followed by one utility row.

1. **Brand**
   - Oversized `ORSC MAKEYON` wordmark.
   - Tagline: `Equipment for the long way outside.`
   - Supporting line: `Thoughtful gear built for durability, simplicity, and every mile in between.`
   - Location: `San Francisco, California`.

2. **Shop**
   - New Arrivals
   - Tents & Shelters
   - Packs & Bags
   - Camp Kitchen
   - Lighting
   - Coolers
   - Hike & Explore

3. **Explore**
   - Journal
   - Buying Guides

4. **Policies & Support**
   - Privacy
   - Terms
   - Shipping
   - Returns & Refunds
   - Customer Service
   - Accessibility
   - Product Information

5. **Utility row**
   - Neutral `Payment networks` label and five local payment-network marks.
   - `Privacy choices` control.
   - `© 2026 ORSC MAKEYON. All rights reserved.`

Policy links appear exactly once. The utility row must not repeat them.

## Responsive Behavior

- Desktop preserves the four-column editorial composition and horizontal utility row.
- Tablet uses a two-column navigation grid beneath the brand block.
- Mobile stacks brand, Shop, Explore, Policies & Support, payment networks, Privacy choices, and copyright in that order.
- Link and control targets must remain at least 44 CSS pixels high where the element is interactive.
- No horizontal overflow, clipped copy, overlapping payment marks, or truncated policy labels.
- Typography, spacing, borders, and colors must reuse the existing ORSC/WILDPATH visual tokens unless the selected visual explicitly requires a scoped footer value.

## Payment Presentation Boundary

- Payment marks are visible brand assets only during this phase.
- Use official local icon assets already available in the project; no remote hotlinks, generated substitute logos, handcrafted SVG approximations, or payment SDKs.
- Use `Payment networks`, not `We accept`, `Accepted payments`, `Secure payment`, or an authorization claim.
- The marks are non-interactive and create no payment state.

## English-Only Customer Experience

- Every customer-facing page and interaction uses English only.
- This includes navigation, product titles, summaries, long descriptions, specifications, image alternative text, variant labels, buttons, cart content, newsletter content, validation messages, policy text, accessibility text exposed to assistive technology, metadata, and empty/error states.
- Supplier-origin text in Chinese, Dutch, Spanish, or any other non-English language must not reach the rendered storefront.
- English normalization must preserve material product facts; it must not invent performance, certification, origin, warranty, safety, compatibility, or included-item claims.
- Internal source provenance may retain original-language records outside the customer-facing interface when required for auditability.
- Automated contracts must scan rendered/customer-facing data for known non-English remnants and banned marketplace branding.

## Verified Product Variables

The selected Adaptive Commerce direction is a reusable behavior system, not permission to add the example mock's Color or Capacity values to existing products.

### Data Truth

- A selectable option exists only when a product has two or more verified purchasable variant records.
- Each rendered choice must map to a real variant ID and verified option values such as `Color`, `Size`, `Capacity`, or `Pack Size`.
- Current catalog audit: all 140 products have one variant and empty `optionValues`; therefore the current storefront must render no product-variable selectors.
- Existing `colors` arrays describe visible product color composition and are not evidence of separately purchasable color variants.
- Do not infer variants from a product title, description, specification, image, source filename, color swatch array, or another similar product.
- Product catalog JSON remains frozen in this scope. Future verified variants require a separately approved data-import or curation phase before the UI can expose them.

### Adaptive Controls

- One variant: hide the entire variable-selector region.
- Two to four values in an option group: render labelled choice buttons.
- Verified color variants: pair each swatch with a visible English color name; never rely on color alone.
- Five or more values in an option group: render a well-labelled select control to keep the purchase panel compact.
- Size guides appear only when verified sizing data and a real guide destination exist.
- Do not display raw SKU values as shopper-facing choice labels.

### Selection Behavior

- Initialize to a valid verified variant without implying inventory availability.
- A choice updates the selected variant ID, visible option summary, price, compare-at price when verified, and variant image when verified.
- Add to kit stores the exact selected variant ID, English option summary, current verified price, and appropriate local image.
- Invalid option combinations must be disabled with text or semantic state, not color alone.
- Keyboard users must be able to reach and operate every choice in a predictable order, with visible focus and an announced selected state.
- The selected configuration must remain understandable in the cart drawer.
- Selection creates no inventory, reservation, checkout, payment, shipping, or order state.

## Policy Destinations

Policy content must be separated into clear sections or pages with stable URLs and a visible last-updated date. Each destination must use plain language, readable line length, heading structure, keyboard navigation, and mobile-friendly formatting.

### Privacy Policy

Must document the actual data lifecycle at launch, including categories collected, sources, purposes, service providers, retention, security, cookies/local storage, payment-provider handling, marketing choices, children's privacy, state rights, and request/appeal methods. It must explain California rights where applicable and Colorado rights/Universal Opt-Out Mechanism handling where applicable. It must not claim that ORSC MAKEYON sells personal data, performs targeted advertising, or honors a request channel until the implementation and vendor configuration make that statement true.

The privacy design is grounded in official guidance from the California Attorney General and Colorado Attorney General:

- https://oag.ca.gov/privacy/ccpa
- https://coag.gov/resources/colorado-privacy-act/
- https://coag.gov/opt-out/

### Terms of Use and Sale

Must identify ORSC MAKEYON INC, define website and purchase terms, pricing/error handling, payment authorization boundaries, order acceptance/cancellation, intellectual property, prohibited use, disclaimers, limitation of liability, indemnity where counsel approves, governing-law/dispute language approved by counsel, severability, changes, and contact method.

The governing-law and dispute provisions must not be guessed from the office location or incorporation state; US counsel must approve them before launch.

### Shipping Policy

- Service area: United States.
- Standard-shipping threshold: free for merchandise subtotal of `US$75` or more.
- Orders below `US$75`: customer pays the disclosed standard shipping charge.
- Processing estimate: `1–2 business days`.
- Delivery estimate after processing: `3–7 business days`.
- Alaska, Hawaii, territories, PO boxes, military addresses, carrier selection, expedited options, taxes, and excluded destinations must reflect the real carrier configuration before launch.
- Delays must be handled through customer consent or prompt cancellation/refund as required by the FTC Mail, Internet, or Telephone Order Merchandise Rule.

Official FTC grounding:

- https://www.ftc.gov/business-guidance/resources/business-guide-ftcs-mail-internet-or-telephone-order-merchandise-rule
- https://www.ftc.gov/legal-library/browse/rules/mail-internet-or-telephone-order-merchandise-rule

### Returns & Refunds Policy

- Request window: within `7 calendar days` after confirmed delivery.
- Eligible condition: unused, unwashed, original tags attached, and original packaging retained.
- Used goods are eligible only for a verified defect.
- No category or Final Sale exclusions.
- Defective, damaged-in-transit, or incorrect goods: ORSC MAKEYON bears return shipping.
- Preference, fit, or change-of-mind returns: customer bears return shipping.
- Refund method: original payment method.
- Refund initiation: within `5–10 business days` after returned goods pass inspection.
- Financial-institution posting time is outside ORSC MAKEYON's direct control.
- Original outbound shipping, exchange inventory, lost-return handling, return authorization, and inspection criteria must be made explicit before live sales.

### Customer Service

The initial implementation may provide a structured customer-service information page without publishing a placeholder email. It must not render an empty field, `coming soon`, or other launch-status language. A real monitored support email and operational response-time commitment are launch gates for live sales and privacy requests.

### Accessibility

State the commitment to accessible access without claiming a certification or perfect conformance. Implementation should target WCAG 2.2 AA practices and must include keyboard operation, visible focus, semantic headings, alternative text, form labels, contrast, zoom/reflow, reduced-motion respect, and accessible error feedback. The statement must include a real accessibility contact method before launch.

Official DOJ grounding:

- https://www.ada.gov/resources/web-guidance/
- https://www.ada.gov/topics/title-iii/

### Product Information

Explain product descriptions, imagery, color variation, sizing/specification responsibility, pricing corrections, and third-party marks in customer-facing language. Do not expose supplier marketplace branding in shopper-facing titles. Source provenance may remain available where required, but must not imply supplier endorsement or an ORSC MAKEYON resale relationship.

## Privacy Choices Behavior

The current phase may keep `Privacy choices` as a navigation control to the privacy explanation only. It must not pretend to save consent, opt out of sale/targeted advertising, send a verified request, or honor Global Privacy Control until those behaviors exist and are tested. Before live tracking or covered processing launches, the implementation must be upgraded to match the actual data vendors, consent requirements, and applicable state-law obligations.

## Content Integrity

- No public `demo`, `test`, `coming soon`, `unavailable`, or pre-launch copy.
- No WILDPATH or Amazon brand text in shopper-facing identity and product titles.
- No unsupported sustainability, testing, certification, warranty, security, delivery, inventory, or payment claim.
- Do not describe the current static catalog as a functioning transaction system.
- Internal documentation and test names may state technical boundaries; public pages must use normal production copy without fabricating capability.

## Implementation Boundaries

- Keep footer content data-driven so desktop and mobile render the same destinations.
- Keep payment marks in the existing focused component.
- Policy content should use a typed data structure or focused page components rather than one oversized unstructured page.
- Do not change catalog data or reviewed images.
- Do not stage, commit, push, create a PR, switch branches, create a worktree, or overwrite unrelated user changes.

## TDD and Verification

Implementation must follow RED, minimal GREEN, then regression:

1. Add failing source/behavior contracts for ORSC MAKEYON identity, unique policy links, policy destinations, neutral payment language, and banned public copy.
2. Add failing contracts proving non-English customer-facing content is filtered or normalized and marketplace branding is absent.
3. Add failing unit tests for one-variant hiding, low-cardinality buttons, high-cardinality select controls, selection updates, invalid combinations, and exact cart merchandise mapping.
4. Implement the smallest footer, policy, English-normalization, and variant-presentation changes that pass those contracts.
5. Run the full existing test suite, lint, catalog validation, and static build.
6. Serve a freshly generated production static export, not a development server.
7. Use Playwright against that export at desktop and mobile sizes.
8. Verify every footer link, policy anchor/page, payment mark, Privacy choices control, keyboard path, responsive layout, overflow state, broken image state, and browser console.
9. Verify current single-variant products display no selector; use test fixtures rather than catalog edits to verify adaptive multi-variant interactions.
10. Compare both selected visual targets with implementation screenshots and correct visible hierarchy, spacing, typography, alignment, and responsive discrepancies.
11. Confirm that catalog JSON and approved product image hashes remain unchanged.

## Launch and Legal Review Gates

This design establishes the policy structure but is not legal advice and is not a substitute for counsel. Before enabling live sales, ORSC MAKEYON must supply and verify:

- a monitored customer-service and privacy-request email;
- actual payment processor and privacy disclosures;
- actual analytics, advertising, cookie, and service-provider inventory;
- carrier coverage for Alaska, Hawaii, territories, PO boxes, and military addresses;
- original-shipping refund treatment and exchange workflow;
- governing-law, arbitration, class-action, and venue decisions approved by US counsel;
- tax, warranty, and product-safety obligations applicable to the actual catalog;
- final review by qualified United States counsel for federal, California, Colorado, and other applicable state requirements.

No public placeholder or unsupported promise may be used to bypass these gates.
