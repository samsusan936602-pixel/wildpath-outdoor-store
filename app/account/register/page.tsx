import type { Metadata } from "next";
import { RegisterForm } from "@/components/register-form";

export const metadata: Metadata = { title: "Create account | ORSC MAKEYON" };

export default function RegisterPage() {
  return <RegisterForm />;
}
