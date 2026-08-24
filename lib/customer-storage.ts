import type { AccountSession, StoredAccount } from "./account.ts";
import type { StoredOrder } from "./orders.ts";
import type { StoredSupportRequest } from "./support.ts";

export const CUSTOMER_DATA_KEY = "orsenva-customer-data-v1";
export const CUSTOMER_PASSWORDS_KEY = "orsenva-customer-passwords-v1";

export type CustomerPasswordRecord = Pick<StoredAccount, "passwordHash" | "passwordSalt">;
export type CustomerPasswords = {
  version: 1;
  records: Record<string, CustomerPasswordRecord>;
};

export type CustomerData = {
  version: 1;
  accounts: StoredAccount[];
  session: AccountSession | null;
  orders: StoredOrder[];
  requests: StoredSupportRequest[];
};

export function emptyCustomerData(): CustomerData {
  return { version: 1, accounts: [], session: null, orders: [], requests: [] };
}

export function serializeCustomerData(data: CustomerData): string {
  return JSON.stringify(data);
}

export function serializeCustomerPasswords(passwords: CustomerPasswords): string {
  return JSON.stringify(passwords);
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const hasStringFields = (value: Record<string, unknown>, fields: string[]) =>
  fields.every((field) => typeof value[field] === "string");

export function parseCustomerPasswords(value: string | null | undefined): CustomerPasswords {
  const empty = (): CustomerPasswords => ({ version: 1, records: {} });
  if (!value) return empty();

  try {
    const parsed: unknown = JSON.parse(value);
    if (!isRecord(parsed) || parsed.version !== 1 || !isRecord(parsed.records)) return empty();

    const records: Record<string, CustomerPasswordRecord> = {};
    for (const [accountId, record] of Object.entries(parsed.records)) {
      if (!accountId || !isRecord(record) || !hasStringFields(record, ["passwordHash", "passwordSalt"])) {
        return empty();
      }
      records[accountId] = {
        passwordHash: record.passwordHash as string,
        passwordSalt: record.passwordSalt as string
      };
    }
    return { version: 1, records };
  } catch {
    return empty();
  }
}

const isFiniteNumber = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value);

const isStoredAccount = (value: unknown): value is StoredAccount =>
  isRecord(value) && hasStringFields(value, [
    "id", "name", "email", "createdAt", "passwordHash", "passwordSalt"
  ]);

const isAccountSession = (value: unknown): value is AccountSession =>
  isRecord(value) && hasStringFields(value, ["accountId", "createdAt"]);

const isOrderLine = (value: unknown) =>
  isRecord(value) &&
  hasStringFields(value, ["id", "handle", "title", "imageSrc"]) &&
  isFiniteNumber(value.unitPrice) &&
  isFiniteNumber(value.quantity);

const isOrderProgress = (value: unknown) =>
  isRecord(value) && typeof value.label === "string" && typeof value.complete === "boolean";

const isStoredOrder = (value: unknown): value is StoredOrder => {
  if (!isRecord(value) || !hasStringFields(value, [
    "id", "number", "accountId", "placedAt", "customerName", "paymentSummary"
  ])) return false;

  if (![
    "Processing", "In transit", "Delivered"
  ].includes(value.status as string)) return false;

  return (
    Array.isArray(value.lines) && value.lines.every(isOrderLine) &&
    isFiniteNumber(value.subtotal) && isFiniteNumber(value.shipping) &&
    isFiniteNumber(value.tax) && isFiniteNumber(value.total) &&
    Array.isArray(value.deliveryAddress) && value.deliveryAddress.every((entry) => typeof entry === "string") &&
    Array.isArray(value.progress) && value.progress.every(isOrderProgress) &&
    (!("trackingReference" in value) || typeof value.trackingReference === "string")
  );
};

const isStoredSupportRequest = (value: unknown): value is StoredSupportRequest =>
  isRecord(value) &&
  hasStringFields(value, ["id", "name", "email", "subject", "message", "createdAt", "requestNumber"]) &&
  ["Product", "Order", "Delivery", "Return", "Account", "Other"].includes(value.category as string) &&
  value.status === "Received" &&
  Array.isArray(value.attachmentIds) && value.attachmentIds.every((id) => typeof id === "string") &&
  (!("accountId" in value) || typeof value.accountId === "string") &&
  (!("orderId" in value) || typeof value.orderId === "string");

export function parseCustomerData(value: string | null | undefined): CustomerData {
  if (!value) return emptyCustomerData();

  try {
    const parsed: unknown = JSON.parse(value);
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
      return emptyCustomerData();
    }

    const data = parsed as Record<string, unknown>;
    const validSession = data.session === null || isAccountSession(data.session);

    if (
      data.version !== 1 ||
      !Array.isArray(data.accounts) || !data.accounts.every(isStoredAccount) ||
      !Array.isArray(data.orders) || !data.orders.every(isStoredOrder) ||
      !Array.isArray(data.requests) || !data.requests.every(isStoredSupportRequest) ||
      !validSession
    ) {
      return emptyCustomerData();
    }

    const customerData = data as CustomerData;
    const validRelatedOrders = customerData.requests.every((request) =>
      !request.orderId || Boolean(
        request.accountId && customerData.orders.some(
          (order) => order.id === request.orderId && order.accountId === request.accountId
        )
      )
    );

    return validRelatedOrders ? customerData : emptyCustomerData();
  } catch {
    return emptyCustomerData();
  }
}
