import { NextResponse } from "next/server";
import { getStripeClient } from "@/lib/stripe-server";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const sessionId = new URL(request.url).searchParams.get("session_id");

  if (!sessionId) {
    return NextResponse.json({ message: "Missing checkout session." }, { status: 400 });
  }

  try {
    const session = await getStripeClient().checkout.sessions.retrieve(sessionId);
    return NextResponse.json({
      status: session.status,
      paymentStatus: session.payment_status,
      customerEmail: session.customer_details?.email ?? session.customer_email,
      orderReference: session.metadata?.order_reference ?? session.id
    });
  } catch {
    return NextResponse.json({ message: "Checkout session not found." }, { status: 404 });
  }
}
