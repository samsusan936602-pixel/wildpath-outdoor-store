import assert from "node:assert/strict";
import test from "node:test";
import {
  CUSTOMER_DATA_KEY,
  emptyCustomerData,
  parseCustomerData,
  serializeCustomerData,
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
