"use client";

import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AccountShell } from "@/components/account-shell";
import { useCustomer } from "@/components/customer-provider";
import { safeReturnPath } from "@/lib/account";

const validEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

export function LoginForm() {
  const router = useRouter();
  const { ready, signIn } = useCustomer();
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const mountedRef = useRef(true);
  const submissionRef = useRef(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [status, setStatus] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submissionRef.current) return;
    const nextErrors = {
      ...(!validEmail(email) ? { email: "Enter a valid email address." } : {}),
      ...(!password ? { password: "Enter your password." } : {})
    };
    setErrors(nextErrors);
    setStatus("");
    if (nextErrors.email) return emailRef.current?.focus();
    if (nextErrors.password) return passwordRef.current?.focus();

    submissionRef.current = true;
    setSubmitting(true);
    const result = await signIn(email, password);
    if (!mountedRef.current) return;
    submissionRef.current = false;
    setSubmitting(false);
    if (!result.ok) {
      setStatus("We couldn't sign you in with those details.");
      return;
    }
    const returnTo = new URLSearchParams(window.location.search).get("returnTo");
    router.push(safeReturnPath(returnTo));
  }

  return (
    <AccountShell title="Welcome back" description="Sign in to manage your orders and account details.">
      <form onSubmit={onSubmit} noValidate>
        <div className="account-field">
          <label htmlFor="login-email">Email address</label>
          <input ref={emailRef} id="login-email" name="email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} disabled={submitting} aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? "login-email-error" : undefined} />
          {errors.email ? <p id="login-email-error" role="alert">{errors.email}</p> : null}
        </div>
        <div className="account-field">
          <label htmlFor="login-password">Password</label>
          <div className="account-password-control">
            <input ref={passwordRef} id="login-password" name="password" type={showPassword ? "text" : "password"} autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} disabled={submitting} aria-invalid={Boolean(errors.password)} aria-describedby={errors.password ? "login-password-error" : undefined} />
            <button type="button" className="icon-button" disabled={submitting} aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword((shown) => !shown)}>{showPassword ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}</button>
          </div>
          {errors.password ? <p id="login-password-error" role="alert">{errors.password}</p> : null}
        </div>
        <p aria-live="polite" role="status">{status}</p>
        <button className="button button-dark" type="submit" disabled={submitting || !ready}>{submitting ? "Signing in…" : "Sign in"}</button>
      </form>
      <p className="muted"><Link href="/account/recover/">Forgot your password?</Link></p>
      <p className="muted">New to ORSC MAKEYON? <Link href="/account/register/">Create an account</Link></p>
    </AccountShell>
  );
}
