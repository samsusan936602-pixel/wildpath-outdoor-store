import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const source = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");

test("account hub retains its required customer and navigation contracts", () => {
  const account = source("../components/account-dashboard.tsx");

  for (const contract of [
    "ready",
    "router.replace",
    "Order history",
    "Customer service",
    "updateProfile",
    "signOut"
  ]) assert.ok(account.includes(contract), `missing account contract: ${contract}`);
});

test("order details retain safe query and ownership contracts", () => {
  const order = source("../components/order-detail.tsx");

  for (const contract of [
    "URLSearchParams",
    "findAccountOrder",
    "Delivery address",
    "Payment summary",
    "Order not found"
  ]) assert.ok(order.includes(contract), `missing order contract: ${contract}`);

  assert.ok(!order.toLowerCase().includes("not available"), "order copy must remain calm and direct");
});

test("account dashboard restores its mounted guard during effect setup", () => {
  const account = source("../components/account-dashboard.tsx");

  assert.match(
    account,
    /useEffect\(\(\) => \{\s*mountedRef\.current = true;\s*return \(\) => \{ mountedRef\.current = false; \};\s*\}, \[\]\);/
  );
});

test("account profile drafts are initialized per account without a synchronization effect", () => {
  const account = source("../components/account-dashboard.tsx");

  assert.ok(account.includes("key={account.id}"), "profile content must reset when the signed-in account changes");
  assert.ok(account.includes("useState(account.name)"), "profile draft must initialize from its account");
  assert.ok(!account.includes("if (account) setName(account.name)"), "profile draft must not synchronize state in an effect");
});

test("order details defer reading browser location until after hydration", () => {
  const order = source("../components/order-detail.tsx");

  assert.ok(order.includes("queueMicrotask(() =>"), "location query read must be scheduled after hydration");
  assert.ok(order.includes("if (active) setId("), "scheduled location query read must respect effect cleanup");
});

test("account routes retain the storefront wrapper and metadata contracts", () => {
  const accountRoute = source("../app/account/page.tsx");
  const orderRoute = source("../app/account/order/page.tsx");

  assert.ok(accountRoute.includes("Your account | ORSC MAKEYON"));
  assert.ok(orderRoute.includes("Order details | ORSC MAKEYON"));

  for (const route of [accountRoute, orderRoute]) {
    for (const contract of ["SiteHeader solid", "CartDrawer", "SiteFooter", "metadata"]) {
      assert.ok(route.includes(contract), `missing route contract: ${contract}`);
    }
  }
});

test("account and order components emit their styling contract classes", () => {
  const shell = source("../components/account-shell.tsx");
  const account = source("../components/account-dashboard.tsx");
  const order = source("../components/order-detail.tsx");

  assert.match(shell, /className="account-form-card account-card"/);
  assert.match(account, /className="container collection-page account-dashboard"/);
  assert.match(account, /className="account-order-row"/);
  assert.match(order, /className="order-progress"/);
});
