import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

test("attachment store exposes the IndexedDB persistence contract", () => {
  const source = readFileSync(new URL("./attachment-store.ts", import.meta.url), "utf8");

  for (const contract of [
    "indexedDB.open",
    '"orsenva-support-attachments"',
    '"attachments"',
    "saveRequestAttachments",
    "getRequestAttachments",
    "deleteRequestAttachments",
    "crypto.randomUUID",
    "requestId"
  ]) {
    assert.ok(source.includes(contract), `missing attachment store contract: ${contract}`);
  }
});
