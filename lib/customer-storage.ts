import type { AccountSession, StoredAccount } from "./account.ts";
import type { StoredOrder } from "./orders.ts";
import type { StoredSupportRequest } from "./support.ts";

export const CUSTOMER_DATA_KEY = "orsenva-customer-data-v1";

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

export function parseCustomerData(value: string | null | undefined): CustomerData {
  if (!value) return emptyCustomerData();

  try {
    const parsed: unknown = JSON.parse(value);
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
      return emptyCustomerData();
    }

    const data = parsed as Record<string, unknown>;
    const validSession =
      data.session === null ||
      (typeof data.session === "object" && data.session !== null && !Array.isArray(data.session));

    if (
      data.version !== 1 ||
      !Array.isArray(data.accounts) ||
      !Array.isArray(data.orders) ||
      !Array.isArray(data.requests) ||
      !validSession
    ) {
      return emptyCustomerData();
    }

    return data as CustomerData;
  } catch {
    return emptyCustomerData();
  }
}
