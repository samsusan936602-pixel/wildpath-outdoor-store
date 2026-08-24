# Account and Customer Service QA

Date: 2026-07-14  
Scope: account authentication, account center, order history, customer-service requests, responsive layout, customer copy, and deployment smoke checks  
Reference header screenshot: `C:\Users\app\AppData\Local\Temp\codex-clipboard-11cd72da-6e6a-4a08-82e6-9fe9b9bdb0a9.png` (308 x 106 px)

## Automated verification

| Command | Exit status | Evidence |
| --- | ---: | --- |
| `npm test` | 0 | Storefront: 101/101 passed. Scrape: 28/28 passed. Total: 129/129 passed. |
| `npm run lint` | 0 | ESLint completed without errors or warnings. |
| `npx tsc --noEmit` | 0 | TypeScript completed without diagnostics. |
| `npm run build` | 0 | Next.js 16.2.10 generated 160 static pages, including every account and customer-service route. |
| `npm run validate:customer-copy` | 0 | Customer-copy validation completed for 140 products. |

Verified export routes:

- `out/account/index.html`
- `out/account/login/index.html`
- `out/account/register/index.html`
- `out/account/recover/index.html`
- `out/account/order/index.html`
- `out/customer-service/index.html`
- `out/policies/customer-service/index.html`

## Customer-copy inspection

The source guard and rendered-HTML scan cover customer-facing wording related to demonstrations, simulations, test or sample data, placeholders, staging, and future availability, including the corresponding Chinese terms. The source guard passed. A post-build scan removed scripts, styles, and markup before inspecting decoded visible text in all 160 HTML files; it returned `0 prohibited matches`.

## Browser and design evidence

Browser checks used dedicated browser-local accounts and local product images. No account or request information was transmitted to an external identity or ticketing service.

### Desktop: 1440 x 900

- Header exposes Search, Cart, and Account with no hamburger control.
- Registration creates an account, signs it in, and opens the account center with three preset orders.
- All three order states were opened and verified: Processing, In transit, and Delivered.
- Profile save reports a visible status message. Sign-out, sign-in, refresh persistence, and generic invalid-credential feedback were verified.
- Recovery rejects an unregistered email without advancing and focuses the email field. A registered email advances to replacement-password fields. Completing recovery shows `Password updated`; the old password then fails and the replacement password signs in successfully.
- Signed-in customer service prefills name and email, limits related orders to the active account, and returns a persistent request number.
- A request linked to order OR-2607-02 was submitted with three images. After reload, its expanded history contained three thumbnails and the original filenames.
- Attachment add and remove both update the selected-image list. A separate visitor session can submit without signing in.
- Search opens, closes, and restores focus to Search. Cart opens as a modal drawer, closes, and restores focus to `Open cart, 0 items`.

### Mobile: 390 x 844

- Registration, automatic sign-in, sign-out, sign-in, recovery, old-password rejection, and replacement-password sign-in were completed in one isolated mobile browser context.
- The account center contains three order links; account and order-detail pages have no horizontal overflow.
- A customer-service image was added, removed, added again, submitted, and restored as a history thumbnail after expansion.
- Account fields, selects, file input, and primary actions are 48 px or taller. Search, Cart, and Account are each 44 x 44 px, remain on-screen, and no hamburger is rendered.
- `scrollWidth === clientWidth` on account, order, recovery, and customer-service pages. No primary action was clipped or off-screen.
- Keyboard navigation produced a visible 2.67 px focus outline. Missing-account recovery feedback remained readable and kept focus on the invalid email field.

### Same-viewport header comparison

- The supplied reference is 308 x 106 px. It and the implementation header captured at a 308 px viewport were opened together and judged from the combined comparison.
- The reference groups Search, Cart, and a nonfunctional hamburger as circular controls. The implementation preserves the three-control rhythm and Lucide treatment, replacing the hamburger with a working Account entry.
- At 308 px, Search, Cart, and Account are each 44 x 44 px, all remain within the viewport, there is no horizontal overflow, and the hamburger count is zero.

Artifacts:

- `output/playwright/header-implementation-308.png`
- `output/playwright/home-desktop-1440x900.png`
- `output/playwright/account-desktop-1440x900.png`
- `output/playwright/support-three-images-persisted-1440x900.png`
- `output/playwright/account-mobile-final-390x844.png`
- `output/playwright/order-mobile-390x844.png`
- `output/playwright/recovery-complete-mobile-390x844.png`
- `output/playwright/support-submitted-mobile-390x844.png`

Browser console inspection found no production application errors. Development-only Next.js messages were excluded from production evidence.

## Defects found and fixed

- Password recovery originally advanced any syntactically valid email. The provider now checks the normalized email against registered local accounts before exposing password replacement, with runtime and source-contract regression tests.
- Header actions measured 40 x 40 px on mobile. The shared icon-button target is now 44 x 44 px and has a regression test.
- Same-site return paths now reject backslashes, encoded backslashes, control characters, foreign origins, and canonical paths beginning with `//`. A production registration/sign-in flow using `/a/..//outside.example` remained at `https://orsenva.com/account/`.
- Replacement password records are stored independently from general customer snapshots. Recovery uses a same-origin Web Lock, rereads the dedicated record inside the lock, and revalidates the captured value so neither another reset nor an unrelated stale-tab customer update can restore an old password. A local browser completed recovery and signed in only with the replacement password.
- Missing-account recovery now uses a single field alert and exposes working Sign in and Create an account links; mobile browser QA confirmed one visible alert, focused email input, and no password fields.

## Deployment evidence

- The recovery-fix export was transferred to EC2 and atomically switched into `/var/www/orsenva/out` with an automatic rollback trap.
- `nginx -t` succeeded. Before reload, virtual-host probes with `Host: orsenva.com` passed for registration, recovery, and customer service (3/3).
- Public HTTPS returned 200 for `/`, registration, recovery, account, order, customer service, and a catalog product. The deployed CSS chunk and hero image also returned 200.
- A fresh production browser at 390 x 844 confirmed 44 x 44 px Search, Cart, and Sign in controls, zero hamburger controls, no horizontal overflow, visible registration and support submit controls, and the expected signed-out account/order redirects.
- Production recovery rejected an unregistered email, retained focus on `recover-email`, and rendered zero password fields.
- The final security-fix production check showed exactly one recovery field alert, an empty status region, working Sign in/Create an account links, focused email input, and zero password fields.
- The deployed independent-password flow completed recovery, rejected the prior password, accepted the replacement password, returned to `https://orsenva.com/account/`, and confirmed the dedicated password record was present.
- Decoded visible text from all checked public responses produced zero prohibited-copy matches.

## Current result

Automated, copy, browser-flow, persistence, responsive, visual, deployment, and public smoke checks passed.

final result: passed
