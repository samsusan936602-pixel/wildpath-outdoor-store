"use client";

import Image from "next/image";
import { X } from "lucide-react";
import { useCart } from "@/components/cart-provider";
import { findProduct, formatPrice, getProductPrice } from "@/lib/catalog";

export function CartDrawer() {
  const { closeCart, isOpen, lines, removeItem, subtotal } = useCart();

  if (!isOpen) {
    return null;
  }

  return (
    <>
      <button
        className="cart-drawer-backdrop"
        type="button"
        aria-label="Close cart"
        onClick={closeCart}
      />
      <aside className="cart-drawer" aria-label="Shopping cart">
        <div className="drawer-top">
          <div>
            <strong>Trail Cart</strong>
            <p className="muted" style={{ margin: "6px 0 0" }}>
              Your selected camp essentials in one place.
            </p>
          </div>
          <button className="icon-button" type="button" onClick={closeCart}>
            <X size={20} />
          </button>
        </div>
        <div>
          {lines.length === 0 ? (
            <p className="muted">Your kit is empty. Add a camp essential.</p>
          ) : (
            lines.map((line) => {
              const product = findProduct(line.productId);
              if (!product) return null;
              return (
                <div className="cart-line" key={line.productId}>
                  <Image
                    src={product.imageSrc}
                    alt=""
                    width={148}
                    height={148}
                  />
                  <div>
                    <strong>{product.name}</strong>
                    <p className="muted" style={{ margin: "5px 0" }}>
                      Qty {line.quantity}
                    </p>
                    <button
                      type="button"
                      onClick={() => removeItem(product.id)}
                      style={{
                        border: 0,
                        background: "transparent",
                        padding: 0,
                        color: "var(--rock)",
                        fontWeight: 800
                      }}
                    >
                      Remove one
                    </button>
                  </div>
                  <strong>
                    {formatPrice(getProductPrice(product) * line.quantity)}
                  </strong>
                </div>
              );
            })
          )}
        </div>
        <div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginBottom: 18
            }}
          >
            <strong>Subtotal</strong>
            <strong>{formatPrice(subtotal)}</strong>
          </div>
          <button className="button button-dark" type="button">
            Continue to Checkout
          </button>
          <p className="muted" style={{ fontSize: 12, lineHeight: 1.5 }}>
            Shipping, discounts, and taxes are calculated at checkout.
          </p>
        </div>
      </aside>
    </>
  );
}
