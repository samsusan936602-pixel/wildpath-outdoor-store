import type Stripe from "stripe";
import { products } from "@/lib/catalog";
import { getEnglishShopperTitle } from "@/lib/customer-copy";

export const FREE_SHIPPING_THRESHOLD_CENTS = 7500;
export const STANDARD_SHIPPING_CENTS = 995;
export const MAX_CHECKOUT_QUANTITY = 20;

export type CheckoutLineInput = {
  productId: string;
  variantId: string;
  quantity: number;
};

export type CheckoutLine = CheckoutLineInput & {
  name: string;
  sku: string;
  imageSrc: string;
  unitAmount: number;
};

export type CheckoutSummary = {
  lines: CheckoutLine[];
  subtotal: number;
  shipping: number;
};

export const dollarsToCents = (value: number) => Math.round(value * 100);

const isCheckoutLineInput = (value: unknown): value is CheckoutLineInput => {
  if (!value || typeof value !== "object") return false;
  const line = value as Partial<CheckoutLineInput>;
  const quantity = line.quantity;
  return (
    typeof line.productId === "string" &&
    line.productId.trim().length > 0 &&
    typeof line.variantId === "string" &&
    line.variantId.trim().length > 0 &&
    Number.isInteger(quantity) &&
    typeof quantity === "number" &&
    quantity > 0 &&
    quantity <= MAX_CHECKOUT_QUANTITY
  );
};

export function parseCheckoutLines(payload: unknown): CheckoutLineInput[] {
  if (!payload || typeof payload !== "object") {
    throw new Error("Add at least one item before checkout.");
  }

  const lines = (payload as { lines?: unknown }).lines;
  if (!Array.isArray(lines) || lines.length === 0) {
    throw new Error("Add at least one item before checkout.");
  }

  if (!lines.every(isCheckoutLineInput)) {
    throw new Error("Please refresh your kit and try checkout again.");
  }

  return lines;
}

export function buildCheckoutSummary(inputLines: CheckoutLineInput[]): CheckoutSummary {
  const lines = inputLines.map((line) => {
    const product = products.find((candidate) => candidate.id === line.productId);
    const variant = product?.variants.find((candidate) => candidate.id === line.variantId);

    if (!product || !variant) {
      throw new Error("One item is no longer available for checkout.");
    }

    if (product.currency !== "USD") {
      throw new Error("Checkout only supports USD orders.");
    }

    return {
      productId: product.id,
      variantId: variant.id,
      quantity: line.quantity,
      name: getEnglishShopperTitle(product),
      sku: variant.sku,
      imageSrc: variant.imageSrc ?? product.imageSrc,
      unitAmount: dollarsToCents(variant.price)
    };
  });

  const subtotal = lines.reduce(
    (sum, line) => sum + line.unitAmount * line.quantity,
    0
  );
  const shipping = subtotal >= FREE_SHIPPING_THRESHOLD_CENTS
    ? 0
    : STANDARD_SHIPPING_CENTS;

  return { lines, subtotal, shipping };
}

export function buildStripeLineItems(
  summary: CheckoutSummary,
  origin: string
): Stripe.Checkout.SessionCreateParams.LineItem[] {
  return summary.lines.map((line) => ({
    quantity: line.quantity,
    price_data: {
      currency: "usd",
      unit_amount: line.unitAmount,
      product_data: {
        name: line.name,
        images: [new URL(line.imageSrc, origin).toString()],
        metadata: {
          product_id: line.productId,
          variant_id: line.variantId,
          sku: line.sku
        }
      }
    }
  }));
}

export function buildStripeShippingOptions(
  shippingAmount: number
): Stripe.Checkout.SessionCreateParams.ShippingOption[] {
  return [{
    shipping_rate_data: {
      type: "fixed_amount",
      display_name: "Standard shipping",
      fixed_amount: {
        amount: shippingAmount,
        currency: "usd"
      },
      delivery_estimate: {
        minimum: {
          unit: "business_day",
          value: 3
        },
        maximum: {
          unit: "business_day",
          value: 7
        }
      }
    }
  }];
}
