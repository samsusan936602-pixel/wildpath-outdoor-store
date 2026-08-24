# WILDPATH Commerce Truthfulness P0-C Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans inline because this workspace must not dispatch subagents or create a worktree.

**Goal:** Make every visible commercial and policy claim truthful for the current static demo.

**Architecture:** A source-level truthfulness test defines banned claims and required demo disclosures. Existing home, header, footer, cookie notice, and policies surfaces are edited in place to preserve the accepted design while removing unsupported capabilities.

**Tech Stack:** Next.js 16.2.10, React 19.2.7, TypeScript 5.7.2, Node native tests, CSS, Playwright CLI browser evidence.

## Global Constraints

- Preserve all current tracked and untracked work.
- Do not install or connect Shopify, payment, analytics, email, account, or privacy services.
- Do not invent merchant identity, contact details, policies, fulfillment, returns, warranty, payment methods, or order state.
- Do not stage, commit, push, create a PR, or change branches.

### Task 1: RED commercial-claim audit

- [ ] Create `lib/commerce-truthfulness.test.ts`.
- [ ] Assert unsupported home/footer/header/policy phrases are absent from rendered source.
- [ ] Assert required Demo, local-storage, provenance, pricing-source, and transaction-unavailable disclosures exist.
- [ ] Run `npm run test:storefront`; expect failure against current content.

### Task 2: Truthful home and header

- [ ] Replace shipping/returns/warranty trust cards with catalog-backed demo facts.
- [ ] Replace the newsletter form with a static `Email updates unavailable` disclosure or remove the section.
- [ ] Remove the nonfunctional header email/account-style icon.
- [ ] Remove payment badges, country selector, order tracking, returns, sustainability, careers, and affiliate links.
- [ ] Retain only working navigation and transparent Demo status links.

### Task 3: Truthful notices page and storage copy

- [ ] Replace formal policies with Demo Storefront Notice sections.
- [ ] State local browser storage behavior and how to clear it.
- [ ] State catalog provenance and WILDPATH category pricing boundaries.
- [ ] State that checkout, payment, orders, fulfillment, returns, warranty, accounts, email, reviews, analytics, and advertising are unavailable.
- [ ] State that verified merchant policies must be supplied before live commerce.
- [ ] Simplify the cookie component so it never claims analytics or consent tooling.

### Task 4: GREEN and regression

- [ ] Run storefront tests and confirm the truthfulness contract passes.
- [ ] Run scrape tests, sample validation, lint, build, and `git diff --check`.
- [ ] Recount the expected full-catalog failure without changing its rules.

### Task 5: Browser audit

- [ ] Capture and inspect 1440 x 1024 home/footer and notices screenshots.
- [ ] Capture and inspect 390 x 844 home/footer and notices screenshots.
- [ ] Check links, reflow, horizontal overflow, and console errors.
- [ ] Write `design-commerce-truthfulness-qa.md` with evidence and remaining boundaries.
