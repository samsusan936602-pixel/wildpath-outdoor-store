"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useCart } from "@/components/cart-provider";

type CheckoutStatus =
  | { state: "loading" }
  | { state: "paid"; orderReference: string; customerEmail?: string }
  | { state: "open" }
  | { state: "error"; message: string };

export function CheckoutComplete() {
  const searchParams = useSearchParams();
  const { clearCart } = useCart();
  const [status, setStatus] = useState<CheckoutStatus>({ state: "loading" });

  useEffect(() => {
    const sessionId = searchParams.get("session_id");
    if (!sessionId) {
      setStatus({ state: "error", message: "Missing checkout session." });
      return;
    }

    let active = true;
    fetch(`/api/checkout/status?${new URLSearchParams({ session_id: sessionId })}`)
      .then(async (response) => {
        const data = await response.json() as {
          status?: string;
          paymentStatus?: string;
          customerEmail?: string;
          orderReference?: string;
          message?: string;
        };
        if (!active) return;
        if (!response.ok) {
          setStatus({ state: "error", message: data.message ?? "Checkout status could not be loaded." });
          return;
        }
        if (data.status === "complete" && data.paymentStatus === "paid") {
          clearCart();
          setStatus({
            state: "paid",
            orderReference: data.orderReference ?? sessionId,
            customerEmail: data.customerEmail
          });
          return;
        }
        setStatus({ state: "open" });
      })
      .catch(() => {
        if (active) setStatus({ state: "error", message: "Checkout status could not be loaded." });
      });

    return () => {
      active = false;
    };
  }, [clearCart, searchParams]);

  if (status.state === "loading") {
    return <p role="status">Confirming your order.</p>;
  }

  if (status.state === "paid") {
    return (
      <div className="checkout-complete">
        <span>Order received</span>
        <h1 className="section-heading">Thank you for your order.</h1>
        <p>
          Reference {status.orderReference}. A confirmation has been sent
          {status.customerEmail ? ` to ${status.customerEmail}` : ""}.
        </p>
        <Link className="button button-dark" href="/collections/">Continue shopping</Link>
      </div>
    );
  }

  if (status.state === "open") {
    return (
      <div className="checkout-complete">
        <span>Checkout</span>
        <h1 className="section-heading">Your payment is still open.</h1>
        <p>Return to checkout to finish the order.</p>
        <Link className="button button-dark" href="/checkout/">Back to checkout</Link>
      </div>
    );
  }

  return (
    <div className="checkout-complete">
      <span>Checkout</span>
      <h1 className="section-heading">We could not confirm this order.</h1>
      <p>{status.message}</p>
      <Link className="button button-dark" href="/checkout/">Back to checkout</Link>
    </div>
  );
}
