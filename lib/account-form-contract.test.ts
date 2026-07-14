import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const source = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");

test("account authentication forms retain their required source contracts", () => {
  const login = source("../components/login-form.tsx");
  const register = source("../components/register-form.tsx");
  const recover = source("../components/recover-form.tsx");

  for (const contract of [
    'type="email"',
    'autoComplete="email"',
    'autoComplete="current-password"',
    "aria-invalid",
    "Sign in",
    "/account/recover/",
    "/account/register/"
  ]) assert.match(login, new RegExp(contract.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));

  for (const contract of [
    'autoComplete="name"',
    'autoComplete="email"',
    'autoComplete="new-password"',
    "acceptedTerms",
    'className="account-checkbox"',
    "Create account",
    "/policies/terms/",
    "/policies/privacy/"
  ]) assert.match(register, new RegExp(contract.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));

  for (const contract of ["Check email", "Set new password", "recoverPassword", "aria-live"]) {
    assert.match(recover, new RegExp(contract.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  }
});

test("account authentication forms guard async transitions and restore recovery focus", () => {
  const login = source("../components/login-form.tsx");
  const register = source("../components/register-form.tsx");
  const recover = source("../components/recover-form.tsx");

  for (const form of [login, register, recover]) {
    for (const contract of ["mountedRef", "submissionRef", "useEffect", "disabled={submitting"])
      assert.match(form, new RegExp(contract.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  }

  assert.match(recover, /step === "password"/);
  assert.match(recover, /passwordRef\.current\?\.focus\(\)/);
  assert.match(recover, /completeHeadingRef\.current\?\.focus\(\)/);
});
