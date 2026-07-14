import assert from "node:assert/strict";
import test from "node:test";
import {
  CUSTOMER_REQUESTS_KEY,
  createSupportRequest,
  getAccountRequests,
  validateAttachments,
  validateSupportFields,
  type AttachmentDescriptor,
  type SupportFields
} from "./support.ts";

class MemoryStorage implements Storage {
  private values = new Map<string, string>();
  get length() { return this.values.size; }
  clear() { this.values.clear(); }
  getItem(key: string) { return this.values.get(key) ?? null; }
  key(index: number) { return [...this.values.keys()][index] ?? null; }
  removeItem(key: string) { this.values.delete(key); }
  setItem(key: string, value: string) { this.values.set(key, value); }
}

const validFields: SupportFields = {
  name: "  Alex Morgan ",
  email: "  ALEX@Example.COM ",
  category: "  Order  ",
  orderId: "  order-7  ",
  subject: "Missing camp stove",
  message: "The stove was missing from my delivered order."
};

test("validates required support fields with exact customer messages", () => {
  assert.deepEqual(validateSupportFields({ name: "", email: "bad", category: "", orderId: "", subject: "", message: "too short" }), {
    name: "Enter your full name.",
    email: "Enter a valid email address.",
    category: "Choose a category.",
    subject: "Enter a subject.",
    message: "Provide at least 20 characters so we can understand your request."
  });
  assert.deepEqual(validateSupportFields(validFields), {});
  assert.equal(validateSupportFields({ ...validFields, category: "Warranty" }).category, "Choose a valid category.");
});

test("validates at most three supported image attachments under 3 MB", () => {
  const image = (id: string, type = "image/jpeg", size = 1024): AttachmentDescriptor => ({ id, name: `${id}.jpg`, type, size });
  assert.deepEqual(validateAttachments([image("1"), image("2"), image("3")]), {});
  assert.equal(validateAttachments([image("1"), image("2"), image("3"), image("4")]).attachments, "Add no more than three images.");
  assert.equal(validateAttachments([image("1", "image/gif")]).attachments, "Use JPG, PNG, or WebP images.");
  assert.equal(validateAttachments([image("1", "image/png", 3 * 1024 * 1024 + 1)]).attachments, "Each image must be 3 MB or smaller.");
});

test("creates deterministic requests without browser storage and filters supplied history newest first", () => {
  const storage = new MemoryStorage();
  Object.defineProperty(globalThis, "localStorage", { configurable: true, value: storage });
  const older = createSupportRequest("account-7", validFields, ["photo-1"], new Date("2026-07-10T12:00:00Z"), "req-old-ABC123");
  const newer = createSupportRequest("account-7", { ...validFields, subject: "A newer subject" }, [], new Date("2026-07-14T01:02:03Z"), "req-new-z9Y8x7");
  createSupportRequest(undefined, validFields, [], new Date("2026-07-15T00:00:00Z"), "guest-000001");
  assert.throws(() => createSupportRequest("account-7", { ...validFields, category: "Warranty" }, [], new Date("2026-07-16T00:00:00Z"), "invalid-1"), /Invalid support category/);

  assert.equal(CUSTOMER_REQUESTS_KEY, "orsenva-customer-requests-v1");
  assert.equal(older.status, "Received");
  assert.equal(older.name, "Alex Morgan");
  assert.equal(older.email, "alex@example.com");
  assert.equal(older.category, "Order");
  assert.equal(older.orderId, "order-7");
  assert.equal(older.requestNumber, "ORS-20260710-ABC123");
  assert.deepEqual(older.attachmentIds, ["photo-1"]);
  assert.deepEqual(getAccountRequests([older, newer], "account-7"), [newer, older]);
  assert.deepEqual(getAccountRequests([older, newer], "missing"), []);
  assert.equal(storage.getItem(CUSTOMER_REQUESTS_KEY), null);
});

test("allows an empty related order and omits it from a stored request", () => {
  const request = createSupportRequest(
    "account-7",
    { ...validFields, orderId: "   " },
    [],
    new Date("2026-07-14T00:00:00Z"),
    "request-empty-order"
  );

  assert.equal(validateSupportFields({ ...validFields, orderId: "" }).orderId, undefined);
  assert.equal("orderId" in request, false);
});
