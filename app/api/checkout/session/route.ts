import { NextResponse } from "next/server";
import {
  buildCheckoutSummary,
  buildStripeLineItems,
  buildStripeShippingOptions,
  parseCheckoutLines
} from "@/lib/checkout";
import { getStripeClient } from "@/lib/stripe-server";

export const runtime = "nodejs";

const getOrigin = (request: Request) =>
  process.env.NEXT_PUBLIC_SITE_URL ??
  request.headers.get("origin") ??
  "https://orsenva.com";

export async function POST(request: Request) {
  try {
    const payload = await request.json();
    const lines = parseCheckoutLines(payload);
    const origin = getOrigin(request);
    const summary = buildCheckoutSummary(lines);
    const orderReference = `ORSC-${Date.now().toString(36).toUpperCase()}`;
    const stripe = getStripeClient();
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      ui_mode: "embedded_page",
      line_items: buildStripeLineItems(summary, origin),
      shipping_address_collection: {
        allowed_countries: ["US"]
      },
      shipping_options: buildStripeShippingOptions(summary.shipping),
      automatic_tax: {
        enabled: true
      },
      billing_address_collection: "required",
      phone_number_collection: {
        enabled: true
      },
      submit_type: "pay",
      return_url: `${origin}/checkout/complete/?session_id={CHECKOUT_SESSION_ID}`,
      metadata: {
        order_reference: orderReference,
        currency: "usd",
        merchandise_subtotal: String(summary.subtotal),
        shipping_amount: String(summary.shipping)
      }
    });

    return NextResponse.json({
      clientSecret: session.client_secret,
      orderReference
    });
  } catch (error) {
    return NextResponse.json(
      {
        message: error instanceof Error
          ? error.message
          : "Checkout could not be started."
      },
      { status: 400 }
    );
  }
}
