# Orsenva Account and Customer Service Design

## Status

Approved in conversation on 2026-07-14. This document supersedes the narrower account-only draft created earlier on the same date.

## Objective

Add a complete customer journey to the existing static Orsenva storefront:

- customer entry in the site header;
- registration, sign-in, password recovery, sign-out, and account details;
- browser-persistent account, session, order, and support records;
- preset order history with order-detail views;
- guest and signed-in customer-service submission;
- up to three persisted image attachments per support request;
- signed-in support history.

The experience must read and behave like the rest of the customer-facing store. No visible interface copy may describe the experience as a demo, simulation, test, sample, placeholder, or other implementation state.

## Confirmed Product Decisions

1. Use dedicated routes and an account hub.
2. Keep records in the current browser across refreshes and browser restarts.
3. Recover a password by checking a registered local email, then allowing a new password to be set directly. Do not claim that email was sent.
4. Accept up to three image attachments and preserve them with the support request.
5. Let guests submit requests. Prefill contact details and show request history for signed-in customers.
6. Include preset order history in each newly created account.
7. Remove the ineffective hamburger control and use that header position for the customer entry.

## Experience Architecture

### Routes

- `/account/login/` — sign in.
- `/account/register/` — create an account.
- `/account/recover/` — verify a registered email and set a new password.
- `/account/` — account overview, profile, order history, and support history.
- `/account/order/?id=<order-id>` — focused order detail. A query-based identifier keeps the route compatible with Next.js static export.
- `/customer-service/` — support form and, when signed in, request history.

Existing customer-service navigation and footer links should point to `/customer-service/`. Any retained policy page for customer service should provide a clear route to the working form and must not say that the channel will be added later.

### Header Entry

The header retains Search and Cart. The removed hamburger position becomes a round customer control using the existing Lucide icon family and current header styling.

- Signed out: accessible label `Sign in`; selecting it opens `/account/login/` and includes a safe same-site return path when useful.
- Signed in: show customer initials or the user icon; selecting it opens the account hub.
- There is no new hamburger menu or nonfunctional control.

### Account Hub

The account page is the primary signed-in destination. It contains:

- greeting and profile summary;
- recent orders with a link to the full order list section;
- recent customer-service requests;
- profile fields that can be updated locally;
- sign-out action.

The content should use editorial sections and bordered rows aligned with the current storefront, not a generic software dashboard pattern.

## Customer Flows

### Registration

Fields:

- full name;
- email;
- password;
- confirm password;
- required acceptance of the existing terms and privacy policy.

Rules:

- trim the name and email;
- normalize email to lowercase for matching;
- require a valid email format;
- require at least eight password characters with at least one letter and one number;
- require both password entries to match;
- reject an email already associated with an account;
- connect field errors to inputs and preserve entered values after a correctable error.

On success, create the account, create its preset order records, start a persistent session, and route to `/account/` or a safe requested return path.

### Sign-in

Fields are email and password, with a show/hide password control. Use one credential error that does not distinguish a missing email from a wrong password. A successful sign-in restores the account's order and request history and follows a safe same-site return path.

### Password Recovery

The first step checks whether the normalized email belongs to a browser account. If it does, the second step collects and confirms a new password using the same password rules as registration. Success invalidates the previous password and provides a direct sign-in action. The page must not claim that a message or code was sent.

### Sign-out and Route Protection

Sign-out clears only the active session; account, order, and support records remain. Signed-out access to account and order pages waits until browser storage has hydrated, then redirects to sign-in with a safe return path. The UI must not flash another customer's details while hydration is pending.

### Order History

Create a stable set of three order records when an account is first registered. Records reference products already present in the catalog and cover useful customer-facing states such as Processing, In transit, and Delivered. Each order includes:

- stable order number and date;
- line items with existing product image, title, quantity, and price;
- subtotal, shipping, tax, and total;
- fulfillment status and progress steps;
- customer name and delivery address;
- payment summary limited to a non-sensitive card brand and masked ending;
- optional tracking reference where appropriate.

Opening an order uses `/account/order/?id=...`. Unknown or mismatched order identifiers show a calm not-found state and a link back to account history. No payment credentials are collected or stored.

### Customer Service Submission

Fields:

- full name;
- email;
- category;
- related order, optional;
- subject;
- message;
- image attachments, optional.

Signed-in customers receive prefilled name and email and a related-order selector populated from their order history. Guests enter their own contact details and do not receive account history.

Validation requires name, valid email, category, subject, and a meaningful message. Accept JPG, JPEG, PNG, and WebP only, with at most three images and a maximum of 3 MB per image. Reject invalid files before persistence and keep the remaining form content intact.

On success:

- generate a stable human-readable request number;
- assign `Received` status;
- persist the request and accepted images;
- clear the submitted form;
- show a confirmation containing the request number;
- add the request immediately to signed-in history.

Signed-in history shows request number, submitted date, subject, category, status, related order, message, and attachment thumbnails. A request can be expanded for full details. Guests see the confirmation for the request just submitted but do not receive a cross-session history view.

## Data and Storage Design

### Domain Records

Use explicit versioned schemas:

- `StoredAccount`: id, normalized email, display name, password salt, password hash, created date, optional profile fields.
- `AccountSession`: account id and session creation date.
- `StoredOrder`: account id, order id/number, dates, status, line items, totals, delivery summary, payment summary, and progress.
- `StoredSupportRequest`: request id/number, optional account id, contact details, category, optional order id, subject, message, status, timestamps, and attachment ids.
- `StoredAttachment`: attachment id, request id, file name, MIME type, size, and image blob.

### Browser Persistence

- Keep account, session, order, and support metadata in versioned `localStorage` keys.
- Keep image blobs in a versioned IndexedDB database to avoid consuming the small string quota used by `localStorage`.
- Guard all reads and schema parsing. Malformed or unavailable storage must fail into an empty, usable state rather than crashing the storefront.
- Add account and customer-data providers at the root layout, using hydration-ready flags before rendering protected content.
- Keep storage access behind domain/provider APIs; pages and visual components must not write storage directly.

### Password Handling

Never store plaintext passwords. Use Web Crypto PBKDF2 with a random per-account salt, SHA-256, and an appropriate iteration count. Passwords must never appear in URLs, logs, visible errors, order records, or support records.

This client-side account model does not collect payment details, government identifiers, or other high-risk personal data.

## Visual and Content Design

### Existing System

Reuse the current design tokens and visual language from `app/globals.css`:

- forest, trail, canvas, paper, and charcoal colors;
- existing serif/editorial and utility typography;
- current borders, spacing rhythm, button shapes, icon treatment, and focus styles;
- existing site header and footer structure.

Authentication pages should use a restrained branded layout with one clear form column. Account, order, and support content should use headings, dividers, structured rows, and status treatments consistent with the storefront. Do not add unrelated illustration, decorative assets, or a new design system.

### Responsive Behavior

- Desktop: centered readable content widths; account overview may use a narrow navigation/summary column and a wider content column where helpful.
- Tablet: collapse multi-column sections before content becomes cramped.
- Mobile: one-column forms and account sections, no horizontal scrolling, primary controls at least 44 px tall, and attachments/order rows that wrap without clipping.
- Header: preserve the three useful controls without reintroducing a menu panel.

### Customer-facing Copy

Use concise English copy consistent with the existing store. The visible site must not contain wording that exposes internal implementation or describes data as demo, simulated, test, sample, placeholder, staging, or unavailable future functionality. Automated copy checks should scan all new customer-facing pages and the replaced customer-service policy copy.

## Accessibility and Interaction Requirements

- Every input has a persistent visible label.
- Use correct input types and autocomplete attributes.
- Associate help and error text with fields using `aria-describedby` and `aria-invalid`.
- Announce submission, recovery, and validation summaries with an appropriate live region.
- Move focus to the first invalid field after submission.
- Keep visible `:focus-visible` treatment on links, buttons, fields, password toggles, attachment removal, order links, and request expanders.
- Support keyboard-only registration, sign-in, recovery, account navigation, order viewing, attachment selection/removal, submission, and sign-out.
- Use semantic headings, forms, lists, buttons, links, and status text. Do not rely on color alone for order or request status.

## Error and Edge States

- Duplicate registration email: explain that an account already uses the email and offer sign-in.
- Invalid sign-in: one generic credentials message.
- Recovery email missing: explain that no account can be matched and offer registration/sign-in routes.
- Invalid/corrupt storage: show an empty recoverable state; do not block other store pages.
- IndexedDB attachment failure: keep the text submission available, explain which images could not be saved, and do not claim full success until the accepted attachment set is known.
- Storage quota reached: retain entered content and offer attachment removal/retry.
- Unknown order or request id: show a not-found state with a route back to account history.
- Direct protected-route visit while signed out: redirect only after hydration.

## Verification and Acceptance Criteria

### Automated Tests

Cover at minimum:

- email normalization and same-site return-path protection;
- registration validation and duplicate-email rejection;
- salted password record creation and password verification;
- registration, persistent session hydration, sign-in, recovery, and sign-out;
- protected account/order behavior;
- preset order creation, account ownership, totals, and order lookup;
- guest and signed-in support submission;
- signed-in name/email prefill and order association;
- request number/status creation and history filtering;
- attachment type, size, count, persistence, retrieval, and removal;
- malformed storage and quota failures;
- copy guard for prohibited implementation-state wording;
- preservation of Search, Cart, catalog navigation, and existing storefront tests.

### Build and Visual QA

- Type checking, linting, full tests, and the Next.js static production build pass.
- Static output contains all account, order, and customer-service routes.
- Desktop and mobile flows are checked end to end in the user's selected browser.
- Compare the existing header reference and the implemented header at the same viewport/state.
- Verify alignment, spacing, typography, borders, focus, hover, disabled, loading, error, empty, and success states.
- Verify there is no horizontal overflow or clipped primary action at mobile widths.
- Scan built HTML and relevant source content for prohibited customer-facing wording.

## Out of Scope

- external authentication providers;
- server databases or cross-device account sync;
- transactional email or verification codes;
- real fulfillment, tracking, payment, refund, or support-agent operations;
- collecting full payment credentials;
- an administrator or support-agent console.
