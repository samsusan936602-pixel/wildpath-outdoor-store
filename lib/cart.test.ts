import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import {
  addCartLine,
  decreaseCartLine,
  getCartLineId,
  getCartSubtotal,
  getCartTotalQuantity,
  increaseCartLine,
  parseStoredCart,
  removeCartLine,
  serializeCart,
  setCartLineQuantity
} from "./cart.ts";
import type { CartMerchandise } from "./commerce/types.ts";

const merchandise = (
  overrides: Partial<CartMerchandise> = {}
): CartMerchandise => ({
  productId: "tent-1",
  variantId: "tent-1-green",
  productName: "Trail Tent",
  variantTitle: "Forest Green",
  imageSrc: "/images/products/tent-1.webp",
  unitPrice: 129.5,
  currency: "USD",
  ...overrides
});

test("merges repeated additions of the same product variant", () => {
  const item = merchandise();
  const lines = addCartLine(addCartLine([], item), item);

  assert.deepEqual(lines, [{ ...item, quantity: 2 }]);
});

test("keeps different variants of one product as separate lines", () => {
  const green = merchandise();
  const sand = merchandise({
    variantId: "tent-1-sand",
    variantTitle: "Sand",
    unitPrice: 139.5
  });
  const lines = addCartLine(addCartLine([], green), sand);

  assert.equal(lines.length, 2);
  assert.notEqual(getCartLineId(lines[0]), getCartLineId(lines[1]));
});

test("increases, decreases, sets, and removes a line by its stable identity", () => {
  const item = merchandise();
  const id = getCartLineId(item);
  const initial = addCartLine([], item);

  assert.equal(increaseCartLine(initial, id)[0].quantity, 2);
  assert.equal(decreaseCartLine([{ ...item, quantity: 2 }], id)[0].quantity, 1);
  assert.equal(setCartLineQuantity(initial, id, 4)[0].quantity, 4);
  assert.deepEqual(setCartLineQuantity(initial, id, 0), []);
  assert.deepEqual(removeCartLine(initial, id), []);
});

test("ignores invalid quantity updates without mutating cart state", () => {
  const item = merchandise();
  const id = getCartLineId(item);
  const initial = [{ ...item, quantity: 2 }];

  assert.deepEqual(setCartLineQuantity(initial, id, Number.NaN), initial);
  assert.deepEqual(setCartLineQuantity(initial, id, 1.5), initial);
  assert.deepEqual(setCartLineQuantity(initial, id, -1), initial);
});

test("calculates total quantity and subtotal from saved effective prices", () => {
  const green = { ...merchandise(), quantity: 2 };
  const sand = {
    ...merchandise({
      variantId: "tent-1-sand",
      variantTitle: "Sand",
      unitPrice: 139.5
    }),
    quantity: 1
  };

  assert.equal(getCartTotalQuantity([green, sand]), 3);
  assert.equal(getCartSubtotal([green, sand]), 398.5);
});

test("serializes and restores a valid versioned cart", () => {
  const lines = [{ ...merchandise(), quantity: 2 }];

  assert.deepEqual(parseStoredCart(serializeCart(lines)), lines);
});

test("discards missing, corrupt, obsolete, or structurally invalid storage", () => {
  const invalidPayloads = [
    null,
    "",
    "not json",
    JSON.stringify({ version: 0, lines: [] }),
    JSON.stringify({ version: 1, lines: "not an array" }),
    JSON.stringify({ version: 1, lines: [{ ...merchandise(), quantity: 0 }] }),
    JSON.stringify({
      version: 1,
      lines: [{ ...merchandise(), quantity: 1, unitPrice: -1 }]
    }),
    JSON.stringify({
      version: 1,
      lines: [{ ...merchandise(), quantity: 1, currency: "EUR" }]
    }),
    JSON.stringify({
      version: 1,
      lines: [{ ...merchandise(), quantity: 1, variantId: "" }]
    })
  ];

  for (const payload of invalidPayloads) {
    assert.deepEqual(parseStoredCart(payload), []);
  }
});

test("cart provider owns versioned persistence, cross-tab sync, and explicit mutations", () => {
  const source = readFileSync(
    new URL("../components/cart-provider.tsx", import.meta.url),
    "utf8"
  );

  for (const contract of [
    "CART_STORAGE_KEY",
    'addEventListener("storage"',
    "increaseLine",
    "decreaseLine",
    "setLineQuantity",
    "removeLine",
    "announcement",
    "returnFocusTarget",
    "added to kit."
  ]) {
    assert.match(source, new RegExp(contract.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  }

  assert.ok(!source.includes("added to cart."));
});

test("storefront add paths pass real variant merchandise into the cart", () => {
  const button = readFileSync(
    new URL("../components/add-to-cart-button.tsx", import.meta.url),
    "utf8"
  );
  const card = readFileSync(
    new URL("../components/product-card.tsx", import.meta.url),
    "utf8"
  );
  const detail = readFileSync(
    new URL("../app/products/[handle]/page.tsx", import.meta.url),
    "utf8"
  );

  assert.match(button, /merchandise: CartMerchandise/);
  assert.match(button, /addItem\(merchandise, event\.currentTarget\)/);
  assert.match(card, /variantId:/);
  assert.match(card, /unitPrice:/);
  assert.match(detail, /ProductPurchasePanel product=\{product\}/);
});

test("cart drawer preserves gear-list behavior and routes checkout", () => {
  const drawer = readFileSync(
    new URL("../components/cart-drawer.tsx", import.meta.url),
    "utf8"
  );
  const css = readFileSync(
    new URL("../app/globals.css", import.meta.url),
    "utf8"
  );
  const header = readFileSync(
    new URL("../components/site-header.tsx", import.meta.url),
    "utf8"
  );

  for (const contract of [
    'role="dialog"',
    'aria-modal="true"',
    'aria-labelledby="cart-drawer-title"',
    'aria-live="polite"',
    'event.key === "Escape"',
    'event.key === "Tab"',
    'document.body.style.overflow = "hidden"',
    "increaseLine",
    "decreaseLine",
    "setLineQuantity",
    "removeLine"
  ]) {
    assert.ok(drawer.includes(contract), `missing drawer contract: ${contract}`);
  }

  for (const contract of [
    'id="cart-drawer-title">Your Kit',
    'className="cart-checkout" href="/checkout/"',
    "Checkout",
    "Your selected gear in one place.",
    "Your kit is empty.",
    "Add gear whenever you are ready.",
    "Standard shipping is free at $75. Tax is calculated at checkout."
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

  assert.match(drawer, /line\.variantTitle\.toLowerCase\(\) !== "default"/);
  assert.match(drawer, /getShopperTitle\(product\)/);
  assert.match(css, /\.cart-line img\s*\{[\s\S]*?object-fit:\s*contain/);
  assert.doesNotMatch(css, /\.cart-line img\s*\{[\s\S]*?object-fit:\s*cover/);

  assert.match(header, /openCart\(event\.currentTarget\)/);
  assert.match(header, /Open cart, \$\{totalQuantity\} items/);
});
