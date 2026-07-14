# Orsenva Account and Customer Service Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build browser-persistent customer accounts, password recovery, preset order history, and image-enabled customer-service requests inside the existing statically exported Orsenva storefront.

**Architecture:** Keep validation, password derivation, order creation, support rules, and storage parsing in testable TypeScript domain modules. A client `CustomerProvider` owns versioned local persistence and session state; IndexedDB stores attachment blobs. Focused route components consume that provider while reusing the existing header, footer, catalog, design tokens, and static-export conventions.

**Tech Stack:** Next.js 16 App Router static export, React 19, TypeScript 5.7, Web Crypto PBKDF2, localStorage, IndexedDB, Lucide React, Node test runner, ESLint, CSS.

---

## File Map

**Domain and persistence**

- Create `lib/account.ts` and `lib/account.test.ts`: account types, normalization, validation, safe redirects, password hashing, and password verification.
- Create `lib/orders.ts` and `lib/orders.test.ts`: preset-order types, deterministic order creation from catalog products, totals, ownership-safe lookup, and display helpers.
- Create `lib/support.ts` and `lib/support.test.ts`: support form validation, attachment validation, request numbering, request creation, and account-history filtering.
- Create `lib/customer-storage.ts` and `lib/customer-storage.test.ts`: versioned metadata schema, defensive parsing, and serialization.
- Create `lib/attachment-store.ts` and `lib/attachment-store-contract.test.ts`: IndexedDB open/read/write/delete operations for image blobs.
- Create `components/customer-provider.tsx` and `lib/customer-provider-contract.test.ts`: hydrated account/session/order/request state and public actions.

**Routes and UI**

- Create `components/account-shell.tsx`: shared authentication-page presentation.
- Create `components/login-form.tsx`, `components/register-form.tsx`, and `components/recover-form.tsx`: accessible authentication forms.
- Create `app/account/login/page.tsx`, `app/account/register/page.tsx`, and `app/account/recover/page.tsx`: static route wrappers and metadata.
- Create `components/account-dashboard.tsx` and `app/account/page.tsx`: protected profile, order, support, and sign-out hub.
- Create `components/order-detail.tsx` and `app/account/order/page.tsx`: protected query-driven order detail.
- Create `components/customer-service-form.tsx`, `components/support-history.tsx`, and `app/customer-service/page.tsx`: guest/member request submission and signed-in history.
- Create `components/account-entry.tsx`: functional header account control.

**Integration and verification**

- Modify `app/layout.tsx`: mount `CustomerProvider` outside `CartProvider`.
- Modify `components/site-header.tsx`: add the account entry without restoring a hamburger.
- Modify `components/site-footer.tsx`: route Customer Service to the working page.
- Modify `app/policies/policy-content.ts`: remove future-channel copy and point readers to the working request page.
- Modify `app/globals.css`: account, order, support, status, attachment, and responsive styling using existing tokens.
- Modify `lib/commerce-truthfulness.test.ts` and `lib/site-header.test.ts`: update established route/header contracts.
- Create `lib/account-support-copy.test.ts`: prohibit implementation-state wording from all new customer surfaces.
- Create `design-account-support-qa.md`: desktop/mobile visual and interaction evidence.

### Task 1: Account Domain and Password Security

**Files:**
- Create: `lib/account.ts`
- Test: `lib/account.test.ts`

- [ ] **Step 1: Write the failing account-domain tests**

```ts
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
```

- [ ] **Step 2: Run the account tests and confirm the RED state**

Run: `node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --experimental-strip-types --test lib/account.test.ts`

Expected: FAIL because `lib/account.ts` does not exist.

- [ ] **Step 3: Implement the account domain**

```ts
export const ACCOUNT_USERS_KEY = "orsenva-customer-accounts-v1";
export const ACCOUNT_SESSION_KEY = "orsenva-customer-session-v1";

export type PasswordRecord = { passwordHash: string; passwordSalt: string };
export type StoredAccount = PasswordRecord & {
  id: string;
  name: string;
  email: string;
  createdAt: string;
};
export type AccountSession = {
  accountId: string;
  createdAt: string;
};
export type RegistrationFields = {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  acceptedTerms: boolean;
};
export type RegistrationErrors = Partial<Record<keyof RegistrationFields, string>>;

export const normalizeEmail = (value: string) => value.trim().toLowerCase();

export function safeReturnPath(value: string | null | undefined) {
  return value && value.startsWith("/") && !value.startsWith("//")
    ? value
    : "/account/";
}

export function validateNewPassword(password: string, confirmation: string) {
  const errors: { password?: string; confirmPassword?: string } = {};
  if (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    errors.password = "Use at least 8 characters with a letter and a number.";
  }
  if (confirmation !== password) errors.confirmPassword = "Passwords do not match.";
  return errors;
}

export function validateRegistration(fields: RegistrationFields): RegistrationErrors {
  const errors: RegistrationErrors = { ...validateNewPassword(fields.password, fields.confirmPassword) };
  if (!fields.name.trim()) errors.name = "Enter your full name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizeEmail(fields.email))) {
    errors.email = "Enter a valid email address.";
  }
  if (!fields.acceptedTerms) {
    errors.acceptedTerms = "Confirm that you agree to the Terms and Privacy Policy.";
  }
  return errors;
}

const bytesToBase64 = (bytes: Uint8Array) => {
  let binary = "";
  bytes.forEach((byte) => { binary += String.fromCharCode(byte); });
  return btoa(binary);
};
const base64ToBytes = (value: string) =>
  Uint8Array.from(atob(value), (character) => character.charCodeAt(0));

async function derivePassword(password: string, salt: Uint8Array) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt, iterations: 180_000 },
    key,
    256
  );
  return bytesToBase64(new Uint8Array(bits));
}

export async function createPasswordRecord(password: string): Promise<PasswordRecord> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  return { passwordSalt: bytesToBase64(salt), passwordHash: await derivePassword(password, salt) };
}

export async function verifyPassword(password: string, record: PasswordRecord) {
  return (await derivePassword(password, base64ToBytes(record.passwordSalt))) === record.passwordHash;
}
```

- [ ] **Step 4: Run the account tests and confirm the GREEN state**

Run: `node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --experimental-strip-types --test lib/account.test.ts`

Expected: 3 tests PASS.

- [ ] **Step 5: Commit the account domain**

```powershell
git add -- lib/account.ts lib/account.test.ts
git commit -m "feat: add secure browser account rules"
```

### Task 2: Preset Order Domain

**Files:**
- Create: `lib/orders.ts`
- Test: `lib/orders.test.ts`

- [ ] **Step 1: Write failing order tests with small catalog fixtures**

```ts
import assert from "node:assert/strict";
import test from "node:test";
import { createPresetOrders, findAccountOrder, getOrderTotal } from "./orders.ts";

const products = Array.from({ length: 6 }, (_, index) => ({
  id: `p-${index}`,
  handle: `gear-${index}`,
  title: `Trail Gear ${index}`,
  imageSrc: `/gear-${index}.webp`,
  unitPrice: 40 + index * 10
}));

test("creates three owned orders covering useful fulfillment states", () => {
  const orders = createPresetOrders("acct-1", "Alex Morgan", products);
  assert.equal(orders.length, 3);
  assert.deepEqual(orders.map(({ status }) => status), ["Processing", "In transit", "Delivered"]);
  assert.ok(orders.every(({ accountId }) => accountId === "acct-1"));
  assert.ok(orders.every(({ total }) => total === getOrderTotal(orders.find((item) => item.total === total)!)));
});

test("finds an order only for its owning account", () => {
  const [order] = createPresetOrders("acct-1", "Alex Morgan", products);
  assert.equal(findAccountOrder([order], "acct-1", order.id)?.id, order.id);
  assert.equal(findAccountOrder([order], "acct-2", order.id), undefined);
});
```

- [ ] **Step 2: Run the order tests and confirm the RED state**

Run: `node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --experimental-strip-types --test lib/orders.test.ts`

Expected: FAIL because `lib/orders.ts` does not exist.

- [ ] **Step 3: Implement deterministic order creation and ownership-safe lookup**

Define the following exact public contract in `lib/orders.ts`:

```ts
export const CUSTOMER_ORDERS_KEY = "orsenva-customer-orders-v1";
export type OrderStatus = "Processing" | "In transit" | "Delivered";
export type OrderProduct = {
  id: string;
  handle: string;
  title: string;
  imageSrc: string;
  unitPrice: number;
};
export type OrderLine = OrderProduct & { quantity: number };
export type StoredOrder = {
  id: string;
  number: string;
  accountId: string;
  placedAt: string;
  status: OrderStatus;
  lines: OrderLine[];
  subtotal: number;
  shipping: number;
  tax: number;
  total: number;
  customerName: string;
  deliveryAddress: string[];
  paymentSummary: string;
  trackingReference?: string;
  progress: { label: string; complete: boolean }[];
};
export function createPresetOrders(
  accountId: string,
  customerName: string,
  products: readonly OrderProduct[]
): StoredOrder[];
export function getOrderTotal(order: StoredOrder): number;
export function findAccountOrder(
  orders: readonly StoredOrder[],
  accountId: string,
  orderId: string
): StoredOrder | undefined;
```

Use catalog fixture positions `[0, 1]`, `[2]`, and `[3, 4]`, with quantities `1`, stable ids `${accountId}-01` through `${accountId}-03`, order numbers beginning `OR-2607`, dates `2026-07-08`, `2026-06-24`, and `2026-05-17`, tax rounded to cents at 8.25%, free shipping for subtotals at or above 75 and 9.95 otherwise, a generic two-line San Francisco delivery address using `customerName`, and masked payment summary `Visa ending in 4242`. Throw a clear domain error if fewer than five products are supplied.

- [ ] **Step 4: Run the order tests and confirm the GREEN state**

Run: `node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --experimental-strip-types --test lib/orders.test.ts`

Expected: 2 tests PASS.

- [ ] **Step 5: Commit the order domain**

```powershell
git add -- lib/orders.ts lib/orders.test.ts
git commit -m "feat: add account order history records"
```

### Task 3: Customer-Service Domain

**Files:**
- Create: `lib/support.ts`
- Test: `lib/support.test.ts`

- [ ] **Step 1: Write failing request and attachment tests**

```ts
import assert from "node:assert/strict";
import test from "node:test";
import {
  createSupportRequest,
  getAccountRequests,
  validateAttachments,
  validateSupportFields
} from "./support.ts";

test("validates required customer-service fields", () => {
  assert.deepEqual(validateSupportFields({
    name: "", email: "bad", category: "", orderId: "", subject: "", message: "short"
  }), {
    name: "Enter your full name.",
    email: "Enter a valid email address.",
    category: "Choose a category.",
    subject: "Enter a subject.",
    message: "Provide at least 20 characters so we can understand your request."
  });
});

test("accepts at most three supported images no larger than 3 MB", () => {
  const good = { name: "damage.webp", type: "image/webp", size: 1024 };
  assert.deepEqual(validateAttachments([good, good, good]), []);
  assert.equal(validateAttachments([good, good, good, good])[0], "Add no more than three images.");
  assert.equal(validateAttachments([{ ...good, type: "image/gif" }])[0], "Use JPG, PNG, or WebP images.");
  assert.equal(validateAttachments([{ ...good, size: 3 * 1024 * 1024 + 1 }])[0], "Each image must be 3 MB or smaller.");
});

test("creates a received request and filters history by account", () => {
  const request = createSupportRequest({
    accountId: "acct-1",
    name: "Alex Morgan",
    email: "alex@example.com",
    category: "Delivery",
    orderId: "acct-1-02",
    subject: "Delivery timing",
    message: "Please confirm the current delivery timing.",
    attachmentIds: ["att-1"],
    now: new Date("2026-07-14T08:00:00.000Z"),
    id: "request-1"
  });
  assert.equal(request.status, "Received");
  assert.match(request.number, /^ORS-20260714-/);
  assert.deepEqual(getAccountRequests([request], "acct-1"), [request]);
  assert.deepEqual(getAccountRequests([request], "acct-2"), []);
});
```

- [ ] **Step 2: Run the support tests and confirm the RED state**

Run: `node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --experimental-strip-types --test lib/support.test.ts`

Expected: FAIL because `lib/support.ts` does not exist.

- [ ] **Step 3: Implement support types, validation, request creation, and filtering**

Export `CUSTOMER_REQUESTS_KEY = "orsenva-customer-requests-v1"`, `SupportCategory = "Product" | "Order" | "Delivery" | "Return" | "Account" | "Other"`, `SupportStatus = "Received"`, `SupportFields`, `StoredSupportRequest`, `AttachmentDescriptor`, and the four tested functions. Trim text values, normalize email through `normalizeEmail`, require a 20-character message, generate the request number from UTC date plus the last six uppercase alphanumeric characters of `id`, sort account history newest-first, and never attach guest requests to an account unless `accountId` is supplied.

- [ ] **Step 4: Run the support tests and confirm the GREEN state**

Run: `node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --experimental-strip-types --test lib/support.test.ts`

Expected: 3 tests PASS.

- [ ] **Step 5: Commit the support domain**

```powershell
git add -- lib/support.ts lib/support.test.ts
git commit -m "feat: add customer service request rules"
```

### Task 4: Versioned Metadata and IndexedDB Attachments

**Files:**
- Create: `lib/customer-storage.ts`
- Test: `lib/customer-storage.test.ts`
- Create: `lib/attachment-store.ts`
- Test: `lib/attachment-store-contract.test.ts`

- [ ] **Step 1: Write failing defensive-storage tests**

```ts
import assert from "node:assert/strict";
import test from "node:test";
import { emptyCustomerData, parseCustomerData, serializeCustomerData } from "./customer-storage.ts";

test("round trips versioned customer metadata", () => {
  const value = emptyCustomerData();
  assert.deepEqual(parseCustomerData(serializeCustomerData(value)), value);
});

test("returns empty metadata for missing, malformed, or wrong-version data", () => {
  assert.deepEqual(parseCustomerData(null), emptyCustomerData());
  assert.deepEqual(parseCustomerData("{"), emptyCustomerData());
  assert.deepEqual(parseCustomerData('{"version":2}'), emptyCustomerData());
});
```

- [ ] **Step 2: Write the failing IndexedDB source contract**

```ts
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

test("attachment store provides versioned IndexedDB CRUD", () => {
  const source = readFileSync(new URL("./attachment-store.ts", import.meta.url), "utf8");
  for (const contract of [
    "indexedDB.open", "orsenva-support-attachments", "attachments",
    "saveRequestAttachments", "getRequestAttachments", "deleteRequestAttachments"
  ]) assert.ok(source.includes(contract), `missing attachment contract: ${contract}`);
});
```

- [ ] **Step 3: Run both tests and confirm the RED state**

Run: `node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --experimental-strip-types --test lib/customer-storage.test.ts lib/attachment-store-contract.test.ts`

Expected: both files FAIL because their implementations do not exist.

- [ ] **Step 4: Implement exact versioned metadata parsing**

```ts
import type { AccountSession, StoredAccount } from "./account.ts";
import type { StoredOrder } from "./orders.ts";
import type { StoredSupportRequest } from "./support.ts";

export type CustomerData = {
  version: 1;
  accounts: StoredAccount[];
  session: AccountSession | null;
  orders: StoredOrder[];
  requests: StoredSupportRequest[];
};
export const CUSTOMER_DATA_KEY = "orsenva-customer-data-v1";
export const emptyCustomerData = (): CustomerData => ({
  version: 1, accounts: [], session: null, orders: [], requests: []
});
export const serializeCustomerData = (value: CustomerData) => JSON.stringify(value);
export function parseCustomerData(value: string | null): CustomerData {
  if (!value) return emptyCustomerData();
  try {
    const parsed = JSON.parse(value) as Partial<CustomerData>;
    if (parsed.version !== 1 || !Array.isArray(parsed.accounts) ||
        !Array.isArray(parsed.orders) || !Array.isArray(parsed.requests)) {
      return emptyCustomerData();
    }
    return { version: 1, accounts: parsed.accounts, session: parsed.session ?? null,
      orders: parsed.orders, requests: parsed.requests };
  } catch { return emptyCustomerData(); }
}
```

- [ ] **Step 5: Implement IndexedDB CRUD without direct UI dependencies**

`attachment-store.ts` must export:

```ts
export type StoredAttachment = {
  id: string;
  requestId: string;
  name: string;
  type: string;
  size: number;
  blob: Blob;
};
export async function saveRequestAttachments(requestId: string, files: readonly File[]): Promise<string[]>;
export async function getRequestAttachments(requestId: string): Promise<StoredAttachment[]>;
export async function deleteRequestAttachments(requestId: string): Promise<void>;
```

Open database `orsenva-support-attachments` at version `1`; create object store `attachments` with key path `id` and index `requestId`; complete each transaction only on `oncomplete`; reject on request, transaction, blocked, or open errors; generate ids with `crypto.randomUUID()`; and delete every record returned from the `requestId` index cursor.

- [ ] **Step 6: Run storage tests and confirm the GREEN state**

Run: `node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --experimental-strip-types --test lib/customer-storage.test.ts lib/attachment-store-contract.test.ts`

Expected: all tests PASS.

- [ ] **Step 7: Commit persistence utilities**

```powershell
git add -- lib/customer-storage.ts lib/customer-storage.test.ts lib/attachment-store.ts lib/attachment-store-contract.test.ts
git commit -m "feat: persist customer metadata and support images"
```

### Task 5: Hydrated Customer Provider

**Files:**
- Create: `components/customer-provider.tsx`
- Test: `lib/customer-provider-contract.test.ts`
- Modify: `app/layout.tsx`

- [ ] **Step 1: Write the failing provider contract**

```ts
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

test("customer provider owns every customer action and guarded persistence", () => {
  const source = readFileSync(new URL("../components/customer-provider.tsx", import.meta.url), "utf8");
  for (const contract of [
    "parseCustomerData", "serializeCustomerData", "localStorage",
    "createPasswordRecord", "verifyPassword", "createPresetOrders",
    "saveRequestAttachments", "register", "signIn", "recoverPassword",
    "updateProfile", "signOut", "submitSupportRequest", "ready"
  ]) assert.ok(source.includes(contract), `missing provider behavior: ${contract}`);
});
```

- [ ] **Step 2: Run the provider contract and confirm the RED state**

Run: `node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --experimental-strip-types --test lib/customer-provider-contract.test.ts`

Expected: FAIL because `components/customer-provider.tsx` does not exist.

- [ ] **Step 3: Implement the provider public interface**

```ts
type ActionResult = { ok: true } | { ok: false; message: string };
type SubmitResult = { ok: true; request: StoredSupportRequest } | { ok: false; message: string };
type CustomerContextValue = {
  ready: boolean;
  account: StoredAccount | null;
  orders: StoredOrder[];
  requests: StoredSupportRequest[];
  register(fields: RegistrationFields): Promise<ActionResult>;
  signIn(email: string, password: string): Promise<ActionResult>;
  recoverPassword(email: string, password: string, confirmation: string): Promise<ActionResult>;
  updateProfile(name: string): ActionResult;
  signOut(): void;
  submitSupportRequest(fields: SupportFields, files: readonly File[]): Promise<SubmitResult>;
};
export function CustomerProvider({ children }: { children: ReactNode }): React.JSX.Element;
export function useCustomer(): CustomerContextValue;
```

On mount, queue a microtask, read `CUSTOMER_DATA_KEY` inside `try/catch`, hydrate once, and set `ready`. Persist only after hydration. Listen for the same storage key to support another tab. Registration rejects normalized duplicates, hashes the password, creates an account id, adapts the first five `products` from `lib/catalog` into `OrderProduct`, creates preset orders, and starts the session atomically. Sign-in returns `We couldn't sign you in with those details.` for either missing accounts or incorrect passwords. Recovery replaces only the hash and salt. Profile updates the account and copied customer name in its orders. Submission validates fields and descriptors, saves files first, creates request metadata with returned ids, and rolls back saved images if metadata persistence cannot be completed. Expose only the active account's orders and requests.

- [ ] **Step 4: Mount the provider without changing cart behavior**

```tsx
<body>
  <CustomerProvider>
    <CartProvider>{children}</CartProvider>
  </CustomerProvider>
</body>
```

- [ ] **Step 5: Run provider and existing storefront tests**

Run: `npm run test:storefront`

Expected: all tests PASS, including `customer-provider-contract.test.ts`.

- [ ] **Step 6: Commit the provider layer**

```powershell
git add -- components/customer-provider.tsx lib/customer-provider-contract.test.ts app/layout.tsx
git commit -m "feat: add persistent customer state provider"
```

### Task 6: Authentication Forms and Routes

**Files:**
- Create: `components/account-shell.tsx`
- Create: `components/login-form.tsx`
- Create: `components/register-form.tsx`
- Create: `components/recover-form.tsx`
- Create: `app/account/login/page.tsx`
- Create: `app/account/register/page.tsx`
- Create: `app/account/recover/page.tsx`
- Test: `lib/account-form-contract.test.ts`

- [ ] **Step 1: Write failing source contracts for all authentication forms**

```ts
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");

test("authentication routes expose accessible complete forms", () => {
  const login = read("../components/login-form.tsx");
  const register = read("../components/register-form.tsx");
  const recover = read("../components/recover-form.tsx");
  for (const contract of ["type=\"email\"", "current-password", "aria-invalid", "Sign in", "/account/recover/"]) {
    assert.ok(login.includes(contract), `login missing ${contract}`);
  }
  for (const contract of ["autoComplete=\"name\"", "new-password", "acceptedTerms", "Create account", "/policies/terms/", "/policies/privacy/"]) {
    assert.ok(register.includes(contract), `registration missing ${contract}`);
  }
  for (const contract of ["Check email", "Set new password", "recoverPassword", "aria-live"]) {
    assert.ok(recover.includes(contract), `recovery missing ${contract}`);
  }
});
```

- [ ] **Step 2: Run the form contract and confirm the RED state**

Run: `node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --experimental-strip-types --test lib/account-form-contract.test.ts`

Expected: FAIL because the form files do not exist.

- [ ] **Step 3: Implement the shared shell and the three forms**

`AccountShell` renders the home-linked wordmark, page title, description, form card, and a `Back to shop` link. Each form uses controlled fields, visible labels, `aria-describedby`, `aria-invalid`, a live status region, a disabled submitting state, and focus to the first invalid field. Login and registration read `returnTo` from `window.location.search` at submit time and route through `safeReturnPath`. Password fields use a text button with Lucide `Eye`/`EyeOff` and an explicit accessible label. Recovery has two states: email check and replacement password. It may say no matching account was found, but never says an email or code was sent.

Use these exact route wrappers:

```tsx
// app/account/login/page.tsx
import type { Metadata } from "next";
import { LoginForm } from "@/components/login-form";
export const metadata: Metadata = { title: "Sign in | ORSC MAKEYON" };
export default function LoginPage() { return <LoginForm />; }
```

Create equivalent server wrappers with titles `Create account | ORSC MAKEYON` and `Reset password | ORSC MAKEYON` for registration and recovery. Do not call `useSearchParams` from a server route.

- [ ] **Step 4: Run the authentication contract and static build**

Run: `node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --experimental-strip-types --test lib/account-form-contract.test.ts && npm run build`

Expected: contract PASS; static export emits `/account/login/`, `/account/register/`, and `/account/recover/`.

- [ ] **Step 5: Commit authentication UI**

```powershell
git add -- components/account-shell.tsx components/login-form.tsx components/register-form.tsx components/recover-form.tsx app/account/login app/account/register app/account/recover lib/account-form-contract.test.ts
git commit -m "feat: add registration sign-in and password recovery"
```

### Task 7: Account Hub and Order Detail

**Files:**
- Create: `components/account-dashboard.tsx`
- Create: `components/order-detail.tsx`
- Create: `app/account/page.tsx`
- Create: `app/account/order/page.tsx`
- Test: `lib/account-route-contract.test.ts`

- [ ] **Step 1: Write failing protected-route and content contracts**

```ts
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");

test("account and order views wait for hydration and expose complete customer content", () => {
  const account = read("../components/account-dashboard.tsx");
  const order = read("../components/order-detail.tsx");
  for (const contract of ["ready", "router.replace", "Order history", "Customer service", "updateProfile", "signOut"]) {
    assert.ok(account.includes(contract), `account missing ${contract}`);
  }
  for (const contract of ["URLSearchParams", "findAccountOrder", "Delivery address", "Payment summary", "Order not found"]) {
    assert.ok(order.includes(contract), `order missing ${contract}`);
  }
});
```

- [ ] **Step 2: Run the route contract and confirm the RED state**

Run: `node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --experimental-strip-types --test lib/account-route-contract.test.ts`

Expected: FAIL because the account components do not exist.

- [ ] **Step 3: Implement protected account and order views**

Both components are client components. While `ready` is false, render a semantic loading status without account details. Once ready and signed out, call `router.replace` with `/account/login/?returnTo=%2Faccount%2F` or the encoded order URL. The dashboard renders profile editing, three order rows, recent support rows, links to `/account/order/?id=...` and `/customer-service/`, and sign-out. Order detail reads `id` from `window.location.search` after hydration, calls `findAccountOrder(orders, account.id, id)`, and renders status, progress, line items linked to product handles, subtotal/shipping/tax/total, address, masked payment summary, tracking reference when present, and a return link. Unknown ids render `Order not found` and a link to `/account/`.

Route wrappers export metadata titles `Your account | ORSC MAKEYON` and `Order details | ORSC MAKEYON`; each renders the matching client component and shared `SiteHeader solid`, `CartDrawer`, and `SiteFooter` structure used on other non-home pages.

- [ ] **Step 4: Run route tests and production build**

Run: `node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --experimental-strip-types --test lib/account-route-contract.test.ts && npm run build`

Expected: contract PASS and static output contains `/account/` and `/account/order/`.

- [ ] **Step 5: Commit account and order views**

```powershell
git add -- components/account-dashboard.tsx components/order-detail.tsx app/account/page.tsx app/account/order/page.tsx lib/account-route-contract.test.ts
git commit -m "feat: add account hub and order details"
```

### Task 8: Customer-Service Form and Request History

**Files:**
- Create: `components/customer-service-form.tsx`
- Create: `components/support-history.tsx`
- Create: `app/customer-service/page.tsx`
- Test: `lib/customer-service-contract.test.ts`

- [ ] **Step 1: Write the failing customer-service UI contract**

```ts
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");

test("customer service supports guests members orders images and history", () => {
  const form = read("../components/customer-service-form.tsx");
  const history = read("../components/support-history.tsx");
  for (const contract of [
    "submitSupportRequest", "accept=\"image/jpeg,image/png,image/webp\"", "multiple",
    "files.length >= 3", "Related order", "Request received", "aria-live"
  ]) assert.ok(form.includes(contract), `form missing ${contract}`);
  for (const contract of ["getRequestAttachments", "Request history", "Received", "attachment"] ) {
    assert.ok(history.includes(contract), `history missing ${contract}`);
  }
});
```

- [ ] **Step 2: Run the UI contract and confirm the RED state**

Run: `node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --experimental-strip-types --test lib/customer-service-contract.test.ts`

Expected: FAIL because the customer-service components do not exist.

- [ ] **Step 3: Implement guest/member submission and image handling**

The form initializes name/email from `account`, updates them if hydration later supplies an account, and leaves them editable. Render category options for all `SupportCategory` values, signed-in order options, subject, message, and a visually labelled file input. Keep at most three selected `File` objects, create object URLs only for previews, revoke each URL on removal/unmount, and show name/size/remove controls. Validate on submit, focus the first error, await `submitSupportRequest`, retain fields on failure, and on success clear non-contact fields/files and show `Request received` with the request number in a live status region.

`SupportHistory` renders only for a signed-in account. It loads attachments per expanded request via `getRequestAttachments`, creates and revokes thumbnail object URLs, and shows request number, date, category, subject, status text, order number, message, and attachment names/thumbnails. Use real buttons for expand/collapse with `aria-expanded`.

`app/customer-service/page.tsx` exports `Customer Service | ORSC MAKEYON`, renders `SiteHeader solid`, a heading/intro, `<CustomerServiceForm />`, `<SupportHistory />`, `CartDrawer`, and `SiteFooter`.

- [ ] **Step 4: Run support UI tests and production build**

Run: `node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --experimental-strip-types --test lib/customer-service-contract.test.ts && npm run build`

Expected: contract PASS and static output contains `/customer-service/`.

- [ ] **Step 5: Commit customer-service UI**

```powershell
git add -- components/customer-service-form.tsx components/support-history.tsx app/customer-service/page.tsx lib/customer-service-contract.test.ts
git commit -m "feat: add customer service requests and history"
```

### Task 9: Header, Footer, and Policy Integration

**Files:**
- Create: `components/account-entry.tsx`
- Modify: `components/site-header.tsx`
- Modify: `components/site-footer.tsx`
- Modify: `app/policies/policy-content.ts`
- Modify: `lib/site-header.test.ts`
- Modify: `lib/commerce-truthfulness.test.ts`

- [ ] **Step 1: Update tests first for the intended customer entry and route**

Extend `lib/site-header.test.ts` with assertions that `site-header.tsx` imports/renders `AccountEntry`, still omits `Menu`, and keeps Search/ShoppingCart. Extend the footer/policy contract in `lib/commerce-truthfulness.test.ts` to expect `Customer Service` exactly once at `/customer-service/`, require the working-request copy and `/customer-service/` link in policy content, and reject `will be published`, `placeholder contact`, and the old footer route.

- [ ] **Step 2: Run the two tests and confirm the RED state**

Run: `node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --experimental-strip-types --test lib/site-header.test.ts lib/commerce-truthfulness.test.ts`

Expected: FAIL because the account entry and working support route are not integrated.

- [ ] **Step 3: Implement the account entry and content integration**

`AccountEntry` is a client component using `useCustomer`. Render a `Link` with the existing `icon-button` class. While signed out it links to `/account/login/`, uses `UserRound`, and has label `Sign in`. While signed in it links to `/account/`, renders initials in `.account-entry-initials`, and labels the link `Open account for <name>`. Do not create a dropdown or menu.

Add `<AccountEntry />` after the cart control in `SiteHeader`. Change only the Customer Service footer tuple to `['Customer Service', '/customer-service/']`. Replace the old future-channel policy paragraph with customer-facing copy that says requests can be submitted through the Customer Service page and includes a policy CTA link supported by the policy page model; if the current paragraph-only model cannot render a link, add optional `href`/`linkLabel` fields to `PolicySection` and render them in `app/policies/[section]/page.tsx`.

- [ ] **Step 4: Run integration and full storefront tests**

Run: `npm run test:storefront`

Expected: all storefront tests PASS; Search, Cart, category links, policy routes, and the new account entry remain covered.

- [ ] **Step 5: Commit navigation integration**

```powershell
git add -- components/account-entry.tsx components/site-header.tsx components/site-footer.tsx app/policies/policy-content.ts app/policies/[section]/page.tsx lib/site-header.test.ts lib/commerce-truthfulness.test.ts
git commit -m "feat: connect account and customer service entry points"
```

### Task 10: Existing-System Styling, Accessibility, and Copy Guard

**Files:**
- Modify: `app/globals.css`
- Create: `lib/account-support-copy.test.ts`

- [ ] **Step 1: Write the failing style and customer-copy contract**

Create a test that reads every new route/component plus `policy-content.ts`, lowercases the combined customer-facing source, and rejects these phrases: `demo`, `simulation`, `simulated`, `mock data`, `sample data`, `test data`, `placeholder`, `staging`, `coming later`, `will be published`, and `not available`. Assert CSS contains `.account-shell`, `.account-card`, `.account-dashboard`, `.account-order-row`, `.order-progress`, `.support-layout`, `.support-form`, `.support-history`, `.attachment-list`, `.status-badge`, `.field-error`, `.account-entry-initials`, a `:focus-visible` rule, and responsive rules at 1000 px and 640 px.

- [ ] **Step 2: Run the copy/style contract and confirm the RED state**

Run: `node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --experimental-strip-types --test lib/account-support-copy.test.ts`

Expected: FAIL until the new styles and cleaned policy copy exist.

- [ ] **Step 3: Add styles using only existing Orsenva tokens and patterns**

Append one labelled account/support section to `app/globals.css`. Use current CSS custom properties for forest, trail, canvas, paper, charcoal, borders, shadows, spacing, and type. Authentication uses a centered readable shell and a bordered paper card. Account/support desktop layouts use `minmax(0, 0.8fr) minmax(0, 1.6fr)` only where content benefits. Rows use existing border radii and no new visual system. Buttons/inputs stay at least 44 px tall. Status includes both text and a small non-color-only marker. At 1000 px collapse two-column layouts; at 640 px reduce padding, stack row metadata/actions, make primary actions full width, allow attachment names to wrap, and prevent overflow with `min-width: 0`.

Add `scroll-margin-top` to invalid fields and preserve visible focus outlines. Respect the project's existing reduced-motion rules; do not add new decorative animation.

- [ ] **Step 4: Run copy guard, lint, and storefront tests**

Run: `npm run test:storefront && npm run lint`

Expected: all storefront tests PASS and ESLint reports no errors.

- [ ] **Step 5: Commit styling and copy protection**

```powershell
git add -- app/globals.css lib/account-support-copy.test.ts
git commit -m "feat: polish accessible account and support flows"
```

### Task 11: End-to-End Verification, Design QA, and Deployment

**Files:**
- Create: `design-account-support-qa.md`
- Modify only if verification finds defects: files introduced or intentionally modified in Tasks 1-10

- [ ] **Step 1: Run the complete automated verification suite**

Run: `npm test && npm run lint && npm run build`

Expected: all storefront and scrape tests PASS, ESLint has no errors, and Next static export succeeds with account and customer-service routes.

- [ ] **Step 2: Scan built output and source for prohibited customer copy**

Run:

```powershell
$paths = @('out/account','out/customer-service','out/policies/customer-service','components','app/account','app/customer-service')
rg -n -i 'demo|simulation|simulated|mock data|sample data|test data|placeholder|staging|coming later|will be published|not available' $paths
```

Expected: no matches in customer-facing account or customer-service content. Matches in developer-only filenames or unrelated code comments must be inspected and excluded only when they cannot render.

- [ ] **Step 3: Verify desktop flows in the user's selected browser**

At 1440 × 900: register; verify automatic sign-in and three orders; open every order state; update the profile; sign out; reject incorrect credentials; sign in; refresh; recover the password; confirm the old password fails and the new password works; submit a guest request; submit a signed-in order-linked request with three supported images; refresh; expand request history and confirm thumbnails persist. Also verify Search and Cart still open and restore focus correctly.

- [ ] **Step 4: Verify mobile flows in the same browser**

At 390 × 844: verify Search, Cart, and Account controls fit without a hamburger; complete registration/sign-in/recovery; browse account sections and order details; add/remove attachments; submit a request; expand history; keyboard through controls; confirm visible focus, readable errors, 44 px targets, no horizontal scroll, no clipped text, and no off-screen primary action.

- [ ] **Step 5: Record and close Product Design QA**

Create `design-account-support-qa.md` with the reference header screenshot, tested viewports, flows, visual comparison notes, accessibility observations, storage/error checks, defects and fixes, final test/build commands, and the terminal line `final result: passed`. Fix every P0, P1, and P2 finding, repeat the affected check, and keep the report evidence-specific.

- [ ] **Step 6: Re-run verification after QA fixes**

Run: `npm test && npm run lint && npm run build`

Expected: all tests PASS, lint has no errors, and production export succeeds after the final visual fixes.

- [ ] **Step 7: Commit QA evidence and final fixes**

```powershell
git add -- design-account-support-qa.md app/account app/customer-service app/globals.css app/layout.tsx app/policies components/account-entry.tsx components/account-dashboard.tsx components/account-shell.tsx components/customer-provider.tsx components/customer-service-form.tsx components/login-form.tsx components/order-detail.tsx components/recover-form.tsx components/register-form.tsx components/site-footer.tsx components/site-header.tsx components/support-history.tsx lib/account.ts lib/account.test.ts lib/account-form-contract.test.ts lib/account-route-contract.test.ts lib/account-support-copy.test.ts lib/attachment-store.ts lib/attachment-store-contract.test.ts lib/customer-provider-contract.test.ts lib/customer-service-contract.test.ts lib/customer-storage.ts lib/customer-storage.test.ts lib/orders.ts lib/orders.test.ts lib/support.ts lib/support.test.ts lib/commerce-truthfulness.test.ts lib/site-header.test.ts
git commit -m "test: verify account and customer service journeys"
```

- [ ] **Step 8: Deploy the verified static export and perform public smoke checks**

Use the established atomic static-site deployment procedure for `orsenva.com`: archive the newly generated `out` directory, copy it to the configured server, extract into a new release directory, switch `/var/www/orsenva/out` only after extraction succeeds, then request the public home, registration, account, recovery, customer-service, and one product route through Cloudflare. Confirm HTTP 200, correct HTML titles, account icon markup, working customer-service form markup, and no prohibited customer-facing wording. Remove only temporary deployment archives and superseded release folders created by this deployment.

Expected: `https://orsenva.com`, `/account/register/`, `/account/recover/`, and `/customer-service/` return 200; static assets load; the prior release remains available until the atomic switch completes.
