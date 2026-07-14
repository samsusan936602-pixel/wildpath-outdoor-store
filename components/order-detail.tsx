"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useCustomer } from "@/components/customer-provider";
import { formatPrice } from "@/lib/catalog";
import { findAccountOrder } from "@/lib/orders";

const formatDate = (value: string) => new Intl.DateTimeFormat("en-US", {
  day: "numeric",
  month: "long",
  year: "numeric"
}).format(new Date(`${value.slice(0, 10)}T12:00:00`));

export function OrderDetail() {
  const router = useRouter();
  const { account, orders, ready } = useCustomer();
  const [id, setId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (active) setId(new URLSearchParams(window.location.search).get("id") ?? "");
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!ready || account) return;
    const returnTo = `${window.location.pathname}${window.location.search}`;
    router.replace(`/account/login/?${new URLSearchParams({ returnTo }).toString()}`);
  }, [account, ready, router]);

  if (!ready || id === null) {
    return <p role="status" aria-live="polite">Loading your order.</p>;
  }

  if (!account) {
    return <p role="status" aria-live="polite">Taking you to sign in.</p>;
  }

  const order = findAccountOrder(orders, account.id, id);
  if (!order) {
    return (
      <div className="container collection-page">
        <h1 className="section-heading">Order not found</h1>
        <p className="muted">We couldn&apos;t find that order.</p>
        <Link href="/account/">Back to your account</Link>
      </div>
    );
  }

  return (
    <div className="container collection-page">
      <Link href="/account/">Back to your account</Link>
      <header className="collection-intro">
        <span>{order.status}</span>
        <h1 className="section-heading">Order {order.number}</h1>
        <p>Placed {formatDate(order.placedAt)}</p>
      </header>

      <section aria-labelledby="progress-heading">
        <h2 id="progress-heading">Order progress</h2>
        <ol className="order-progress">
          {order.progress.map((step) => <li key={step.label}>{step.label}: {step.complete ? "Complete" : "Pending"}</li>)}
        </ol>
      </section>

      <section aria-labelledby="items-heading">
        <h2 id="items-heading">Items</h2>
        <ul>
          {order.lines.map((line) => (
            <li key={`${line.id}-${line.handle}`}>
              <Image src={line.imageSrc} alt="" width={120} height={120} unoptimized />
              <Link href={`/products/${line.handle}/`}>{line.title}</Link>
              <p>{line.quantity} × {formatPrice(line.unitPrice)}</p>
              <strong>{formatPrice(line.quantity * line.unitPrice)}</strong>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="summary-heading">
        <h2 id="summary-heading">Payment summary</h2>
        <dl>
          <div><dt>Subtotal</dt><dd>{formatPrice(order.subtotal)}</dd></div>
          <div><dt>Shipping</dt><dd>{formatPrice(order.shipping)}</dd></div>
          <div><dt>Tax</dt><dd>{formatPrice(order.tax)}</dd></div>
          <div><dt>Total</dt><dd>{formatPrice(order.total)}</dd></div>
        </dl>
        <p>{order.paymentSummary}</p>
      </section>

      <section aria-labelledby="delivery-heading">
        <h2 id="delivery-heading">Delivery address</h2>
        <address>{order.deliveryAddress.map((line) => <span key={line}>{line}<br /></span>)}</address>
        {order.trackingReference ? <p>Tracking reference: {order.trackingReference}</p> : null}
      </section>
    </div>
  );
}
