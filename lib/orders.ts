export const CUSTOMER_ORDERS_KEY = "orsenva-customer-orders-v1";

export type OrderStatus = "Processing" | "In transit" | "Delivered";

export type OrderProduct = {
  id: string;
  handle: string;
  title: string;
  imageSrc: string;
  unitPrice: number;
};

export type OrderLine = OrderProduct & {
  quantity: number;
};

export type StoredOrder = {
  id: string;
  number: string;
  accountId: string;
  placedAt: string;
  status: OrderStatus;
  lines: OrderLine[];
  subtotal: number;
  shipping: number;
  tax: number;
  total: number;
  customerName: string;
  deliveryAddress: string[];
  paymentSummary: string;
  trackingReference?: string;
  progress: { label: string; complete: boolean }[];
};

const ORDER_STATUS_SEQUENCE: OrderStatus[] = [
  "Processing",
  "In transit",
  "Delivered"
];

const ORDER_DATES = ["2026-07-08", "2026-06-24", "2026-05-17"] as const;

const ORDER_NUMBER_SUFFIXES = ["01", "02", "03"] as const;

const ORDER_LINE_GROUPS = [[0, 1], [2], [3, 4]] as const;

const ORDER_PROGRESS: { label: string; complete: boolean }[][] = [
  [
    { label: "Order placed", complete: true },
    { label: "Packed", complete: false },
    { label: "In transit", complete: false },
    { label: "Delivered", complete: false }
  ],
  [
    { label: "Order placed", complete: true },
    { label: "Packed", complete: true },
    { label: "In transit", complete: true },
    { label: "Delivered", complete: false }
  ],
  [
    { label: "Order placed", complete: true },
    { label: "Packed", complete: true },
    { label: "In transit", complete: true },
    { label: "Delivered", complete: true }
  ]
];

const ORDER_TRACKING_REFERENCES = [
  undefined,
  "TRK-260624-02",
  "TRK-260517-03"
] as const;

const TAX_RATE = 0.0825;
const FREE_SHIPPING_THRESHOLD = 75;
const FLAT_SHIPPING = 9.95;

const roundCents = (value: number) => Math.round(value * 100) / 100;

const buildDeliveryAddress = (customerName: string) => [
  customerName,
  "San Francisco, CA"
];

const buildOrderLine = (product: OrderProduct): OrderLine => ({
  ...product,
  quantity: 1
});

const buildOrderId = (accountId: string, suffix: string) => `${accountId}-${suffix}`;

const buildOrderNumber = (suffix: string) => `OR-2607-${suffix}`;

const buildProgress = (statusIndex: number) =>
  ORDER_PROGRESS[statusIndex].map((entry) => ({ ...entry }));

export function getOrderTotal(order: StoredOrder): number {
  return roundCents(order.subtotal + order.shipping + order.tax);
}

export function createPresetOrders(
  accountId: string,
  customerName: string,
  products: readonly OrderProduct[]
): StoredOrder[] {
  if (products.length < 5) {
    throw new Error("Preset orders require at least five products.");
  }

  return ORDER_LINE_GROUPS.map((indexes, index) => {
    const lines = indexes.map((productIndex) => buildOrderLine(products[productIndex]));
    const subtotal = roundCents(
      lines.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0)
    );
    const shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING;
    const tax = roundCents(subtotal * TAX_RATE);
    const total = roundCents(subtotal + shipping + tax);

    return {
      id: buildOrderId(accountId, ORDER_NUMBER_SUFFIXES[index]),
      number: buildOrderNumber(ORDER_NUMBER_SUFFIXES[index]),
      accountId,
      placedAt: ORDER_DATES[index],
      status: ORDER_STATUS_SEQUENCE[index],
      lines,
      subtotal,
      shipping,
      tax,
      total,
      customerName,
      deliveryAddress: buildDeliveryAddress(customerName),
      paymentSummary: "Visa ending in 4242",
      trackingReference: ORDER_TRACKING_REFERENCES[index],
      progress: buildProgress(index)
    };
  });
}

export function findAccountOrder(
  orders: readonly StoredOrder[],
  accountId: string,
  orderId: string
): StoredOrder | undefined {
  return orders.find(
    (order) => order.accountId === accountId && order.id === orderId
  );
}
