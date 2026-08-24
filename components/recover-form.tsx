"use client";

import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { AccountShell } from "@/components/account-shell";
import { useCustomer } from "@/components/customer-provider";
import { validateNewPassword } from "@/lib/account";

const validEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

export function RecoverForm() {
  const { ready, checkRecoveryEmail, recoverPassword } = useCustomer();
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const confirmationRef = useRef<HTMLInputElement>(null);
  const completeHeadingRef = useRef<HTMLHeadingElement>(null);
  const mountedRef = useRef(true);
  const submissionRef = useRef(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [step, setStep] = useState<"email" | "password" | "complete">("email");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string; confirmPassword?: string }>({});
  const [status, setStatus] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (step === "password") passwordRef.current?.focus();
    if (step === "complete") completeHeadingRef.current?.focus();
  }, [step]);

  function checkEmail(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!validEmail(email)) {
      setErrors({ email: "Enter a valid email address." });
      setStatus("");
      return emailRef.current?.focus();
    }
    const result = checkRecoveryEmail(email);
    if (!result.ok) {
      setErrors({ email: result.message });
      setStatus("");
      return emailRef.current?.focus();
    }
    setErrors({});
    setStatus("");
    setStep("password");
  }

  async function setNewPassword(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submissionRef.current) return;
    const nextErrors = validateNewPassword(password, confirmation);
    setErrors(nextErrors);
    setStatus("");
    if (nextErrors.password) return passwordRef.current?.focus();
    if (nextErrors.confirmPassword) return confirmationRef.current?.focus();
    submissionRef.current = true;
    setSubmitting(true);
    const result = await recoverPassword(email, password, confirmation);
    if (!mountedRef.current) return;
    submissionRef.current = false;
    setSubmitting(false);
    if (!result.ok) return setStatus(result.message);
    setStep("complete");
    setStatus("Your password has been updated.");
  }

  return (
    <AccountShell title="Reset your password" description="Choose a new password for your account.">
      {step === "email" ? <form onSubmit={checkEmail} noValidate><h2>Check email</h2><div className="account-field"><label htmlFor="recover-email">Email address</label><input ref={emailRef} id="recover-email" name="email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} disabled={submitting} aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? "recover-email-error" : undefined} />{errors.email ? <p id="recover-email-error" role="alert">{errors.email}</p> : null}</div><p aria-live="polite" role="status">{status}</p><button className="button button-dark" type="submit" disabled={submitting || !ready}>Continue</button><p className="muted">Already have an account? <Link href="/account/login/">Sign in</Link></p><p className="muted">Need an account? <Link href="/account/register/">Create an account</Link></p></form> : null}
      {step === "password" ? <form onSubmit={setNewPassword} noValidate><h2>Set new password</h2><div className="account-field"><label htmlFor="recover-password">New password</label><div className="account-password-control"><input ref={passwordRef} id="recover-password" name="password" type={showPassword ? "text" : "password"} autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} disabled={submitting} aria-invalid={Boolean(errors.password)} aria-describedby={errors.password ? "recover-password-error" : undefined} /><button className="icon-button" type="button" disabled={submitting} aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword((shown) => !shown)}>{showPassword ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}</button></div>{errors.password ? <p id="recover-password-error" role="alert">{errors.password}</p> : null}</div><div className="account-field"><label htmlFor="recover-confirm-password">Confirm new password</label><input ref={confirmationRef} id="recover-confirm-password" name="confirmPassword" type={showPassword ? "text" : "password"} autoComplete="new-password" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} disabled={submitting} aria-invalid={Boolean(errors.confirmPassword)} aria-describedby={errors.confirmPassword ? "recover-confirm-password-error" : undefined} />{errors.confirmPassword ? <p id="recover-confirm-password-error" role="alert">{errors.confirmPassword}</p> : null}</div><p aria-live="polite" role="status">{status}</p><button className="button button-dark" type="submit" disabled={submitting || !ready}>{submitting ? "Updating password…" : "Update password"}</button></form> : null}
      {step === "complete" ? <div><h2 ref={completeHeadingRef} tabIndex={-1}>Password updated</h2><p aria-live="polite" role="status">{status}</p><Link className="button button-dark" href="/account/login/">Sign in</Link></div> : null}
    </AccountShell>
  );
}
