import { cache } from "react";
import { prisma } from "@/lib/db";
import { Prisma } from "@prisma/client";

export const PRODUCT_CARD_SELECT = {
  id: true,
  name: true,
  slug: true,
  price: true,
  compareAtPrice: true,
  shortDescription: true,
  stock: true,
  sizes: true,
  colors: true,
  badges: true,
  rating: true,
  reviewCount: true,
  isFeatured: true,
  createdAt: true,
  category: { select: { name: true, slug: true } },
  images: {
    select: { url: true, altText: true },
    orderBy: { sortOrder: "asc" as const },
    take: 2,
  },
} satisfies Prisma.ProductSelect;

export type ProductImageData = { url: string; altText: string };

export type ProductCardData = {
  id: string;
  name: string;
  slug: string;
  price: number;
  compareAtPrice: number | null;
  shortDescription: string | null;
  stock: number;
  sizes: string[];
  colors: string[];
  badges: string[];
  rating: number;
  reviewCount: number;
  isFeatured: boolean;
  createdAt: string;
  category: { name: string; slug: string };
  images: ProductImageData[];
};

type RawProductCard = Prisma.ProductGetPayload<{
  select: typeof PRODUCT_CARD_SELECT;
}>;

/** Prisma Decimal and Date values cannot cross the server/client boundary. */
export function toProductCard(product: RawProductCard): ProductCardData {
  return {
    id: product.id,
    name: product.name,
    slug: product.slug,
    price: Number(product.price),
    compareAtPrice:
      product.compareAtPrice == null ? null : Number(product.compareAtPrice),
    shortDescription: product.shortDescription,
    stock: product.stock,
    sizes: product.sizes,
    colors: product.colors,
    badges: product.badges,
    rating: Number(product.rating),
    reviewCount: product.reviewCount,
    isFeatured: product.isFeatured,
    createdAt: product.createdAt.toISOString(),
    category: { name: product.category.name, slug: product.category.slug },
    images: product.images.map((image) => ({
      url: image.url,
      altText: image.altText,
    })),
  };
}

export const getActiveCategories = cache(async () => {
  return prisma.category.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
    include: { _count: { select: { products: { where: { isActive: true } } } } },
  });
});

export const getFeaturedCollections = cache(async () => {
  return prisma.collection.findMany({
    where: { isActive: true, isFeatured: true },
    orderBy: { sortOrder: "asc" },
    include: { _count: { select: { products: { where: { isActive: true } } } } },
  });
});

export const getAllCollections = cache(async () => {
  return prisma.collection.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
    include: { _count: { select: { products: { where: { isActive: true } } } } },
  });
});

export const getFeaturedProducts = cache(async (limit = 8): Promise<ProductCardData[]> => {
  const products = await prisma.product.findMany({
    where: { isActive: true, isFeatured: true },
    select: PRODUCT_CARD_SELECT,
    orderBy: [{ soldCount: "desc" }, { createdAt: "desc" }],
    take: limit,
  });
  return products.map(toProductCard);
});

export const getNewProducts = cache(async (limit = 8): Promise<ProductCardData[]> => {
  const products = await prisma.product.findMany({
    where: { isActive: true },
    select: PRODUCT_CARD_SELECT,
    orderBy: { createdAt: "desc" },
    take: limit,
  });
  return products.map(toProductCard);
});

export const getProductBySlug = cache(async (slug: string) => {
  return prisma.product.findUnique({
    where: { slug, isActive: true },
    include: {
      category: true,
      collections: { where: { isActive: true }, orderBy: { sortOrder: "asc" } },
      images: { orderBy: { sortOrder: "asc" } },
      reviews: {
        where: { isApproved: true },
        orderBy: { createdAt: "desc" },
        take: 10,
      },
    },
  });
});

export const getCollectionBySlug = cache(async (slug: string) => {
  return prisma.collection.findUnique({
    where: { slug, isActive: true },
    include: { _count: { select: { products: { where: { isActive: true } } } } },
  });
});

export const getCategoryBySlug = cache(async (slug: string) => {
  return prisma.category.findUnique({
    where: { slug, isActive: true },
    include: { _count: { select: { products: { where: { isActive: true } } } } },
  });
});

export type ShopFilters = {
  q?: string;
  category?: string;
  collection?: string;
  sort?: string;
  min?: number;
  max?: number;
  page?: number;
};

export async function getShopProducts(filters: ShopFilters) {
  const page = Math.max(1, filters.page ?? 1);
  const pageSize = 24;
  const where: Prisma.ProductWhereInput = { isActive: true };

  if (filters.q) {
    where.OR = [
      { name: { contains: filters.q, mode: "insensitive" } },
      { description: { contains: filters.q, mode: "insensitive" } },
      { tags: { has: filters.q.toLowerCase() } },
      { category: { name: { contains: filters.q, mode: "insensitive" } } },
    ];
  }
  if (filters.category) where.category = { slug: filters.category };
  if (filters.collection) where.collections = { some: { slug: filters.collection } };
  if (filters.min !== undefined || filters.max !== undefined) {
    where.price = {};
    if (filters.min !== undefined) where.price.gte = filters.min;
    if (filters.max !== undefined) where.price.lte = filters.max;
  }

  const orderBy: Prisma.ProductOrderByWithRelationInput[] = (() => {
    switch (filters.sort) {
      case "price-asc":
        return [{ price: "asc" }];
      case "price-desc":
        return [{ price: "desc" }];
      case "newest":
        return [{ createdAt: "desc" }];
      case "rating":
        return [{ rating: "desc" }, { reviewCount: "desc" }];
      default:
        return [{ isFeatured: "desc" }, { soldCount: "desc" }, { createdAt: "desc" }];
    }
  })();

  const [rows, total] = await Promise.all([
    prisma.product.findMany({
      where,
      select: PRODUCT_CARD_SELECT,
      orderBy,
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.product.count({ where }),
  ]);

  return {
    items: rows.map(toProductCard),
    total,
    page,
    pageSize,
    pages: Math.max(1, Math.ceil(total / pageSize)),
  };
}

export const getHomepageContent = cache(async () => {
  const [banners, testimonials, faqs, sections] = await Promise.all([
    prisma.banner.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } }),
    prisma.testimonial.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" }, take: 6 }),
    prisma.faq.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" }, take: 8 }),
    prisma.homepageSection.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);
  return { banners, testimonials, faqs, sections };
});
