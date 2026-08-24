"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode
} from "react";
import {
  CART_STORAGE_KEY,
  addCartLine,
  decreaseCartLine,
  getCartLineId,
  getCartSubtotal,
  getCartTotalQuantity,
  increaseCartLine,
  parseStoredCart,
  removeCartLine,
  serializeCart,
  setCartLineQuantity
} from "@/lib/cart";
import type { CartLine, CartMerchandise } from "@/lib/commerce/types";

type CartContextValue = {
  lines: CartLine[];
  isOpen: boolean;
  totalQuantity: number;
  subtotal: number;
  announcement: string;
  returnFocusTarget: () => HTMLElement | null;
  openCart: (trigger?: HTMLElement | null) => void;
  closeCart: () => void;
  addItem: (item: CartMerchandise, trigger?: HTMLElement | null) => void;
  increaseLine: (lineId: string) => void;
  decreaseLine: (lineId: string) => void;
  setLineQuantity: (lineId: string, quantity: number) => void;
  removeLine: (lineId: string) => void;
  clearCart: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const returnFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      try {
        setLines(parseStoredCart(window.localStorage.getItem(CART_STORAGE_KEY)));
      } catch {
        setLines([]);
      } finally {
        setHydrated(true);
      }
    });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;

    try {
      window.localStorage.setItem(CART_STORAGE_KEY, serializeCart(lines));
    } catch {
      // The in-memory cart remains available when browser storage is blocked.
    }
  }, [hydrated, lines]);

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === CART_STORAGE_KEY) {
        setLines(parseStoredCart(event.newValue));
      }
    };

    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  const openCart = useCallback((trigger?: HTMLElement | null) => {
    if (trigger) returnFocusRef.current = trigger;
    setIsOpen(true);
  }, []);

  const closeCart = useCallback(() => {
    setIsOpen(false);
    const target = returnFocusRef.current;
    window.requestAnimationFrame(() => {
      if (target?.isConnected) target.focus();
    });
  }, []);

  const addItem = useCallback(
    (item: CartMerchandise, trigger?: HTMLElement | null) => {
      setLines((current) => addCartLine(current, item));
      setAnnouncement(`${item.productName} added to kit.`);
      openCart(trigger);
    },
    [openCart]
  );

  const increaseLine = useCallback((lineId: string) => {
    setLines((current) => increaseCartLine(current, lineId));
    setAnnouncement("Kit quantity increased.");
  }, []);

  const decreaseLine = useCallback((lineId: string) => {
    setLines((current) => decreaseCartLine(current, lineId));
    setAnnouncement("Kit quantity decreased.");
  }, []);

  const setLineQuantity = useCallback((lineId: string, quantity: number) => {
    setLines((current) => setCartLineQuantity(current, lineId, quantity));
    setAnnouncement(quantity === 0 ? "Kit item removed." : "Kit quantity updated.");
  }, []);

  const removeLine = useCallback((lineId: string) => {
    setLines((current) => removeCartLine(current, lineId));
    setAnnouncement("Kit item removed.");
  }, []);

  const clearCart = useCallback(() => {
    setLines([]);
    setAnnouncement("Kit cleared.");
  }, []);

  const value = useMemo<CartContextValue>(
    () => ({
      lines,
      isOpen,
      subtotal: getCartSubtotal(lines),
      totalQuantity: getCartTotalQuantity(lines),
      announcement,
      returnFocusTarget: () => returnFocusRef.current,
      openCart,
      closeCart,
      addItem,
      increaseLine,
      decreaseLine,
      setLineQuantity,
      removeLine,
      clearCart
    }),
    [
      addItem,
      announcement,
      closeCart,
      decreaseLine,
      increaseLine,
      isOpen,
      lines,
      openCart,
      removeLine,
      clearCart,
      setLineQuantity
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used inside CartProvider");
  }
  return context;
}
