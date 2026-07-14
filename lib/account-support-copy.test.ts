import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const customerSources = [
  "../app/account/page.tsx",
  "../app/account/login/page.tsx",
  "../app/account/register/page.tsx",
  "../app/account/recover/page.tsx",
  "../app/account/order/page.tsx",
  "../app/customer-service/page.tsx",
  "../components/account-dashboard.tsx",
  "../components/account-entry.tsx",
  "../components/account-shell.tsx",
  "../components/customer-provider.tsx",
  "../components/customer-service-form.tsx",
  "../components/login-form.tsx",
  "../components/order-detail.tsx",
  "../components/recover-form.tsx",
  "../components/register-form.tsx",
  "../components/support-history.tsx",
  "../app/policies/policy-content.ts"
] as const;

const readSource = (path: string) =>
  readFileSync(new URL(path, import.meta.url), "utf8");

test("account and support customer copy excludes internal-state language", () => {
  const source = customerSources.map(readSource).join("\n").toLowerCase();
  const forbiddenPhrases = [
    "demo",
    "simulation",
    "simulated",
    "mock data",
    "sample data",
    "test data",
    "placeholder",
    "staging",
    "coming later",
    "will be published",
    "not available"
  ];

  for (const phrase of forbiddenPhrases) {
    assert.ok(!source.includes(phrase), `customer source contains forbidden phrase: ${phrase}`);
  }
});

test("account and support styling exposes the responsive accessibility contract", () => {
  const css = readSource("../app/globals.css");
  const requiredSelectors = [
    ".account-shell",
    ".account-card",
    ".account-dashboard",
    ".account-order-row",
    ".order-progress",
    ".support-layout",
    ".support-form",
    ".support-history",
    ".attachment-list",
    ".status-badge",
    ".field-error",
    ".account-entry-initials"
  ];

  for (const selector of requiredSelectors) {
    assert.ok(css.includes(selector), `missing required selector: ${selector}`);
  }
  assert.match(css, /:focus-visible/);
  assert.match(css, /@media\s*\(max-width:\s*1000px\)/);
  assert.match(css, /@media\s*\(max-width:\s*640px\)/);
});
