import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");

test("customer service supports guests members orders images and history", () => {
  const form = read("../components/customer-service-form.tsx");
  const history = read("../components/support-history.tsx");

  for (const contract of [
    "submitSupportRequest",
    "accept=\"image/jpeg,image/png,image/webp\"",
    "multiple",
    "files.length >= 3",
    "Related order",
    "Request received",
    "aria-live"
  ]) {
    assert.ok(form.includes(contract), `form missing ${contract}`);
  }

  for (const contract of ["getRequestAttachments", "Request history", "Received", "attachment"]) {
    assert.ok(history.includes(contract), `history missing ${contract}`);
  }
});

test("customer service form restores its mounted guard for Strict Mode remounts", () => {
  const form = read("../components/customer-service-form.tsx");
  const setup = form.indexOf("mounted.current = true;");
  const cleanup = form.indexOf("mounted.current = false;");

  assert.ok(setup >= 0, "form must restore its mounted guard in effect setup");
  assert.ok(cleanup > setup, "form cleanup must run after mounted guard setup");
});
