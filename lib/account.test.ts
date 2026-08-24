import assert from "node:assert/strict";
import test from "node:test";
import * as accountDomain from "./account.ts";
import {
  createPasswordRecord,
  normalizeEmail,
  safeReturnPath,
  validateNewPassword,
  validateRegistration,
  verifyPassword
} from "./account.ts";

test("checks whether a normalized recovery email belongs to an account", () => {
  const lookup = Reflect.get(accountDomain, "hasRegisteredEmail") as unknown;
  assert.equal(typeof lookup, "function");
  if (typeof lookup !== "function") return;

  const accounts = [{
    id: "account-1",
    name: "Trail User",
    email: "trail@example.com",
    createdAt: "2026-07-14T00:00:00.000Z",
    passwordHash: "hash",
    passwordSalt: "salt"
  }];

  assert.equal(lookup(accounts, "  Trail@Example.COM "), true);
  assert.equal(lookup(accounts, "missing@example.com"), false);
});

test("normalizes email and rejects external return paths", () => {
  assert.equal(normalizeEmail("  Trail@Example.COM "), "trail@example.com");
  assert.equal(safeReturnPath("/products/camp-stove/"), "/products/camp-stove/");
  assert.equal(safeReturnPath("//outside.example"), "/account/");
  assert.equal(safeReturnPath("/\\outside.example"), "/account/");
  assert.equal(safeReturnPath("/%5Coutside.example"), "/account/");
  assert.equal(safeReturnPath("/a/..//outside.example"), "/account/");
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
