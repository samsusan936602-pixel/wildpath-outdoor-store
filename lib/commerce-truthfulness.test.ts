import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const readSource = (relativePath: string) =>
  readFileSync(new URL(relativePath, import.meta.url), "utf8");

test("product pages route catalog prose through the English customer-copy boundary", () => {
  const page = readSource("../app/products/[handle]/page.tsx");

  assert.match(page, /getEnglishShopperSpecifications/);
  assert.match(page, /getEnglishShopperSpecifications\(product\)/);
  assert.doesNotMatch(page, /getShopperSpecificationGroups\(\s*product\.specifications/);
});

test("public identity and footer use the approved ORSC MAKEYON contract", () => {
  const footer = readSource("../components/site-footer.tsx");
  const publicIdentity = [
    footer,
    readSource("../app/page.tsx"),
    readSource("../app/layout.tsx"),
    readSource("../components/site-header.tsx")
  ].join("\n");

  assert.match(publicIdentity, /ORSC MAKEYON/);
  assert.doesNotMatch(publicIdentity, />\s*WILDPATH\s*</);
  assert.match(footer, /Denver, Colorado/);
  assert.match(footer, /© 2026 ORSC MAKEYON\. All rights reserved\./);

  for (const [label, href] of [
    ["Privacy", "/policies/privacy/"],
    ["Terms", "/policies/terms/"],
    ["Shipping", "/policies/shipping/"],
    ["Returns & Refunds", "/policies/returns-refunds/"],
    ["Customer Service", "/customer-service/"],
    ["Accessibility", "/policies/accessibility/"],
    ["Product Information", "/policies/product-information/"]
  ]) {
    assert.equal(
      footer.split(`["${label}", "${href}"]`).length - 1,
      1,
      `${label} route must appear exactly once in the footer data`
    );
  }

  assert.match(readSource("../app/page.tsx"), /<SiteFooter\s*\/>/);
});

test("approved footer styling has editorial desktop and responsive layouts", () => {
  const css = readSource("../app/globals.css");

  assert.match(css, /\.footer-wordmark\s*\{/);
  assert.match(css, /grid-template-columns:\s*minmax\(0,\s*1\.55fr\)\s+repeat\(3,/);
  assert.match(css, /\.footer-location\s*\{/);
  assert.match(css, /@media[\s\S]*\.footer-grid[\s\S]*grid-template-columns:\s*1fr\s+1fr/);
});

test("policy system exposes approved English routes and operating terms", () => {
  const content = readSource("../app/policies/policy-content.ts");
  const route = readSource("../app/policies/[section]/page.tsx");

  for (const slug of [
    "privacy",
    "terms",
    "shipping",
    "returns-refunds",
    "customer-service",
    "accessibility",
    "product-information"
  ]) {
    assert.match(content, new RegExp(`slug: "${slug}"`));
  }

  for (const fact of [
    "ORSC MAKEYON INC",
    "20261739934",
    "Orrin Scott Mackey",
    "860-213-5468",
    "1800 Wazee St STE 301",
    "Column N.A.",
    "1 Letterman Drive, Building A, Suite A4-700",
    "US$75",
    "1–2 business days",
    "3–7 business days",
    "7 calendar days",
    "original payment method",
    "5–10 business days"
  ]) {
    assert.ok(content.includes(fact), `missing approved policy fact: ${fact}`);
  }

  assert.match(route, /generateStaticParams/);
  assert.match(route, /Last updated:/);
  assert.match(route, /<SiteFooter\s*\/>/);
  assert.doesNotMatch(content, /routing number|account number/i);
  assert.doesNotMatch(
    content,
    /when (?:ordering and )?customer-service systems are connected|will identify|will publish|will be published|before live ordering|before .* enabled|placeholder contact|unmonitored|future channel|connected order system|will be finalized|will be selected|will be shown/i
  );
  assert.doesNotMatch(content, /鈥/);
  for (const range of ["1–2 business days", "3–7 business days", "5–10 business days"]) {
    assert.ok(content.includes(range), `missing readable policy range: ${range}`);
  }
  assert.match(content, /Record a privacy request/);
  assert.match(content, /Use the Customer Service form to record the request details/);
  assert.doesNotMatch(content, /review your request|someone receives/i);
  assert.match(content, /linkHref: "\/customer-service\/"/);
  assert.match(route, /href=\{item\.linkHref\}/);
});

test("every public storefront page renders the shared ORSC MAKEYON footer", () => {
  for (const relativePath of [
    "../app/page.tsx",
    "../app/collections/page.tsx",
    "../app/journal/page.tsx",
    "../app/policies/page.tsx",
    "../app/policies/[section]/page.tsx",
    "../app/products/[handle]/page.tsx"
  ]) {
    const source = readSource(relativePath);
    assert.match(source, /import \{ SiteFooter \}/, relativePath);
    assert.match(source, /<SiteFooter\s*\/>/, relativePath);
  }
});

test("privacy entry points use static-host-safe document navigation", () => {
  const footer = readSource("../components/site-footer.tsx");
  const storage = readSource("../components/cookie-banner.tsx");

  assert.match(footer, /<a className="privacy-choice" href="\/policies\/privacy\/">/);
  assert.match(storage, /<a className="button button-ghost" href="\/policies\/privacy\/">/);
  assert.doesNotMatch(`${footer}\n${storage}`, /import Link from "next\/link"/);
});

test("public storefront surfaces do not promise unsupported commerce capabilities", () => {
  const source = [
    readSource("../app/page.tsx"),
    readSource("../app/policies/page.tsx"),
    readSource("../components/site-header.tsx"),
    readSource("../components/cookie-banner.tsx")
  ].join("\n");

  const unsupportedClaims = [
    "Free Shipping $75+",
    "60-Day Returns",
    "warranty support",
    "Accepted payment methods",
    "Secure payment",
    "Order Tracking",
    "Sustainability",
    "Careers",
    "Affiliate Program",
    "Orders ship from US fulfillment partners",
    "original payment method",
    "confirmed orders",
    "Manufacturer warranties vary by product",
    "defective-on-arrival",
    "Advertising and analytics partners",
    "account, order, payment"
  ];

  for (const claim of unsupportedClaims) {
    assert.ok(!source.includes(claim), `unsupported public claim remains: ${claim}`);
  }
});

test("home uses approved brand language without launch-status copy", () => {
  const home = readSource("../app/page.tsx");

  for (const forbidden of [
    "Demo catalog",
    "Local demo cart",
    "No live checkout",
    "Email updates unavailable",
    'aria-label="Demo storefront facts"'
  ]) {
    assert.ok(!home.includes(forbidden), `launch-status home copy remains: ${forbidden}`);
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
  assert.match(home, /aria-label="Email updates"/);
  assert.match(home, /placeholder="Email address"/);
  assert.match(home, />\s*Join the list\s*</);
  assert.doesNotMatch(home, /localStorage[\s\S]*newsletter/);

  for (const forbiddenClaim of [
    "subscription confirmed",
    "Thanks for subscribing"
  ]) {
    assert.ok(!home.includes(forbiddenClaim), `unsupported service claim remains: ${forbiddenClaim}`);
  }
});

test("footer renders neutral local payment marks and real information links", () => {
  const footer = readSource("../components/site-footer.tsx");
  const marks = readSource("../components/payment-network-marks.tsx");

  for (const icon of [
    "siVisa",
    "siMastercard",
    "siAmericanexpress",
    "siPaypal",
    "siApplepay"
  ]) {
    assert.ok(marks.includes(icon), `missing payment-network mark: ${icon}`);
  }
  assert.match(marks, /export function PaymentNetworkMarks/);
  assert.match(marks, /aria-label="Payment networks"/);
  assert.match(marks, /aria-hidden="true"/);
  assert.doesNotMatch(marks, /<a\b/);
  assert.match(footer, /<PaymentNetworkMarks \/>/);
  assert.ok(footer.includes("© 2026 ORSC MAKEYON. All rights reserved."));

  for (const href of [
    "/policies/privacy/",
    "/policies/terms/",
    "/policies/product-information/"
  ]) {
    assert.ok(footer.includes(href), `missing information link: ${href}`);
  }

  for (const forbiddenClaim of [
    "Accepted payment methods",
    "We accept",
    "Secure payment"
  ]) {
    assert.ok(!`${footer}\n${marks}`.includes(forbiddenClaim), `unsupported payment claim remains: ${forbiddenClaim}`);
  }
});

test("storage notice uses concise visitor-facing privacy language", () => {
  const storage = readSource("../components/cookie-banner.tsx");
  assert.ok(storage.includes("Your kit is saved in this browser."));
  assert.ok(storage.includes("Storage details"));
  for (const forbidden of ["demo", "unavailable", "not live"]) {
    assert.ok(!storage.toLowerCase().includes(forbidden), `obsolete storage copy remains: ${forbidden}`);
  }
});

test("policy directory exposes the approved destinations without legacy status copy", () => {
  const policies = [
    readSource("../app/policies/page.tsx"),
    readSource("../app/policies/policy-content.ts")
  ].join("\n");

  for (const contract of [
    'slug: "privacy"',
    'title: "Privacy Policy"',
    'slug: "terms"',
    'title: "Terms of Use and Sale"',
    'slug: "product-information"',
    'title: "Product Information"',
    "stored in the current browser",
    "ORSC MAKEYON INC"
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

test("shared product cards omit missing-rating and missing-color filler", () => {
  const card = readSource("../components/product-card.tsx");
  const header = readSource("../components/site-header.tsx");
  const detail = readSource("../app/products/[handle]/page.tsx");

  assert.ok(!card.includes("Not rated yet"));
  assert.ok(!card.includes("No colors"));
  assert.ok(!card.includes("Add unavailable"));
  assert.ok(!card.includes("product.rating"));
  assert.match(card, /getShopperTitle\(product\)/);
  assert.match(card, /className="product-card-kicker">\{product\.category\}/);
  assert.match(card, /className="product-card-swatches swatches"/);
  assert.match(card, /className="product-card-action"/);
  assert.ok(!card.includes("getProductVendor"));
  assert.ok(!card.includes('<div className="vendor">'));
  assert.match(header, /\{getShopperTitle\(product\)\}/);
  assert.ok(!header.includes("<span>{product.brand}</span>"));
  assert.ok(!detail.includes("<span>{product.brand}</span>"));
});

test("header and footer category links restore the matching collection", () => {
  const header = readSource("../components/site-header.tsx");
  const footer = readSource("../components/site-footer.tsx");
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
    assert.ok(
      header.includes(linkLiteral),
      `header category link is incorrect: ${label}`
    );
    assert.ok(
      footer.includes(`["${label}", "${href}"]`),
      `footer category link is incorrect: ${label}`
    );
  }
});

test("product detail avoids missing-data filler and unsupported commerce claims", () => {
  const source = [
    readSource("../app/products/[handle]/page.tsx"),
    readSource("../components/product-purchase-panel.tsx")
  ].join("\n");

  for (const forbidden of [
    "SKU unavailable",
    "Not rated yet",
    "demo product",
    "waiting for data",
    "in stock",
    "ships",
    "shipping",
    "returns",
    "warranty"
  ]) {
    assert.ok(!source.toLowerCase().includes(forbidden.toLowerCase()), `unsupported product-detail copy remains: ${forbidden}`);
  }
});
