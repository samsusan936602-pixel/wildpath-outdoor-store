"use client";

import Link from "next/link";
import { useCallback, useMemo, useState } from "react";
import { EmbeddedCheckout, EmbeddedCheckoutProvider } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import { useCart } from "@/components/cart-provider";
import { formatPrice } from "@/lib/catalog";
import {
  FREE_SHIPPING_THRESHOLD_CENTS,
  STANDARD_SHIPPING_CENTS,
  dollarsToCents
} from "@/lib/checkout";

const publishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY ?? "";
const stripePromise = publishableKey ? loadStripe(publishableKey) : null;

export function EmbeddedCheckoutForm() {
  const { lines, subtotal } = useCart();
  const [message, setMessage] = useState("");
  const subtotalCents = dollarsToCents(subtotal);
  const shippingCents = subtotalCents >= FREE_SHIPPING_THRESHOLD_CENTS
    ? 0
    : STANDARD_SHIPPING_CENTS;
  const cartSignature = useMemo(
    () => lines
      .map((line) => `${line.productId}:${line.variantId}:${line.quantity}`)
      .join("|"),
    [lines]
  );

  const fetchClientSecret = useCallback(async () => {
    setMessage("");
    const response = await fetch("/api/checkout/session", {
      method: "POST",
      headers: {
        "content-type": "application/json"
      },
      body: JSON.stringify({
        lines: lines.map(({ productId, variantId, quantity }) => ({
          productId,
          variantId,
          quantity
        }))
      })
    });
    const data = await response.json() as {
      clientSecret?: string;
      message?: string;
    };

    if (!response.ok || !data.clientSecret) {
      const error = data.message ?? "Checkout could not be started.";
      setMessage(error);
      throw new Error(error);
    }

    return data.clientSecret;
  }, [lines]);

  if (!lines.length) {
    return (
      <div className="checkout-empty">
        <h1 className="section-heading">Your cart is empty</h1>
        <p className="muted">Add gear whenever you are ready.</p>
        <Link className="button button-dark" href="/collections/">Browse gear</Link>
      </div>
    );
  }

  if (!stripePromise) {
    return (
      <div className="checkout-empty">
        <h1 className="section-heading">Checkout needs attention.</h1>
        <p className="muted">Payment configuration is incomplete.</p>
      </div>
    );
  }

  return (
    <div className="checkout-layout">
      <section className="checkout-embed" aria-label="Secure payment">
        <EmbeddedCheckoutProvider
          key={cartSignature}
          stripe={stripePromise}
          options={{ fetchClientSecret }}
        >
          <EmbeddedCheckout />
        </EmbeddedCheckoutProvider>
      </section>
      <aside className="checkout-summary" aria-label="Order summary">
        <h1 className="section-heading">Checkout</h1>
        <ul>
          {lines.map((line) => (
            <li key={`${line.productId}-${line.variantId}`}>
              <span>{line.productName}</span>
              <strong>{formatPrice(line.unitPrice * line.quantity)}</strong>
              <small>{line.quantity} x {formatPrice(line.unitPrice)}</small>
            </li>
          ))}
        </ul>
        <dl>
          <div><dt>Subtotal</dt><dd>{formatPrice(subtotal)}</dd></div>
          <div><dt>Shipping</dt><dd>{shippingCents === 0 ? "Free" : formatPrice(shippingCents / 100)}</dd></div>
          <div><dt>Tax</dt><dd>Calculated by address</dd></div>
        </dl>
        {message ? <p role="alert">{message}</p> : null}
      </aside>
    </div>
  );
}
