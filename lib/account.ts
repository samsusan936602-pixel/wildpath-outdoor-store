export const ACCOUNT_USERS_KEY = "orsenva-customer-accounts-v1";
export const ACCOUNT_SESSION_KEY = "orsenva-customer-session-v1";

export type PasswordRecord = {
  passwordHash: string;
  passwordSalt: string;
};

export type StoredAccount = PasswordRecord & {
  id: string;
  name: string;
  email: string;
  createdAt: string;
};

export type AccountSession = {
  accountId: string;
  createdAt: string;
};

export type RegistrationFields = {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  acceptedTerms: boolean;
};

export type RegistrationErrors = Partial<Record<keyof RegistrationFields, string>>;

export const normalizeEmail = (value: string) => value.trim().toLowerCase();

export function hasRegisteredEmail(accounts: readonly StoredAccount[], email: string) {
  const normalizedEmail = normalizeEmail(email);
  return accounts.some((account) => normalizeEmail(account.email) === normalizedEmail);
}

export function safeReturnPath(value: string | null | undefined) {
  if (
    !value ||
    !value.startsWith("/") ||
    value.startsWith("//") ||
    /[\\\u0000-\u001f\u007f]/.test(value) ||
    /%5c/i.test(value)
  ) {
    return "/account/";
  }

  try {
    const base = new URL("https://orsenva.invalid");
    const resolved = new URL(value, base);
    return resolved.origin === base.origin && !resolved.pathname.startsWith("//")
      ? `${resolved.pathname}${resolved.search}${resolved.hash}`
      : "/account/";
  } catch {
    return "/account/";
  }
}

export function validateNewPassword(password: string, confirmation: string) {
  const errors: { password?: string; confirmPassword?: string } = {};

  if (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    errors.password = "Use at least 8 characters with a letter and a number.";
  }

  if (confirmation !== password) {
    errors.confirmPassword = "Passwords do not match.";
  }

  return errors;
}

export function validateRegistration(fields: RegistrationFields): RegistrationErrors {
  const errors: RegistrationErrors = {
    ...validateNewPassword(fields.password, fields.confirmPassword)
  };

  if (!fields.name.trim()) {
    errors.name = "Enter your full name.";
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizeEmail(fields.email))) {
    errors.email = "Enter a valid email address.";
  }

  if (!fields.acceptedTerms) {
    errors.acceptedTerms = "Confirm that you agree to the Terms and Privacy Policy.";
  }

  return errors;
}

const bytesToBase64 = (bytes: Uint8Array) => {
  let binary = "";
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  return btoa(binary);
};

const base64ToBytes = (value: string) =>
  Uint8Array.from(atob(value), (character) => character.charCodeAt(0));

async function derivePassword(password: string, salt: Uint8Array) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      hash: "SHA-256",
      salt,
      iterations: 180_000
    },
    key,
    256
  );
  return bytesToBase64(new Uint8Array(bits));
}

export async function createPasswordRecord(password: string): Promise<PasswordRecord> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  return {
    passwordSalt: bytesToBase64(salt),
    passwordHash: await derivePassword(password, salt)
  };
}

export async function verifyPassword(password: string, record: PasswordRecord) {
  return (
    await derivePassword(password, base64ToBytes(record.passwordSalt))
  ) === record.passwordHash;
}
