import type { Metadata } from "next";
import { LoginForm } from "@/components/login-form";

export const metadata: Metadata = { title: "Sign in | ORSC MAKEYON" };

export default function LoginPage() {
  return <LoginForm />;
}
