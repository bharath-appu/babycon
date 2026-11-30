"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

export type CartItem = {
  key: string;
  productId: string;
  slug: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
  size?: string;
  color?: string;
  stock: number;
};

type CartContextValue = {
  items: CartItem[];
  open: boolean;
  setOpen: (open: boolean) => void;
  addItem: (item: Omit<CartItem, "key" | "quantity">, quantity?: number) => void;
  removeItem: (key: string) => void;
  updateQty: (key: string, quantity: number) => void;
  clear: () => void;
  count: number;
  subtotal: number;
  hydrated: boolean;
};

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "babycon-cart-v1";
const SYNC_DELAY_MS = 400;
const REQUEST_TIMEOUT_MS = 8000;

type ApiCartItem = {
  key?: string;
  productId: string;
  slug: string;
  name: string;
  price: number;
  image?: string | null;
  quantity: number;
  size?: string | null;
  color?: string | null;
  stock?: number;
};

function makeKey(item: Pick<CartItem, "productId" | "size" | "color">) {
  return [item.productId, item.size ?? "", item.color ?? ""].join("::");
}

function toCartItems(value: unknown): CartItem[] {
  if (!Array.isArray(value)) return [];

  const items: CartItem[] = [];
  for (const entry of value) {
    if (!entry || typeof entry !== "object") continue;
    const item = entry as Partial<ApiCartItem>;
    if (
      typeof item.productId !== "string" ||
      typeof item.slug !== "string" ||
      typeof item.name !== "string"
    ) {
      continue;
    }

    const stock =
      typeof item.stock === "number" && Number.isFinite(item.stock)
        ? Math.max(0, Math.trunc(item.stock))
        : 99;
    const size = typeof item.size === "string" && item.size ? item.size : undefined;
    const color = typeof item.color === "string" && item.color ? item.color : undefined;
    const rawQuantity =
      typeof item.quantity === "number" && Number.isFinite(item.quantity)
        ? Math.trunc(item.quantity)
        : 1;

    items.push({
      key:
        typeof item.key === "string" && item.key
          ? item.key
          : makeKey({ productId: item.productId, size, color }),
      productId: item.productId,
      slug: item.slug,
      name: item.name,
      price:
        typeof item.price === "number" && Number.isFinite(item.price)
          ? item.price
          : 0,
      image: typeof item.image === "string" ? item.image : "",
      quantity: Math.max(1, Math.min(Math.max(1, stock), rawQuantity)),
      size,
      color,
      stock,
    });
  }

  return items;
}

function readLocalCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? toCartItems(JSON.parse(raw)) : [];
  } catch {
    return [];
  }
}

function toPayload(items: CartItem[]) {
  return items
    .filter((item) => item.quantity > 0)
    .map((item) => ({
      productId: item.productId,
      quantity: Math.min(10, Math.max(1, Math.trunc(item.quantity))),
      size: item.size,
      color: item.color,
    }));
}

function payloadKey(items: CartItem[]) {
  return JSON.stringify(toPayload(items));
}

async function saveCart(items: CartItem[]): Promise<boolean> {
  try {
    const response = await fetch("/api/cart", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items: toPayload(items) }),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    return response.ok;
  } catch {
    return false;
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [open, setOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  const itemsRef = useRef<CartItem[]>([]);
  const dirtyRef = useRef(false);
  const startedRef = useRef(false);
  const syncedRef = useRef(false);
  const lastSyncedRef = useRef<string | null>(null);
  const saveQueueRef = useRef<Promise<void>>(Promise.resolve());

  const commit = useCallback((next: CartItem[]) => {
    dirtyRef.current = true;
    itemsRef.current = next;
    setItems(next);
  }, []);

  const enqueueSave = useCallback((next: CartItem[], key: string) => {
    saveQueueRef.current = saveQueueRef.current
      .then(async () => {
        if (key === lastSyncedRef.current) return;
        const ok = await saveCart(next);
        if (ok) lastSyncedRef.current = key;
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;

    const local = readLocalCart();
    itemsRef.current = local;

    void Promise.resolve().then(() => {
      if (local.length > 0) setItems(local);
      setHydrated(true);
    });

    void (async () => {
      let remote: CartItem[] = [];
      try {
        const response = await fetch("/api/cart", {
          cache: "no-store",
          signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
        });
        if (response.ok) {
          const data = (await response.json()) as { items?: unknown };
          remote = toCartItems(data.items);
        }
      } catch {
        // Offline or API unavailable: localStorage remains the source of truth.
      }

      const current = itemsRef.current;

      if (dirtyRef.current || current.length > 0) {
        syncedRef.current = true;
        enqueueSave(current, payloadKey(current));
        return;
      }

      if (remote.length > 0) {
        const key = payloadKey(remote);
        itemsRef.current = remote;
        lastSyncedRef.current = key;
        syncedRef.current = true;
        setItems(remote);
        return;
      }

      syncedRef.current = true;
    })();
  }, [enqueueSave]);

  useEffect(() => {
    if (!hydrated) return;

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {}

    if (!syncedRef.current) return;

    const key = payloadKey(items);
    if (key === lastSyncedRef.current) return;

    const timer = setTimeout(() => enqueueSave(items, key), SYNC_DELAY_MS);
    return () => clearTimeout(timer);
  }, [items, hydrated, enqueueSave]);

  const value = useMemo<CartContextValue>(() => {
    const addItem: CartContextValue["addItem"] = (item, quantity = 1) => {
      const key = makeKey(item);
      const prev = itemsRef.current;
      const existing = prev.find((i) => i.key === key);

      commit(
        existing
          ? prev.map((i) =>
              i.key === key
                ? { ...i, quantity: Math.min(i.stock, i.quantity + quantity) }
                : i,
            )
          : [...prev, { ...item, key, quantity: Math.min(item.stock, quantity) }],
      );
      setOpen(true);
    };

    return {
      items,
      open,
      setOpen,
      addItem,
      removeItem: (key) => commit(itemsRef.current.filter((i) => i.key !== key)),
      updateQty: (key, quantity) =>
        commit(
          itemsRef.current
            .map((i) =>
              i.key === key
                ? { ...i, quantity: Math.max(0, Math.min(i.stock, quantity)) }
                : i,
            )
            .filter((i) => i.quantity > 0),
        ),
      clear: () => commit([]),
      count: items.reduce((sum, i) => sum + i.quantity, 0),
      subtotal: items.reduce((sum, i) => sum + i.price * i.quantity, 0),
      hydrated,
    };
  }, [items, open, hydrated, commit]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
