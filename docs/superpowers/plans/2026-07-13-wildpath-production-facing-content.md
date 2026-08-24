# WILDPATH Production-Facing Content Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace visitor-facing prototype language with a finished WILDPATH brand experience while retaining visual-only Checkout, newsletter, and payment-network presentation without adding transaction or email backends.

**Architecture:** Strengthen source contracts first, then update the home/footer presentation, local gear-list surfaces, and information page in independently testable slices. A focused `PaymentNetworkMarks` component renders official local brand-vector data from `simple-icons`; existing cart storage and catalog data stay untouched. Final evidence comes only from a freshly built static export.

**Tech Stack:** Next.js 16.2.10, React 19.2.7, TypeScript 5.7.2, Tailwind CSS 4.1.11, Lucide React 0.468.0, simple-icons 16.26.0, Node test runner, Playwright CLI, local JSON and reviewed local images.

## Global Constraints

- Preserve all existing tracked and untracked user work.
- Do not reset, restore, clean, switch branches, create a worktree, stage, commit, push, or create a PR.
- Do not edit product catalog JSON, image-review records, source-audit records, curation data, or files under `public/images/products/`.
- Do not add Shopify, payment processing, order creation, inventory, tax, shipping, fulfillment, accounts, or an email backend.
- Keep Checkout, newsletter, and five payment-network marks visible only within the approved visual-only boundary.
- Do not report a transaction, subscription, inventory, delivery, or account action as successful.
- Public copy must not use `demo`, `prototype`, `test`, `testing`, `static storefront`, `coming soon`, `waiting`, `not live`, `unavailable`, or equivalent launch-status wording.
- Keep the home-page section order, imagery, animation, featured products, category links, product records, and reviewed images unchanged.
- Use TDD for every implementation slice: focused RED, minimum GREEN, then proportional regression.
- Use the real production static export for final Playwright acceptance; development-server evidence is not accepted.

---

## File Map

- Create `components/payment-network-marks.tsx`: render the five local official brand marks without links or payment-acceptance claims.
- Modify `app/page.tsx`: production-facing trust strip, visual newsletter, footer links, payment marks, and copyright.
- Modify `components/cart-drawer.tsx`: gear-list terminology and visible disabled Checkout.
- Modify `components/cookie-banner.tsx`: concise local-storage privacy notice without implementation-status language.
- Modify `app/policies/page.tsx`: Privacy, Terms, and Product Information content.
- Modify `app/globals.css`: newsletter controls, footer marks/legal row, removal of handcrafted badge styles, and responsive behavior.
- Modify `lib/commerce-truthfulness.test.ts`: public-copy, footer, newsletter, information-page, and frozen-category-link contracts.
- Modify `lib/cart.test.ts`: gear-list and Checkout contracts while retaining cart behavior contracts.
- Modify `package.json` and `package-lock.json`: add exact `simple-icons` 16.26.0 dependency.
- Create `design-production-facing-content-qa.md`: independent TDD, visual, interaction, accessibility, and full-verification evidence.
- Create evidence under `output/playwright/production-facing-content/`.

---

### Task 1: Production-facing public-copy contracts

**Files:**
- Modify: `lib/commerce-truthfulness.test.ts`
- Modify: `lib/cart.test.ts`

**Interfaces:**
- Consumes: current source files read through `readSource(relativePath)`.
- Produces: source contracts that all later tasks must satisfy.

- [ ] **Step 1: Replace the old demo-disclosure test with a failing production-copy contract**

In `lib/commerce-truthfulness.test.ts`, replace `public storefront surfaces disclose the real demo and data boundaries` and update the unsupported-claims test so the five approved brand names are no longer forbidden. Add:

```ts
test("home uses approved brand language without launch-status copy", () => {
  const home = readSource("../app/page.tsx");
  const publicSource = home.toLowerCase();

  for (const forbidden of [
    "demo",
    "prototype",
    "static storefront",
    "coming soon",
    "waiting",
    "not live",
    "unavailable"
  ]) {
    assert.ok(!publicSource.includes(forbidden), `launch-status copy remains: ${forbidden}`);
  }

  for (const contract of [
    "Curated outdoor gear",
    "Build your kit",
    "Clear pricing",
    "Product provenance",
    "Stay on the trail"
  ]) {
    assert.ok(home.includes(contract), `missing production-facing home contract: ${contract}`);
  }
});

test("visual-only newsletter cannot submit or claim a completed service", () => {
  const home = readSource("../app/page.tsx");

  assert.match(home, /<form className="newsletter-form">/);
  assert.doesNotMatch(home, /<form className="newsletter-form"[^>]*action=/);
  assert.match(home, /<input[\s\S]*type="email"[\s\S]*disabled/);
  assert.match(home, /<button[\s\S]*type="submit"[\s\S]*disabled/);

  for (const forbiddenClaim of [
    "subscription confirmed",
    "Thanks for subscribing"
  ]) {
    assert.ok(!home.includes(forbiddenClaim), `unsupported service claim remains: ${forbiddenClaim}`);
  }
});
```

Keep the existing category-link test unchanged. In the first unsupported-claims test, remove only `Visa`, `Mastercard`, `Amex`, `PayPal`, and `Apple Pay` from the forbidden list; retain the other unsupported commerce claims.

- [ ] **Step 2: Replace the old cart-boundary assertions with a failing visual-only Checkout contract**

In `lib/cart.test.ts`, rename the final test to `cart drawer preserves gear-list behavior and a visual-only checkout control`. Retain all modal, keyboard, quantity, and mutation assertions. Replace the two old checkout-copy strings with:

```ts
for (const contract of [
  'id="cart-drawer-title">Your Kit',
  'className="cart-checkout" disabled type="button"',
  ">Checkout<"
]) {
  assert.ok(drawer.includes(contract), `missing drawer contract: ${contract}`);
}

for (const forbidden of [
  "Online checkout is not available",
  "does not process payments",
  "create orders",
  "cart-demo-note"
]) {
  assert.ok(!drawer.includes(forbidden), `obsolete cart copy remains: ${forbidden}`);
}
```

- [ ] **Step 3: Run focused tests and confirm RED**

Run:

```powershell
node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --experimental-strip-types --test --test-name-pattern="approved brand language|visual-only newsletter|gear-list behavior" lib/commerce-truthfulness.test.ts lib/cart.test.ts
```

Expected: non-zero exit. Failures must identify the current demo/status copy, missing disabled newsletter form, and old cart wording. If a failure is a syntax or fixture error, repair the test before proceeding.

- [ ] **Step 4: Check the test-only diff**

Run:

```powershell
git diff --check -- lib/commerce-truthfulness.test.ts lib/cart.test.ts
git status --short -- lib/commerce-truthfulness.test.ts lib/cart.test.ts
```

Expected: no whitespace errors; only the two intended existing user files are modified and remain unstaged.

---

### Task 2: Home trust strip and visual-only newsletter

**Files:**
- Modify: `app/page.tsx`
- Modify: `app/globals.css`
- Test: `lib/commerce-truthfulness.test.ts`

**Interfaces:**
- Consumes: the existing `trust` array and existing `.newsletter-*` styles.
- Produces: four approved trust items and a visible, natively disabled newsletter form.

- [ ] **Step 1: Add exact failing newsletter semantics to the source contract**

Extend `visual-only newsletter cannot submit or claim a completed service` with:

```ts
assert.match(home, /aria-label="Email updates"/);
assert.match(home, /placeholder="Email address"/);
assert.match(home, />Join the list</);
assert.doesNotMatch(home, /localStorage[\s\S]*newsletter/);
```

- [ ] **Step 2: Run the newsletter-focused test and confirm RED**

Run:

```powershell
node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --experimental-strip-types --test --test-name-pattern="visual-only newsletter" lib/commerce-truthfulness.test.ts
```

Expected: non-zero exit because the current section is a status block rather than a form.

- [ ] **Step 3: Replace only trust-strip content and icons**

In `app/page.tsx`, replace `CircleOff` with `Compass` in the Lucide imports and change `trust` to:

```tsx
const trust = [
  {
    icon: Compass,
    title: "Curated outdoor gear",
    copy: `${products.length} sourced products selected for weekends outside.`
  },
  {
    icon: ShoppingCart,
    title: "Build your kit",
    copy: "Keep your selections organized in one place as you browse."
  },
  {
    icon: Tags,
    title: "Clear pricing",
    copy: "Consistent prices make it easier to compare every category."
  },
  {
    icon: Database,
    title: "Product provenance",
    copy: "Source information stays visible on every product page."
  }
];
```

Change the trust-strip accessible label to `WILDPATH shopping principles`. Do not change its section position, mapping, icons sizes, or layout.

- [ ] **Step 4: Replace the newsletter status block with the approved visual layout**

In `app/page.tsx`, replace the current newsletter section with:

```tsx
<section className="newsletter" id="newsletter" aria-label="Email updates">
  <div className="container newsletter-inner">
    <div>
      <h2>Stay on the trail</h2>
      <p className="newsletter-copy">
        Field notes, thoughtful gear, and fresh ideas for your next weekend outside.
      </p>
    </div>
    <form className="newsletter-form">
      <div className="newsletter-row">
        <input
          className="input"
          type="email"
          placeholder="Email address"
          aria-label="Email address"
          disabled
        />
        <button className="button button-primary" type="submit" disabled>
          Join the list
        </button>
      </div>
    </form>
  </div>
</section>
```

Keep `app/page.tsx` as a server component. The no-action form plus disabled controls is the minimum server-rendered implementation and cannot submit.

- [ ] **Step 5: Apply minimal newsletter styling**

In `app/globals.css`, remove `.newsletter-status` rules and add:

```css
.newsletter-copy {
  max-width: 560px;
  margin: 14px 0 0;
  color: rgba(255, 255, 255, 0.78);
  line-height: 1.6;
}

.newsletter-form .input:disabled,
.newsletter-form .button:disabled {
  opacity: 0.72;
}
```

Keep `.newsletter-inner`, `.newsletter-form`, `.newsletter-row`, `.input`, and existing mobile stacking rules.

- [ ] **Step 6: Confirm GREEN and regression**

Run:

```powershell
node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --experimental-strip-types --test --test-name-pattern="approved brand language|visual-only newsletter" lib/commerce-truthfulness.test.ts
npm run test:storefront
npm run lint
git diff --check -- app/page.tsx app/globals.css lib/commerce-truthfulness.test.ts
```

Expected: focused tests, all storefront tests, and lint pass; no whitespace errors.

---

### Task 3: Official payment-network marks and production footer

**Files:**
- Create: `components/payment-network-marks.tsx`
- Modify: `app/page.tsx`
- Modify: `app/globals.css`
- Modify: `package.json`
- Modify: `package-lock.json`
- Test: `lib/commerce-truthfulness.test.ts`

**Interfaces:**
- Consumes: `SimpleIcon` values exported by `simple-icons`.
- Produces: `PaymentNetworkMarks(): JSX.Element`, rendered once in the footer.

- [ ] **Step 1: Install the exact local brand-vector dependency**

Run:

```powershell
npm install --save-exact simple-icons@16.26.0
```

Expected: `package.json` contains `"simple-icons": "16.26.0"`; lockfile updates only for this dependency. Do not install any payment SDK.

- [ ] **Step 2: Add a failing component-shape contract**

Add a separate payment/footer test in `lib/commerce-truthfulness.test.ts`:

```ts
test("footer renders neutral local payment marks and real information links", () => {
  const home = readSource("../app/page.tsx");
  const marks = readSource("../components/payment-network-marks.tsx");

  for (const icon of ["siVisa", "siMastercard", "siAmericanexpress", "siPaypal", "siApplepay"]) {
    assert.ok(marks.includes(icon), `missing payment-network mark: ${icon}`);
  }
  assert.match(marks, /export function PaymentNetworkMarks/);
  assert.match(marks, /aria-label="Payment networks"/);
  assert.match(marks, /aria-hidden="true"/);
  assert.doesNotMatch(marks, /<a\b/);
  assert.match(home, /<PaymentNetworkMarks \/>/);
  assert.ok(home.includes("© 2026 WILDPATH. All rights reserved."));

  for (const href of [
    '/policies/#privacy',
    '/policies/#terms',
    '/policies/#product-information'
  ]) {
    assert.ok(home.includes(`href="${href}"`), `missing information link: ${href}`);
  }

  for (const forbiddenClaim of ["Accepted payment methods", "We accept", "Secure payment"]) {
    assert.ok(!`${home}\n${marks}`.includes(forbiddenClaim), `unsupported payment claim remains: ${forbiddenClaim}`);
  }
});
```

- [ ] **Step 3: Run the payment-focused test and confirm RED**

Run:

```powershell
node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --experimental-strip-types --test --test-name-pattern="footer renders neutral" lib/commerce-truthfulness.test.ts
```

Expected: non-zero exit because the component file is absent.

- [ ] **Step 4: Create `PaymentNetworkMarks` from official local vector data**

Create `components/payment-network-marks.tsx`:

```tsx
import {
  siAmericanexpress,
  siApplepay,
  siMastercard,
  siPaypal,
  siVisa,
  type SimpleIcon
} from "simple-icons";

const networks: SimpleIcon[] = [
  siVisa,
  siMastercard,
  siAmericanexpress,
  siPaypal,
  siApplepay
];

export function PaymentNetworkMarks() {
  return (
    <div className="payment-methods" aria-label="Payment networks">
      <strong className="payment-title">Payment networks</strong>
      <div className="payment-rail" aria-hidden="true">
        {networks.map((network) => (
          <span className="payment-mark" key={network.slug} title={network.title}>
            <svg viewBox="0 0 24 24" focusable="false">
              <path d={network.path} fill={`#${network.hex}`} />
            </svg>
          </span>
        ))}
      </div>
    </div>
  );
}
```

This uses package-supplied brand paths; do not manually edit the paths, convert them to CSS drawings, or make the marks links.

- [ ] **Step 5: Replace footer status content with payment and legal structure**

In `app/page.tsx`:

1. Import `PaymentNetworkMarks`.
2. Change `Demo Storefront Notices` to `Product Information` with `/policies/#product-information`.
3. Replace `.footer-commerce` contents with `<PaymentNetworkMarks />` and a `Privacy choices` link to `/policies/#privacy`.
4. Replace the four technical footer links with Privacy, Terms, and Product Information.
5. Use the literal copyright `© 2026 WILDPATH. All rights reserved.`.

The resulting sections must be:

```tsx
<div className="footer-commerce">
  <PaymentNetworkMarks />
  <a className="privacy-choice" href="/policies/#privacy">
    Privacy choices
  </a>
</div>
<div className="footer-bottom">
  <span className="footer-links">
    <a href="/policies/#privacy">Privacy</a>
    <a href="/policies/#terms">Terms</a>
    <a href="/policies/#product-information">Product Information</a>
  </span>
  <span className="footer-rights">© 2026 WILDPATH. All rights reserved.</span>
</div>
```

- [ ] **Step 6: Remove handcrafted badge CSS and style the local vectors**

In `app/globals.css`, delete `.demo-commerce-status` and every `.payment-badge*` rule. Keep `.payment-methods`, `.payment-title`, and `.payment-rail`, then add:

```css
.payment-mark {
  display: grid;
  place-items: center;
  width: 58px;
  height: 34px;
  padding: 7px 10px;
  border-radius: 4px;
  background: #f7f7f3;
}

.payment-mark svg {
  display: block;
  width: 100%;
  height: 100%;
}
```

Retain current footer colors and responsive wrapping. Do not add background grids or copy the supplied reference site's brand styling.

- [ ] **Step 7: Confirm GREEN and regression**

Run:

```powershell
node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --experimental-strip-types --test --test-name-pattern="footer renders neutral|header and footer category" lib/commerce-truthfulness.test.ts
npm run test:storefront
npm run lint
npm run build
git diff --check -- components/payment-network-marks.tsx app/page.tsx app/globals.css package.json package-lock.json lib/commerce-truthfulness.test.ts
```

Expected: focused and storefront tests pass, lint passes, production build produces 147 static pages, and no whitespace errors occur.

---

### Task 4: Gear-list terminology, visual Checkout, and storage notice

**Files:**
- Modify: `components/cart-drawer.tsx`
- Modify: `components/cookie-banner.tsx`
- Modify: `app/globals.css`
- Test: `lib/cart.test.ts`
- Test: `lib/commerce-truthfulness.test.ts`

**Interfaces:**
- Consumes: current cart provider API and local-storage notice persistence.
- Produces: unchanged local gear-list behavior with new visitor-facing terminology.

- [ ] **Step 1: Add failing exact-copy contracts**

In `lib/cart.test.ts`, add:

```ts
assert.ok(drawer.includes("Your selected gear in one place."));
assert.ok(drawer.includes("Your kit is empty."));
assert.ok(drawer.includes("Add gear whenever you are ready."));
```

In `lib/commerce-truthfulness.test.ts`, add a separate test:

```ts
test("storage notice uses concise visitor-facing privacy language", () => {
  const storage = readSource("../components/cookie-banner.tsx");
  assert.ok(storage.includes("Your kit is saved in this browser."));
  assert.ok(storage.includes("Storage details"));
  for (const forbidden of ["demo", "unavailable", "not live"]) {
    assert.ok(!storage.toLowerCase().includes(forbidden), `obsolete storage copy remains: ${forbidden}`);
  }
});
```

- [ ] **Step 2: Run focused tests and confirm RED**

Run:

```powershell
node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --experimental-strip-types --test --test-name-pattern="storage notice uses|gear-list behavior" lib/commerce-truthfulness.test.ts lib/cart.test.ts
```

Expected: non-zero exit from old `Trail Cart`, empty-state, checkout, and storage-notice copy.

- [ ] **Step 3: Apply the minimum cart terminology change**

In `components/cart-drawer.tsx`:

- Change `Trail Cart` to `Your Kit`.
- Change the intro to `Your selected gear in one place.`
- Change the empty heading to `Your kit is empty.`
- Change the empty description to `Add gear whenever you are ready.`
- Keep the footer subtotal.
- Change the disabled button label to `Checkout`.
- Remove the `.cart-demo-note` paragraph entirely.

Do not change focus management, quantity inputs, add/remove behavior, storage identity, subtotal calculation, or dialog structure.

- [ ] **Step 4: Apply the minimum storage-notice copy change**

In `components/cookie-banner.tsx`, change only visible copy and link label:

```tsx
<p>
  Your kit is saved in this browser. You can clear it at any time from your browser settings.
</p>
```

Change the link label to `Storage details` and its destination to `/policies/#privacy`. Preserve the storage key, dismissal behavior, events, and local persistence.

- [ ] **Step 5: Remove obsolete cart-note CSS**

Delete `.cart-demo-note` from `app/globals.css`. Keep `.cart-checkout` disabled styling and `.button:disabled` behavior unchanged.

- [ ] **Step 6: Confirm GREEN and cart regression**

Run:

```powershell
node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --experimental-strip-types --test --test-name-pattern="storage notice uses|gear-list behavior|storefront add paths|cart provider owns" lib/commerce-truthfulness.test.ts lib/cart.test.ts
npm run test:storefront
npm run lint
git diff --check -- components/cart-drawer.tsx components/cookie-banner.tsx app/globals.css lib/cart.test.ts lib/commerce-truthfulness.test.ts
```

Expected: focused and complete storefront tests pass, lint passes, and cart behavior contracts remain intact.

---

### Task 5: Production-facing information page

**Files:**
- Modify: `app/policies/page.tsx`
- Test: `lib/commerce-truthfulness.test.ts`

**Interfaces:**
- Consumes: existing policy layout and anchor navigation.
- Produces: real local anchors `privacy`, `terms`, and `product-information` used by the footer and storage notice.

- [ ] **Step 1: Add a failing information-page contract**

Add to `lib/commerce-truthfulness.test.ts`:

```ts
test("information page exposes meaningful local privacy, terms, and product sections", () => {
  const policies = readSource("../app/policies/page.tsx");

  for (const contract of [
    'id: "privacy"',
    'title: "Privacy"',
    'id: "terms"',
    'title: "Terms"',
    'id: "product-information"',
    'title: "Product Information"',
    "saved in your browser",
    "Amazon Berkeley Objects",
    "Open Icecat"
  ]) {
    assert.ok(policies.includes(contract), `missing information-page contract: ${contract}`);
  }

  for (const forbidden of [
    "Demo Status",
    "Transactions Unavailable",
    "Before Live Commerce",
    "verified merchant policies",
    "priceSource:"
  ]) {
    assert.ok(!policies.includes(forbidden), `obsolete information-page copy remains: ${forbidden}`);
  }
});
```

- [ ] **Step 2: Run the information-page test and confirm RED**

Run:

```powershell
node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --experimental-strip-types --test --test-name-pattern="information page exposes" lib/commerce-truthfulness.test.ts
```

Expected: non-zero exit because the old notice IDs and status content remain.

- [ ] **Step 3: Replace the notices data with three factual sections**

In `app/policies/page.tsx`, rename `notices` to `informationSections` and use:

```tsx
const informationSections = [
  {
    id: "privacy",
    title: "Privacy",
    body: [
      "Your kit is saved in your browser so your selections can remain available after a refresh.",
      "You can remove individual items, clear your kit, or remove this site's stored data through your browser settings."
    ]
  },
  {
    id: "terms",
    title: "Terms",
    body: [
      "WILDPATH content is provided for personal product discovery and trip planning.",
      "Product names, descriptions, images, and third-party marks remain the property of their respective owners."
    ]
  },
  {
    id: "product-information",
    title: "Product Information",
    body: [
      "Product records draw from the Amazon Berkeley Objects dataset and Open Icecat. Source and provenance links appear on product pages when available.",
      "WILDPATH presents catalog prices consistently by category. Product details should be checked against the linked original source when planning your kit."
    ]
  }
];
```

Update both mappings to `informationSections`. Change the aside label to `Information sections`, kicker to `WILDPATH information`, `h1` to `Privacy, Terms & Product Information`, and intro to `Details about browser storage, site use, and the product information presented by WILDPATH.`

- [ ] **Step 4: Confirm GREEN and link consistency**

Run:

```powershell
node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --experimental-strip-types --test --test-name-pattern="production-facing|information page exposes|header and footer category" lib/commerce-truthfulness.test.ts
npm run test:storefront
npm run lint
npm run build
git diff --check -- app/policies/page.tsx app/page.tsx components/cookie-banner.tsx lib/commerce-truthfulness.test.ts
```

Expected: focused and complete storefront tests pass, lint passes, build produces 147 pages, and every footer/storage anchor exists in the information data.

---

### Task 6: Production static-export browser acceptance and final QA

**Files:**
- Create: `design-production-facing-content-qa.md`
- Create evidence: `output/playwright/production-facing-content/`

**Interfaces:**
- Consumes: freshly built `out/` and all implementation tasks.
- Produces: independent completion evidence; no Git write operation.

- [ ] **Step 1: Invoke required verification workflows**

Before claiming completion, read and follow:

- Superpowers `verification-before-completion`;
- Playwright CLI skill;
- the selected frontend implementation skill's verification guidance.

Do not reuse historical QA results as current evidence.

- [ ] **Step 2: Build the final production static export**

Run:

```powershell
npm run build
```

Expected: exit 0 and 147 generated static pages.

- [ ] **Step 3: Serve only the freshly built `out/`**

Verify port 3101 before reuse. If it is not serving the current export, start:

```powershell
Start-Process -FilePath python -ArgumentList @('-m','http.server','3101','--bind','127.0.0.1','--directory','out') -WindowStyle Hidden
```

Expected: `http://127.0.0.1:3101/` serves the fresh static files. Do not use `npm run dev` or `next dev`.

- [ ] **Step 4: Verify the production home and footer at 1440×1024**

Using Playwright CLI, open the home page, snapshot before interactions, and verify:

- the four approved trust headings;
- newsletter heading, email input, and Join the list button;
- both newsletter controls are disabled and produce no success state;
- Payment networks contains five visible local SVG marks;
- copyright and three information links are visible;
- no public forbidden launch-status copy;
- `scrollWidth === clientWidth === 1440`;
- console 0 errors and 0 warnings;
- zero broken inspected images or SVGs.

Capture `output/playwright/production-facing-content/01-home-footer-desktop.png` and inspect it with `view_image` before acceptance.

- [ ] **Step 5: Verify the production mobile layout at 390×844**

At 390×844, verify trust items, newsletter controls, payment marks, legal links, and copyright stack without clipping or overlap. Require 44px minimum visible control height where applicable and `scrollWidth === clientWidth === 390`.

Capture and inspect `02-home-footer-mobile.png`.

- [ ] **Step 6: Verify local gear-list behavior and visual Checkout**

Add a real product to the kit, open the dialog, and verify product identity, variant, local image, unit price, quantity, subtotal, increase, decrease, removal, focus entry, Escape, and focus restoration. Confirm Checkout is visible, disabled, has no navigation or handler, and creates no order/payment/success state.

Capture and inspect `03-kit-desktop.png` and `04-kit-mobile.png`.

- [ ] **Step 7: Verify information links and storage notice**

From the footer and storage notice, activate Privacy, Terms, and Product Information links. After each navigation, take a fresh snapshot and confirm the matching heading/anchor is visible. Confirm no dead links, missing sections, or launch-status copy.

Capture and inspect `05-information-page.png`.

- [ ] **Step 8: Scan rendered public text**

Collect visible text from `/`, `/policies/`, `/collections/`, and one product page. Case-insensitively require zero occurrences of:

```text
demo
prototype
static storefront
coming soon
waiting
not live
unavailable
```

Do not treat developer source, tests, documentation, hidden Next.js payloads, or image filenames as visitor-visible copy.

- [ ] **Step 9: Regress all 140 Collection images**

Incrementally scroll the real production Collections page until every product image has entered the viewport. Require:

```text
total: 140
loaded: 140
unloaded: 0
broken: 0
```

Also require console 0 errors/warnings and width equality at 390px.

- [ ] **Step 10: Run the complete fresh verification baseline**

Run:

```powershell
npm run validate:catalog-image-reviews
npm run validate:catalog-sample-mode
npm run test:scrape
npm run test:storefront
npm run lint
npm run build
git diff --check
git status --short
```

Expected: 140 products pass both catalog validations, 28/28 scrape tests pass, all storefront tests pass, lint and build pass, 147 pages are generated, and `git diff --check` has no whitespace error beyond already known line-ending warnings.

- [ ] **Step 11: Write the independent QA report**

Create `design-production-facing-content-qa.md` with:

- approved scope and explicit non-goals;
- RED and GREEN command/result evidence for every task;
- accepted screenshot paths and viewport sizes;
- rendered forbidden-copy scan results;
- newsletter and Checkout disabled-semantics evidence;
- five payment-mark rendering evidence and neutral-label confirmation;
- information-link navigation evidence;
- local gear-list regression evidence;
- accessibility spot-check limits;
- console, overflow, broken-asset, and 140-image counts;
- full final command results;
- confirmation that catalog JSON, reviewed images, Shopify, payment, order, and email systems were not changed or added.

- [ ] **Step 12: Final no-Git-write checkpoint**

Run:

```powershell
git diff --check
git status --short
```

Expected: all work remains unstaged; no commit, push, PR, branch switch, worktree, reset, restore, or clean operation occurred.
