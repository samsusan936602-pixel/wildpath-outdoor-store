import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const headerSource = readFileSync(
  new URL("../components/site-header.tsx", import.meta.url),
  "utf8"
);
const globalStyles = readFileSync(
  new URL("../app/globals.css", import.meta.url),
  "utf8"
);

test("header uses the account entry instead of a hamburger navigation control", () => {
  const accountEntry = readFileSync(
    new URL("../components/account-entry.tsx", import.meta.url),
    "utf8"
  );

  assert.match(headerSource, /import \{ AccountEntry \} from "@\/components\/account-entry"/);
  assert.match(headerSource, /<AccountEntry\s*\/>/);
  assert.match(headerSource, /<Search\b/);
  assert.match(headerSource, /<ShoppingCart\b/);
  assert.doesNotMatch(headerSource, /<Menu\b/);
  assert.doesNotMatch(headerSource, /menuOpen/);
  assert.doesNotMatch(headerSource, /mobile-menu/);
  assert.match(accountEntry, /Array\.from\(part\)\[0\]/);
  assert.match(accountEntry, /getInitials\(account\.name\) \? \(/);
  assert.match(accountEntry, /<UserRound size=\{20\} strokeWidth=\{2\} aria-hidden="true" \/>/);
});

test("header action controls provide 44 pixel touch targets", () => {
  assert.match(
    globalStyles,
    /^\.icon-button\s*\{(?=[^}]*^\s*width:\s*44px;)(?=[^}]*^\s*height:\s*44px;)[^}]*\}/m
  );
});
