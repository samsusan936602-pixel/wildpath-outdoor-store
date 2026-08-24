import assert from "node:assert/strict";
import test from "node:test";
import {
  CUSTOMER_DATA_KEY,
  CUSTOMER_PASSWORDS_KEY,
  emptyCustomerData,
  parseCustomerData,
  parseCustomerPasswords,
  serializeCustomerData,
  serializeCustomerPasswords,
  type CustomerData
} from "./customer-storage.ts";

const validData = (): CustomerData => ({
  version: 1,
  accounts: [{
    id: "account-1",
    name: "Ada Lovelace",
    email: "ada@example.com",
    createdAt: "2026-07-14T00:00:00.000Z",
    passwordHash: "hash",
    passwordSalt: "salt"
  }],
  session: { accountId: "account-1", createdAt: "2026-07-14T00:00:00.000Z" },
  orders: [],
  requests: []
});

const validOrder = () => ({
  id: "order-1",
  number: "OR-2607-01",
  accountId: "account-1",
  placedAt: "2026-07-14",
  status: "Processing" as const,
  lines: [{
    id: "product-1",
    handle: "trail-tent",
    title: "Trail Tent",
    imageSrc: "/tent.webp",
    unitPrice: 129.5,
    quantity: 1
  }],
  subtotal: 129.5,
  shipping: 0,
  tax: 10,
  total: 139.5,
  customerName: "Ada Lovelace",
  deliveryAddress: ["Ada Lovelace", "San Francisco, CA"],
  paymentSummary: "Visa ending in 4242",
  progress: [{ label: "Order placed", complete: true }]
});

const validRequest = () => ({
  id: "request-1",
  name: "Ada Lovelace",
  email: "ada@example.com",
  category: "Product" as const,
  subject: "Question",
  message: "Please help with this product question.",
  attachmentIds: [],
  createdAt: "2026-07-14T00:00:00.000Z",
  requestNumber: "ORS-20260714-QUEST1",
  status: "Received" as const
});

test("serializes and restores valid version-one customer data", () => {
  const data = validData();
  const serialized = serializeCustomerData(data);

  assert.equal(CUSTOMER_DATA_KEY, "orsenva-customer-data-v1");
  assert.deepEqual(parseCustomerData(serialized), data);
});

test("returns fresh empty customer data for missing or malformed payloads", () => {
  const invalidPayloads = [
    null,
    "",
    "not json",
    JSON.stringify({ version: 0, accounts: [], session: null, orders: [], requests: [] }),
    JSON.stringify({ version: 1, accounts: "not an array", session: null, orders: [], requests: [] }),
    JSON.stringify({ version: 1, accounts: [], session: "not an object", orders: [], requests: [] }),
    JSON.stringify({ version: 1, accounts: [], session: null, orders: {}, requests: [] }),
    JSON.stringify({ version: 1, accounts: [], session: null, orders: [], requests: {} })
  ];

  for (const payload of invalidPayloads) {
    const parsed = parseCustomerData(payload);
    assert.deepEqual(parsed, emptyCustomerData());
    assert.notEqual(parsed.accounts, emptyCustomerData().accounts);
  }
});

test("stores replacement password records independently from customer snapshots", () => {
  const passwords = {
    version: 1 as const,
    records: {
      "account-1": { passwordHash: "replacement-hash", passwordSalt: "replacement-salt" }
    }
  };

  assert.equal(CUSTOMER_PASSWORDS_KEY, "orsenva-customer-passwords-v1");
  assert.deepEqual(parseCustomerPasswords(serializeCustomerPasswords(passwords)), passwords);
  assert.deepEqual(parseCustomerPasswords("not json"), { version: 1, records: {} });
  assert.deepEqual(
    parseCustomerPasswords(JSON.stringify({ version: 1, records: { "account-1": { passwordHash: 42 } } })),
    { version: 1, records: {} }
  );
});

test("rejects malformed nested customer records instead of returning partial data", () => {
  const cases = [
    { accounts: [{ ...validData().accounts[0], email: 42 }] },
    { session: { accountId: "account-1" } },
    { orders: [{ ...validOrder(), lines: [{ ...validOrder().lines[0], quantity: "1" }] }] },
    { orders: [{ ...validOrder(), progress: [{ label: "Placed", complete: "yes" }] }] },
    { requests: [{ ...validRequest(), attachmentIds: [42] }] },
    { requests: [{ ...validRequest(), category: "Unknown" }] }
    ,{ requests: [{ ...validRequest(), orderId: 42 }] }
  ];

  for (const changes of cases) {
    const payload = { ...validData(), ...changes };
    const parsed = parseCustomerData(JSON.stringify(payload));
    assert.deepEqual(parsed, emptyCustomerData());
    assert.notEqual(parsed, payload);
  }
});

test("accepts an owned related order id", () => {
  const data = validData();
  data.orders = [validOrder()];
  data.requests = [{ ...validRequest(), accountId: "account-1", orderId: "order-1" }];
  assert.deepEqual(parseCustomerData(serializeCustomerData(data)), data);
});

test("rejects guest nonexistent and foreign related order references", () => {
  const cases: CustomerData[] = [
    {
      ...validData(),
      orders: [validOrder()],
      requests: [{ ...validRequest(), orderId: "order-1" }]
    },
    {
      ...validData(),
      orders: [validOrder()],
      requests: [{ ...validRequest(), accountId: "account-1", orderId: "missing-order" }]
    },
    {
      ...validData(),
      accounts: [...validData().accounts, { ...validData().accounts[0], id: "account-2", email: "other@example.com" }],
      orders: [{ ...validOrder(), accountId: "account-2" }],
      requests: [{ ...validRequest(), accountId: "account-1", orderId: "order-1" }]
    }
  ];

  for (const data of cases) {
    assert.deepEqual(parseCustomerData(serializeCustomerData(data)), emptyCustomerData());
  }
});
