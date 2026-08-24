"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, X } from "lucide-react";
import { useEffect, useRef } from "react";
import { useCart } from "@/components/cart-provider";
import { findProduct, formatPrice } from "@/lib/catalog";
import { getCartLineId } from "@/lib/cart";
import { getShopperTitle } from "@/lib/product-detail";

const FOCUSABLE_SELECTOR = [
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "a[href]",
  '[tabindex]:not([tabindex="-1"])'
].join(",");

export function CartDrawer() {
  const {
    announcement,
    closeCart,
    decreaseLine,
    increaseLine,
    isOpen,
    lines,
    removeLine,
    setLineQuantity,
    subtotal
  } = useCart();
  const dialogRef = useRef<HTMLElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeCart();
        return;
      }

      if (event.key === "Tab") {
        const focusable = Array.from(
          dialogRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR) ?? []
        );
        if (focusable.length === 0) {
          event.preventDefault();
          closeButtonRef.current?.focus();
          return;
        }

        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [closeCart, isOpen]);

  if (!isOpen) return null;

  return (
    <div className="cart-modal-root">
      <button
        className="cart-drawer-backdrop"
        type="button"
        aria-label="Close shopping cart"
        onClick={closeCart}
      />
      <aside
        ref={dialogRef}
        className="cart-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-drawer-title"
      >
        <div className="drawer-top">
          <div>
            <strong id="cart-drawer-title">Your Kit</strong>
            <p className="muted cart-drawer-intro">
              Your selected gear in one place.
            </p>
          </div>
          <button
            ref={closeButtonRef}
            className="icon-button cart-close-button"
            type="button"
            aria-label="Close shopping cart"
            onClick={closeCart}
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <div className="sr-only" aria-live="polite" aria-atomic="true">
          {announcement}
        </div>

        <div className="cart-drawer-lines">
          {lines.length === 0 ? (
            <div className="cart-empty-state">
              <strong>Your kit is empty.</strong>
              <p className="muted">Add gear whenever you are ready.</p>
              <button className="button button-dark" type="button" onClick={closeCart}>
                Continue browsing
              </button>
            </div>
          ) : (
            lines.map((line) => {
              const lineId = getCartLineId(line);
              const product = findProduct(line.productId);
              const displayName = product ? getShopperTitle(product) : line.productName;
              return (
                <div className="cart-line" key={lineId}>
                  <Image
                    src={line.imageSrc}
                    alt=""
                    width={148}
                    height={148}
                  />
                  <div className="cart-line-details">
                    <strong>{displayName}</strong>
                    {line.variantTitle.toLowerCase() !== "default" ? (
                      <p className="muted cart-line-variant">{line.variantTitle}</p>
                    ) : null}
                    <p className="muted cart-line-unit">
                      {formatPrice(line.unitPrice)} each
                    </p>
                    <div className="cart-line-actions">
                      <div className="quantity-control">
                        <button
                          type="button"
                          aria-label={`Decrease ${line.productName} quantity`}
                          onClick={() => decreaseLine(lineId)}
                        >
                          <Minus size={16} aria-hidden="true" />
                        </button>
                        <input
                          aria-label={`${line.productName} quantity`}
                          inputMode="numeric"
                          min="1"
                          type="number"
                          value={line.quantity}
                          onChange={(event) => {
                            const quantity = Number(event.currentTarget.value);
                            if (Number.isInteger(quantity) && quantity >= 0) {
                              setLineQuantity(lineId, quantity);
                            }
                          }}
                        />
                        <button
                          type="button"
                          aria-label={`Increase ${line.productName} quantity`}
                          onClick={() => increaseLine(lineId)}
                        >
                          <Plus size={16} aria-hidden="true" />
                        </button>
                      </div>
                      <button
                        className="cart-remove-button"
                        type="button"
                        onClick={() => removeLine(lineId)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                  <strong className="cart-line-total">
                    {formatPrice(line.unitPrice * line.quantity)}
                  </strong>
                </div>
              );
            })
          )}
        </div>

        <div className="cart-drawer-footer">
          <div className="cart-subtotal">
            <strong>Subtotal</strong>
            <strong>{formatPrice(subtotal)}</strong>
          </div>
          <div className="cart-shipping-note">
            Standard shipping is free at $75. Tax is calculated at checkout.
          </div>
          <Link className="cart-checkout" href="/checkout/" onClick={closeCart}>
            Checkout
          </Link>
        </div>
      </aside>
    </div>
  );
}
