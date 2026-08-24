"use client";

import { ArrowRight } from "lucide-react";
import { useCart } from "@/components/cart-provider";
import type { CartMerchandise } from "@/lib/commerce/types";

export function AddToCartButton({
  merchandise,
  text = "Add to kit"
}: {
  merchandise: CartMerchandise;
  text?: string;
}) {
  const { addItem } = useCart();

  return (
    <button
      className="button button-dark"
      type="button"
      onClick={(event) => addItem(merchandise, event.currentTarget)}
    >
      {text} <ArrowRight size={16} />
    </button>
  );
}
