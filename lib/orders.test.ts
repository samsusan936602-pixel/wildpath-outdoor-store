import assert from "node:assert/strict";
import test from "node:test";
import {
  createPresetOrders,
  findAccountOrder,
  getOrderTotal
} from "./orders.ts";

const products = [
  { id: "p-1", handle: "trail-tee", title: "Trail Tee", imageSrc: "/p-1.webp", unitPrice: 34.5 },
  { id: "p-2", handle: "ridge-hat", title: "Ridge Hat", imageSrc: "/p-2.webp", unitPrice: 41 },
  { id: "p-3", handle: "camp-mug", title: "Camp Mug", imageSrc: "/p-3.webp", unitPrice: 18.25 },
  { id: "p-4", handle: "daypack", title: "Daypack", imageSrc: "/p-4.webp", unitPrice: 29.5 },
  { id: "p-5", handle: "headlamp", title: "Headlamp", imageSrc: "/p-5.webp", unitPrice: 52.25 },
  { id: "p-6", handle: "water-bottle", title: "Water Bottle", imageSrc: "/p-6.webp", unitPrice: 11 }
] as const;

test("creates three preset orders from six products and rejects undersized input", () => {
  assert.throws(
    () => createPresetOrders("acct-1", "Alex Morgan", products.slice(0, 4)),
    /at least five products/i
  );

  const orders = createPresetOrders("acct-1", "Alex Morgan", products);

  assert.equal(orders.length, 3);
  assert.deepEqual(orders.map((order) => order.status), [
    "Processing",
    "In transit",
    "Delivered"
  ]);
  assert.ok(orders.every((order) => order.accountId === "acct-1"));
  assert.deepEqual(orders.map((order) => order.id), ["acct-1-01", "acct-1-02", "acct-1-03"]);
  assert.deepEqual(orders.map((order) => order.number), ["OR-2607-01", "OR-2607-02", "OR-2607-03"]);
  assert.deepEqual(orders.map((order) => order.placedAt), [
    "2026-07-08",
    "2026-06-24",
    "2026-05-17"
  ]);
  assert.deepEqual(orders.map((order) => order.lines.map((line) => line.id)), [
    ["p-1", "p-2"],
    ["p-3"],
    ["p-4", "p-5"]
  ]);
  assert.deepEqual(orders.map((order) => order.lines.map((line) => line.quantity)), [
    [1, 1],
    [1],
    [1, 1]
  ]);
  assert.deepEqual(orders.map((order) => order.deliveryAddress), [
    ["Alex Morgan", "San Francisco, CA"],
    ["Alex Morgan", "San Francisco, CA"],
    ["Alex Morgan", "San Francisco, CA"]
  ]);
  assert.deepEqual(orders.map((order) => order.paymentSummary), [
    "Visa ending in 4242",
    "Visa ending in 4242",
    "Visa ending in 4242"
  ]);
  assert.equal(orders[0].trackingReference, undefined);
  assert.match(orders[1].trackingReference ?? "", /^TRK-/);
  assert.match(orders[2].trackingReference ?? "", /^TRK-/);
  assert.deepEqual(orders.map((order) => order.subtotal), [75.5, 18.25, 81.75]);
  assert.deepEqual(orders.map((order) => order.shipping), [0, 9.95, 0]);
  assert.deepEqual(orders.map((order) => order.tax), [6.23, 1.51, 6.74]);
  assert.deepEqual(orders.map((order) => order.total), [81.73, 29.71, 88.49]);
  assert.deepEqual(orders.map((order) => getOrderTotal(order)), [81.73, 29.71, 88.49]);
});

test("findAccountOrder only returns the matching order for the owning account", () => {
  const orders = createPresetOrders("acct-1", "Alex Morgan", products);

  assert.equal(findAccountOrder(orders, "acct-1", "acct-1-02")?.id, "acct-1-02");
  assert.equal(findAccountOrder(orders, "acct-2", "acct-1-02"), undefined);
  assert.equal(findAccountOrder(orders, "acct-1", "missing"), undefined);
});

test("preset order progress is independent per order", () => {
  const [firstOrder] = createPresetOrders("acct-1", "Alex Morgan", products);
  const [secondOrder] = createPresetOrders("acct-2", "Alex Morgan", products);

  firstOrder.progress[0].complete = false;

  assert.equal(secondOrder.progress[0].complete, true);
  assert.notStrictEqual(firstOrder.progress, secondOrder.progress);
  assert.notStrictEqual(firstOrder.progress[0], secondOrder.progress[0]);
});
