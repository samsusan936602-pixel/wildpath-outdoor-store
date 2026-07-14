"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useCustomer, type ActionResult } from "@/components/customer-provider";
import type { StoredAccount } from "@/lib/account";
import { formatPrice } from "@/lib/catalog";

const formatDate = (value: string) => new Intl.DateTimeFormat("en-US", {
  day: "numeric",
  month: "long",
  year: "numeric"
}).format(new Date(`${value.slice(0, 10)}T12:00:00`));

export function AccountDashboard() {
  const router = useRouter();
  const { account, orders, ready, requests, signOut, updateProfile } = useCustomer();

  useEffect(() => {
    if (!ready || account) return;
    router.replace("/account/login/?returnTo=%2Faccount%2F");
  }, [account, ready, router]);

  if (!ready) {
    return <p role="status" aria-live="polite">Loading your account.</p>;
  }

  if (!account) {
    return <p role="status" aria-live="polite">Taking you to sign in.</p>;
  }

  const accountOrders = orders.filter((order) => order.accountId === account.id);
  const accountRequests = requests.filter((request) => request.accountId === account.id);

  const handleSignOut = () => {
    signOut();
    router.push("/");
  };

  return (
    <div className="container collection-page account-dashboard">
      <header className="collection-intro">
        <span>Your account</span>
        <h1 className="section-heading">Welcome back, {account.name}</h1>
        <p>{account.email}</p>
      </header>

      <section aria-labelledby="profile-heading">
        <h2 id="profile-heading">Profile</h2>
        <p className="muted">Keep your contact name current for orders and support.</p>
        <ProfileForm key={account.id} account={account} updateProfile={updateProfile} />
      </section>

      <section aria-labelledby="orders-heading">
        <h2 id="orders-heading">Order history</h2>
        <ul>
          {accountOrders.map((order) => (
            <li className="account-order-row" key={order.id}>
              <Link href={`/account/order/?id=${encodeURIComponent(order.id)}`}>
                <strong>{order.number}</strong>
              </Link>
              <p>{order.status} · {formatDate(order.placedAt)}</p>
              <p>{order.lines.reduce((count, line) => count + line.quantity, 0)} items · {formatPrice(order.total)}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="support-heading">
        <h2 id="support-heading">Customer service</h2>
        {accountRequests.length ? (
          <ul>
            {accountRequests.map((request) => (
              <li key={request.id}>
                <strong>{request.requestNumber}</strong>
                <p>{formatDate(request.createdAt)} · {request.category} · {request.status}</p>
                <p>{request.subject}</p>
              </li>
            ))}
          </ul>
        ) : <p className="muted">No recent support requests.</p>}
        <Link href="/customer-service/">Contact customer service</Link>
      </section>

      <button className="button button-dark" type="button" onClick={handleSignOut}>Sign out</button>
    </div>
  );
}

function ProfileForm({
  account,
  updateProfile
}: {
  account: StoredAccount;
  updateProfile(name: string): ActionResult;
}) {
  const [name, setName] = useState(account.name);
  const [status, setStatus] = useState("");
  const [saving, setSaving] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);

  const submitProfile = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextName = name.trim();
    if (!nextName) {
      setStatus("Enter your full name.");
      nameRef.current?.focus();
      return;
    }

    setSaving(true);
    setStatus("");
    const result = await Promise.resolve(updateProfile(nextName));
    if (!mountedRef.current) return;
    setSaving(false);
    setStatus(result.ok ? "Your profile has been updated." : result.message);
    if (!result.ok) nameRef.current?.focus();
  };

  return <form onSubmit={submitProfile} noValidate>
    <label htmlFor="account-full-name">Full name</label>
    <input
      ref={nameRef}
      id="account-full-name"
      className="input"
      autoComplete="name"
      value={name}
      onChange={(event) => setName(event.currentTarget.value)}
      aria-describedby="profile-status"
    />
    <button className="button button-dark" type="submit" disabled={saving}>
      {saving ? "Saving" : "Save profile"}
    </button>
    <p id="profile-status" role="status" aria-live="polite">{status}</p>
  </form>;
}
