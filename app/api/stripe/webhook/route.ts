import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { sendOrderNotification } from "@/lib/order-notifications";
import { getStripeClient } from "@/lib/stripe-server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const stripe = getStripeClient();
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  const signature = (await headers()).get("stripe-signature");
  const body = await request.text();

  if (!webhookSecret || !signature) {
    return NextResponse.json({ message: "Webhook is not configured." }, { status: 400 });
  }

  let event;
  try {
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
  } catch {
    return NextResponse.json({ message: "Webhook signature check failed." }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object;
    const fullSession = await stripe.checkout.sessions.retrieve(session.id, {
      expand: ["line_items"]
    });
    const lineItems = fullSession.line_items ??
      await stripe.checkout.sessions.listLineItems(session.id);

    await sendOrderNotification(fullSession, lineItems);
  }

  return NextResponse.json({ received: true });
}
