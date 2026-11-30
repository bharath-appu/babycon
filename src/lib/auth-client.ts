import { useMemo, useSyncExternalStore } from "react";

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  role: "admin" | "customer";
};

export const ADMIN_CREDENTIALS = {
  email: "babycon.clothing@gmail.com",
  password: "Ani2508*",
};

type Account = AuthUser & { passwordHash: string };
type Session = { user: AuthUser | null };
type AuthResult = { error?: { message?: string } };

const SESSION_KEY = "babycon.session";
const ACCOUNTS_KEY = "babycon.accounts";
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot() {
  return localStorage.getItem(SESSION_KEY);
}

async function hashPassword(value: string) {
  if (!crypto?.subtle) return value;
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function readAccounts(): Account[] {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    return raw ? (JSON.parse(raw) as Account[]) : [];
  } catch {
    return [];
  }
}

function setSession(user: AuthUser) {
  localStorage.setItem(SESSION_KEY, JSON.stringify({ user } satisfies Session));
  emit();
}

export function currentUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as Session).user : null;
  } catch {
    return null;
  }
}

export const authClient = {
  useSession() {
    const raw = useSyncExternalStore(subscribe, getSnapshot, () => null);
    const data = useMemo<Session>(() => {
      if (!raw) return { user: null };
      try {
        return JSON.parse(raw) as Session;
      } catch {
        return { user: null };
      }
    }, [raw]);
    return { data, isPending: false };
  },

  signIn: {
    async email({ email, password }: { email: string; password: string }): Promise<AuthResult> {
      const normalized = email.trim().toLowerCase();
      if (normalized === ADMIN_CREDENTIALS.email) {
        if (password !== ADMIN_CREDENTIALS.password) {
          return { error: { message: "Incorrect password for this admin account." } };
        }
        setSession({
          id: "admin-babycon",
          name: "Babycon Admin",
          email: normalized,
          role: "admin",
        });
        return {};
      }

      const passwordHash = await hashPassword(password);
      const account = readAccounts().find(
        (item) => item.email === normalized && item.passwordHash === passwordHash,
      );
      if (!account) return { error: { message: "That email and password do not match." } };
      setSession(account);
      return {};
    },
  },

  signUp: {
    async email({
      email,
      password,
      name,
    }: {
      email: string;
      password: string;
      name: string;
    }): Promise<AuthResult> {
      const normalized = email.trim().toLowerCase();
      if (normalized === ADMIN_CREDENTIALS.email) {
        return { error: { message: "This email is reserved for the store administrator." } };
      }
      if (readAccounts().some((item) => item.email === normalized)) {
        return { error: { message: "An account with this email already exists." } };
      }
      const account: Account = {
        id: uid(),
        name: name || normalized.split("@")[0],
        email: normalized,
        role: "customer",
        passwordHash: await hashPassword(password),
      };
      writeAccounts([...readAccounts(), account]);
      setSession(account);
      return {};
    },
  },

  async signOut() {
    localStorage.removeItem(SESSION_KEY);
    emit();
  },
};

function uid() {
  return `usr_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

function writeAccounts(accounts: Account[]) {
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
}
