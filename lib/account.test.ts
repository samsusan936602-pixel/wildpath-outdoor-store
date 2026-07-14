import assert from "node:assert/strict";
import test from "node:test";
import {
  createPasswordRecord,
  normalizeEmail,
  safeReturnPath,
  validateNewPassword,
  validateRegistration,
  verifyPassword
} from "./account.ts";

test("normalizes email and rejects external return paths", () => {
  assert.equal(normalizeEmail("  Trail@Example.COM "), "trail@example.com");
  assert.equal(safeReturnPath("/products/camp-stove/"), "/products/camp-stove/");
  assert.equal(safeReturnPath("//outside.example"), "/account/");
  assert.equal(safeReturnPath("https://outside.example"), "/account/");
});

test("validates registration and replacement passwords", () => {
  assert.deepEqual(validateRegistration({
    name: "",
    email: "bad",
    password: "short",
    confirmPassword: "different",
    acceptedTerms: false
  }), {
    name: "Enter your full name.",
    email: "Enter a valid email address.",
    password: "Use at least 8 characters with a letter and a number.",
    confirmPassword: "Passwords do not match.",
    acceptedTerms: "Confirm that you agree to the Terms and Privacy Policy."
  });
  assert.deepEqual(validateNewPassword("Camptrail9", "Camptrail9"), {});
});

test("derives a salted record and verifies only the correct password", async () => {
  const record = await createPasswordRecord("Camptrail9");
  assert.notEqual(record.passwordHash, "Camptrail9");
  assert.ok(record.passwordSalt.length > 10);
  assert.equal(await verifyPassword("Camptrail9", record), true);
  assert.equal(await verifyPassword("wrong-pass", record), false);
});
