# Aliyun Migration and Stripe Removal Design

## Goal

Move orsenva.com from the retired AWS host to the Alibaba Cloud instance at `47.85.90.246` and remove the existing Stripe checkout integration so the site can later adopt a different payment provider.

## Chosen approach

Run the existing Next.js application behind Nginx on Alibaba Cloud. Cloudflare remains the DNS and TLS edge. The application will preserve catalog, account, customer-service, and email features while returning the cart to a non-transactional state.

## Scope

- Remove the Stripe React packages and server SDK.
- Remove Stripe checkout pages, API routes, webhook code, checkout helpers, and Stripe environment variables.
- Replace the cart checkout action with a disabled, truthful checkout-unavailable control. The site will not claim that any payment method is accepted.
- Remove the Stripe webhook endpoint from the Stripe account and delete the application-side secret configuration.
- Deploy the built Next.js service to Alibaba Cloud using a systemd service and Nginx reverse proxy.
- Point the Cloudflare DNS record for `orsenva.com` and `www.orsenva.com` to `47.85.90.246`, then verify HTTPS, public routes, and absence of Stripe endpoints.

## Out of scope

- Building or selecting the next payment provider or gateway.
- Changing catalog, account, customer-service, email routing, or product data.
- Deleting the retired AWS instance or unrelated external resources.

## Failure handling

DNS is changed only after the Alibaba host responds through Nginx. If verification fails before DNS cutover, the public record remains unchanged. The former Stripe keys are removed from the new host and local environment templates; Stripe’s webhook is removed only after the replacement deployment is healthy.
