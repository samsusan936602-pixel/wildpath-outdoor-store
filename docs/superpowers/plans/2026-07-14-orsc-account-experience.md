# ORSC MAKEYON Account Experience Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the ineffective desktop hamburger control with a complete browser-local account journey covering registration, sign-in, persistent sessions, account details, and sign-out.

**Architecture:** Keep account rules and password verification in a pure `lib/account.ts` module, browser persistence and session state in a client `AccountProvider`, and rendering in focused account components. The static-exported Next.js app uses versioned local/session storage, salted Web Crypto password hashes, safe same-site return paths, and no external authentication dependency.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript, Web Crypto, browser Storage APIs, Lucide React, Node test runner, CSS.

---

### Task 1: Account domain rules and password verification

**Files:**
- Create: `lib/account.ts`
- Create: `lib/account.test.ts`

- [ ] **Step 1: Write failing tests for normalization, registration validation, return paths, and password verification**

```ts
import assert from "node:assert/strict";
import test from "node:test";
import {
  createPasswordRecord,
  normalizeEmail,
  safeReturnPath,
  validateRegistration,
  verifyPassword
} from "./account.ts";

test("normalizes email and limits redirects to same-site paths", () => {
  assert.equal(normalizeEmail("  Trail@Example.COM "), "trail@example.com");
  assert.equal(safeReturnPath("/products/tent/"), "/products/tent/");
  assert.equal(safeReturnPath("//outside.example"), "/account/");
  assert.equal(safeReturnPath("https://outside.example"), "/account/");
});

test("validates complete registration fields", () => {
  assert.deepEqual(
    validateRegistration({
      name: "",
      email: "bad",
      password: "short",
      confirmPassword: "different",
      acceptedTerms: false
    }),
    {
      name: "Enter your name.",
      email: "Enter a valid email address.",
      password: "Use at least 8 characters with a letter and a number.",
      confirmPassword: "Passwords do not match.",
      acceptedTerms: "Confirm that you agree to the terms."
    }
  );
});

test("creates a salted verifier and checks the supplied password", async () => {
  const record = await createPasswordRecord("Trailpass9");
  assert.notEqual(record.passwordHash, "Trailpass9");
  assert.equal(await verifyPassword("Trailpass9", record), true);
  assert.equal(await verifyPassword("wrong-pass", record), false);
});
```

- [ ] **Step 2: Run the domain tests and verify they fail**

Run: `node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --experimental-strip-types --test lib/account.test.ts`

Expected: FAIL because `lib/account.ts` does not exist.

- [ ] **Step 3: Implement account types, validation, safe returns, and salted password hashing**

```ts
export type AccountSession = { id: string; name: string; email: string };
export type StoredAccount = AccountSession & {
  passwordHash: string;
  passwordSalt: string;
  createdAt: string;
};
export type RegistrationFields = {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  acceptedTerms: boolean;
};
export type RegistrationErrors = Partial<
  Record<keyof RegistrationFields, string>
>;
export type PasswordRecord = Pick<StoredAccount, "passwordHash" | "passwordSalt">;

export const ACCOUNT_USERS_KEY = "orsc-account-users-v1";
export const ACCOUNT_SESSION_KEY = "orsc-account-session-v1";

export function normalizeEmail(value: string) {
  return value.trim().toLowerCase();
}

export function safeReturnPath(value: string | null | undefined) {
  return value && value.startsWith("/") && !value.startsWith("//")
    ? value
    : "/account/";
}

export function validateRegistration(fields: RegistrationFields): RegistrationErrors {
  const errors: RegistrationErrors = {};
  if (!fields.name.trim()) errors.name = "Enter your name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizeEmail(fields.email))) {
    errors.email = "Enter a valid email address.";
  }
  if (fields.password.length < 8 || !/[A-Za-z]/.test(fields.password) || !/\d/.test(fields.password)) {
    errors.password = "Use at least 8 characters with a letter and a number.";
  }
  if (fields.confirmPassword !== fields.password) {
    errors.confirmPassword = "Passwords do not match.";
  }
  if (!fields.acceptedTerms) {
    errors.acceptedTerms = "Confirm that you agree to the terms.";
  }
  return errors;
}

function bytesToBase64(bytes: Uint8Array) {
  let binary = "";
  bytes.forEach((byte) => { binary += String.fromCharCode(byte); });
  return btoa(binary);
}

function base64ToBytes(value: string) {
  return Uint8Array.from(atob(value), (character) => character.charCodeAt(0));
}

async function derivePassword(password: string, salt: Uint8Array) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt, iterations: 120_000 },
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

- [ ] **Step 4: Run the domain tests and verify they pass**

Run: `node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --experimental-strip-types --test lib/account.test.ts`

Expected: 3 tests PASS.

- [ ] **Step 5: Commit the domain layer**

```powershell
git add -- lib/account.ts lib/account.test.ts
git commit -m "feat: add local account domain rules"
```

### Task 2: Browser account provider

**Files:**
- Create: `components/account-provider.tsx`
- Create: `lib/account-provider-contract.test.ts`
- Modify: `app/layout.tsx`

- [ ] **Step 1: Write a failing source contract for provider behavior**

```ts
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const provider = readFileSync(new URL("../components/account-provider.tsx", import.meta.url), "utf8");

test("account provider owns versioned persistence and complete session actions", () => {
  for (const contract of [
    "ACCOUNT_USERS_KEY",
    "ACCOUNT_SESSION_KEY",
    "localStorage",
    "sessionStorage",
    "createPasswordRecord",
    "verifyPassword",
    "register",
    "signIn",
    "signOut"
  ]) assert.ok(provider.includes(contract), `missing provider contract: ${contract}`);
});
```

- [ ] **Step 2: Run the provider contract and verify it fails**

Run: `node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --experimental-strip-types --test lib/account-provider-contract.test.ts`

Expected: FAIL because `components/account-provider.tsx` does not exist.

- [ ] **Step 3: Implement the provider with guarded storage reads and a hydration flag**

Define `AccountContextValue` with `user`, `ready`, `register(fields)`, `signIn(email, password, remember)`, and `signOut()`. On mount, parse `ACCOUNT_USERS_KEY` from `localStorage` and choose the current session from `localStorage` first, then `sessionStorage`. `register` must reject normalized duplicate emails, create a UUID and password record, persist the account, start a local session, and return `{ ok: true }`. `signIn` must use one generic failure result `{ ok: false, message: "We couldn't sign you in with those details." }`. `signOut` must clear both session stores. Wrap storage parsing in `try/catch` and return empty state when data is malformed.

The provider exports only `AccountProvider` and `useAccount`; storage helpers remain private to the file.

- [ ] **Step 4: Wrap the existing cart provider without changing cart behavior**

```tsx
<body>
  <AccountProvider>
    <CartProvider>{children}</CartProvider>
  </AccountProvider>
</body>
```

- [ ] **Step 5: Run the provider contract and full storefront tests**

Run: `npm run test:storefront`

Expected: all tests PASS, including the new provider contract.

- [ ] **Step 6: Commit the provider layer**

```powershell
git add -- components/account-provider.tsx app/layout.tsx lib/account-provider-contract.test.ts
git commit -m "feat: persist shopper account sessions"
```

### Task 3: Shared account shell and forms

**Files:**
- Create: `components/account-shell.tsx`
- Create: `components/login-form.tsx`
- Create: `components/register-form.tsx`
- Create: `lib/account-form-contract.test.ts`

- [ ] **Step 1: Write failing form contracts**

The test reads both form files and asserts the login form contains `type="email"`, `autoComplete="email"`, `autoComplete="current-password"`, `aria-invalid`, `Remember me`, `Sign in`, and `/account/register/`. It asserts the registration form contains `autoComplete="name"`, `autoComplete="new-password"`, `acceptedTerms`, `Create account`, and `/policies/terms/`.

- [ ] **Step 2: Run the form contracts and verify they fail**

Run: `node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --experimental-strip-types --test lib/account-form-contract.test.ts`

Expected: FAIL because the account form components do not exist.

- [ ] **Step 3: Implement `AccountShell`**

Render a full-height `.account-shell` with a brand panel linking to `/`, a short outdoor value proposition, and a `.account-card` wrapping the supplied title, description, and children. Keep all visible copy in the same formal English tone as the current storefront.

- [ ] **Step 4: Implement the login form**

Use controlled email/password/remember fields, a show/hide password button using `Eye` and `EyeOff`, and `useAccount().signIn`. On submit, validate non-empty fields, display one credential error, and route to `safeReturnPath(new URLSearchParams(window.location.search).get("returnTo"))`. Disable the submit button while the async request is active.

- [ ] **Step 5: Implement the registration form**

Use controlled name/email/password/confirm-password/terms fields and `validateRegistration`. Apply field-level `aria-describedby` and `aria-invalid`. On successful `register`, route through the same safe return logic. For duplicate email, display `An account already uses this email. Sign in instead.` with a link to `/account/login/`.

- [ ] **Step 6: Run the form contracts**

Run: `node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --experimental-strip-types --test lib/account-form-contract.test.ts`

Expected: all form contract tests PASS.

- [ ] **Step 7: Commit the shared account UI**

```powershell
git add -- components/account-shell.tsx components/login-form.tsx components/register-form.tsx lib/account-form-contract.test.ts
git commit -m "feat: add account registration and sign-in forms"
```

### Task 4: Account routes and signed-in details

**Files:**
- Create: `app/account/page.tsx`
- Create: `app/account/login/page.tsx`
- Create: `app/account/register/page.tsx`
- Create: `components/account-details.tsx`

- [ ] **Step 1: Add static route metadata and focused client content**

`login/page.tsx` exports metadata title `Sign in | ORSC MAKEYON` and renders `<LoginForm />`. `register/page.tsx` exports `Create account | ORSC MAKEYON` and renders `<RegisterForm />`. `account/page.tsx` exports `Your account | ORSC MAKEYON` and renders `<AccountDetails />`. Do not use `useSearchParams` in a server page so static export remains valid.

- [ ] **Step 2: Implement account details and signed-out redirect**

`AccountDetails` waits for `ready`. If no user exists after hydration, call `router.replace("/account/login/?returnTo=%2Faccount%2F")`. When signed in, render the shopper's initials, name, email, a `Continue shopping` link to `/collections/`, and a `Sign out` button that clears the session then routes home.

- [ ] **Step 3: Run a production build**

Run: `npm run build`

Expected: Next.js static export succeeds and emits `/account/`, `/account/login/`, and `/account/register/`.

- [ ] **Step 4: Commit account routes**

```powershell
git add -- app/account components/account-details.tsx
git commit -m "feat: add shopper account routes"
```

### Task 5: Replace the hamburger with a responsive account entry

**Files:**
- Create: `components/account-menu.tsx`
- Modify: `components/site-header.tsx`
- Create: `lib/account-header-contract.test.ts`

- [ ] **Step 1: Write a failing header contract**

Assert that `site-header.tsx` imports and renders `AccountMenu`, no longer imports `Menu`, and no longer owns `menuOpen`. Assert that `account-menu.tsx` contains `UserRound`, `Account details`, `Sign out`, `matchMedia`, every existing `nav` category label, and the existing category URLs.

- [ ] **Step 2: Run the header contract and verify it fails**

Run: `node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --experimental-strip-types --test lib/account-header-contract.test.ts`

Expected: FAIL because the current header still renders `Menu`.

- [ ] **Step 3: Implement responsive account behavior**

Move the existing `nav` list into `account-menu.tsx`. The third circular control uses `UserRound` when signed out and initials when signed in. On viewports wider than 1000px, a signed-out click routes directly to `/account/login/?returnTo=<current-path>`; a signed-in click toggles a compact account popover. At 1000px and below, the same button opens an integrated panel with the account action first and all original category links below. Close on Escape, outside click, route selection, and sign-out; restore focus to the trigger.

- [ ] **Step 4: Keep desktop category navigation intact**

Export `accountNav` from `account-menu.tsx` and map it in `SiteHeader` for `.nav-links`. Replace the old menu button and mobile panel with `<AccountMenu />`; leave search and cart code unchanged.

- [ ] **Step 5: Run header and existing navigation contracts**

Run: `npm run test:storefront`

Expected: all tests PASS, including existing category URL checks.

- [ ] **Step 6: Commit header integration**

```powershell
git add -- components/account-menu.tsx components/site-header.tsx lib/account-header-contract.test.ts
git commit -m "feat: replace header menu with account access"
```

### Task 6: Responsive styling and customer-facing copy guard

**Files:**
- Modify: `app/globals.css`
- Create: `lib/account-copy.test.ts`

- [ ] **Step 1: Write a failing copy and style contract**

Read the account components and pages, lowercase their combined contents, and assert they do not contain `demo`, `mock`, `sample data`, `test data`, `placeholder`, or `not available`. Assert `globals.css` contains `.account-shell`, `.account-card`, `.account-menu-panel`, `.account-avatar`, `.field-error`, responsive rules at `max-width: 1000px` and `max-width: 640px`, plus visible `:focus-visible` styling.

- [ ] **Step 2: Run the copy/style contract and verify it fails**

Run: `node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --experimental-strip-types --test lib/account-copy.test.ts`

Expected: FAIL until the account styles exist.

- [ ] **Step 3: Add account styles using existing design tokens**

Use the current forest green, warm white, amber accent, rounded controls, typography, border, and shadow variables. Desktop account pages use a two-column shell with the form card on the right. At 1000px the integrated account/navigation panel uses the existing header panel width. At 640px the shell becomes one column, form controls remain at least 44px tall, the card padding reduces, and no element exceeds the viewport.

- [ ] **Step 4: Run the copy guard, lint, and production build**

Run: `npm run test:storefront && npm run lint && npm run build`

Expected: tests PASS, ESLint reports no errors, and static export succeeds.

- [ ] **Step 5: Commit responsive styling and copy guard**

```powershell
git add -- app/globals.css lib/account-copy.test.ts
git commit -m "feat: polish responsive account experience"
```

### Task 7: Browser flow and design QA

**Files:**
- Modify: `design-qa.md`

- [ ] **Step 1: Start the app on an available local port**

Run: `npm run dev -- --hostname 127.0.0.1 --port 3000`

Expected: Next.js reports the local server is ready.

- [ ] **Step 2: Verify the desktop journey**

At 1440 × 900, confirm the header shows search, cart, and user controls; register a new account; verify account details; sign out; reject an incorrect password; sign in again; refresh; and verify the session remains. Confirm search and cart still open.

- [ ] **Step 3: Verify the mobile journey**

At 390 × 844, open the user control, confirm the account action and every existing category link are reachable, complete sign-in, open the signed-in account panel, and sign out. Confirm there is no horizontal scrolling, clipped fields, or off-screen primary action.

- [ ] **Step 4: Run Product Design design QA**

Compare the provided header screenshot with the same header viewport and state, then inspect the new account screens for spacing, alignment, contrast, focus, hover, error, and success states. Record findings in `design-qa.md`, fix every P0/P1/P2, repeat the comparison, and end the report with `final result: passed`.

- [ ] **Step 5: Run the final verification suite**

Run: `npm test && npm run lint && npm run build`

Expected: all tests PASS, lint has no errors, and production export succeeds.

- [ ] **Step 6: Commit QA evidence and any final fixes**

```powershell
git add -- design-qa.md app components lib
git commit -m "test: verify account journey"
```
