import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  AtSign,
  BadgeCheck,
  Leaf,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Quote,
  Share2,
  ShieldCheck,
  Sparkles,
  Truck,
  Video,
} from "lucide-react";
import { api } from "../lib/api";
import type { ContactInfo, HomeData } from "../types";
import { ProductCard } from "../components/ProductCard";
import { assetUrl } from "../lib/assets";
import { loadCatalog, useCatalogVersion } from "../lib/catalog-store";

const fallbackImages = [
  "/images/collections/collection-size-0-6m.jpg",
  "/images/collections/collection-size-6-12m.jpg",
  "/images/collections/collection-baby-girl.jpg",
  "/images/collections/collection-baby-boy.jpg",
  "/images/collections/collection-accessories.jpg",
];

const defaultAgeImages = [
  "/images/ages/south-nb-3m.jpg",
  "/images/ages/south-3-6m.jpg",
  "/images/ages/south-6-12m.jpg",
  "/images/ages/south-1-2y.jpg",
  "/images/ages/south-2-3y.jpg",
];

const ageLabels = [
  { label: "NB – 3M", sub: "Newborn", href: "/collections/new-born-essentials" },
  { label: "3 – 6 M", sub: "Little rolls", href: "/shop?sort=newest" },
  { label: "6 – 12 M", sub: "Sitting up", href: "/shop?sort=newest" },
  { label: "1 – 2 Y", sub: "First steps", href: "/shop?sort=newest" },
  { label: "2 – 3 Y", sub: "Toddler days", href: "/shop?sort=newest" },
];

const highlights = [
  { icon: BadgeCheck, title: "Premium quality", text: "Muslin & gentle cottons" },
  { icon: Leaf, title: "Baby-safe fabrics", text: "Skin-friendly, breathable" },
  { icon: Truck, title: "Quick dispatch", text: "Within 24–48 hours" },
  { icon: ShieldCheck, title: "Easy returns", text: "7-day replacement" },
];

const defaultContact: ContactInfo = {
  email: "babycon.clothing@gmail.com",
  phone: "+91 95979 58497",
  address: "Erode, Tamil Nadu, India – 638311",
  whatsapp:
    "https://wa.me/919597958497?text=Hi%20Babycon%2C%20I%27d%20like%20to%20know%20more%20about%20your%20baby%20clothing.",
  instagram: "https://instagram.com",
  facebook: "https://facebook.com",
  youtube: "https://youtube.com",
};

function resolveContact(value?: Partial<ContactInfo> | null): ContactInfo {
  const text = (key: keyof ContactInfo, keepEmpty = false) => {
    const candidate = value?.[key];
    if (typeof candidate !== "string") return defaultContact[key];
    return candidate.trim() || keepEmpty ? candidate : defaultContact[key];
  };
  return {
    email: text("email"),
    phone: text("phone"),
    address: text("address"),
    whatsapp: text("whatsapp"),
    instagram: text("instagram", true),
    facebook: text("facebook", true),
    youtube: text("youtube", true),
  };
}

export function RemovedVideoShowcase({ videos }: { videos: ContactInfo }) {
  const [activeVideo, setActiveVideo] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const videoSources = [
    { label: "YouTube", url: videos.youtube, icon: Video },
    { label: "Instagram", url: videos.instagram, icon: AtSign },
    { label: "Facebook", url: videos.facebook, icon: Share2 },
  ].filter((v) => v.url && v.url.trim().length > 0 && v.url !== "https://youtube.com" && v.url !== "https://instagram.com" && v.url !== "https://facebook.com");

  function getEmbedUrl(url: string): string | null {
    try {
      const u = new URL(url);
      if (u.hostname.includes("youtube.com") || u.hostname === "youtu.be") {
        let videoId = "";
        if (u.hostname === "youtu.be") {
          videoId = u.pathname.slice(1);
        } else if (u.pathname.includes("/shorts/")) {
          videoId = u.pathname.split("/shorts/")[1]?.split("?")[0] ?? "";
        } else if (u.pathname.includes("/embed/")) {
          videoId = u.pathname.split("/embed/")[1]?.split("?")[0] ?? "";
        } else if (u.pathname.includes("/watch")) {
          videoId = u.searchParams.get("v") ?? "";
        }
        return videoId ? `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1` : null;
      }
      if (u.hostname.includes("instagram.com")) {
        return url.includes("/reel/") || url.includes("/p/") ? `${url}embed/` : null;
      }
      if (u.hostname.includes("facebook.com") || u.hostname.includes("fb.watch")) {
        return `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(url)}&show_text=0&autoplay=1`;
      }
      if (url.match(/\.(mp4|webm|ogg)(\?.*)?$/i)) {
        return url;
      }
      return null;
    } catch {
      return null;
    }
  }

  const embedSources = videoSources
    .map((v) => ({ ...v, embedUrl: getEmbedUrl(v.url) }))
    .filter((v) => v.embedUrl);

  if (embedSources.length === 0) return null;

  return (
    <div className="w-full sm:w-[420px]">
      <div className="relative aspect-video rounded-2xl overflow-hidden bg-navy/5 shadow-lg">
        {activeVideo ? (
          <>
            {activeVideo.match(/\.(mp4|webm|ogg)(\?.*)?$/i) ? (
              <video
                src={activeVideo}
                autoPlay
                muted
                loop
                playsInline
                className="size-full object-cover"
              />
            ) : (
              <iframe
                src={activeVideo}
                className="size-full border-0"
                allow="autoplay; encrypted-media; picture-in-picture"
                allowFullScreen
                title="Babycon video"
              />
            )}
            <button
              onClick={() => {
                setActiveVideo(null);
                setIsPlaying(false);
              }}
              className="absolute top-3 right-3 flex size-9 items-center justify-center rounded-full bg-black/50 text-white hover:bg-black/70 transition"
              aria-label="Close video"
            >
              <span className="size-5">✕</span>
            </button>
          </>
        ) : (
          <>
            <img
              src={assetUrl("/images/banners/hero-1.jpg")}
              alt="Video preview"
              className="size-full object-cover"
            />
            <div className="absolute inset-0 flex items-center justify-center bg-black/30">
              <button
                onClick={() => {
                  setActiveVideo(embedSources[0].embedUrl!);
                  setIsPlaying(true);
                }}
                className="flex size-16 items-center justify-center rounded-full bg-white/90 text-plum shadow-xl hover:bg-white transition"
                aria-label="Play video"
              >
                <span className="size-6 ml-1">▶</span>
              </button>
            </div>
          </>
        )}
      </div>

      {embedSources.length > 1 && (
        <div className="mt-4 flex gap-2 overflow-x-auto no-scrollbar pb-2">
          {embedSources.map((v, i) => (
            <button
              key={v.label}
              onClick={() => {
                setActiveVideo(v.embedUrl!);
                setIsPlaying(true);
              }}
              className={`shrink-0 flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition ${
                activeVideo === v.embedUrl
                  ? "bg-blush text-berry border border-berry/30"
                  : "bg-white/75 text-navy border border-line hover:border-rose/50"
              }`}
              aria-label={`Play ${v.label} video`}
            >
              <v.icon className="size-4" />
              <span className="hidden sm:inline">{v.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function getEmbedUrl(url: string | null | undefined): string | null {
  if (!url || !url.trim()) return null;
  try {
    const u = new URL(url.trim());
    if (u.hostname.includes("youtube.com") || u.hostname === "youtu.be") {
      let videoId = "";
      if (u.hostname === "youtu.be") {
        videoId = u.pathname.slice(1);
      } else if (u.pathname.includes("/shorts/")) {
        videoId = u.pathname.split("/shorts/")[1]?.split("?")[0] ?? "";
      } else if (u.pathname.includes("/embed/")) {
        videoId = u.pathname.split("/embed/")[1]?.split("?")[0] ?? "";
      } else if (u.pathname.includes("/watch")) {
        videoId = u.searchParams.get("v") ?? "";
      }
      return videoId ? `https://www.youtube.com/embed/${videoId}?autoplay=1&mute=1&loop=1&playlist=${videoId}&controls=0&modestbranding=1&rel=0` : null;
    }
    if (u.hostname.includes("instagram.com")) {
      return url.includes("/reel/") || url.includes("/p/") ? `${url}embed/` : null;
    }
    if (u.hostname.includes("facebook.com") || u.hostname.includes("fb.watch")) {
      return `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(url)}&show_text=0&autoplay=1&muted=1`;
    }
    if (url.match(/\.(mp4|webm|ogg)(\?.*)?$/i)) {
      return url;
    }
    return null;
  } catch {
    return null;
  }
}

function CollectionVideoCard({ collection }: { collection: { id: string; name: string; slug: string; eyebrow: string | null; image: string | null; videoUrl: string | null } }) {
  const [isHovering, setIsHovering] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [manuallyClosed, setManuallyClosed] = useState(false);
  const embedUrl = getEmbedUrl(collection.videoUrl);
  const isDirectVideo = collection.videoUrl?.match(/\.(mp4|webm|ogg)(\?.*)?$/i);

  return (
    <div
      className="group relative aspect-[3/4] shrink-0 w-40 sm:w-48 md:w-56 overflow-hidden rounded-2xl bg-blush shadow-sm transition duration-500 hover:-translate-y-1 hover:shadow-xl cursor-pointer"
      onMouseEnter={() => {
        setIsHovering(true);
        setManuallyClosed(false);
      }}
      onMouseLeave={() => {
        setIsHovering(false);
        setIsPlaying(false);
      }}
      onClick={() => {
        setIsPlaying(true);
        setManuallyClosed(false);
      }}
    >
      {(isHovering || isPlaying) && !manuallyClosed && embedUrl ? (
        isDirectVideo ? (
          <video
            src={embedUrl}
            autoPlay
            muted
            loop
            playsInline
            className="absolute inset-0 size-full object-cover"
          />
        ) : (
          <iframe
            src={embedUrl}
            className="absolute inset-0 size-full border-0"
            allow="autoplay; encrypted-media; picture-in-picture"
            title={collection.name}
          />
        )
      ) : (
        collection.image ? (
          <img
            src={assetUrl(collection.image)}
            alt={collection.name}
            loading="lazy"
            className="size-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
        ) : null
      )}
      <span className="absolute inset-0 bg-gradient-to-t from-plum/80 via-plum/10 to-transparent" />
      <span className="absolute inset-x-0 bottom-0 p-4 text-white">
        <span className="text-[9px] uppercase tracking-[0.16em] text-white/70">{collection.eyebrow ?? "Collection"}</span>
        <span className="mt-0.5 block font-display text-xl">{collection.name}</span>
      </span>
      {collection.videoUrl && !isPlaying && (
        <span className="absolute right-2 top-2 flex size-8 items-center justify-center rounded-full bg-white/90 text-plum shadow-lg transition group-hover:opacity-100">
          <span className="text-sm ml-0.5">▶</span>
        </span>
      )}
      {isPlaying && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            setIsPlaying(false);
            setIsHovering(false);
            setManuallyClosed(true);
          }}
          className="absolute top-2 right-2 flex size-7 items-center justify-center rounded-full bg-black/50 text-white hover:bg-black/70 transition z-10"
          aria-label="Close video"
        >
          <span className="text-xs">✕</span>
        </button>
      )}
    </div>
  );
}

export function Home() {
  const [data, setData] = useState<HomeData | null>(null);
  const [heroVideo, setHeroVideo] = useState("/videos/hero.mp4");
  const [heroPoster, setHeroPoster] = useState("/images/banners/hero-1.jpg");
  const [ageImages, setAgeImages] = useState(defaultAgeImages);
  const [contact, setContact] = useState<ContactInfo>(defaultContact);
  const catalogVersion = useCatalogVersion();

  useEffect(() => {
    api<HomeData>("/api/home").then(setData).catch(() => undefined);
    api<ContactInfo>("/api/contact")
      .then((info) => setContact(resolveContact(info)))
      .catch(() => setContact(defaultContact));
    loadCatalog().then((catalog) => {
      setHeroVideo(catalog.heroVideo || "/videos/hero.mp4");
      setHeroPoster(catalog.heroPoster || "/images/banners/hero-1.jpg");
      setAgeImages(catalog.ageImages?.length ? catalog.ageImages : defaultAgeImages);
    });
  }, [catalogVersion]);

  const categories = data?.categories ?? [];
  const collections = data?.collections ?? [];
  const top = data?.topSelling ?? [];
  const banners = data?.banners ?? [];
  const ages = ageLabels.map((age, index) => ({
    ...age,
    image: ageImages[index] ?? defaultAgeImages[index],
  }));
  const heroArt = banners[2]?.image ?? collections[0]?.image ?? "/images/banners/editorial-girl.jpg";

  const contactCards: {
    label: string;
    hint: string;
    value: string;
    href: string;
    icon: typeof MessageCircle;
    external?: boolean;
  }[] = [
    {
      label: "WhatsApp",
      hint: "Start a chat",
      value: "Chat with us",
      href: contact.whatsapp,
      icon: MessageCircle,
      external: true,
    },
    {
      label: "Call",
      hint: "Talk to our team",
      value: contact.phone,
      href: `tel:${contact.phone.replace(/\s+/g, "")}`,
      icon: Phone,
    },
    {
      label: "Email",
      hint: "Drop us a note",
      value: contact.email,
      href: `mailto:${contact.email}`,
      icon: Mail,
    },
    {
      label: "Visit",
      hint: "Find our studio",
      value: contact.address,
      href: `https://maps.google.com/?q=${encodeURIComponent(contact.address)}`,
      icon: MapPin,
      external: true,
    },
  ];

  const socials = [
    { label: "Instagram", href: contact.instagram, icon: AtSign },
    { label: "Facebook", href: contact.facebook, icon: Share2 },
    { label: "YouTube", href: contact.youtube, icon: Video },
  ].filter((item) => item.href.trim().length > 0);

  return (
    <>
      {/* Age strip */}
      <section className="container-x pt-4">
        <div className="surface soft-panel overflow-hidden px-4 py-5 sm:px-7 sm:py-6">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <span className="section-kicker">Find their fit</span>
              <h2 className="mt-2 text-[22px] text-plum sm:text-[28px]">Shop by age</h2>
            </div>
            <Link to="/shop" className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.14em] text-plum hover:text-berry">
              All sizes <ArrowUpRight className="size-3.5" />
            </Link>
          </div>
          <div className="no-scrollbar flex gap-3 overflow-x-auto sm:justify-between sm:gap-4">
            {ages.map((age) => (
              <Link
                key={age.label}
                to={age.href}
                className="group flex w-[86px] shrink-0 flex-col items-center text-center sm:w-auto sm:flex-1"
              >
                <span className="relative block size-[72px] rounded-full p-[3px] transition duration-500 group-hover:scale-105 sm:size-[88px]">
                  <span className="absolute inset-0 rounded-full bg-[conic-gradient(from_210deg,#f2d9e3,#0677a1,#78244c,#f2d9e3)] opacity-80 transition group-hover:opacity-100" />
                  <img
                    src={assetUrl(age.image)}
                    alt={age.label}
                    loading="lazy"
                    className="relative size-full rounded-full border-[3px] border-white object-cover shadow-sm"
                  />
                </span>
                <span className="mt-2 text-[10px] font-bold uppercase tracking-[0.1em] text-plum sm:text-[11px]">{age.label}</span>
                <span className="text-[9px] text-mauve sm:text-[10px]">{age.sub}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Hero */}
      <section className="container-x pt-5">
        <div className="relative isolate overflow-hidden rounded-[2rem] bg-plum shadow-[0_40px_90px_-60px_rgba(46,24,34,0.9)]">
          <video
            className="absolute inset-0 size-full object-cover"
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            poster={assetUrl(heroPoster)}
          >
            <source src={assetUrl(heroVideo)} type="video/mp4" />
          </video>
          <div className="absolute inset-0 bg-[linear-gradient(105deg,rgba(45,25,38,0.88),rgba(45,25,38,0.42)_58%,rgba(45,25,38,0.12))]" />
          <div className="dot-grid absolute inset-0 opacity-30" />

          <div className="relative grid min-h-[520px] lg:min-h-[620px] lg:grid-cols-[1.15fr_0.85fr]">
            <div className="flex flex-col justify-end p-6 sm:justify-center sm:p-10 lg:p-14">
              <span className="inline-flex w-fit items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-white backdrop-blur">
                <Sparkles className="size-3.5 text-rose" /> Gentle beginnings
              </span>
              <h1 className="mt-5 max-w-xl text-[42px] leading-[1.02] text-white sm:text-[60px] lg:text-[70px]">
                Softness for the <span className="italic text-rose">very first days.</span>
              </h1>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-white/80 sm:text-base">
                Premium muslin, gentle cottons and heirloom-quality pieces, thoughtfully made in small
                batches for your little one.
              </p>
              <div className="mt-7 flex flex-col gap-2.5 sm:flex-row">
                <Link to="/shop" className="btn btn-cerulean">
                  Shop the collection <ArrowRight className="size-4" />
                </Link>
                <Link to="/collections/new-born-essentials" className="btn border border-white/30 bg-white/10 text-white backdrop-blur hover:bg-white/20">
                  Newborn hospital kits
                </Link>
              </div>
            </div>

            <div className="relative hidden lg:block">
              <div className="float-slow absolute right-10 top-16 w-[300px] overflow-hidden rounded-[1.75rem] border-[6px] border-white/20 shadow-2xl">
                <img src={assetUrl(heroArt)} alt="Babycon editorial" className="aspect-[3/4] w-full object-cover" />
              </div>
              <div className="absolute bottom-16 left-4 z-10 flex items-center gap-3 rounded-2xl border border-white/70 bg-white px-4 py-3 text-plum shadow-2xl">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-blush text-berry">
                  <BadgeCheck className="size-5" />
                </span>
                <span>
                  <span className="block text-[10px] font-bold uppercase tracking-[0.14em] text-berry">Made with care</span>
                  <span className="text-xs font-semibold text-plum">Skin-first fabrics</span>
                </span>
              </div>
            </div>
          </div>

          <div className="relative flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/15 bg-plum/40 px-6 py-3 text-[11px] font-medium text-white/75 backdrop-blur sm:px-10">
            <span>Loved by 20,000+ parents</span>
            <span>Free shipping over ₹1999</span>
            <span>Dispatched in 24–48 hours</span>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="container-x py-12">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <span className="section-kicker">Explore by category</span>
            <h2 className="mt-2 text-[32px] text-plum sm:text-[40px]">Little things, big love</h2>
          </div>
          <Link to="/shop" className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-[0.14em] text-plum hover:text-berry">
            View all <ArrowRight className="size-3.5" />
          </Link>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
          {categories.slice(0, 8).map((category, index) => (
            <Link
              key={category.id}
              to={`/shop?category=${category.slug}`}
              className="group relative aspect-square overflow-hidden rounded-2xl bg-blush shadow-sm transition duration-500 hover:-translate-y-1 hover:shadow-xl"
            >
              <img
                src={assetUrl(category.image ?? fallbackImages[index % fallbackImages.length])}
                alt={category.name}
                loading="lazy"
                className="size-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
              <span className="absolute inset-0 bg-gradient-to-t from-plum/85 via-plum/15 to-transparent" />
              <span className="absolute inset-x-0 bottom-0 p-3 text-center text-[11px] font-semibold leading-tight text-white sm:text-xs">
                {category.name}
              </span>
              <span className="absolute right-2 top-2 flex size-7 translate-y-1 items-center justify-center rounded-full bg-white/90 text-plum opacity-0 transition group-hover:translate-y-0 group-hover:opacity-100">
                <ArrowUpRight className="size-3.5" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Editorial banners */}
      {banners.length ? (
        <section className="container-x pb-10">
          <div className="flex items-end justify-between gap-4">
            <div>
              <span className="section-kicker">The Babycon edit</span>
              <h2 className="mt-2 text-[30px] text-plum sm:text-[38px]">Stories worth keeping</h2>
            </div>
          </div>
          <div className="mt-6 grid gap-3 md:grid-cols-3">
            {banners.slice(0, 3).map((banner, index) => (
              <Link
                key={banner.key}
                to={banner.ctaHref || "/shop"}
                className={`group relative overflow-hidden rounded-2xl bg-plum ${index === 0 ? "aspect-[4/3] md:aspect-auto md:min-h-[360px]" : "aspect-[16/10]"}`}
              >
                {banner.image ? (
                  <img
                    src={assetUrl(banner.image)}
                    alt={banner.eyebrow || banner.headline || "Babycon story"}
                    loading="lazy"
                    className="absolute inset-0 size-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                ) : null}
                <span className="absolute inset-0 bg-gradient-to-t from-plum/90 via-plum/25 to-transparent" />
                <span className="absolute inset-x-0 bottom-0 p-5 text-white sm:p-6">
                  <span className="text-[9px] font-bold uppercase tracking-[0.18em] text-rose">
                    {banner.eyebrow || "Collection"}
                  </span>
                  <span className="mt-1.5 block max-w-sm font-display text-xl leading-tight sm:text-2xl">
                    {banner.headline}
                  </span>
                  <span className="mt-3 inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-white/85">
                    {banner.ctaLabel || "Explore"} <ArrowRight className="size-3.5 transition group-hover:translate-x-1" />
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {/* Combo offer */}
      <section className="container-x">
        <div className="surface soft-panel relative overflow-hidden px-6 py-8 sm:px-10 sm:py-10">
          <div className="absolute -right-14 -top-16 size-56 rounded-full border-[28px] border-white/30" />
          <div className="absolute -bottom-20 left-1/3 size-40 rounded-full bg-rose/40 blur-3xl" />
          <div className="relative flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <span className="section-kicker">Combo offers</span>
              <h2 className="mt-3 max-w-lg text-[28px] text-plum sm:text-[36px]">
                Newborn hospital kits, ready to go home.
              </h2>
              <p className="mt-2 max-w-md text-sm text-mauve">
                Everything you need for the first tiny days, bundled with love and a little saving.
              </p>
            </div>
            <Link to="/collections/new-born-essentials" className="btn btn-primary shrink-0">
              Shop kits <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Highlights */}
      <section className="container-x py-10">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {highlights.map((item, index) => (
            <div key={item.title} className="surface flex items-center gap-3 p-4">
              <span className={`flex size-11 shrink-0 items-center justify-center rounded-2xl ${index % 2 ? "bg-sand text-cerulean" : "bg-blush text-berry"}`}>
                <item.icon className="size-5" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-[12px] font-bold text-plum">{item.title}</p>
                <p className="truncate text-[11px] text-mauve">{item.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Top selling */}
      <section className="bg-blush/60 py-12">
        <div className="container-x">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="section-kicker">Most loved</span>
              <h2 className="mt-2 text-[32px] text-plum sm:text-[40px]">Top selling</h2>
            </div>
            <Link to="/shop" className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-plum hover:text-berry">
              Shop all <ArrowRight className="size-3.5" />
            </Link>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 lg:grid-cols-6">
            {top.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* Milestones */}
      <section className="container-x py-12">
        <div className="dot-grid relative overflow-hidden rounded-[2rem] bg-navy px-6 py-10 text-center text-white sm:px-10">
          <div className="absolute left-1/2 top-0 size-64 -translate-x-1/2 rounded-full bg-cerulean/20 blur-3xl" />
          <div className="relative">
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-rose">Our little milestones</span>
            <h2 className="mt-2 text-[26px] text-white sm:text-[34px]">Trusted by parents, everywhere</h2>
            <div className="mx-auto mt-7 grid max-w-2xl grid-cols-3 gap-4">
              {[
                { value: "20K+", label: "Happy customers" },
                { value: "6+", label: "Years of care" },
                { value: "12+", label: "Countries reached" },
              ].map((stat) => (
                <div key={stat.label}>
                  <p className="font-display text-3xl text-rose sm:text-4xl">{stat.value}</p>
                  <p className="mt-1 text-[10px] uppercase tracking-[0.14em] text-white/60">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Collections */}
      <section className="container-x pb-12">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="section-kicker">Shop by moment</span>
            <h2 className="mt-2 text-[32px] text-plum sm:text-[40px]">For every little first</h2>
          </div>
          <Link to="/shop" className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-[0.14em] text-plum hover:text-berry">
            View all <ArrowRight className="size-3.5" />
          </Link>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {collections.slice(0, 4).map((collection) => (
            <Link key={collection.id} to={`/collections/${collection.slug}`} className="group relative aspect-[3/4] overflow-hidden rounded-2xl bg-blush shadow-sm transition duration-500 hover:-translate-y-1 hover:shadow-xl">
              {collection.image ? (
                <img src={assetUrl(collection.image)} alt={collection.name} loading="lazy" className="size-full object-cover transition-transform duration-700 group-hover:scale-105" />
              ) : null}
              <span className="absolute inset-0 bg-gradient-to-t from-plum/80 via-plum/10 to-transparent" />
              <span className="absolute inset-x-0 bottom-0 p-4 text-white">
                <span className="text-[9px] uppercase tracking-[0.16em] text-white/70">{collection.eyebrow ?? "Collection"}</span>
                <span className="mt-0.5 block font-display text-xl">{collection.name}</span>
                <span className="mt-2 inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.12em] text-white/80">
                  Explore <ArrowUpRight className="size-3.5 transition group-hover:translate-x-0.5" />
                </span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Our Explorer - inline video cards */}
      <section className="container-x pb-12">
        <div className="mb-4">
          <span className="section-kicker">Our explorer</span>
          <h2 className="mt-2 text-[32px] text-plum sm:text-[40px]">Discover in motion</h2>
        </div>
        <div className="no-scrollbar flex gap-3 overflow-x-auto pb-4 sm:gap-4">
          {collections.map((collection) => (
            <CollectionVideoCard key={collection.id} collection={collection} />
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section className="container-x pb-12">
        <div className="text-center">
          <span className="section-kicker">Kind words</span>
          <h2 className="mt-2 text-[32px] text-plum sm:text-[40px]">Loved by parents</h2>
        </div>
        <div className="mt-6 grid gap-3 md:grid-cols-3">
          {(data?.testimonials ?? []).slice(0, 3).map((testimonial) => (
            <figure key={testimonial.id} className="surface relative overflow-hidden p-6">
              <Quote className="absolute right-5 top-5 size-8 text-rose" />
              <blockquote className="relative mt-3 font-display text-lg leading-snug text-plum">
                “{testimonial.quote}”
              </blockquote>
              <figcaption className="mt-5 flex items-center gap-3">
                <span className="flex size-9 items-center justify-center rounded-full bg-blush text-xs font-bold text-berry">
                  {testimonial.authorName.slice(0, 1)}
                </span>
                <span>
                  <span className="block text-[11px] font-bold uppercase tracking-[0.12em] text-navy">{testimonial.authorName}</span>
                  <span className="block text-[10px] text-mauve">{testimonial.location ?? "Erode"}</span>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="container-x py-12">
        <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <span className="section-kicker">Good to know</span>
            <h2 className="mt-2 text-[30px] text-plum">Questions, answered.</h2>
            <p className="mt-2 max-w-sm text-sm text-mauve">
              Fabric, fit, delivery and returns — the little things, made simple.
            </p>
          </div>
          <div className="surface divide-y divide-line px-5">
            {(data?.faqs ?? []).slice(0, 5).map((faq) => (
              <details key={faq.id} className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-navy">
                  {faq.question}
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-blush text-sm text-berry transition group-open:rotate-45">+</span>
                </summary>
                <p className="mt-2 text-[13px] leading-relaxed text-mauve">{faq.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="container-x pb-12 pt-2 scroll-mt-6">
        <div className="surface soft-panel relative overflow-hidden px-5 py-9 sm:px-9 sm:py-12">
          <div className="absolute -right-16 -top-16 size-56 rounded-full border-[28px] border-white/30" />
          <div className="absolute -bottom-24 left-1/3 size-48 rounded-full bg-rose/30 blur-3xl" />
          <div className="relative">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <span className="section-kicker">Get in touch</span>
                <h2 className="mt-2 text-[30px] text-plum sm:text-[38px]">We&apos;re here for you.</h2>
                <p className="mt-2 max-w-md text-sm leading-relaxed text-mauve">
                  Questions about fit, fabrics or an order? Drop us a line and we&apos;ll get back to you soon.
                </p>
              </div>
              <span className="rounded-full border border-line bg-white/70 px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-berry">
                Mon – Sat · Erode
              </span>
            </div>

            <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {contactCards.map(({ label, hint, value, href, icon: Icon, external }) => (
                <a
                  key={label}
                  href={href}
                  {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
                  className="group flex min-w-0 flex-col gap-4 rounded-2xl border border-line bg-white/75 p-5 transition hover:-translate-y-0.5 hover:border-rose/50 hover:shadow-md"
                >
                  <span className="flex size-11 items-center justify-center rounded-2xl bg-blush text-berry">
                    <Icon className="size-5" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[10px] font-bold uppercase tracking-[0.16em] text-rose">{label}</span>
                    <span className="mt-1 block break-words font-display text-[17px] leading-snug text-plum">{value}</span>
                    <span className="mt-2 flex items-center gap-1 text-[11px] font-semibold text-mauve group-hover:text-berry">
                      {hint} <ArrowUpRight className="size-3.5 transition group-hover:translate-x-0.5" />
                    </span>
                  </span>
                </a>
              ))}
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-2 border-t border-line pt-5">
              <span className="mr-1 text-[10px] font-bold uppercase tracking-[0.16em] text-mauve">Follow along</span>
              {socials.map(({ label, href, icon: Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-line bg-white/75 px-3.5 py-2 text-xs font-semibold text-plum transition hover:border-rose/50 hover:text-berry"
                >
                  <Icon className="size-4" /> {label}
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      {data === null && (
        <div className="container-x pb-10 text-center text-sm text-mauve">Loading the soft things…</div>
      )}
    </>
  );
}
