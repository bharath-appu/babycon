import rawCatalog from "../../data/catalog.json";
import type {
  Banner,
  Category,
  Collection,
  Faq,
  HomeData,
  ProductCard,
  ProductDetail,
  ProductList,
  Review,
  Testimonial,
} from "../types";
import { currentUser } from "./auth-client";

type CatalogProduct = {
  id: string;
  name: string;
  slug: string;
  description: string;
  shortDescription: string | null;
  price: number;
  compareAtPrice: number | null;
  sku: string;
  stock: number;
  category: { id: string; name: string; slug: string };
  collections: { name: string; slug: string }[];
  images: { url: string; altText: string }[];
  sizes: string[];
  colors: string[];
  fabric: string | null;
  care: string | null;
  badges: string[];
  tags: string[];
  isFeatured: boolean;
  rating: number;
  reviewCount: number;
  soldCount: number;
  createdAt: string;
  reviews: Review[];
};

type Catalog = {
  products: CatalogProduct[];
  categories: (Omit<Category, "description" | "image"> & {
    description?: string | null;
    image?: string | null;
  })[];
  collections: (Omit<Collection, "eyebrow" | "description" | "image"> & {
    eyebrow?: string | null;
    description?: string | null;
    image?: string | null;
  })[];
  banners: Banner[];
  testimonials: Testimonial[];
  faqs: Faq[];
};

type LocalOrder = {
  id: string;
  number: string;
  userId: string | null;
  email: string;
  subtotal: number;
  shipping: number;
  total: number;
  status: string;
  paymentMethod: string;
  createdAt: string;
};

const catalog = rawCatalog as unknown as Catalog;
const products = catalog.products;
const categories: Category[] = catalog.categories.map((item) => ({
  ...item,
  description: item.description ?? null,
  image: item.image ?? null,
  sortOrder: item.sortOrder ?? 0,
}));
const collections: Collection[] = catalog.collections.map((item) => ({
  ...item,
  eyebrow: item.eyebrow ?? null,
  description: item.description ?? null,
  image: item.image ?? null,
  sortOrder: item.sortOrder ?? 0,
  isFeatured: item.isFeatured ?? false,
}));

const bySold = (a: CatalogProduct, b: CatalogProduct) => b.soldCount - a.soldCount;
const byNewest = (a: CatalogProduct, b: CatalogProduct) =>
  new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();

function toCard(product: CatalogProduct): ProductCard {
  return {
    id: product.id,
    name: product.name,
    slug: product.slug,
    price: product.price,
    compareAtPrice: product.compareAtPrice ?? null,
    shortDescription: product.shortDescription ?? null,
    stock: product.stock,
    sizes: product.sizes ?? [],
    colors: product.colors ?? [],
    badges: product.badges ?? [],
    rating: product.rating,
    reviewCount: product.reviewCount,
    isFeatured: product.isFeatured,
    soldCount: product.soldCount,
    createdAt: product.createdAt,
    category: { name: product.category.name, slug: product.category.slug },
    images: product.images ?? [],
  };
}

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key: string, value: unknown) {
  localStorage.setItem(key, JSON.stringify(value));
}

function uid(prefix: string) {
  const id =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID().replaceAll("-", "")
      : `${Date.now()}${Math.floor(Math.random() * 1e9)}`;
  return `${prefix}_${id.slice(0, 20)}`;
}

function fail(message: string): never {
  throw new Error(message);
}

async function bodyOf<T>(init?: RequestInit): Promise<T> {
  const body = init?.body as string | undefined;
  if (!body) return {} as T;
  return JSON.parse(body) as T;
}

function listProducts(params: URLSearchParams): ProductList {
  const q = params.get("q")?.trim().toLowerCase() ?? "";
  const category = params.get("category") ?? "";
  const collection = params.get("collection") ?? "";
  const sort = params.get("sort") ?? "";
  const min = Number(params.get("min") ?? "");
  const max = Number(params.get("max") ?? "");
  const page = Math.max(1, Number(params.get("page") ?? 1) || 1);
  const limit = Math.min(48, Math.max(1, Number(params.get("limit") ?? 24) || 24));

  let matches = products.filter((product) => {
    if (q) {
      const haystack = [
        product.name,
        product.description,
        product.shortDescription ?? "",
        product.category.name,
        ...(product.tags ?? []),
      ]
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    if (category && product.category.slug !== category) return false;
    if (collection && !product.collections.some((item) => item.slug === collection)) return false;
    if (Number.isFinite(min) && min > 0 && product.price < min) return false;
    if (Number.isFinite(max) && max > 0 && product.price > max) return false;
    return true;
  });

  if (sort === "price-asc") matches = matches.sort((a, b) => a.price - b.price);
  else if (sort === "price-desc") matches = matches.sort((a, b) => b.price - a.price);
  else if (sort === "newest") matches = matches.sort(byNewest);
  else if (sort === "rating")
    matches = matches.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
  else matches = matches.sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured) || bySold(a, b));

  return {
    items: matches.slice((page - 1) * limit, page * limit).map(toCard),
    total: matches.length,
    page,
    pages: Math.max(1, Math.ceil(matches.length / limit)),
  };
}

function productDetail(slug: string): ProductDetail {
  const product = products.find((item) => item.slug === slug);
  if (!product) fail("Not found");
  return {
    ...toCard(product),
    description: product.description,
    fabric: product.fabric ?? null,
    care: product.care ?? null,
    tags: product.tags ?? [],
    collections: product.collections,
    reviews: [...product.reviews].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    ),
    related: products
      .filter((item) => item.category.slug === product.category.slug && item.id !== product.id)
      .sort(bySold)
      .slice(0, 4)
      .map(toCard),
  };
}

function homeData(): HomeData {
  return {
    categories,
    collections,
    featured: products.filter((item) => item.isFeatured).sort(bySold).slice(0, 8).map(toCard),
    topSelling: [...products].sort(bySold).slice(0, 6).map(toCard),
    banners: catalog.banners,
    testimonials: catalog.testimonials,
    faqs: catalog.faqs,
  };
}

function orders(): LocalOrder[] {
  return readStorage<LocalOrder[]>("babycon.orders", []);
}

/**
 * Frontend-only API shim. The storefront is a static template: catalog and
 * account data live in local storage, with no server or database required.
 */
export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const [pathname, search = ""] = path.split("?");
  const params = new URLSearchParams(search);
  const method = (init?.method ?? "GET").toUpperCase();

  if (method === "GET") {
    if (pathname === "/api/home") return homeData() as T;
    if (pathname === "/api/categories") return categories as T;
    if (pathname === "/api/collections") return collections as T;
    if (pathname === "/api/products") return listProducts(params) as T;
    if (pathname.startsWith("/api/products/")) {
      return productDetail(decodeURIComponent(pathname.slice("/api/products/".length))) as T;
    }
    if (pathname.startsWith("/api/collections/")) {
      const slug = decodeURIComponent(pathname.slice("/api/collections/".length));
      const collection = collections.find((item) => item.slug === slug);
      if (!collection) fail("Not found");
      return collection as T;
    }
    if (pathname === "/api/orders") {
      const user = currentUser();
      if (!user) fail("Unauthorized");
      return orders().filter((order) => !order.userId || order.userId === user.id) as T;
    }
    if (pathname === "/api/health") return { ok: true } as T;
    fail(`Unknown route: ${pathname}`);
  }

  if (method === "POST") {
    if (pathname === "/api/newsletter") {
      const { email } = await bodyOf<{ email?: string }>(init);
      const normalized = String(email ?? "").trim().toLowerCase();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(normalized)) fail("Invalid email");
      const subscribers = readStorage<string[]>("babycon.newsletter", []);
      if (!subscribers.includes(normalized)) writeStorage("babycon.newsletter", [...subscribers, normalized]);
      return { ok: true } as T;
    }
    if (pathname === "/api/checkout/razorpay") {
      const { amount } = await bodyOf<{ amount?: number }>(init);
      return {
        mock: true,
        id: uid("order_mock"),
        amount: Math.round(Number(amount ?? 0) * 100),
        currency: "INR",
      } as T;
    }
    if (pathname === "/api/orders") {
      const payload = await bodyOf<{
        customer: { email: string };
        items: { productId: string; quantity: number }[];
        paymentMethod?: string;
      }>(init);
      const lines = (payload.items ?? [])
        .map((item) => ({ item, product: products.find((product) => product.id === item.productId) }))
        .filter((line): line is { item: { productId: string; quantity: number }; product: CatalogProduct } =>
          Boolean(line.product),
        );
      if (lines.length === 0) fail("No valid products");
      const subtotal = lines.reduce((sum, line) => sum + line.product.price * line.item.quantity, 0);
      const shipping = subtotal >= 999 ? 0 : 79;
      const paymentMethod = payload.paymentMethod ?? "COD";
      const order: LocalOrder = {
        id: uid("ord"),
        number: `BC-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
        userId: currentUser()?.id ?? null,
        email: payload.customer?.email ?? "",
        subtotal,
        shipping,
        total: subtotal + shipping,
        status: paymentMethod === "COD" ? "CONFIRMED" : "PENDING",
        paymentMethod,
        createdAt: new Date().toISOString(),
      };
      writeStorage("babycon.orders", [order, ...orders()]);
      return order as T;
    }
    fail(`Unknown route: ${pathname}`);
  }

  fail(`Unsupported method: ${method}`);
}

export const money = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export function discount(price: number, compareAt: number | null) {
  if (!compareAt || compareAt <= price) return null;
  return Math.round(((compareAt - price) / compareAt) * 100);
}
