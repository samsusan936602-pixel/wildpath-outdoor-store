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
  createPasswordRecord,
  hasRegisteredEmail,
  normalizeEmail,
  validateNewPassword,
  validateRegistration,
  verifyPassword,
  type RegistrationFields,
  type StoredAccount
} from "@/lib/account";
import { deleteRequestAttachments, saveRequestAttachments } from "@/lib/attachment-store";
import { getProductMainImage, getProductPrice, products } from "@/lib/catalog";
import { getEnglishShopperTitle } from "@/lib/customer-copy";
import {
  CUSTOMER_DATA_KEY,
  CUSTOMER_PASSWORDS_KEY,
  emptyCustomerData,
  parseCustomerData,
  parseCustomerPasswords,
  serializeCustomerData,
  serializeCustomerPasswords,
  type CustomerData
} from "@/lib/customer-storage";
import { createPresetOrders, type OrderProduct, type StoredOrder } from "@/lib/orders";
import {
  createSupportRequest,
  validateAttachments,
  validateSupportFields,
  type StoredSupportRequest,
  type SupportFields
} from "@/lib/support";

export type ActionResult = { ok: true } | { ok: false; message: string };
export type SubmitResult =
  | { ok: true; request: StoredSupportRequest }
  | { ok: false; message: string };

export type CustomerContextValue = {
  ready: boolean;
  account: StoredAccount | null;
  orders: StoredOrder[];
  requests: StoredSupportRequest[];
  register(fields: RegistrationFields): Promise<ActionResult>;
  signIn(email: string, password: string): Promise<ActionResult>;
  checkRecoveryEmail(email: string): ActionResult;
  recoverPassword(email: string, password: string, confirmation: string): Promise<ActionResult>;
  updateProfile(name: string): ActionResult;
  signOut(): void;
  submitSupportRequest(fields: SupportFields, files: readonly File[]): Promise<SubmitResult>;
};

const CustomerContext = createContext<CustomerContextValue | null>(null);

const firstError = (errors: Record<string, string | undefined>) =>
  Object.values(errors).find(Boolean) ?? "Please check the highlighted details.";

const accountWithCurrentPassword = (account: StoredAccount): StoredAccount => {
  const passwords = parseCustomerPasswords(
    window.localStorage.getItem(CUSTOMER_PASSWORDS_KEY)
  );
  return { ...account, ...passwords.records[account.id] };
};

const presetProducts = (): OrderProduct[] => products.slice(0, 5).map((product) => ({
  id: product.id,
  handle: product.handle,
  title: getEnglishShopperTitle(product),
  imageSrc: getProductMainImage(product).src,
  unitPrice: getProductPrice(product)
}));

export function CustomerProvider({ children }: { children: ReactNode }): React.JSX.Element {
  const [data, setData] = useState<CustomerData>(emptyCustomerData);
  const [ready, setReady] = useState(false);
  const dataRef = useRef(data);
  const hydratedRef = useRef(false);

  const replaceData = useCallback((next: CustomerData) => {
    dataRef.current = next;
    setData(next);
  }, []);

  const persist = useCallback((next: CustomerData) => {
    if (!hydratedRef.current) return false;
    try {
      window.localStorage.setItem(CUSTOMER_DATA_KEY, serializeCustomerData(next));
      return true;
    } catch {
      return false;
    }
  }, []);

  const commit = useCallback((next: CustomerData) => {
    if (!persist(next)) return false;
    replaceData(next);
    return true;
  }, [persist, replaceData]);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      let hydrated = emptyCustomerData();
      try {
        hydrated = parseCustomerData(window.localStorage.getItem(CUSTOMER_DATA_KEY));
      } catch {
        // Browser storage can be blocked while the in-memory provider remains usable.
      } finally {
        hydratedRef.current = true;
        replaceData(hydrated);
        setReady(true);
      }
    });

    return () => {
      active = false;
    };
  }, [replaceData]);

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key !== CUSTOMER_DATA_KEY && event.key !== null) return;
      replaceData(parseCustomerData(event.key === null ? null : event.newValue));
    };

    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, [replaceData]);

  const account = ready
    ? data.accounts.find((candidate) => candidate.id === data.session?.accountId) ?? null
    : null;
  const accountId = account?.id;
  const orders = useMemo(() => accountId
    ? data.orders.filter((order) => order.accountId === accountId)
    : [], [accountId, data.orders]);
  const requests = useMemo(() => accountId
    ? data.requests
      .filter((request) => request.accountId === accountId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    : [], [accountId, data.requests]);

  const register = useCallback(async (fields: RegistrationFields): Promise<ActionResult> => {
    const errors = validateRegistration(fields);
    if (Object.keys(errors).length) return { ok: false, message: firstError(errors) };

    const email = normalizeEmail(fields.email);
    const password = await createPasswordRecord(fields.password);
    const current = dataRef.current;
    if (current.accounts.some((candidate) => normalizeEmail(candidate.email) === email)) {
      return { ok: false, message: "An account already uses this email. Sign in instead." };
    }
    const now = new Date().toISOString();
    const account: StoredAccount = {
      id: crypto.randomUUID(),
      name: fields.name.trim(),
      email,
      createdAt: now,
      ...password
    };
    const next: CustomerData = {
      ...current,
      accounts: [...current.accounts, account],
      orders: [...current.orders, ...createPresetOrders(account.id, account.name, presetProducts())],
      session: { accountId: account.id, createdAt: now }
    };

    return commit(next)
      ? { ok: true }
      : { ok: false, message: "We couldn't save your account. Please try again." };
  }, [commit]);

  const signIn = useCallback(async (email: string, password: string): Promise<ActionResult> => {
    const account = dataRef.current.accounts.find(
      (candidate) => normalizeEmail(candidate.email) === normalizeEmail(email)
    );
    let passwordAccount = account;
    try {
      if (account) passwordAccount = accountWithCurrentPassword(account);
    } catch {
      // The account's original password record remains available in memory.
    }
    if (!passwordAccount || !(await verifyPassword(password, passwordAccount))) {
      return { ok: false, message: "We couldn't sign you in with those details." };
    }

    const verifiedRecord = {
      passwordHash: passwordAccount.passwordHash,
      passwordSalt: passwordAccount.passwordSalt
    };
    const finishSignIn = (): ActionResult => {
      let current = dataRef.current;
      try {
        current = parseCustomerData(window.localStorage.getItem(CUSTOMER_DATA_KEY));
      } catch {
        // Fall back to the current in-memory customer snapshot.
      }
      let latestAccount = current.accounts.find(
        (candidate) => candidate.id === passwordAccount.id
      );
      try {
        if (latestAccount) latestAccount = accountWithCurrentPassword(latestAccount);
      } catch {
        // Fall back to the current account record when browser storage is blocked.
      }
      if (!latestAccount ||
        latestAccount.passwordHash !== verifiedRecord.passwordHash ||
        latestAccount.passwordSalt !== verifiedRecord.passwordSalt) {
        return { ok: false, message: "We couldn't sign you in with those details." };
      }

      const next = {
        ...current,
        session: { accountId: passwordAccount.id, createdAt: new Date().toISOString() }
      };
      return commit(next)
        ? { ok: true }
        : { ok: false, message: "We couldn't sign you in with those details." };
    };

    if (typeof navigator !== "undefined" && navigator.locks) {
      return navigator.locks.request(CUSTOMER_PASSWORDS_KEY, finishSignIn);
    }
    return { ok: false, message: "We couldn't sign you in with those details." };
  }, [commit]);

  const checkRecoveryEmail = useCallback((email: string): ActionResult => {
    const normalizedEmail = normalizeEmail(email);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return { ok: false, message: "Enter a valid email address." };
    }

    return hasRegisteredEmail(dataRef.current.accounts, normalizedEmail)
      ? { ok: true }
      : { ok: false, message: "No account matches that email address." };
  }, []);

  const recoverPassword = useCallback(async (
    email: string,
    password: string,
    confirmation: string
  ): Promise<ActionResult> => {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizeEmail(email))) {
      return { ok: false, message: "Enter a valid email address." };
    }

    const errors = validateNewPassword(password, confirmation);
    if (Object.keys(errors).length) return { ok: false, message: firstError(errors) };

    const account = dataRef.current.accounts.find(
      (candidate) => normalizeEmail(candidate.email) === normalizeEmail(email)
    );
    if (!account) return { ok: false, message: "No account matches that email address." };

    let verifiedAccount = account;
    try {
      verifiedAccount = accountWithCurrentPassword(account);
    } catch {
      // The original in-memory password record remains the comparison baseline.
    }

    const record = await createPasswordRecord(password);
    const finishRecovery = (): ActionResult => {
      let current = dataRef.current;
      try {
        current = parseCustomerData(window.localStorage.getItem(CUSTOMER_DATA_KEY));
      } catch {
        // Keep the in-memory account available when browser storage is blocked.
      }

      const currentAccountBase = current.accounts.find((candidate) => candidate.id === account.id);
      if (!currentAccountBase) {
        return { ok: false, message: "No account matches that email address." };
      }
      const passwords = parseCustomerPasswords(
        window.localStorage.getItem(CUSTOMER_PASSWORDS_KEY)
      );
      const currentAccount = {
        ...currentAccountBase,
        ...passwords.records[account.id]
      };
      if (
        currentAccount.passwordHash !== verifiedAccount.passwordHash ||
        currentAccount.passwordSalt !== verifiedAccount.passwordSalt
      ) {
        return { ok: false, message: "We couldn't update your password. Please try again." };
      }
      const nextPasswords = {
        ...passwords,
        records: { ...passwords.records, [account.id]: record }
      };
      try {
        window.localStorage.setItem(
          CUSTOMER_PASSWORDS_KEY,
          serializeCustomerPasswords(nextPasswords)
        );
        replaceData({
          ...current,
          accounts: current.accounts.map((candidate) =>
            candidate.id === account.id ? { ...candidate, ...record } : candidate
          )
        });
        return { ok: true };
      } catch {
        return { ok: false, message: "We couldn't update your password. Please try again." };
      }
    };

    if (typeof navigator !== "undefined" && navigator.locks) {
      return navigator.locks.request(CUSTOMER_PASSWORDS_KEY, finishRecovery);
    }
    return { ok: false, message: "We couldn't update your password. Please try again." };
  }, [replaceData]);

  const updateProfile = useCallback((name: string): ActionResult => {
    const accountId = dataRef.current.session?.accountId;
    const nextName = name.trim();
    if (!accountId) return { ok: false, message: "Sign in to update your profile." };
    if (!nextName) return { ok: false, message: "Enter your full name." };

    const current = dataRef.current;
    const next = {
      ...current,
      accounts: current.accounts.map((candidate) =>
        candidate.id === accountId ? { ...candidate, name: nextName } : candidate
      ),
      orders: current.orders.map((order) =>
        order.accountId === accountId
          ? {
              ...order,
              customerName: nextName,
              deliveryAddress: [nextName, ...order.deliveryAddress.slice(1)]
            }
          : order
      )
    };
    return commit(next)
      ? { ok: true }
      : { ok: false, message: "We couldn't save your profile. Please try again." };
  }, [commit]);

  const signOut = useCallback(() => {
    const current = dataRef.current;
    commit({ ...current, session: null });
  }, [commit]);

  const submitSupportRequest = useCallback(async (
    fields: SupportFields,
    files: readonly File[]
  ): Promise<SubmitResult> => {
    const fieldErrors = validateSupportFields(fields);
    if (Object.keys(fieldErrors).length) return { ok: false, message: firstError(fieldErrors) };
    const submittedAccountId = dataRef.current.session?.accountId;
    const current = dataRef.current;
    const relatedOrderId = fields.orderId.trim();
    if (relatedOrderId && (!submittedAccountId || !current.orders.some(
      (order) => order.id === relatedOrderId && order.accountId === submittedAccountId
    ))) {
      return { ok: false, message: "Choose an order from your account." };
    }
    const attachmentErrors = validateAttachments(files.map(({ name, type, size }) => ({ name, type, size, id: "" })));
    if (attachmentErrors.attachments) return { ok: false, message: attachmentErrors.attachments };

    const requestId = crypto.randomUUID();
    try {
      const attachmentIds = await saveRequestAttachments(requestId, Array.from(files));
      try {
        const latest = dataRef.current;
        if (relatedOrderId && (
          latest.session?.accountId !== submittedAccountId ||
          !latest.orders.some(
            (order) => order.id === relatedOrderId && order.accountId === submittedAccountId
          )
        )) {
          await deleteRequestAttachments(requestId);
          return { ok: false, message: "Choose an order from your account." };
        }
        const request = createSupportRequest(
          submittedAccountId,
          fields,
          attachmentIds,
          new Date(),
          requestId
        );
        const next = { ...latest, requests: [...latest.requests, request] };
        if (!commit(next)) throw new Error("Customer data storage is unavailable.");
        return { ok: true, request };
      } catch (error) {
        await deleteRequestAttachments(requestId);
        throw error;
      }
    } catch {
      return { ok: false, message: "We couldn't send your request. Please try again." };
    }
  }, [commit]);

  const value = useMemo<CustomerContextValue>(() => ({
    ready,
    account,
    orders,
    requests,
    register,
    signIn,
    checkRecoveryEmail,
    recoverPassword,
    updateProfile,
    signOut,
    submitSupportRequest
  }), [account, checkRecoveryEmail, orders, ready, recoverPassword, register, requests, signIn, signOut, submitSupportRequest, updateProfile]);

  return <CustomerContext.Provider value={value}>{children}</CustomerContext.Provider>;
}

export function useCustomer(): CustomerContextValue {
  const context = useContext(CustomerContext);
  if (!context) throw new Error("useCustomer must be used inside CustomerProvider");
  return context;
}
