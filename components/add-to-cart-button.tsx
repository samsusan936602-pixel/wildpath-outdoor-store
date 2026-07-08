"use client";

import { ArrowRight } from "lucide-react";
import { useCart } from "@/components/cart-provider";

export function AddToCartButton({
  productId,
  text = "Add to kit"
}: {
  productId: string;
  text?: string;
}) {
  const { addItem } = useCart();

  return (
    <button
      className="button button-dark"
      type="button"
      onClick={() => addItem(productId)}
    >
      {text} <ArrowRight size={16} />
    </button>
  );
}
