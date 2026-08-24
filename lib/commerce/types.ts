export type CartMerchandise = {
  productId: string;
  variantId: string;
  productName: string;
  variantTitle: string;
  imageSrc: string;
  unitPrice: number;
  currency: "USD";
};

export type CartLine = CartMerchandise & {
  quantity: number;
};

export type StoredCart = {
  version: 1;
  lines: CartLine[];
};
