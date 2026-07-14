"use client";

import Link from "next/link";
import { UserRound } from "lucide-react";
import { useCustomer } from "@/components/customer-provider";

const getInitials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => Array.from(part)[0]?.toUpperCase())
    .join("");

export function AccountEntry() {
  const { ready, account } = useCustomer();

  if (!ready) {
    return (
      <Link className="icon-button" href="/account/login/" aria-label="Account">
        <UserRound size={20} strokeWidth={2} aria-hidden="true" />
      </Link>
    );
  }

  if (!account) {
    return (
      <Link className="icon-button" href="/account/login/" aria-label="Sign in">
        <UserRound size={20} strokeWidth={2} aria-hidden="true" />
      </Link>
    );
  }

  return (
    <Link className="icon-button" href="/account/" aria-label={`Open account for ${account.name}`}>
      {getInitials(account.name) ? (
        <span className="account-entry-initials" aria-hidden="true">{getInitials(account.name)}</span>
      ) : (
        <UserRound size={20} strokeWidth={2} aria-hidden="true" />
      )}
    </Link>
  );
}
