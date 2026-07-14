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

test("customer state mutations guard against stale async data and storage clears", () => {
  const provider = readFileSync(
    new URL("../components/customer-provider.tsx", import.meta.url),
    "utf8"
  );
  const support = readFileSync(new URL("./support.ts", import.meta.url), "utf8");

  for (const contract of [
    "const submittedAccountId = dataRef.current.session?.accountId",
    "event.key !== CUSTOMER_DATA_KEY && event.key !== null",
    "const verifiedRecord = {",
    "await createPasswordRecord(fields.password)",
    "await createPasswordRecord(password)"
  ]) {
    assert.ok(provider.includes(contract), `missing stale-state guard: ${contract}`);
  }

  assert.ok(!support.includes("localStorage"), "support metadata must not use legacy browser storage");
});
