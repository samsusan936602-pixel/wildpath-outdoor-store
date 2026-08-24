# WILDPATH Category Link Correction Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the seven named category links in the shared header and home footer open Collections with the matching category selected.

**Architecture:** Keep the existing navigation and footer data structures and replace only their category `href` literals. Extend the existing source-contract test so it proves both surfaces contain every approved category URL; do not introduce a helper, component, dependency, or routing abstraction.

**Tech Stack:** Next.js 16.2.10, React 19, TypeScript, Node test runner, Playwright CLI, static export.

## Global Constraints

- Preserve the current home-page design, layout, styling, imagery, animation, copy, product selection, and section order.
- Use the category query format already parsed by `CollectionBrowser`: `/collections/?category=<URL-encoded category>`.
- Do not change Hero links, Journal links, cart behavior, search behavior, product data, or Shopify/commerce architecture.
- Preserve `prefetch={false}` in the shared header.
- Do not add a routing abstraction, curation module, fallback system, page, component, or dependency.
- Preserve all existing tracked and untracked user work.
- Do not stage, commit, push, switch branches, create a PR, or alter Git history.

---

### Task 1: Correct and prove category destinations

**Files:**
- Modify: `lib/commerce-truthfulness.test.ts`
- Modify: `components/site-header.tsx:9-16`
- Modify: `app/page.tsx:20-26`

**Interfaces:**
- Consumes: `CollectionBrowser`'s existing `category` query parameter and the category labels exported by `lib/catalog.ts`.
- Produces: Fourteen corrected link records: seven in `nav` and seven in the home footer's `Shop` column.

- [ ] **Step 1: Add a failing source-contract test**

Append this test to `lib/commerce-truthfulness.test.ts`:

```ts
test("header and footer category links restore the matching collection", () => {
  const header = readSource("../components/site-header.tsx");
  const home = readSource("../app/page.tsx");
  const categoryLinks = [
    ["New Arrivals", "/collections/?category=New%20Arrivals"],
    ["Tents & Shelters", "/collections/?category=Tents%20%26%20Shelters"],
    ["Packs & Bags", "/collections/?category=Packs%20%26%20Bags"],
    ["Camp Kitchen", "/collections/?category=Camp%20Kitchen"],
    ["Lighting", "/collections/?category=Lighting"],
    ["Coolers", "/collections/?category=Coolers"],
    ["Hike & Explore", "/collections/?category=Hike%20%26%20Explore"]
  ] as const;

  for (const [label, href] of categoryLinks) {
    const linkLiteral = `{ label: "${label}", href: "${href}" }`;
    assert.ok(header.includes(linkLiteral), `header category link is incorrect: ${label}`);
    assert.ok(home.includes(linkLiteral), `footer category link is incorrect: ${label}`);
  }
});
```

- [ ] **Step 2: Run the focused test and confirm RED**

Run:

```powershell
node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --experimental-strip-types --test --test-name-pattern="header and footer category links" lib/commerce-truthfulness.test.ts
```

Expected: exit code `1`; the new test fails first on `New Arrivals` because both files still contain `/collections/`.

- [ ] **Step 3: Replace only the seven header category href values**

In `components/site-header.tsx`, make the beginning of `nav` exactly:

```ts
const nav = [
  { label: "New Arrivals", href: "/collections/?category=New%20Arrivals" },
  { label: "Tents & Shelters", href: "/collections/?category=Tents%20%26%20Shelters" },
  { label: "Packs & Bags", href: "/collections/?category=Packs%20%26%20Bags" },
  { label: "Camp Kitchen", href: "/collections/?category=Camp%20Kitchen" },
  { label: "Lighting", href: "/collections/?category=Lighting" },
  { label: "Coolers", href: "/collections/?category=Coolers" },
  { label: "Hike & Explore", href: "/collections/?category=Hike%20%26%20Explore" },
  { label: "Journal", href: "/journal/" }
];
```

- [ ] **Step 4: Replace only the seven home footer category href values**

In the `Shop` entry of `footerColumns` in `app/page.tsx`, use:

```ts
links: [
  { label: "New Arrivals", href: "/collections/?category=New%20Arrivals" },
  { label: "Tents & Shelters", href: "/collections/?category=Tents%20%26%20Shelters" },
  { label: "Packs & Bags", href: "/collections/?category=Packs%20%26%20Bags" },
  { label: "Camp Kitchen", href: "/collections/?category=Camp%20Kitchen" },
  { label: "Lighting", href: "/collections/?category=Lighting" },
  { label: "Coolers", href: "/collections/?category=Coolers" },
  { label: "Hike & Explore", href: "/collections/?category=Hike%20%26%20Explore" }
]
```

- [ ] **Step 5: Run the focused test and confirm GREEN**

Run the Step 2 command again.

Expected: exit code `0`; `1` test passes and the two unrelated commerce-truthfulness tests are skipped by the name pattern.

- [ ] **Step 6: Run the complete automated baseline**

Run:

```powershell
npm run test:storefront
npm run lint
npm run build
git diff --check
git status --short
```

Expected:

- Storefront suite passes all existing tests plus the new category-link test.
- ESLint exits `0`.
- Static build exits `0` and still emits the existing home, Collections, Journal, Policies, not-found, and 140 product-detail routes.
- `git diff --check` exits `0`; existing LF/CRLF warnings are acceptable.
- `git status --short` shows only preserved user work plus this task's three intended files and planning/spec documents.

- [ ] **Step 7: Verify desktop header, mobile menu, and footer in the production static export**

Build and serve `out/`, then use Playwright CLI against the production static export. For each surface:

1. Snapshot before interaction.
2. Activate a named category link.
3. Confirm the URL contains the encoded category value.
4. Confirm Collections displays the matching category heading and a non-zero item count.
5. Confirm keyboard focus remains visible, `scrollWidth === clientWidth`, visible images are loaded, and the console has zero errors.

Required samples:

- Desktop header: `Tents & Shelters`.
- Mobile menu at `390 × 844`: `Hike & Explore`.
- Home footer: `Camp Kitchen`.

Save accepted screenshots under `output/playwright/category-links-p1-a/` and inspect each saved image before citing it.

- [ ] **Step 8: Write the phase QA report**

Create `design-category-links-p1-a-qa.md` containing:

- Approved scope and explicit non-goals.
- RED/GREEN test evidence.
- Complete automated verification results.
- The three accepted browser screenshots and inspected states.
- Console, overflow, keyboard-focus, and visible-image results.
- Confirmation that home layout, copy, imagery, product selection, and commercial boundaries did not change.
- Remaining boundary: WILDPATH is still a static catalog with a local demo cart and no live checkout.

