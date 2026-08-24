import type {
  CartLine,
  CartMerchandise,
  StoredCart
} from "./commerce/types.ts";

export const CART_STORAGE_KEY = "wildpath.cart";
export const CART_STORAGE_VERSION = 1;

export const getCartLineId = (
  line: Pick<CartLine, "productId" | "variantId">
) => `${line.productId}::${line.variantId}`;

export const addCartLine = (
  lines: CartLine[],
  merchandise: CartMerchandise
) => {
  const id = getCartLineId(merchandise);
  const existing = lines.find((line) => getCartLineId(line) === id);

  if (!existing) {
    return [...lines, { ...merchandise, quantity: 1 }];
  }

  return lines.map((line) =>
    getCartLineId(line) === id
      ? { ...line, quantity: line.quantity + 1 }
      : line
  );
};

export const setCartLineQuantity = (
  lines: CartLine[],
  lineId: string,
  quantity: number
) => {
  if (!Number.isInteger(quantity) || quantity < 0) {
    return lines;
  }

  if (quantity === 0) {
    return removeCartLine(lines, lineId);
  }

  return lines.map((line) =>
    getCartLineId(line) === lineId ? { ...line, quantity } : line
  );
};

export const increaseCartLine = (lines: CartLine[], lineId: string) => {
  const line = lines.find((candidate) => getCartLineId(candidate) === lineId);
  return line
    ? setCartLineQuantity(lines, lineId, line.quantity + 1)
    : lines;
};

export const decreaseCartLine = (lines: CartLine[], lineId: string) => {
  const line = lines.find((candidate) => getCartLineId(candidate) === lineId);
  return line
    ? setCartLineQuantity(lines, lineId, line.quantity - 1)
    : lines;
};

export const removeCartLine = (lines: CartLine[], lineId: string) =>
  lines.filter((line) => getCartLineId(line) !== lineId);

export const getCartTotalQuantity = (lines: CartLine[]) =>
  lines.reduce((total, line) => total + line.quantity, 0);

export const getCartSubtotal = (lines: CartLine[]) =>
  lines.reduce((total, line) => total + line.unitPrice * line.quantity, 0);

const isNonEmptyString = (value: unknown): value is string =>
  typeof value === "string" && value.trim().length > 0;

const isCartLine = (value: unknown): value is CartLine => {
  if (!value || typeof value !== "object") return false;

  const line = value as Partial<CartLine>;
  return (
    isNonEmptyString(line.productId) &&
    isNonEmptyString(line.variantId) &&
    isNonEmptyString(line.productName) &&
    isNonEmptyString(line.variantTitle) &&
    isNonEmptyString(line.imageSrc) &&
    typeof line.unitPrice === "number" &&
    Number.isFinite(line.unitPrice) &&
    line.unitPrice >= 0 &&
    line.currency === "USD" &&
    typeof line.quantity === "number" &&
    Number.isInteger(line.quantity) &&
    line.quantity > 0
  );
};

export const serializeCart = (lines: CartLine[]) =>
  JSON.stringify({ version: CART_STORAGE_VERSION, lines } satisfies StoredCart);

export const parseStoredCart = (payload: string | null): CartLine[] => {
  if (!payload) return [];

  try {
    const parsed = JSON.parse(payload) as Partial<StoredCart>;
    if (
      parsed.version !== CART_STORAGE_VERSION ||
      !Array.isArray(parsed.lines) ||
      !parsed.lines.every(isCartLine)
    ) {
      return [];
    }

    return parsed.lines;
  } catch {
    return [];
  }
};
