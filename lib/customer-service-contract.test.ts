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
    "aria-live",
    'className="support-status"',
    'className="support-field',
    "Customer service request",
    "Provide the details below and keep the request number for your records.",
    'submitting ? "Submitting…" : "Submit request"'
  ]) {
    assert.ok(form.includes(contract), `form missing ${contract}`);
  }

  assert.ok(!form.includes("we will review"), "form must not promise human review");
  assert.ok(!form.includes("Sending your request."), "form must use neutral submission status");
  assert.ok(!form.includes('className="sr-only" aria-live'), "status must have one visible live region");
  assert.match(form, /className="support-field form-grid-full"[\s\S]*?htmlFor="support-subject"/);
  assert.match(form, /className="support-field form-grid-full"[\s\S]*?htmlFor="support-message"/);
  assert.match(form, /className="support-field form-grid-full"[\s\S]*?htmlFor="support-images"/);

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

test("customer service attachment previews use Next Image and reset history state from interactions", () => {
  const form = read("../components/customer-service-form.tsx");
  const history = read("../components/support-history.tsx");

  for (const component of [form, history]) {
    assert.ok(component.includes('import Image from "next/image"'), "attachment previews must use Next Image");
    assert.ok(component.includes("unoptimized"), "blob previews must remain unoptimized");
    assert.ok(!component.includes("<img"), "attachment previews must not use raw img tags");
  }

  assert.ok(history.includes("const toggleExpanded"), "history must reset state from its expand/collapse interaction");
  assert.ok(history.includes("setAttachments([]);"), "history interaction must clear stale attachment previews");
  assert.ok(history.includes("setAttachmentError(\"\");"), "history interaction must clear stale attachment errors");
});
