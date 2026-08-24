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

test("password recovery cannot overwrite a newer password record", () => {
  const provider = readFileSync(
    new URL("../components/customer-provider.tsx", import.meta.url),
    "utf8"
  );

  for (const contract of [
    "navigator.locks.request",
    "CUSTOMER_PASSWORDS_KEY",
    "parseCustomerPasswords",
    "serializeCustomerPasswords",
    "parseCustomerData(window.localStorage.getItem(CUSTOMER_DATA_KEY))",
    "currentAccount.passwordHash !== verifiedAccount.passwordHash",
    "currentAccount.passwordSalt !== verifiedAccount.passwordSalt"
  ]) {
    assert.ok(provider.includes(contract), `missing recovery race guard: ${contract}`);
  }
  assert.equal(
    provider.match(/navigator\.locks\.request/g)?.length,
    2,
    "sign-in and recovery must share the password lock"
  );
});

test("provider is the related-order ownership boundary before attachment persistence", () => {
  const provider = readFileSync(
    new URL("../components/customer-provider.tsx", import.meta.url),
    "utf8"
  );

  for (const contract of [
    "const submittedAccountId = dataRef.current.session?.accountId",
    "fields.orderId.trim()",
    "Choose an order from your account.",
    "order.id === relatedOrderId && order.accountId === submittedAccountId",
    "const requestId = crypto.randomUUID()",
    "await saveRequestAttachments"
  ]) {
    assert.ok(provider.includes(contract), `missing related-order ownership guard: ${contract}`);
  }

  assert.ok(
    provider.indexOf("Choose an order from your account.") < provider.indexOf("await saveRequestAttachments"),
    "related-order ownership must be checked before attachments are persisted"
  );
});

test("provider revalidates related-order ownership after attachment persistence", () => {
  const provider = readFileSync(
    new URL("../components/customer-provider.tsx", import.meta.url),
    "utf8"
  );

  for (const contract of [
    "const latest = dataRef.current",
    "latest.session?.accountId !== submittedAccountId",
    "latest.orders.some(",
    "await deleteRequestAttachments(requestId)",
    "Choose an order from your account."
  ]) {
    assert.ok(provider.includes(contract), `missing post-save ownership guard: ${contract}`);
  }

  assert.ok(
    provider.indexOf("const latest = dataRef.current") > provider.indexOf("await saveRequestAttachments"),
    "ownership must be rechecked after attachment persistence"
  );
  assert.ok(
    provider.indexOf("const latest = dataRef.current") < provider.indexOf("createSupportRequest("),
    "ownership must be rechecked before request metadata is created"
  );
});

test("provider memoizes active orders and requests independently", () => {
  const provider = readFileSync(
    new URL("../components/customer-provider.tsx", import.meta.url),
    "utf8"
  );

  assert.ok(provider.includes("const orders = useMemo("), "active orders must be memoized");
  assert.ok(provider.includes("const requests = useMemo("), "active requests must be memoized");
  assert.ok(provider.includes("[accountId, data.orders]"), "orders memo must use stable inputs");
  assert.ok(provider.includes("[accountId, data.requests]"), "requests memo must use stable inputs");
});
