import type { Metadata } from "next";
import { RecoverForm } from "@/components/recover-form";

export const metadata: Metadata = { title: "Reset password | ORSC MAKEYON" };

export default function RecoverPage() {
  return <RecoverForm />;
}
