import { normalizeEmail } from "./account.ts";

export const CUSTOMER_REQUESTS_KEY = "orsenva-customer-requests-v1";

export type SupportCategory = "Product" | "Order" | "Delivery" | "Return" | "Account" | "Other";
export const SUPPORT_CATEGORIES = ["Product", "Order", "Delivery", "Return", "Account", "Other"] as const;
export type SupportStatus = "Received";

export type SupportFields = {
  name: string;
  email: string;
  category: string;
  orderId: string;
  subject: string;
  message: string;
};

export type AttachmentDescriptor = {
  id: string;
  name: string;
  type: string;
  size: number;
};

export type StoredSupportRequest = Omit<SupportFields, "category" | "orderId"> & {
  id: string;
  accountId?: string;
  orderId?: string;
  attachmentIds: string[];
  category: SupportCategory;
  createdAt: string;
  requestNumber: string;
  status: SupportStatus;
};

export type SupportFieldErrors = Partial<Record<keyof SupportFields, string>>;
export type AttachmentErrors = { attachments?: string };

export function isSupportCategory(value: string): value is SupportCategory {
  return SUPPORT_CATEGORIES.includes(value as SupportCategory);
}

export function validateSupportFields(fields: SupportFields): SupportFieldErrors {
  const errors: SupportFieldErrors = {};

  if (!fields.name.trim()) errors.name = "Enter your full name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizeEmail(fields.email))) {
    errors.email = "Enter a valid email address.";
  }
  const category = fields.category.trim();
  if (!category) errors.category = "Choose a category.";
  else if (!isSupportCategory(category)) errors.category = "Choose a valid category.";
  if (!fields.subject.trim()) errors.subject = "Enter a subject.";
  if (fields.message.trim().length < 20) {
    errors.message = "Provide at least 20 characters so we can understand your request.";
  }

  return errors;
}

export function validateAttachments(attachments: AttachmentDescriptor[]): AttachmentErrors {
  if (attachments.length > 3) return { attachments: "Add no more than three images." };
  if (attachments.some(({ type }) => !["image/jpeg", "image/png", "image/webp"].includes(type))) {
    return { attachments: "Use JPG, PNG, or WebP images." };
  }
  if (attachments.some(({ size }) => size > 3 * 1024 * 1024)) {
    return { attachments: "Each image must be 3 MB or smaller." };
  }
  return {};
}

const requestNumberFor = (id: string, date: Date) => {
  const datePart = date.toISOString().slice(0, 10).replaceAll("-", "");
  const idPart = id.replace(/[^a-z0-9]/gi, "").slice(-6).toUpperCase();
  return `ORS-${datePart}-${idPart}`;
};

export function createSupportRequest(
  accountId: string | undefined,
  fields: SupportFields,
  attachmentIds: string[],
  now: Date = new Date(),
  id: string = crypto.randomUUID()
): StoredSupportRequest {
  const category = fields.category.trim();
  if (!isSupportCategory(category)) throw new Error("Invalid support category.");

  const request: StoredSupportRequest = {
    id,
    ...(accountId ? { accountId } : {}),
    name: fields.name.trim(),
    email: normalizeEmail(fields.email),
    category,
    ...(fields.orderId.trim() ? { orderId: fields.orderId.trim() } : {}),
    subject: fields.subject.trim(),
    message: fields.message.trim(),
    attachmentIds: [...attachmentIds],
    createdAt: now.toISOString(),
    requestNumber: requestNumberFor(id, now),
    status: "Received"
  };

  return request;
}

export function getAccountRequests(
  requests: readonly StoredSupportRequest[],
  accountId: string
): StoredSupportRequest[] {
  return requests
    .filter((request) => request.accountId === accountId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
