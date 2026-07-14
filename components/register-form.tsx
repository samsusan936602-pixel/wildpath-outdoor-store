"use client";

import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AccountShell } from "@/components/account-shell";
import { useCustomer } from "@/components/customer-provider";
import { safeReturnPath, validateRegistration, type RegistrationErrors } from "@/lib/account";

export function RegisterForm() {
  const router = useRouter();
  const { ready, register } = useCustomer();
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const confirmationRef = useRef<HTMLInputElement>(null);
  const termsRef = useRef<HTMLInputElement>(null);
  const mountedRef = useRef(true);
  const submissionRef = useRef(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<RegistrationErrors>({});
  const [status, setStatus] = useState("");
  const [duplicate, setDuplicate] = useState(false);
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
    const fields = { name, email, password, confirmPassword, acceptedTerms };
    const nextErrors = validateRegistration(fields);
    setErrors(nextErrors);
    setStatus("");
    setDuplicate(false);
    if (nextErrors.name) return nameRef.current?.focus();
    if (nextErrors.email) return emailRef.current?.focus();
    if (nextErrors.password) return passwordRef.current?.focus();
    if (nextErrors.confirmPassword) return confirmationRef.current?.focus();
    if (nextErrors.acceptedTerms) return termsRef.current?.focus();

    submissionRef.current = true;
    setSubmitting(true);
    const result = await register(fields);
    if (!mountedRef.current) return;
    submissionRef.current = false;
    setSubmitting(false);
    if (!result.ok) {
      if (result.message === "An account already uses this email. Sign in instead.") {
        setDuplicate(true);
      } else {
        setStatus(result.message);
      }
      return;
    }
    const returnTo = new URLSearchParams(window.location.search).get("returnTo");
    router.push(safeReturnPath(returnTo));
  }

  return (
    <AccountShell title="Create your account" description="Keep your order details and support requests in one place.">
      <form onSubmit={onSubmit} noValidate>
        <div className="account-field"><label htmlFor="register-name">Full name</label><input ref={nameRef} id="register-name" name="name" autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} disabled={submitting} aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? "register-name-error" : undefined} />{errors.name ? <p id="register-name-error" role="alert">{errors.name}</p> : null}</div>
        <div className="account-field"><label htmlFor="register-email">Email address</label><input ref={emailRef} id="register-email" name="email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} disabled={submitting} aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? "register-email-error" : undefined} />{errors.email ? <p id="register-email-error" role="alert">{errors.email}</p> : null}</div>
        <div className="account-field"><label htmlFor="register-password">Password</label><div className="account-password-control"><input ref={passwordRef} id="register-password" name="password" type={showPassword ? "text" : "password"} autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} disabled={submitting} aria-invalid={Boolean(errors.password)} aria-describedby={errors.password ? "register-password-error" : undefined} /><button type="button" className="icon-button" disabled={submitting} aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword((shown) => !shown)}>{showPassword ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}</button></div>{errors.password ? <p id="register-password-error" role="alert">{errors.password}</p> : null}</div>
        <div className="account-field"><label htmlFor="register-confirm-password">Confirm password</label><input ref={confirmationRef} id="register-confirm-password" name="confirmPassword" type={showPassword ? "text" : "password"} autoComplete="new-password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} disabled={submitting} aria-invalid={Boolean(errors.confirmPassword)} aria-describedby={errors.confirmPassword ? "register-confirm-password-error" : undefined} />{errors.confirmPassword ? <p id="register-confirm-password-error" role="alert">{errors.confirmPassword}</p> : null}</div>
        <div className="account-field"><label className="account-checkbox"><input ref={termsRef} name="acceptedTerms" type="checkbox" checked={acceptedTerms} onChange={(event) => setAcceptedTerms(event.target.checked)} disabled={submitting} aria-invalid={Boolean(errors.acceptedTerms)} aria-describedby={errors.acceptedTerms ? "register-terms-error" : undefined} /> I agree to the <Link href="/policies/terms/">Terms</Link> and <Link href="/policies/privacy/">Privacy Policy</Link>.</label>{errors.acceptedTerms ? <p id="register-terms-error" role="alert">{errors.acceptedTerms}</p> : null}</div>
        <p aria-live="polite" role="status">{status}</p>
        {duplicate ? <p role="alert">An account already uses this email. <Link href="/account/login/">Sign in instead.</Link></p> : null}
        <button className="button button-dark" type="submit" disabled={submitting || !ready}>{submitting ? "Creating account…" : "Create account"}</button>
      </form>
      <p className="muted">Already have an account? <Link href="/account/login/">Sign in</Link></p>
    </AccountShell>
  );
}
