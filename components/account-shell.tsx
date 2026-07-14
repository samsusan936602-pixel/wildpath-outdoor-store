import Link from "next/link";
import type { ReactNode } from "react";

type AccountShellProps = {
  title: string;
  description: string;
  children: ReactNode;
};

export function AccountShell({ title, description, children }: AccountShellProps) {
  return (
    <main className="page-shell account-shell">
      <section className="container account-shell-inner">
        <Link className="brand" href="/" prefetch={false} aria-label="ORSC MAKEYON home">
          ORSC MAKEYON
        </Link>
        <div className="account-shell-heading">
          <h1 className="section-heading">{title}</h1>
          <p className="muted">{description}</p>
        </div>
        <div className="account-form-card account-card">{children}</div>
        <Link className="button button-dark account-back-link" href="/" prefetch={false}>
          Back to shop
        </Link>
      </section>
    </main>
  );
}
