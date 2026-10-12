# Aliyun Migration and Stripe Removal Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Serve the Next.js site from Alibaba Cloud and leave no active Stripe payment path in the codebase, host configuration, or Stripe webhook configuration.

**Architecture:** The cart remains browser-local and the checkout control is non-transactional. A production Next.js process listens on loopback port 3000, Nginx terminates origin HTTP(S), and Cloudflare routes the domain to the Alibaba public IP.

**Tech Stack:** Next.js 16, React 19, Node.js 24, Nginx, systemd, Cloudflare DNS.

---

### Task 1: Restore the non-transactional cart boundary

**Files:**
- Modify: `components/cart-drawer.tsx`
- Modify: `app/globals.css`
- Modify: `lib/cart.test.ts`

- [ ] Write a failing cart contract that requires a disabled checkout button and rejects a `/checkout/` navigation target.
- [ ] Run `npm run test:storefront` and confirm the new contract fails against the current Stripe link.
- [ ] Replace the checkout link with a disabled `button` labelled `Checkout` and the truthful sentence `Online checkout is not available.`
- [ ] Remove checkout-specific shipping/tax promises from the cart CSS and component.
- [ ] Run `npm run test:storefront` and confirm the cart contract passes.

### Task 2: Delete the Stripe integration surface

**Files:**
- Delete: `app/checkout/page.tsx`
- Delete: `app/checkout/complete/page.tsx`
- Delete: `components/embedded-checkout.tsx`
- Delete: `components/checkout-complete.tsx`
- Delete: `app/api/checkout/session/route.ts`
- Delete: `app/api/checkout/status/route.ts`
- Delete: `app/api/stripe/webhook/route.ts`
- Delete: `lib/checkout.ts`
- Delete: `lib/stripe-server.ts`
- Delete: `lib/order-notifications.ts`
- Modify: `package.json`
- Modify: `package-lock.json`
- Modify: `.env.example`
- Modify: `lib/cart.test.ts`

- [ ] Write a failing source contract that requires no Stripe imports, Stripe environment variables, `/checkout/` routes, or payment-session endpoint references in application source and package manifest.
- [ ] Run `npm run test:storefront` and confirm it fails because the Stripe files and dependencies still exist.
- [ ] Delete the listed Stripe implementation files.
- [ ] Remove `stripe`, `@stripe/stripe-js`, and `@stripe/react-stripe-js` with `npm uninstall` so the lockfile stays consistent.
- [ ] Remove Stripe environment-variable placeholders from `.env.example`.
- [ ] Run `npm run test`, `npm run build`, and source scans; confirm all pass and no Stripe runtime file remains.

### Task 3: Deploy the release to Alibaba Cloud

**Files:**
- Create on host: `/etc/systemd/system/orsenva.service`
- Create on host: `/etc/nginx/conf.d/orsenva.conf`
- Create on host: `/var/www/orsenva/releases/<timestamp>/`
- Update on host: `/var/www/orsenva/current` symlink

- [ ] Run the local test/build commands and archive only the validated application release, excluding local secrets, `.git`, and development caches.
- [ ] Install production dependencies and extract the release under a timestamped Alibaba Cloud release directory.
- [ ] Create a systemd unit that runs `npm run start -- --hostname 127.0.0.1 --port 3000` as an unprivileged application user.
- [ ] Configure Nginx to reverse proxy `orsenva.com` and `www.orsenva.com` to loopback port 3000, then run `nginx -t` and reload Nginx.
- [ ] Confirm the origin responds on localhost and the server has no `STRIPE_` variables or checkout endpoint.

### Task 4: Cut over Cloudflare and retire Stripe webhook delivery

**External changes:**
- Update Cloudflare DNS `A` records for `orsenva.com` and `www.orsenva.com` to `47.85.90.246`.
- Delete the previous Stripe webhook that targets `https://orsenva.com/api/stripe/webhook`.

- [ ] Record the existing DNS values before editing.
- [ ] Update DNS only after the Alibaba origin health checks pass.
- [ ] Verify `https://orsenva.com`, a collection route, account route, customer-service route, and a product route return successful responses through Cloudflare.
- [ ] Confirm `/checkout/`, `/api/checkout/session`, `/api/checkout/status`, and `/api/stripe/webhook` return 404.
- [ ] Delete the Stripe webhook endpoint and verify no Stripe webhook remains for the old URL.
