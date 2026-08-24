import type Stripe from "stripe";

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD"
});

const formatAmount = (amount: number | null | undefined) =>
  currencyFormatter.format((amount ?? 0) / 100);

const escapeHtml = (value: string) =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");

const addressLines = (
  details: Stripe.Checkout.Session.CustomerDetails | null
) => {
  const address = details?.address;
  if (!address) return [];

  return [
    details.name,
    address.line1,
    address.line2,
    [address.city, address.state, address.postal_code].filter(Boolean).join(", "),
    address.country
  ].filter((line): line is string => Boolean(line));
};

export async function sendOrderNotification(
  session: Stripe.Checkout.Session,
  lineItems: Stripe.ApiList<Stripe.LineItem>
) {
  const apiKey = process.env.BREVO_API_KEY;
  if (!apiKey) return;

  const notificationEmail =
    process.env.ORDER_NOTIFICATION_EMAIL ?? "support@orsenva.com";
  const senderEmail = process.env.BREVO_SENDER_EMAIL ?? "support@orsenva.com";
  const senderName = process.env.BREVO_SENDER_NAME ?? "ORSC MAKEYON INC";
  const subject = `New ORSC order ${session.metadata?.order_reference ?? session.id}`;
  const customer = session.customer_details;
  const customerEmail = customer?.email ?? session.customer_email ?? "";
  const shippingAddress = addressLines(customer);
  const itemLines = lineItems.data.map((line) => {
    const amount = formatAmount(line.amount_subtotal);
    return `${line.quantity ?? 1} x ${line.description ?? "Item"} - ${amount}`;
  });
  const textContent = [
    subject,
    "",
    `Stripe session: ${session.id}`,
    `Payment status: ${session.payment_status}`,
    customer?.name ? `Customer: ${customer.name}` : "",
    customerEmail ? `Email: ${customerEmail}` : "",
    customer?.phone ? `Phone: ${customer.phone}` : "",
    "",
    "Items:",
    ...itemLines,
    "",
    `Subtotal: ${formatAmount(session.amount_subtotal)}`,
    `Shipping: ${formatAmount(session.total_details?.amount_shipping)}`,
    `Tax: ${formatAmount(session.total_details?.amount_tax)}`,
    `Total: ${formatAmount(session.amount_total)}`,
    "",
    shippingAddress.length ? "Ship to:" : "",
    ...shippingAddress
  ].filter(Boolean).join("\n");
  const htmlContent = `
    <h1>${escapeHtml(subject)}</h1>
    <p><strong>Stripe session:</strong> ${escapeHtml(session.id)}</p>
    <p><strong>Payment status:</strong> ${escapeHtml(session.payment_status)}</p>
    <p><strong>Customer:</strong> ${escapeHtml(customer?.name ?? "")}<br>
    <strong>Email:</strong> ${escapeHtml(customerEmail)}<br>
    <strong>Phone:</strong> ${escapeHtml(customer?.phone ?? "")}</p>
    <h2>Items</h2>
    <ul>${lineItems.data.map((line) => `<li>${escapeHtml(`${line.quantity ?? 1} x ${line.description ?? "Item"} - ${formatAmount(line.amount_subtotal)}`)}</li>`).join("")}</ul>
    <h2>Totals</h2>
    <p>Subtotal: ${escapeHtml(formatAmount(session.amount_subtotal))}<br>
    Shipping: ${escapeHtml(formatAmount(session.total_details?.amount_shipping))}<br>
    Tax: ${escapeHtml(formatAmount(session.total_details?.amount_tax))}<br>
    Total: ${escapeHtml(formatAmount(session.amount_total))}</p>
    ${shippingAddress.length ? `<h2>Ship to</h2><p>${shippingAddress.map(escapeHtml).join("<br>")}</p>` : ""}
  `;

  const response = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      accept: "application/json",
      "api-key": apiKey,
      "content-type": "application/json"
    },
    body: JSON.stringify({
      sender: { email: senderEmail, name: senderName },
      to: [{ email: notificationEmail }],
      replyTo: customerEmail ? { email: customerEmail, name: customer?.name } : undefined,
      subject,
      textContent,
      htmlContent
    })
  });

  if (!response.ok) {
    throw new Error("Order notification email failed.");
  }
}
