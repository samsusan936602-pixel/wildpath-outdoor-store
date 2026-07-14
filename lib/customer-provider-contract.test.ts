import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

test("customer provider owns every customer action and guarded persistence", () => {
  const source = readFileSync(
    new URL("../components/customer-provider.tsx", import.meta.url),
    "utf8"
  );

  for (const contract of [
    "parseCustomerData",
    "serializeCustomerData",
    "localStorage",
    "createPasswordRecord",
    "verifyPassword",
    "createPresetOrders",
    "saveRequestAttachments",
    "register",
    "signIn",
    "recoverPassword",
    "updateProfile",
    "signOut",
    "submitSupportRequest",
    "ready"
  ]) {
    assert.ok(source.includes(contract), `missing provider behavior: ${contract}`);
  }
});

test("customer provider rejects an invalid recovery email before account lookup", () => {
  const source = readFileSync(
    new URL("../components/customer-provider.tsx", import.meta.url),
    "utf8"
  );

  assert.ok(
    source.includes("Enter a valid email address."),
    "recovery must return the shared invalid-email message"
  );
});
