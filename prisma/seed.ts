import fs from "node:fs";
import path from "node:path";
import bcrypt from "bcryptjs";
import {
  PrismaClient,
  Role,
  OrderStatus,
  PaymentStatus,
  PaymentMethod,
  CouponType,
  InventoryReason,
  ContactStatus,
  HomepageSectionType,
} from "@prisma/client";

const prisma = new PrismaClient();

type DemoProduct = {
  handle: string;
  title: string;
  category: string;
  price: number;
  compareAtPrice: number | null;
  sku: string;
  stock: number;
  sizes: string[];
  colors: string[];
  collections: string[];
  description: string;
  lead: string;
  highlights: string[];
  images: string[];
  featured: boolean;
  active: boolean;
  badge: string | null;
  rating: number;
  reviewCount: number;
  createdAt: string;
  updatedAt: string;
};

const productsData: DemoProduct[] = JSON.parse(
  fs.readFileSync(path.join(process.cwd(), "prisma/data/products.json"), "utf8")
);

const inr = (n: number) => Math.round(n * 100) / 100;

const categories = [
  {
    name: "Muslin Cloths",
    slug: "muslin-cloths",
    description: "Feather-light muslin for feeding, burping and every little clean-up.",
  },
  {
    name: "Blankets & Swaddles",
    slug: "blankets-swaddles",
    description: "Breathable layers for naps, cuddles and pram rides.",
  },
  {
    name: "Sets & Combos",
    slug: "sets-combos",
    description: "Ready-to-gift sets, put together with care.",
  },
  {
    name: "Bath & Care",
    slug: "bath-care",
    description: "Soft, quick-drying pieces that make bath time gentler.",
  },
  {
    name: "Rompers & Onesies",
    slug: "rompers-onesies",
    description: "Easy everyday pieces with room to wriggle.",
  },
  {
    name: "Dungarees",
    slug: "dungarees",
    description: "Little silhouettes made for play, naps and first adventures.",
  },
  {
    name: "Co-ords & Sets",
    slug: "co-ords-sets",
    description: "Considered two-pieces in soft, breathable fabrics.",
  },
  {
    name: "Dresses",
    slug: "dresses",
    description: "Sweet silhouettes for first celebrations and everyday magic.",
  },
  {
    name: "Accessories",
    slug: "accessories",
    description: "Bows, socks and little extras to finish the outfit.",
  },
  {
    name: "Everyday Essentials",
    slug: "everyday-essentials",
    description: "The quiet basics you will reach for every single day.",
  },
];

const collections = [
  {
    name: "Newborn essentials",
    slug: "new-born-essentials",
    eyebrow: "For the first tiny days",
    description: "Soft first layers, swaddles and everyday pieces for the newborn chapter.",
    image: "/images/collections/collection-new-born-essentials.jpg",
    sortOrder: 1,
    isFeatured: true,
  },
  {
    name: "Baby girl",
    slug: "baby-girl",
    eyebrow: "Sweet silhouettes & soft florals",
    description: "Dresses, rompers and little bows in gentle, considered colours.",
    image: "/images/collections/collection-baby-girl.jpg",
    sortOrder: 2,
    isFeatured: true,
  },
  {
    name: "Baby boy",
    slug: "baby-boy",
    eyebrow: "Easy denims & waffle knits",
    description: "Dungarees, co-ords and everyday layers made for play.",
    image: "/images/collections/collection-baby-boy.jpg",
    sortOrder: 3,
    isFeatured: true,
  },
  {
    name: "Combo sets",
    slug: "newborn-comfort-combo-set",
    eyebrow: "Ready-to-gift bundles",
    description: "Thoughtfully paired pieces, wrapped and ready for the first hello.",
    image: "/images/collections/collection-newborn-comfort-combo-set.jpg",
    sortOrder: 4,
    isFeatured: true,
  },
  {
    name: "Size 0–6M",
    slug: "size-0-6m",
    eyebrow: "Tiny sizes, enormous softness",
    description: "First-size pieces with room to grow and easy openings.",
    image: "/images/collections/collection-size-0-6m.jpg",
    sortOrder: 5,
    isFeatured: true,
  },
  {
    name: "Size 6–12M",
    slug: "size-6-12m",
    eyebrow: "Room to wriggle & grow",
    description: "Soft, easy pieces for crawlers, sitters and first explorers.",
    image: "/images/collections/collection-size-6-12m.jpg",
    sortOrder: 6,
    isFeatured: true,
  },
  {
    name: "Accessories",
    slug: "accessories",
    eyebrow: "Blankets, bows & little extras",
    description: "The finishing touches — bows, socks, caps and comfort layers.",
    image: "/images/collections/collection-accessories.jpg",
    sortOrder: 7,
    isFeatured: true,
  },
  {
    name: "Special offers",
    slug: "special-offers",
    eyebrow: "Limited pieces, softly reduced",
    description: "Small-batch favourites at gentle prices, while they last.",
    image: "/images/collections/collection-special-offers.jpg",
    sortOrder: 8,
    isFeatured: true,
  },
];

const fabricByCategory: Record<string, { fabric: string; care: string }> = {
  "Muslin Cloths": {
    fabric: "100% premium muslin cotton",
    care: "Machine wash cold with a gentle detergent. Tumble dry low. Softens with every wash.",
  },
  "Blankets & Swaddles": {
    fabric: "100% breathable muslin cotton",
    care: "Machine wash cold, tumble dry low. Avoid fabric softener to keep the weave breathable.",
  },
  "Sets & Combos": {
    fabric: "Soft combed cotton and muslin",
    care: "Machine wash cold inside out. Line dry in shade. Warm iron if needed.",
  },
  "Bath & Care": {
    fabric: "Plush, quick-drying muslin cotton",
    care: "Machine wash cold. Tumble dry low. Wash before first use.",
  },
  "Rompers & Onesies": {
    fabric: "Soft combed cotton",
    care: "Machine wash cold inside out. Line dry in shade. Do not bleach.",
  },
  Dungarees: {
    fabric: "Soft cotton denim and waffle knit",
    care: "Machine wash cold inside out. Line dry in shade. Warm iron on reverse.",
  },
  "Co-ords & Sets": {
    fabric: "Brushed cotton and ribbed knit",
    care: "Machine wash cold inside out. Dry flat. Warm iron if needed.",
  },
  Dresses: {
    fabric: "Soft cotton with delicate lace details",
    care: "Gentle machine wash cold in a laundry bag. Line dry in shade.",
  },
  Accessories: {
    fabric: "Soft cotton and muslin",
    care: "Hand wash cold. Line dry in shade. Do not wring.",
  },
  "Everyday Essentials": {
    fabric: "Soft, breathable cotton",
    care: "Machine wash cold. Tumble dry low. Softens with every wash.",
  },
};

const altLabels = ["front view", "detail", "fabric detail", "styled view", "close-up"];

function imageFor(name: string): string {
  const p = productsData.find((x) => x.category === name && x.images.length);
  return p?.images[0] ?? "/images/banners/hero-1.jpg";
}

async function main() {
  console.log("Clearing existing data…");
  await prisma.auditLog.deleteMany();
  await prisma.couponRedemption.deleteMany();
  await prisma.orderEvent.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.wishlistItem.deleteMany();
  await prisma.review.deleteMany();
  await prisma.inventoryLog.deleteMany();
  await prisma.productImage.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  await prisma.collection.deleteMany();
  await prisma.address.deleteMany();
  await prisma.session.deleteMany();
  await prisma.account.deleteMany();
  await prisma.user.deleteMany();
  await prisma.banner.deleteMany();
  await prisma.homepageSection.deleteMany();
  await prisma.testimonial.deleteMany();
  await prisma.faq.deleteMany();
  await prisma.coupon.deleteMany();
  await prisma.contactMessage.deleteMany();
  await prisma.newsletterSubscriber.deleteMany();
  await prisma.siteSetting.deleteMany();
  await prisma.shippingZone.deleteMany();
  await prisma.emailTemplate.deleteMany();

  console.log("Creating team & customers…");
  const adminPassword = await bcrypt.hash("BabyconAdmin2026!", 12);
  const managerPassword = await bcrypt.hash("BabyconManager2026!", 12);
  const viewerPassword = await bcrypt.hash("BabyconViewer2026!", 12);
  const customerPassword = await bcrypt.hash("Babycon2026!", 12);

  const admin = await prisma.user.create({
    data: {
      email: "admin@babycon.in",
      name: "Aditi Raghavan",
      phone: "+91 98765 43210",
      passwordHash: adminPassword,
      role: Role.ADMIN,
      emailVerified: new Date(),
    },
  });

  await prisma.user.create({
    data: {
      email: "manager@babycon.in",
      name: "Kavya Menon",
      phone: "+91 98765 43211",
      passwordHash: managerPassword,
      role: Role.MANAGER,
      emailVerified: new Date(),
    },
  });

  await prisma.user.create({
    data: {
      email: "viewer@babycon.in",
      name: "Rohan Iyer",
      phone: "+91 98765 43212",
      passwordHash: viewerPassword,
      role: Role.VIEWER,
      emailVerified: new Date(),
    },
  });

  const customerSeed = [
    { name: "Ananya Rao", email: "ananya.rao@example.com", phone: "+91 98400 11221", city: "Chennai", state: "Tamil Nadu", pincode: "600004" },
    { name: "Meera Nair", email: "meera.nair@example.com", phone: "+91 98450 22332", city: "Bengaluru", state: "Karnataka", pincode: "560001" },
    { name: "Divya Subramanian", email: "divya.s@example.com", phone: "+91 98840 33443", city: "Chennai", state: "Tamil Nadu", pincode: "600028" },
    { name: "Priya Shah", email: "priya.shah@example.com", phone: "+91 98200 44554", city: "Mumbai", state: "Maharashtra", pincode: "400050" },
    { name: "Rhea Mathew", email: "rhea.mathew@example.com", phone: "+91 98950 55665", city: "Kochi", state: "Kerala", pincode: "682016" },
    { name: "Neha Kapoor", email: "neha.kapoor@example.com", phone: "+91 98100 66776", city: "New Delhi", state: "Delhi", pincode: "110016" },
  ];

  const customers = [];
  for (const [index, c] of customerSeed.entries()) {
    const user = await prisma.user.create({
      data: {
        email: c.email,
        name: c.name,
        phone: c.phone,
        passwordHash: customerPassword,
        role: Role.CUSTOMER,
        emailVerified: new Date(),
        addresses: {
          create: {
            label: "Home",
            fullName: c.name,
            line1: `${12 + index * 7}, ${["Kutchery Road", "Lavelle Road", "Bazullah Road", "Pali Hill", "Marine Drive", "Hauz Khas"][index]}`,
            line2: "Near the neighbourhood park",
            city: c.city,
            state: c.state,
            pincode: c.pincode,
            phone: c.phone,
            isDefault: true,
          },
        },
      },
    });
    customers.push(user);
  }

  console.log("Creating categories & collections…");
  const categoryMap = new Map<string, string>();
  for (const [i, c] of categories.entries()) {
    const created = await prisma.category.create({
      data: {
        ...c,
        image: imageFor(c.name),
        sortOrder: i + 1,
      },
    });
    categoryMap.set(c.name, created.id);
  }

  const collectionMap = new Map<string, string>();
  for (const c of collections) {
    const created = await prisma.collection.create({ data: c });
    collectionMap.set(c.slug, created.id);
  }

  console.log(`Creating ${productsData.length} products…`);
  const createdProducts = [];
  for (const [index, p] of productsData.entries()) {
    const categoryId = categoryMap.get(p.category);
    if (!categoryId) {
      console.warn(`  skipping ${p.handle}: unknown category ${p.category}`);
      continue;
    }
    const fabric = fabricByCategory[p.category] ?? fabricByCategory["Everyday Essentials"];
    const createdAt = new Date(p.createdAt);
    const collectionIds = p.collections
      .map((slug) => collectionMap.get(slug))
      .filter((id): id is string => Boolean(id));

    const product = await prisma.product.create({
      data: {
        name: p.title,
        slug: p.handle,
        description: p.description,
        shortDescription: p.lead,
        price: inr(p.price),
        compareAtPrice: p.compareAtPrice ? inr(p.compareAtPrice) : null,
        sku: p.sku,
        stock: p.stock,
        lowStockThreshold: 10,
        categoryId,
        collections: { connect: collectionIds.map((id) => ({ id })) },
        sizes: p.sizes.length ? p.sizes : ["One Size"],
        colors: p.colors.length ? p.colors : ["Natural"],
        fabric: fabric.fabric,
        care: fabric.care,
        badges: p.badge ? [p.badge] : [],
        tags: [...new Set([...(p.highlights ?? []), p.category, ...p.collections])],
        isActive: p.active !== false,
        isFeatured: Boolean(p.featured),
        publishedAt: createdAt,
        rating: p.rating ?? 0,
        reviewCount: p.reviewCount ?? 0,
        soldCount: Math.max(8, Math.round((p.reviewCount ?? 0) * 1.6)),
        seoTitle: `${p.title} | Babycon`,
        seoDesc: p.lead,
        createdAt,
        updatedAt: new Date(p.updatedAt),
        images: {
          create: p.images.map((url, i) => ({
            url,
            altText: `${p.title} — ${altLabels[i] ?? `view ${i + 1}`}`,
            sortOrder: i,
          })),
        },
      },
      include: { images: true },
    });
    createdProducts.push(product);
    if ((index + 1) % 20 === 0) console.log(`  ${index + 1}/${productsData.length}`);
  }

  console.log("Creating reviews…");
  const reviewSeeds = [
    { product: 0, name: "Ananya R.", rating: 5, title: "The everyday essential", comment: "I have one in every bag and at every feeding station. Absorbent and soft after many washes.", approved: true, verified: true },
    { product: 1, name: "Rhea M.", rating: 5, title: "Lovely quality", comment: "Thick enough to be useful, light enough to dry quickly. The prints are lovely.", approved: true, verified: true },
    { product: 2, name: "Meera N.", rating: 5, title: "Softest set", comment: "Bought this as a first-month gift and ended up ordering a second for ourselves.", approved: true, verified: true },
    { product: 3, name: "Divya S.", rating: 4, title: "Beautifully finished", comment: "The fabric is gentle and the finishing is neat. Sizing runs slightly roomy, which I like.", approved: true, verified: true },
    { product: 4, name: "Priya S.", rating: 5, title: "Heirloom feel", comment: "Feels like something we will keep long after she outgrows it.", approved: true, verified: true },
    { product: 5, name: "Neha K.", rating: 5, title: "So gentle", comment: "No irritation at all on my son's skin. The muslin is beautifully breathable.", approved: true, verified: true },
  ];
  for (const r of reviewSeeds) {
    const product = createdProducts[r.product];
    if (!product) continue;
    await prisma.review.create({
      data: {
        productId: product.id,
        authorName: r.name,
        rating: r.rating,
        title: r.title,
        comment: r.comment,
        isApproved: r.approved,
        isVerified: r.verified,
        createdAt: new Date(Date.now() - r.product * 86400000 * 3),
      },
    });
  }

  console.log("Creating coupons…");
  await prisma.coupon.createMany({
    data: [
      {
        code: "WELCOME10",
        description: "10% off your first order",
        type: CouponType.PERCENTAGE,
        value: 10,
        minOrder: 999,
        maxUses: 5000,
        firstOrderOnly: true,
        isActive: true,
        expiresAt: new Date("2027-03-31T23:59:59+05:30"),
      },
      {
        code: "FREESHIP",
        description: "Free shipping on orders over ₹1,499",
        type: CouponType.FREE_SHIPPING,
        value: 0,
        minOrder: 1499,
        maxUses: 10000,
        isActive: true,
        expiresAt: new Date("2027-03-31T23:59:59+05:30"),
      },
      {
        code: "LUXE500",
        description: "₹500 off orders over ₹2,999",
        type: CouponType.FIXED,
        value: 500,
        minOrder: 2999,
        maxUses: 200,
        isActive: true,
        expiresAt: new Date("2026-12-31T23:59:59+05:30"),
      },
    ],
  });

  console.log("Creating content…");
  await prisma.banner.createMany({
    data: [
      {
        key: "sale",
        eyebrow: "The little luxuries sale",
        headline: "Limited pieces, softly reduced.",
        subheadline: "Small-batch favourites at gentle prices, while they last.",
        ctaLabel: "Shop the sale",
        ctaHref: "/collections/special-offers",
        image: "/images/banners/hero-2.jpg",
        bgColor: "#FDE8E8",
        sortOrder: 1,
      },
      {
        key: "welcome10",
        eyebrow: "A little welcome",
        headline: "10% off your first order.",
        subheadline: "Use WELCOME10 on orders over ₹999.",
        ctaLabel: "Shop new arrivals",
        ctaHref: "/shop",
        image: "/images/banners/hero-3.jpg",
        bgColor: "#F5EDE0",
        sortOrder: 2,
      },
      {
        key: "for-her",
        eyebrow: "For her",
        headline: "Soft silhouettes, little celebrations.",
        subheadline: "Dresses, rompers and bows in gentle, considered colours.",
        ctaLabel: "Shop baby girl",
        ctaHref: "/collections/baby-girl",
        image: "/images/banners/editorial-girl.jpg",
        bgColor: "#FDE8E8",
        sortOrder: 3,
      },
      {
        key: "for-him",
        eyebrow: "For him",
        headline: "Easy layers for every little adventure.",
        subheadline: "Denims, waffle knits and dungarees made for play.",
        ctaLabel: "Shop baby boy",
        ctaHref: "/collections/baby-boy",
        image: "/images/banners/editorial-boy.jpg",
        bgColor: "#E5EDF5",
        sortOrder: 4,
      },
      {
        key: "story",
        eyebrow: "Our story",
        headline: "Made slowly, loved for years.",
        subheadline: "Every piece begins with the fabric.",
        ctaLabel: "Read our story",
        ctaHref: "/our-story",
        image: "/images/banners/story.jpg",
        bgColor: "#FFF8F0",
        sortOrder: 5,
      },
    ],
  });

  const sectionSeeds = [
    { type: HomepageSectionType.HERO, title: "A little softness, for the very first days.", subtitle: "Premium baby essentials, thoughtfully made in small batches in Chennai.", config: { ctaLabel: "Shop newborn essentials", ctaHref: "/collections/new-born-essentials", secondaryLabel: "Explore the collection", secondaryHref: "/shop" } },
    { type: HomepageSectionType.SALE_BANNER, title: "The little luxuries sale", subtitle: "Limited pieces, softly reduced.", config: { ctaLabel: "Shop the sale", ctaHref: "/collections/special-offers" } },
    { type: HomepageSectionType.NEWBORN_ESSENTIALS, title: "Newborn essentials", subtitle: "The first tiny days, softly considered.", config: { ctaLabel: "Shop newborn", ctaHref: "/collections/new-born-essentials" } },
    { type: HomepageSectionType.TRUST_BADGES, title: "The Babycon promise", config: { items: [{ title: "Free shipping", text: "On all orders over ₹1,499, across India." }, { title: "Gentle by design", text: "Skin-friendly fabrics, consciously chosen." }, { title: "Easy 7-day returns", text: "A no-fuss exchange or refund window." }, { title: "Made in India", text: "Small-batch, made with care in Chennai." }] } },
    { type: HomepageSectionType.SHOP_BY_CHAPTER, title: "Shop by chapter", subtitle: "Soft, considered pieces for every chapter of their story.", config: { chapters: collections.map((c) => ({ name: c.name, slug: c.slug, eyebrow: c.eyebrow, image: c.image })) } },
    { type: HomepageSectionType.BESTSELLERS, title: "Loved by parents", subtitle: "The pieces that keep coming back to the nursery.", config: { ctaLabel: "Shop all", ctaHref: "/shop" } },
    { type: HomepageSectionType.SPLIT_BANNERS, title: "For her / For him", config: { items: [{ name: "For her", slug: "baby-girl", image: "/images/banners/editorial-girl.jpg" }, { name: "For him", slug: "baby-boy", image: "/images/banners/editorial-boy.jpg" }] } },
    { type: HomepageSectionType.OFFER_BANNER, title: "A little welcome", subtitle: "Enjoy 10% off your first order with code WELCOME10. Valid on orders over ₹999.", config: { code: "WELCOME10", ctaLabel: "Shop the collection", ctaHref: "/shop" } },
    { type: HomepageSectionType.STORY, title: "Made slowly, loved for years.", subtitle: "Small-batch essentials, made to be kept.", config: { values: [{ title: "Fabric first", text: "Every piece begins with the fabric. Breathable muslin, gentle cottons and yarns that soften with every wash." }, { title: "Small batches", text: "We produce in considered quantities, checking each piece by hand. Less waste, better finishes." }, { title: "Made to be kept", text: "Simple, timeless silhouettes designed to be passed from sibling to sibling, then folded away." }] } },
    { type: HomepageSectionType.TESTIMONIALS, title: "Notes from the nursery", subtitle: "4.9 / 5 from 1,200+ happy parents across India." },
    { type: HomepageSectionType.INSTAGRAM, title: "Tag us @babycon", subtitle: "Tag us in your everyday magic. We love seeing our pieces out in the wild.", config: { handle: "@babycon" } },
    { type: HomepageSectionType.FAQ, title: "A few things parents ask", subtitle: "Sizing, fabric, shipping or a gift — here are the things parents ask us most." },
    { type: HomepageSectionType.NEWSLETTER, title: "Little letters", subtitle: "Soft launches, tiny stories, first dibs." },
  ];
  for (const [i, s] of sectionSeeds.entries()) {
    await prisma.homepageSection.create({
      data: { ...s, isVisible: true, sortOrder: i + 1 },
    });
  }

  await prisma.testimonial.createMany({
    data: [
      {
        quote: "The muslin is even softer than it looks in the photos. My daughter has worn her kimono romper on repeat and it still feels brand new after every wash.",
        authorName: "Ananya R.",
        location: "Chennai",
        productName: "Kimono muslin romper",
        rating: 5,
        sortOrder: 1,
      },
      {
        quote: "Everything feels considered — the finishing, the packaging, the little note. I bought the newborn combo for my sister and ended up ordering a second for myself.",
        authorName: "Meera & Kabir",
        location: "Bengaluru",
        productName: "Newborn comfort combo",
        rating: 5,
        sortOrder: 2,
      },
      {
        quote: "No irritation at all on my son's skin, and the muslin has only got softer with every wash. This is the kind of piece we will keep long after he outgrows it.",
        authorName: "Divya S.",
        location: "Chennai",
        productName: "Muslin swaddle",
        rating: 5,
        sortOrder: 3,
      },
    ],
  });

  await prisma.faq.createMany({
    data: [
      { question: "What fabrics do you use?", answer: "We work primarily with premium muslin cotton, combed cotton, ribbed knits and soft waffle fabrics. Every fabric is chosen for breathability, softness and durability, and tested against delicate newborn skin.", category: "Product & fabric", sortOrder: 1 },
      { question: "How do I choose the right size?", answer: "Our size guide is based on age and average measurements. For newborns, we recommend sizing up if you are unsure — a slightly roomy fit is comfortable and gives little ones room to grow. Each product page lists the available sizes.", category: "Product & fabric", sortOrder: 2 },
      { question: "When will my order arrive?", answer: "Orders are dispatched within 24–48 hours. Metro cities typically receive orders in 2–4 working days, and the rest of India in 4–7 working days. You will receive tracking details by email and SMS once your order ships.", category: "Orders & delivery", sortOrder: 3 },
      { question: "What is your return policy?", answer: "Unused items with original tags and packaging can be returned within 7 days of delivery. For hygiene reasons, opened blankets, towels and innerwear cannot be returned unless faulty. See our Returns & Refunds policy for the full details.", category: "Payment & returns", sortOrder: 4 },
      { question: "Is cash on delivery available?", answer: "Yes, cash on delivery is available across most pincodes for orders up to ₹5,000. A nominal COD fee of ₹49 applies. You can also pay online through our secure demo checkout.", category: "Payment & returns", sortOrder: 5 },
    ],
  });

  console.log("Creating settings, shipping & email templates…");
  const settings: { key: string; value: unknown }[] = [
    { key: "store.name", value: "Babycon" },
    { key: "store.tagline", value: "Premium baby essentials, thoughtfully made in small batches." },
    { key: "store.email", value: "hello@babycon.in" },
    { key: "store.supportEmail", value: "care@babycon.in" },
    { key: "store.phone", value: "+91 98765 43210" },
    { key: "store.address", value: "No. 12, Kutchery Road, Mylapore, Chennai 600 004, Tamil Nadu" },
    { key: "store.gstin", value: "33ABCFB1234C1ZQ" },
    { key: "store.currency", value: "INR" },
    { key: "store.timezone", value: "Asia/Kolkata" },
    { key: "store.logo", value: "/icon.svg" },
    { key: "announcement.messages", value: ["Free shipping over ₹1,499", "WELCOME10 for 10% off", "Thoughtfully made in small batches, in India"] },
    { key: "shipping.freeThreshold", value: 1499 },
    { key: "shipping.flatRate", value: 79 },
    { key: "shipping.codFee", value: 49 },
    { key: "shipping.codMaxOrder", value: 5000 },
    { key: "tax.gstPercent", value: 5 },
    { key: "social.instagram", value: "https://instagram.com" },
    { key: "social.facebook", value: "https://facebook.com" },
    { key: "payments.razorpayEnabled", value: true },
    { key: "payments.codEnabled", value: true },
    { key: "homepage.heroImage", value: "/images/banners/hero-1.jpg" },
    { key: "homepage.storyImage", value: "/images/banners/story.jpg" },
  ];
  await prisma.siteSetting.createMany({
    data: settings.map((s) => ({ key: s.key, value: s.value as never })),
  });

  await prisma.shippingZone.createMany({
    data: [
      { name: "Tamil Nadu", pincodes: ["600", "601", "602", "603", "604", "605", "606", "607", "608", "609", "610", "611", "612", "613", "614", "615", "616", "617", "618", "619", "620", "621", "622", "623", "624", "625", "626", "627", "628", "629", "630", "631", "632", "633", "634", "635", "636", "637", "638", "639", "640", "641", "642", "643", "644", "645", "646", "647", "648", "649"], rate: 49, freeShippingThreshold: 1499, estimatedDays: "2–4 working days" },
      { name: "Metro cities", pincodes: ["110", "400", "560", "682", "700", "500", "411", "380"], rate: 79, freeShippingThreshold: 1499, estimatedDays: "2–4 working days" },
      { name: "Rest of India", pincodes: [], rate: 99, freeShippingThreshold: 1499, estimatedDays: "4–7 working days" },
    ],
  });

  await prisma.emailTemplate.createMany({
    data: [
      { key: "order_confirmation", name: "Order confirmation", subject: "Your Babycon order {{orderNumber}} is confirmed", body: "<p>Hello {{name}},</p><p>Thank you for your order. We are preparing your pieces with care.</p><p>Order: {{orderNumber}}<br/>Total: {{total}}</p><p>With love,<br/>Babycon</p>" },
      { key: "shipping_update", name: "Shipping update", subject: "Your Babycon order is on its way", body: "<p>Hello {{name}},</p><p>Your order {{orderNumber}} has left our studio. Track it with {{trackingNumber}}.</p><p>With love,<br/>Babycon</p>" },
      { key: "welcome", name: "Newsletter welcome", subject: "A little softness for your inbox", body: "<p>Hello,</p><p>Thank you for joining the Babycon family. Here is 10% off your first order: <strong>WELCOME10</strong>.</p><p>With love,<br/>Babycon</p>" },
    ],
  });

  console.log("Creating sample orders…");
  const orderStatuses: { status: OrderStatus; payment: PaymentStatus; method: PaymentMethod }[] = [
    { status: OrderStatus.DELIVERED, payment: PaymentStatus.PAID, method: PaymentMethod.RAZORPAY },
    { status: OrderStatus.SHIPPED, payment: PaymentStatus.PAID, method: PaymentMethod.RAZORPAY },
    { status: OrderStatus.PROCESSING, payment: PaymentStatus.PAID, method: PaymentMethod.RAZORPAY },
    { status: OrderStatus.CONFIRMED, payment: PaymentStatus.PENDING, method: PaymentMethod.COD },
    { status: OrderStatus.DELIVERED, payment: PaymentStatus.PAID, method: PaymentMethod.COD },
    { status: OrderStatus.PENDING, payment: PaymentStatus.PENDING, method: PaymentMethod.RAZORPAY },
    { status: OrderStatus.CANCELLED, payment: PaymentStatus.REFUNDED, method: PaymentMethod.RAZORPAY },
    { status: OrderStatus.DELIVERED, payment: PaymentStatus.PAID, method: PaymentMethod.RAZORPAY },
    { status: OrderStatus.SHIPPED, payment: PaymentStatus.PAID, method: PaymentMethod.COD },
    { status: OrderStatus.DELIVERED, payment: PaymentStatus.PAID, method: PaymentMethod.RAZORPAY },
  ];

  for (let i = 0; i < orderStatuses.length; i++) {
    const customer = customers[i % customers.length];
    const state = orderStatuses[i];
    const productA = createdProducts[(i * 7 + 1) % createdProducts.length];
    const productB = createdProducts[(i * 13 + 4) % createdProducts.length];
    const qtyA = 1 + (i % 2);
    const qtyB = 1;
    const priceA = Number(productA.price);
    const priceB = Number(productB.price);
    const subtotal = inr(priceA * qtyA + priceB * qtyB);
    const shipping = subtotal >= 1499 ? 0 : 79;
    const discount = i === 0 ? 100 : 0;
    const tax = inr((subtotal - discount) * 0.05);
    const total = inr(subtotal + shipping + tax - discount);
    const createdAt = new Date(Date.now() - i * 3 * 86400000 - 3600000);

    const address = await prisma.address.findFirst({ where: { userId: customer.id } });
    const shippingAddress = address
      ? {
          fullName: address.fullName,
          line1: address.line1,
          line2: address.line2,
          city: address.city,
          state: address.state,
          pincode: address.pincode,
          phone: address.phone,
        }
      : { fullName: customer.name, line1: "12 Kutchery Road", city: "Chennai", state: "Tamil Nadu", pincode: "600004", phone: customer.phone };

    const hasShipped =
      state.status === OrderStatus.SHIPPED || state.status === OrderStatus.DELIVERED;

    const order = await prisma.order.create({
      data: {
        orderNumber: `BC-2026-${1001 + i}`,
        userId: customer.id,
        email: customer.email,
        phone: customer.phone ?? "+91 98400 00000",
        status: state.status,
        paymentStatus: state.payment,
        paymentMethod: state.method,
        razorpayOrderId: state.method === PaymentMethod.RAZORPAY ? `order_test_${1001 + i}` : null,
        razorpayPaymentId: state.payment === PaymentStatus.PAID ? `pay_test_${1001 + i}` : null,
        subtotal,
        shipping,
        tax,
        discount,
        total,
        couponCode: discount ? "WELCOME10" : null,
        shippingAddress: shippingAddress as never,
        createdAt,
        updatedAt: createdAt,
        shippedAt: hasShipped ? new Date(createdAt.getTime() + 86400000) : null,
        deliveredAt: state.status === OrderStatus.DELIVERED ? new Date(createdAt.getTime() + 3 * 86400000) : null,
        cancelledAt: state.status === OrderStatus.CANCELLED ? new Date(createdAt.getTime() + 86400000) : null,
        trackingNumber: hasShipped ? `BLR${202600 + i}IN` : null,
        carrier: hasShipped ? "Delhivery" : null,
        items: {
          create: [
            { productId: productA.id, name: productA.name, sku: productA.sku, image: productA.images?.[0]?.url ?? null, quantity: qtyA, price: priceA, size: productA.sizes[0] ?? null, color: productA.colors[0] ?? null },
            { productId: productB.id, name: productB.name, sku: productB.sku, image: productB.images?.[0]?.url ?? null, quantity: qtyB, price: priceB, size: productB.sizes[0] ?? null, color: productB.colors[0] ?? null },
          ],
        },
        events: {
          create: [
            { status: OrderStatus.PENDING, message: "Order placed", createdAt },
            ...(state.payment === PaymentStatus.PAID ? [{ status: OrderStatus.CONFIRMED, message: "Payment confirmed", createdAt: new Date(createdAt.getTime() + 300000) }] : []),
            ...(state.status === OrderStatus.SHIPPED || state.status === OrderStatus.DELIVERED ? [{ status: OrderStatus.SHIPPED, message: "Handed to Delhivery", createdAt: new Date(createdAt.getTime() + 86400000) }] : []),
            ...(state.status === OrderStatus.DELIVERED ? [{ status: OrderStatus.DELIVERED, message: "Delivered", createdAt: new Date(createdAt.getTime() + 3 * 86400000) }] : []),
            ...(state.status === OrderStatus.CANCELLED ? [{ status: OrderStatus.CANCELLED, message: "Cancelled and refunded", createdAt: new Date(createdAt.getTime() + 86400000) }] : []),
          ],
        },
      },
    });

    if (discount) {
      const coupon = await prisma.coupon.findFirst({ where: { code: "WELCOME10" } });
      if (coupon) {
        await prisma.couponRedemption.create({
          data: { couponId: coupon.id, orderId: order.id, userId: customer.id, email: customer.email, discount },
        });
        await prisma.coupon.update({ where: { id: coupon.id }, data: { usedCount: { increment: 1 } } });
      }
    }
  }

  console.log("Creating inventory logs, enquiries & subscribers…");
  for (let i = 0; i < 6; i++) {
    const product = createdProducts[i];
    await prisma.inventoryLog.create({
      data: {
        productId: product.id,
        change: 12,
        stockAfter: product.stock,
        reason: InventoryReason.RESTOCK,
        note: "Initial small-batch stock",
        userId: admin.id,
        createdAt: new Date(Date.now() - (6 - i) * 86400000),
      },
    });
  }

  await prisma.contactMessage.createMany({
    data: [
      { name: "Shruti Iyer", email: "shruti@example.com", phone: "+91 98400 77887", subject: "Gift wrapping for a newborn set", message: "Hi! I would like to add a handwritten note to the newborn combo. Is that possible before dispatch?", status: ContactStatus.NEW, createdAt: new Date(Date.now() - 86400000) },
      { name: "Arjun Mehta", email: "arjun@example.com", phone: "+91 98100 88998", subject: "Exchange size for muslin romper", message: "The 0-6M is a little small for my daughter. Can I exchange it for 6-12M?", status: ContactStatus.NEW, createdAt: new Date(Date.now() - 2 * 86400000) },
      { name: "Farah Khan", email: "farah@example.com", subject: "Bulk order for a baby shower", message: "Looking for 12 newborn combo sets for a baby shower in Hyderabad. Do you offer bulk pricing?", status: ContactStatus.READ, createdAt: new Date(Date.now() - 4 * 86400000) },
    ],
  });

  await prisma.newsletterSubscriber.createMany({
    data: [
      { email: "ananya.rao@example.com", source: "homepage" },
      { email: "meera.nair@example.com", source: "homepage" },
      { email: "priya.shah@example.com", source: "checkout" },
      { email: "rhea.mathew@example.com", source: "instagram" },
      { email: "neha.kapoor@example.com", source: "homepage" },
    ],
  });

  const counts = {
    users: await prisma.user.count(),
    products: await prisma.product.count(),
    categories: await prisma.category.count(),
    collections: await prisma.collection.count(),
    orders: await prisma.order.count(),
    reviews: await prisma.review.count(),
    faqs: await prisma.faq.count(),
  };

  console.log("\nSeed complete.");
  console.log(counts);
  console.log("\nAdmin login: admin@babycon.in / BabyconAdmin2026!");
  console.log("Manager:    manager@babycon.in / BabyconManager2026!");
  console.log("Viewer:     viewer@babycon.in / BabyconViewer2026!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
