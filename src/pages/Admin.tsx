import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowUpRight,
  AtSign,
  Check,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  FileVideo,
  FolderTree,
  HelpCircle,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  LockKeyhole,
  LogOut,
  Mail,
  Menu,
  MessageCircle,
  MessageSquare,
  Package,
  Pencil,
  Phone,
  Plus,
  RotateCcw,
  Save,
  Search,
  Share2,
  ShieldCheck,
  Star,
  ShoppingBag,
  Trash2,
  Upload,
  Users,
  Video,
  X,
} from "lucide-react";
import { assetUrl } from "../lib/assets";
import { ADMIN_CREDENTIALS, authClient } from "../lib/auth-client";
import {
  defaultAgeGroups,
  defaultContact,
  listMedia,
  loadCatalog,
  newTrashItem,
  removeMedia,
  resetCatalog,
  saveCatalog,
  uploadMedia,
  type AgeGroup,
  type CatalogData,
  type CatalogProduct,
  type TrashItem,
  type TrashKind,
} from "../lib/catalog-store";
import type { Banner, Category, Collection, ContactInfo, Faq, Testimonial } from "../types";
import { Doodle } from "../components/Doodles";

type Section =
  | "dashboard"
  | "products"
  | "categories"
  | "collections"
  | "media"
  | "content"
  | "orders"
  | "settings"
  | "trash";

type MediaMeta = { id: string; name: string; type: string; size: number; createdAt: string };

const sections: { key: Section; label: string; icon: typeof LayoutDashboard }[] = [
  { key: "dashboard", label: "Overview", icon: LayoutDashboard },
  { key: "products", label: "Products", icon: Package },
  { key: "categories", label: "Categories", icon: FolderTree },
  { key: "collections", label: "Collections", icon: Layers },
  { key: "media", label: "Photos & videos", icon: ImageIcon },
  { key: "content", label: "Home page content", icon: MessageSquare },
  { key: "orders", label: "Orders & subscribers", icon: ShoppingBag },
  { key: "settings", label: "Store settings", icon: Save },
  { key: "trash", label: "Recently deleted", icon: Trash2 },
];

type TrashEntry = { kind: TrashKind; label: string; data: unknown };
type TrashHandler = (kind: TrashKind, label: string, data: unknown) => void;
type TrashManyHandler = (entries: TrashEntry[]) => void;

const contentTabs = [
  { key: "banners", label: "Banners", icon: ImageIcon },
  { key: "testimonials", label: "Reviews", icon: MessageSquare },
  { key: "faqs", label: "FAQs", icon: HelpCircle },
] as const;

type ContentTab = (typeof contentTabs)[number]["key"];

const clone = <T,>(value: T): T => JSON.parse(JSON.stringify(value)) as T;
const slugify = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || `item-${Date.now()}`;
const splitList = (value: string) =>
  value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
const formatBytes = (bytes: number) => `${(bytes / 1024).toFixed(0)} KB`;

const MAX_LOGIN_ATTEMPTS = 3;
const LOGIN_LOCK_MS = 5 * 60 * 1000;
const LOGIN_GUARD_KEY = "babycon.admin.login-guard";
const ADMIN_UNLOCK_KEY = "babycon.admin.unlocked";

type LoginGuard = { attempts: number; lockedUntil: number };

function readLoginGuard(): LoginGuard {
  try {
    const raw = localStorage.getItem(LOGIN_GUARD_KEY);
    if (!raw) return { attempts: 0, lockedUntil: 0 };
    const parsed = JSON.parse(raw) as Partial<LoginGuard>;
    return {
      attempts: Math.max(0, Number(parsed.attempts) || 0),
      lockedUntil: Math.max(0, Number(parsed.lockedUntil) || 0),
    };
  } catch {
    return { attempts: 0, lockedUntil: 0 };
  }
}

export function Admin() {
  const { data: session } = authClient.useSession();
  const user = session.user;
  const [unlocked, setUnlocked] = useState(() => {
    try {
      return sessionStorage.getItem(ADMIN_UNLOCK_KEY) === "1";
    } catch {
      return false;
    }
  });

  if (!user || user.role !== "admin" || !unlocked) {
    return (
      <AdminGate
        onUnlocked={() => {
          try {
            sessionStorage.setItem(ADMIN_UNLOCK_KEY, "1");
          } catch {
            // ignore storage restrictions
          }
          setUnlocked(true);
        }}
      />
    );
  }

  return <AdminConsole user={user} />;
}

function AdminGate({ onUnlocked }: { onUnlocked: () => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [guard, setGuard] = useState<LoginGuard>(() => readLoginGuard());
  const [now, setNow] = useState(() => Date.now());

  const locked = guard.lockedUntil > now;
  const remainingSeconds = Math.max(0, Math.ceil((guard.lockedUntil - now) / 1000));
  const remainingLabel = `${Math.floor(remainingSeconds / 60)}:${String(remainingSeconds % 60).padStart(2, "0")}`;
  const lockProgress = locked
    ? Math.min(100, Math.max(0, (remainingSeconds / (LOGIN_LOCK_MS / 1000)) * 100))
    : 0;
  const attemptsLeft = Math.max(0, MAX_LOGIN_ATTEMPTS - guard.attempts);

  useEffect(() => {
    if (!guard.lockedUntil) return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [guard.lockedUntil]);

  useEffect(() => {
    if (guard.lockedUntil && guard.lockedUntil <= now) {
      localStorage.removeItem(LOGIN_GUARD_KEY);
      setGuard({ attempts: 0, lockedUntil: 0 });
      setError("");
    }
  }, [guard.lockedUntil, now]);

  function saveGuard(next: LoginGuard) {
    setGuard(next);
    if (next.attempts === 0 && next.lockedUntil === 0) {
      localStorage.removeItem(LOGIN_GUARD_KEY);
    } else {
      localStorage.setItem(LOGIN_GUARD_KEY, JSON.stringify(next));
    }
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (busy || locked) return;

    setBusy(true);
    setError("");

    const normalized = email.trim().toLowerCase();
    const valid =
      normalized === ADMIN_CREDENTIALS.email && password === ADMIN_CREDENTIALS.password;

    if (!valid) {
      const attempts = guard.attempts + 1;
      if (attempts >= MAX_LOGIN_ATTEMPTS) {
        saveGuard({ attempts: MAX_LOGIN_ATTEMPTS, lockedUntil: Date.now() + LOGIN_LOCK_MS });
        setNow(Date.now());
        setError("");
      } else {
        saveGuard({ attempts, lockedUntil: 0 });
        const left = MAX_LOGIN_ATTEMPTS - attempts;
        setError(`Incorrect email or password. ${left} attempt${left === 1 ? "" : "s"} left.`);
      }
      setBusy(false);
      return;
    }

    const result = await authClient.signIn.email({ email: normalized, password });
    if (result.error) {
      setError(result.error.message ?? "Could not sign in.");
      setBusy(false);
      return;
    }

    saveGuard({ attempts: 0, lockedUntil: 0 });
    onUnlocked();
    setBusy(false);
  }

  return (
    <div className="min-h-screen bg-sand lg:grid lg:grid-cols-[1.05fr_1fr]">
      <aside className="relative hidden overflow-hidden bg-plum px-14 py-12 text-cream lg:flex lg:flex-col">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-28 -top-28 size-96 rounded-full bg-berry/45 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-36 -left-24 size-[26rem] rounded-full bg-cerulean/20 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute right-16 top-1/3 size-40 rounded-full border border-cream/10"
        />

        <Link to="/" className="relative font-display text-3xl font-semibold">
          babycon<span className="text-rose">.</span>
        </Link>

        <div className="relative mt-auto">
          <p className="eyebrow text-rose">Babycon studio</p>
          <h1 className="mt-3 max-w-sm font-display text-[44px] leading-[1.05]">
            For every little first.
          </h1>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-cream/70">
            The quiet back office behind the storefront — products, photos, age circles and
            home page content, all in one place.
          </p>
          <ul className="mt-9 space-y-3 text-sm text-cream/80">
            <li className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-rose" />
              Only the store administrator can sign in.
            </li>
            <li className="flex items-start gap-3">
              <LockKeyhole className="mt-0.5 size-4 shrink-0 text-rose" />
              Login locks for 5 minutes after 3 wrong attempts.
            </li>
          </ul>
        </div>

        <p className="relative mt-auto pt-14 text-[10px] font-semibold uppercase tracking-[0.24em] text-cream/40">
          Erode · Tamil Nadu
        </p>
      </aside>

      <main className="flex min-h-screen items-center justify-center px-5 py-10 sm:px-8">
        <div className="w-full max-w-[420px]">
          <Link
            to="/"
            className="mb-8 inline-flex font-display text-3xl font-semibold text-plum lg:hidden"
          >
            babycon<span className="text-berry">.</span>
          </Link>

          <div className="relative overflow-hidden rounded-[28px] border border-line bg-white p-7 shadow-[0_40px_90px_-60px_rgba(46,24,34,0.55)] sm:p-9">
            <Doodle name="sparkle" className="right-4 top-4 size-6" />
            <Doodle name="cloud" className="doodle-float -right-2 top-10 size-10 opacity-60" />
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[linear-gradient(135deg,#efe8ff,#ffe9f2)] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-berry">
              <LockKeyhole className="size-3" /> Studio access
            </span>
            <h2 className="mt-4 font-display text-[30px] leading-tight text-plum">Admin login</h2>
            <p className="mt-1 text-sm text-mauve">Sign in to manage the Babycon storefront.</p>

            <form onSubmit={submit} className="mt-7 space-y-4">
              <label className="block text-xs font-semibold text-navy/70">
                Email address
                <div className="relative mt-1.5">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-[#6449a4]" />
                  <input
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    className="field h-11 w-full pl-10"
                    type="email"
                    autoComplete="username"
                    placeholder="Enter admin email"
                    disabled={locked || busy}
                    required
                  />
                </div>
              </label>

              <label className="block text-xs font-semibold text-navy/70">
                Password
                <div className="relative mt-1.5">
                  <LockKeyhole className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-[#a86b00]" />
                  <input
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    className="field h-11 w-full pl-10 pr-11"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    disabled={locked || busy}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-1.5 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-full text-mauve transition hover:bg-blush hover:text-berry"
                    disabled={busy}
                  >
                    {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
              </label>

              {error ? (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-berry/20 bg-berry/5 px-3 py-2.5 text-xs font-medium text-berry"
                >
                  <X className="mt-0.5 size-3.5 shrink-0" />
                  <span>{error}</span>
                </div>
              ) : null}

              {locked ? (
                <div className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-3">
                  <div className="flex items-center justify-between gap-3 text-xs font-semibold text-amber-800">
                    <span className="flex items-center gap-1.5">
                      <LockKeyhole className="size-3.5" /> Login locked
                    </span>
                    <span className="tabular-nums">{remainingLabel}</span>
                  </div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-amber-200/70">
                    <div
                      className="h-full rounded-full bg-amber-500 transition-[width] duration-1000 ease-linear"
                      style={{ width: `${lockProgress}%` }}
                    />
                  </div>
                  <p className="mt-2 text-[11px] leading-relaxed text-amber-800/80">
                    Too many wrong attempts. Try again when the timer ends.
                  </p>
                </div>
              ) : null}

              <button
                type="submit"
                disabled={busy || locked}
                className="btn btn-primary h-11 w-full disabled:cursor-not-allowed disabled:opacity-60"
              >
                {locked ? `Try again in ${remainingLabel}` : busy ? "Signing in…" : "Sign in"}
              </button>
            </form>

            <div className="mt-6 flex items-center justify-between gap-3 border-t border-line pt-4 text-[11px] text-mauve">
              <span>
                {locked
                  ? "Locked for 5 minutes"
                  : guard.attempts > 0
                    ? `${attemptsLeft} attempt${attemptsLeft === 1 ? "" : "s"} left`
                    : "Secure admin area"}
              </span>
              <Link
                to="/"
                className="inline-flex items-center gap-1 font-semibold text-berry hover:text-plum"
              >
                <ArrowLeft className="size-3.5" /> Back to store
              </Link>
            </div>
          </div>

          <p className="mt-5 text-center text-[11px] leading-relaxed text-mauve/80">
            Only the store administrator can sign in. After 3 wrong attempts, login is locked for
            5 minutes.
          </p>
        </div>
      </main>
    </div>
  );
}

function AdminConsole({ user }: { user: { email: string; name: string } }) {
  const [section, setSection] = useState<Section>("dashboard");
  const [catalog, setCatalog] = useState<CatalogData | null>(null);
  const [media, setMedia] = useState<MediaMeta[]>([]);
  const [previews, setPreviews] = useState<Record<string, string>>({});
  const [savedAt, setSavedAt] = useState<Date | null>(null);
  const [search, setSearch] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [toast, setToast] = useState("");

  useEffect(() => {
    loadCatalog().then(setCatalog);
    listMedia().then(setMedia);
  }, []);

  useEffect(() => {
    const onPublish = (event: Event) => {
      const detail = (event as CustomEvent<{ ok?: boolean }>).detail;
      if (detail?.ok === false) setToast("Saved locally · sync failed");
    };
    window.addEventListener("babycon:publish", onPublish);
    return () => window.removeEventListener("babycon:publish", onPublish);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  function notify(message: string) {
    setToast(message);
  }

  function commit(next: CatalogData) {
    setCatalog(next);
    saveCatalog(next);
    setSavedAt(new Date());
  }

  function update(mutate: (draft: CatalogData) => void) {
    if (!catalog) return;
    const draft = clone(catalog);
    mutate(draft);
    commit(draft);
  }

  const moveManyToTrash: TrashManyHandler = (entries) => {
    if (!entries.length) return;
    update((draft) => {
      for (const { kind, label, data } of entries) {
        const value = data as { id?: string; key?: string } | null;
        if (kind === "product") draft.products = draft.products.filter((item) => item.id !== value?.id);
        if (kind === "category") draft.categories = draft.categories.filter((item) => item.id !== value?.id);
        if (kind === "collection") draft.collections = draft.collections.filter((item) => item.id !== value?.id);
        if (kind === "testimonial") draft.testimonials = draft.testimonials.filter((item) => item.id !== value?.id);
        if (kind === "faq") draft.faqs = draft.faqs.filter((item) => item.id !== value?.id);
        if (kind === "banner") draft.banners = draft.banners.filter((item) => item.key !== value?.key);
      }
      const added = entries.map(({ kind, label, data }) => newTrashItem(kind, label, data));
      draft.trash = [...added, ...(draft.trash ?? [])];
    });
    notify(`${entries.length === 1 ? entries[0].label || entries[0].kind : `${entries.length} items`} moved to trash`);
  };

  const moveToTrash: TrashHandler = (kind, label, data) => moveManyToTrash([{ kind, label, data }]);

  function restoreTrash(id: string) {
    const item = catalog?.trash?.find((entry) => entry.id === id);
    if (!item) return;
    update((draft) => {
      draft.trash = draft.trash.filter((entry) => entry.id !== id);
      const value = clone(item.data);
      if (item.kind === "product") draft.products.unshift(value as CatalogProduct);
      if (item.kind === "category") draft.categories.push(value as Category);
      if (item.kind === "collection") draft.collections.push(value as Collection);
      if (item.kind === "banner") draft.banners.push(value as Banner);
      if (item.kind === "testimonial") draft.testimonials.push(value as Testimonial);
      if (item.kind === "faq") draft.faqs.push(value as Faq);
    });
    notify("Restored from trash");
  }

  async function deleteFromTrash(id: string) {
    const item = catalog?.trash?.find((entry) => entry.id === id);
    if (!item) return;
    if (!window.confirm(`Delete “${item.label}” permanently? This cannot be undone.`)) return;
    if (item.kind === "media") {
      const ref = (item.data as { ref?: string } | null)?.ref;
      if (ref?.startsWith("media:")) await removeMedia(ref);
    }
    update((draft) => {
      draft.trash = draft.trash.filter((entry) => entry.id !== id);
    });
    notify("Deleted permanently");
  }

  async function emptyTrash() {
    if (!catalog?.trash?.length) return;
    if (!window.confirm("Empty the trash? Deleted items cannot be recovered.")) return;
    const refs = catalog.trash
      .filter((item) => item.kind === "media")
      .map((item) => (item.data as { ref?: string } | null)?.ref)
      .filter((ref): ref is string => Boolean(ref?.startsWith("media:")));
    await Promise.all(refs.map((ref) => removeMedia(ref)));
    update((draft) => {
      draft.trash = [];
    });
    notify("Trash emptied");
  }

  function updateContact(contact: ContactInfo) {
    update((draft) => {
      draft.contact = contact;
    });
    notify("Contact links saved");
  }

  async function upload(file: File): Promise<string> {
    const ref = await uploadMedia(file);
    setPreviews((current) => ({ ...current, [ref]: URL.createObjectURL(file) }));
    setMedia(await listMedia());
    notify("Uploaded to media library");
    return ref;
  }

  const displayUrl = (url: string) => previews[url] ?? assetUrl(url);

  const content = useMemo(() => {
    if (!catalog) return null;
    switch (section) {
      case "dashboard":
        return <Dashboard catalog={catalog} media={media} onNavigate={setSection} />;
      case "products":
        return (
          <Products
            catalog={catalog}
            search={search}
            displayUrl={displayUrl}
            onSave={(product) => {
              update((draft) => {
                const index = draft.products.findIndex((item) => item.id === product.id);
                if (index >= 0) draft.products[index] = product;
                else draft.products.unshift(product);
              });
              notify("Product saved");
            }}
            onTrash={moveToTrash}
            onTrashMany={moveManyToTrash}
            upload={upload}
          />
        );
      case "categories":
        return (
          <Categories
            catalog={catalog}
            displayUrl={displayUrl}
            upload={upload}
            onTrash={moveToTrash}
            onChange={(categories) => {
              update((draft) => {
                draft.categories = categories;
              });
              notify("Categories updated");
            }}
          />
        );
      case "collections":
        return (
          <Collections
            catalog={catalog}
            displayUrl={displayUrl}
            upload={upload}
            onTrash={moveToTrash}
            onChange={(collections) => {
              update((draft) => {
                draft.collections = collections;
              });
              notify("Collections updated");
            }}
          />
        );
      case "media":
        return (
          <MediaLibrary
            media={media}
            displayUrl={displayUrl}
            catalog={catalog}
            upload={upload}
            onTrash={moveToTrash}
            onHero={(ref) => {
              update((draft) => {
                draft.heroVideo = ref;
              });
              notify("Hero video updated");
            }}
          />
        );
      case "content":
        return (
          <ContentEditor
            catalog={catalog}
            displayUrl={displayUrl}
            upload={upload}
            onTrash={moveToTrash}
            onChange={(next) => {
              commit(next);
              notify("Content saved");
            }}
          />
        );
      case "orders":
        return <OrdersSection notify={notify} />;
      case "settings":
        return (
          <Settings
            catalog={catalog}
            media={media}
            displayUrl={displayUrl}
            upload={upload}
            contact={catalog.contact ?? defaultContact}
            onContact={updateContact}
            onHero={(ref) => {
              update((draft) => {
                draft.heroVideo = ref;
              });
              notify("Hero video updated");
            }}
            onPoster={(ref) => {
              update((draft) => {
                draft.heroPoster = ref;
              });
              notify("Hero poster updated");
            }}
            onAgeGroups={(groups) => {
              update((draft) => {
                draft.ageGroups = groups;
                draft.ageImages = groups.map((group) => group.image);
              });
              notify("Shop by age circles saved");
            }}
            onReset={async () => {
              if (!window.confirm("Reset all admin edits and uploaded media? This cannot be undone.")) return;
              await resetCatalog();
              const fresh = await loadCatalog();
              setCatalog(fresh);
              setMedia([]);
              notify("Studio reset to defaults");
            }}
          />
        );
      case "trash":
        return (
          <TrashSection
            items={catalog.trash ?? []}
            displayUrl={displayUrl}
            onRestore={restoreTrash}
            onDeleteForever={deleteFromTrash}
            onEmpty={emptyTrash}
          />
        );
      default:
        return null;
    }
  }, [catalog, media, section, search, previews, displayUrl, upload, commit, update, notify, moveToTrash, moveManyToTrash, restoreTrash, deleteFromTrash, emptyTrash, updateContact]);

  return (
    <div className="min-h-screen bg-sand text-navy">
      {sidebarOpen ? (
        <div className="fixed inset-0 z-40 bg-plum/20 backdrop-blur-[2px] lg:hidden">
          <button aria-label="Close sidebar" className="absolute inset-0" onClick={() => setSidebarOpen(false)} />
        </div>
      ) : null}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[270px] flex-col border-r border-line bg-white text-navy shadow-[0_20px_60px_-45px_rgba(89,37,58,0.45)] transition-transform lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-[72px] items-center justify-between border-b border-line px-6">
          <div>
            <Link to="/" className="font-display text-2xl font-semibold text-plum">
              babycon<span className="text-berry">.</span>
            </Link>
            <p className="mt-0.5 text-[9px] uppercase tracking-[0.2em] text-mauve">Studio</p>
          </div>
          <button className="lg:hidden" onClick={() => setSidebarOpen(false)} aria-label="Close menu">
            <X className="size-5" />
          </button>
        </div>
        <nav className="flex-1 space-y-1 px-3 py-6">
          {sections.map((item) => {
            const Icon = item.icon;
            const active = section === item.key;
            return (
              <button
                key={item.key}
                onClick={() => {
                  setSection(item.key);
                  setSidebarOpen(false);
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[13px] font-semibold transition ${
                  active ? "bg-blush text-berry" : "text-navy/70 hover:bg-blush hover:text-berry"
                }`}
              >
                <Icon className="size-4" /> {item.label}
              </button>
            );
          })}
        </nav>
        <div className="border-t border-line p-4">
          <div className="rounded-xl bg-blush p-3">
            <p className="truncate text-xs font-semibold text-plum">{user.name}</p>
            <p className="truncate text-[10px] text-mauve">{user.email}</p>
          </div>
          <div className="mt-3 flex gap-2">
            <Link to="/" className="btn btn-outline h-9 flex-1 text-[11px] text-berry hover:border-berry">
              <ExternalLink className="size-3.5" /> Store
            </Link>
            <button
              onClick={() => {
                try {
                  sessionStorage.removeItem(ADMIN_UNLOCK_KEY);
                } catch {
                  // ignore storage restrictions
                }
                authClient.signOut();
              }}
              aria-label="Sign out"
              className="flex size-9 items-center justify-center rounded-full border border-line text-mauve hover:bg-blush hover:text-berry"
            >
              <LogOut className="size-4" />
            </button>
          </div>
        </div>
      </aside>

      <div className="lg:pl-[270px]">
        <header className="sticky top-0 z-30 flex h-[72px] items-center gap-3 border-b border-line bg-white px-4 sm:px-7">
          <button className="lg:hidden" onClick={() => setSidebarOpen(true)} aria-label="Open menu">
            <Menu className="size-5" />
          </button>
          <div className="min-w-0">
            <p className="eyebrow text-cerulean">Babycon studio</p>
            <h1 className="truncate text-xl font-semibold text-plum">
              {sections.find((item) => item.key === section)?.label ?? section}
            </h1>
          </div>
          <div className="ml-auto flex items-center gap-2">
            {savedAt ? (
              <span className="hidden items-center gap-1 text-[11px] text-mauve sm:flex">
                <Check className="size-3.5 text-cerulean" /> Saved {savedAt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
              </span>
            ) : null}
            <label className="hidden items-center gap-2 rounded-full border border-line bg-white px-3 py-2 sm:flex">
              <Search className="size-3.5 text-mauve" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search products…"
                className="w-36 bg-transparent text-xs outline-none placeholder:text-mauve/60"
              />
            </label>
          </div>
        </header>

        <main className="p-4 sm:p-7">{catalog ? content : <StudioLoader />}</main>
      </div>

      {toast ? (
        <div className="fixed bottom-6 left-1/2 z-[60] -translate-x-1/2 rounded-full bg-plum px-5 py-2.5 text-xs font-semibold text-white shadow-xl">
          {toast}
        </div>
      ) : null}
    </div>
  );
}

function StudioLoader() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: 4 }).map((_, index) => (
        <div key={index} className="h-32 animate-pulse rounded-2xl bg-white" />
      ))}
    </div>
  );
}

function Panel({ title, subtitle, action, children }: { title: string; subtitle?: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-line bg-white p-5 shadow-[0_18px_50px_-45px_rgba(23,30,69,0.6)]">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-plum">{title}</h2>
          {subtitle ? <p className="mt-1 text-xs text-mauve">{subtitle}</p> : null}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

function Dashboard({
  catalog,
  media,
  onNavigate,
}: {
  catalog: CatalogData;
  media: MediaMeta[];
  onNavigate: (section: Section) => void;
}) {
  const [orders] = useLocalOrders();
  const subscribers = readJson<string[]>("babycon.newsletter", []);
  const cards = [
    { label: "Products", value: catalog.products.length, icon: Package, section: "products" as Section },
    { label: "Categories", value: catalog.categories.length, icon: FolderTree, section: "categories" as Section },
    { label: "Collections", value: catalog.collections.length, icon: Layers, section: "collections" as Section },
    { label: "Uploaded media", value: media.length, icon: ImageIcon, section: "media" as Section },
    { label: "Orders", value: orders.length, icon: ShoppingBag, section: "orders" as Section },
    { label: "Subscribers", value: subscribers.length, icon: Users, section: "settings" as Section },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              onClick={() => onNavigate(card.section)}
              className="rounded-2xl border border-line bg-white p-5 text-left transition hover:-translate-y-1 hover:shadow-xl"
            >
              <span className="flex size-10 items-center justify-center rounded-xl bg-blush text-berry">
                <Icon className="size-5" />
              </span>
              <p className="mt-4 font-display text-3xl text-plum">{card.value}</p>
              <p className="mt-1 text-xs font-semibold uppercase tracking-[0.12em] text-mauve">{card.label}</p>
            </button>
          );
        })}
      </div>

      <Panel title="Studio shortcuts" subtitle="Choose a task to update the storefront. Changes are saved automatically.">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { label: "Add a product", section: "products" as Section, icon: Plus },
            { label: "Upload photos or videos", section: "media" as Section, icon: Upload },
            { label: "Edit home page banners", section: "content" as Section, icon: ImageIcon },
            { label: "Change hero video", section: "settings" as Section, icon: FileVideo },
            { label: "Add or edit age circles", section: "settings" as Section, icon: Layers },
            { label: "Change contact details", section: "settings" as Section, icon: Mail },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.label}
                onClick={() => onNavigate(item.section)}
                className="flex items-center gap-3 rounded-xl border border-line p-3 text-left text-xs font-semibold text-navy transition hover:border-berry hover:text-berry"
              >
                <Icon className="size-4" /> {item.label} <ArrowUpRight className="ml-auto size-3.5" />
              </button>
            );
          })}
        </div>
      </Panel>

      <Panel title="Storefront links" subtitle="Jump straight to the pages your customers see.">
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { label: "Home", href: "/" },
            { label: "Shop all", href: "/shop" },
            { label: "Newborn kits", href: "/collections/new-born-essentials" },
            { label: "Combos", href: "/collections/newborn-comfort-combo-set" },
            { label: "Wishlist", href: "/wishlist" },
            { label: "My account", href: "/account" },
          ].map((item) => (
            <Link
              key={item.label}
              to={item.href}
              className="flex items-center gap-2 rounded-xl border border-line px-3 py-2.5 text-xs font-semibold text-navy transition hover:border-berry hover:text-berry"
            >
              {item.label} <ExternalLink className="ml-auto size-3.5" />
            </Link>
          ))}
        </div>
      </Panel>

      <Panel title="Recent products" subtitle="The newest pieces in your catalog.">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="text-[10px] uppercase tracking-[0.12em] text-mauve">
              <tr><th className="pb-2">Product</th><th className="pb-2">Category</th><th className="pb-2">Price</th><th className="pb-2">Stock</th></tr>
            </thead>
            <tbody className="divide-y divide-line">
              {[...catalog.products].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 6).map((product) => (
                <tr key={product.id}>
                  <td className="py-2.5 font-semibold text-navy">{product.name}</td>
                  <td className="py-2.5 text-mauve">{product.category.name}</td>
                  <td className="py-2.5 text-plum">₹{product.price}</td>
                  <td className="py-2.5 text-mauve">{product.stock}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}

function Products({
  catalog,
  search,
  displayUrl,
  onSave,
  onTrash,
  onTrashMany,
  upload,
}: {
  catalog: CatalogData;
  search: string;
  displayUrl: (url: string) => string;
  onSave: (product: CatalogProduct) => void;
  onTrash: TrashHandler;
  onTrashMany: TrashManyHandler;
  upload: (file: File) => Promise<string>;
}) {
  const [editing, setEditing] = useState<CatalogProduct | null>(null);
  const [filter, setFilter] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const query = (search || filter).toLowerCase();
  const products = catalog.products.filter((product) =>
    [product.name, product.sku, product.category.name].join(" ").toLowerCase().includes(query),
  );
  const allSelected = products.length > 0 && products.every((product) => selected.includes(product.id));

  function toggleSelected(id: string) {
    setSelected((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));
  }

  function trashProduct(product: CatalogProduct) {
    onTrash("product", product.name || "Untitled product", product);
    setSelected((current) => current.filter((id) => id !== product.id));
  }

  function blankProduct(): CatalogProduct {
    const category = catalog.categories[0];
    return {
      id: `p_${Date.now()}`,
      name: "",
      slug: "",
      description: "",
      shortDescription: null,
      price: 0,
      compareAtPrice: null,
      sku: "",
      stock: 0,
      category: category ? { id: category.id, name: category.name, slug: category.slug } : { id: "", name: "", slug: "" },
      collections: [],
      images: [],
      sizes: [],
      colors: [],
      fabric: null,
      care: null,
      badges: [],
      tags: [],
      relatedSlugs: [],
      isFeatured: false,
      rating: 5,
      reviewCount: 0,
      soldCount: 0,
      createdAt: new Date().toISOString(),
      reviews: [],
    };
  }

  return (
    <>
      <Panel
        title={`Products · ${catalog.products.length}`}
        subtitle="Add, edit, upload images and feature pieces across the storefront."
        action={
          <div className="flex flex-wrap gap-2">
            {selected.length > 0 ? (
              <button
                onClick={() => {
                  onTrashMany(
                    products
                      .filter((product) => selected.includes(product.id))
                      .map((product) => ({ kind: "product" as const, label: product.name || "Untitled product", data: product })),
                  );
                  setSelected([]);
                }}
                className="btn btn-outline h-9 border-berry/30 px-4 text-xs text-berry hover:border-berry"
              >
                <Trash2 className="size-4" /> Delete selected ({selected.length})
              </button>
            ) : null}
            <button onClick={() => setEditing(blankProduct())} className="btn btn-primary h-9 px-4 text-xs">
              <Plus className="size-4" /> New product
            </button>
          </div>
        }
      >
        <div className="mb-4 flex flex-wrap items-center gap-3 rounded-xl border border-line bg-sand px-3 py-2">
          <div className="flex min-w-[180px] flex-1 items-center gap-2">
            <Search className="size-4 text-mauve" />
            <input
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              placeholder="Filter by name, SKU or category"
              className="min-w-0 flex-1 bg-transparent text-xs outline-none"
            />
          </div>
          <div className="flex items-center gap-2 border-l border-line pl-3">
            <input
              type="checkbox"
              checked={allSelected}
              onChange={() => setSelected(allSelected ? [] : products.map((product) => product.id))}
              aria-label="Select all products"
              className="size-4 accent-berry"
            />
            <span className="text-[11px] font-semibold text-navy/70">
              Select all
            </span>
          </div>
          <span className="text-[10px] text-mauve">
            {products.length} of {catalog.products.length} shown
          </span>
        </div>

        {products.length === 0 ? (
          <div className="py-12 text-center">
            <Package className="mx-auto size-8 text-mauve/50" />
            <p className="mt-3 text-sm font-semibold text-plum">No products match that filter</p>
            <p className="mt-1 text-xs text-mauve">Try a different name, SKU or category.</p>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => {
              const outOfStock = product.stock <= 0;
              const lowStock = !outOfStock && product.stock <= 10;
              return (
                <article
                  key={product.id}
                  className={`flex flex-col rounded-2xl border bg-white p-3 shadow-[0_18px_50px_-45px_rgba(23,30,69,0.6)] transition hover:-translate-y-0.5 hover:shadow-lg ${
                    selected.includes(product.id) ? "border-berry/50 ring-2 ring-berry/10" : "border-line"
                  }`}
                >
                  <div className="flex gap-3">
                    <div className="relative size-[76px] shrink-0 overflow-hidden rounded-xl bg-blush">
                      {product.images[0] ? (
                        <img
                          src={displayUrl(product.images[0].url)}
                          alt=""
                          className="size-full object-cover"
                        />
                      ) : (
                        <span className="flex size-full items-center justify-center text-mauve/60">
                          <ImageIcon className="size-5" />
                        </span>
                      )}
                      <input
                        type="checkbox"
                        checked={selected.includes(product.id)}
                        onChange={() => toggleSelected(product.id)}
                        aria-label={`Select ${product.name}`}
                        className="absolute left-1.5 top-1.5 size-4 accent-berry"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-plum" title={product.name}>
                        {product.name || "Untitled product"}
                      </p>
                      <p className="mt-0.5 truncate text-[10px] text-mauve">{product.sku || product.slug || "No SKU"}</p>
                      <span className="mt-1.5 inline-flex max-w-full truncate rounded-full bg-blush px-2 py-0.5 text-[10px] font-bold text-berry">
                        {product.category.name || "Uncategorized"}
                      </span>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {product.isFeatured ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-cerulean/5 px-2 py-1 text-[10px] font-bold text-cerulean">
                        <Star className="size-3 fill-current" /> Featured
                      </span>
                    ) : null}
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-bold ${
                        outOfStock
                          ? "bg-berry/10 text-berry"
                          : lowStock
                            ? "bg-[#fff4e5] text-[#a16207]"
                            : "bg-blush text-cerulean"
                      }`}
                    >
                      <Package className="size-3" />
                      {outOfStock ? "Out of stock" : lowStock ? `Low · ${product.stock}` : `In stock · ${product.stock}`}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-sand px-2 py-1 text-[10px] font-semibold text-mauve">
                      <ImageIcon className="size-3" /> {product.images.length}
                    </span>
                    {product.sizes.length > 0 ? (
                      <span className="rounded-full bg-sand px-2 py-1 text-[10px] font-semibold text-mauve">
                        {product.sizes.length} sizes
                      </span>
                    ) : null}
                    {product.colors.length > 0 ? (
                      <span className="rounded-full bg-sand px-2 py-1 text-[10px] font-semibold text-mauve">
                        {product.colors.length} colors
                      </span>
                    ) : null}
                  </div>

                  <div className="mt-3 flex items-end justify-between gap-2">
                    <div>
                      <p className="text-base font-semibold text-plum">₹{product.price.toLocaleString("en-IN")}</p>
                      {product.compareAtPrice && product.compareAtPrice > product.price ? (
                        <p className="text-[10px] text-mauve line-through">
                          ₹{product.compareAtPrice.toLocaleString("en-IN")}
                        </p>
                      ) : null}
                    </div>
                    <div className="text-right">
                      <p className="flex items-center justify-end gap-1 text-[11px] font-semibold text-navy">
                        <Star className="size-3 fill-amber-400 text-amber-400" />
                        {product.rating.toFixed(1)}
                      </p>
                      <p className="text-[10px] text-mauve">{product.reviewCount} reviews</p>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center gap-2 border-t border-line pt-3">
                    <button
                      onClick={() => setEditing(clone(product))}
                      className="btn btn-outline h-8 flex-1 text-[11px]"
                    >
                      <Pencil className="size-3.5" /> Edit details
                    </button>
                    <button
                      onClick={() => trashProduct(product)}
                      className="btn btn-outline h-8 border-berry/30 px-3 text-[11px] text-berry hover:border-berry"
                      aria-label={`Move ${product.name} to trash`}
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </Panel>

      {editing ? (
        <ProductEditor
          product={editing}
          categories={catalog.categories}
          collections={catalog.collections}
          products={catalog.products.filter((item) => item.id !== editing.id)}
          canDelete={catalog.products.some((item) => item.id === editing.id)}
          displayUrl={displayUrl}
          upload={upload}
          onCancel={() => setEditing(null)}
          onDelete={() => {
            trashProduct(editing);
            setEditing(null);
          }}
          onSave={(product) => {
            onSave(product);
            setEditing(null);
          }}
        />
      ) : null}
    </>
  );
}

function ProductEditor({
  product,
  categories,
  collections,
  products,
  canDelete,
  displayUrl,
  upload,
  onCancel,
  onDelete,
  onSave,
}: {
  product: CatalogProduct;
  categories: Category[];
  collections: Collection[];
  products: CatalogProduct[];
  canDelete: boolean;
  displayUrl: (url: string) => string;
  upload: (file: File) => Promise<string>;
  onCancel: () => void;
  onDelete: () => void;
  onSave: (product: CatalogProduct) => void;
}) {
  const [draft, setDraft] = useState<CatalogProduct>(product);
  const [saving, setSaving] = useState(false);
  const set = <K extends keyof CatalogProduct>(key: K, value: CatalogProduct[K]) =>
    setDraft((current) => ({ ...current, [key]: value }));

  async function addImages(files: FileList | null) {
    if (!files?.length) return;
    setSaving(true);
    const added = await Promise.all([...files].map(upload));
    setDraft((current) => ({
      ...current,
      images: [...current.images, ...added.map((url) => ({ url, altText: current.name }))],
    }));
    setSaving(false);
  }

  function moveImage(index: number, direction: -1 | 1) {
    const images = [...draft.images];
    const target = index + direction;
    if (target < 0 || target >= images.length) return;
    [images[index], images[target]] = [images[target], images[index]];
    set("images", images);
  }

  return (
    <div className="fixed inset-0 z-[55] flex justify-end bg-plum/40">
      <button className="absolute inset-0" onClick={onCancel} aria-label="Close editor" />
      <div className="relative flex h-full w-full max-w-2xl flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-line px-6 py-4">
          <div>
            <p className="eyebrow text-cerulean">Product editor</p>
            <h2 className="text-xl font-semibold text-plum">{product.name || "New product"}</h2>
          </div>
          <button onClick={onCancel} className="rounded-full p-2 text-mauve hover:bg-blush" aria-label="Close">
            <X className="size-5" />
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto p-6">
          <div className="grid gap-3 sm:grid-cols-2">
            <AdminField label="Product name">
              <input
                className="field"
                value={draft.name}
                onChange={(event) => {
                  const name = event.target.value;
                  setDraft((current) => ({
                    ...current,
                    name,
                    slug: current.slug || slugify(name),
                  }));
                }}
              />
            </AdminField>
            <AdminField label="Slug">
              <input className="field" value={draft.slug} onChange={(event) => set("slug", slugify(event.target.value))} />
            </AdminField>
            <AdminField label="Category">
              <select
                className="field"
                value={draft.category.slug}
                onChange={(event) => {
                  const category = categories.find((item) => item.slug === event.target.value);
                  if (category) set("category", { id: category.id, name: category.name, slug: category.slug });
                }}
              >
                {categories.map((category) => (
                  <option key={category.id} value={category.slug}>{category.name}</option>
                ))}
              </select>
            </AdminField>
            <AdminField label="SKU">
              <input className="field" value={draft.sku} onChange={(event) => set("sku", event.target.value)} />
            </AdminField>
            <AdminField label="Price (₹)">
              <input className="field" type="number" min="0" value={draft.price} onChange={(event) => set("price", Number(event.target.value))} />
            </AdminField>
            <AdminField label="Compare at (₹)">
              <input
                className="field"
                type="number"
                min="0"
                value={draft.compareAtPrice ?? ""}
                onChange={(event) => set("compareAtPrice", event.target.value ? Number(event.target.value) : null)}
              />
            </AdminField>
            <AdminField label="Stock">
              <input className="field" type="number" min="0" value={draft.stock} onChange={(event) => set("stock", Number(event.target.value))} />
            </AdminField>
            <AdminField label="Collections (comma separated slugs)">
              <input
                className="field"
                value={draft.collections.map((item) => item.slug).join(", ")}
                onChange={(event) =>
                  set(
                    "collections",
                    splitList(event.target.value).map((slug) => {
                      const found = collections.find((item) => item.slug === slug);
                      return { name: found?.name ?? slug, slug };
                    }),
                  )
                }
                placeholder={collections.slice(0, 3).map((item) => item.slug).join(", ")}
              />
            </AdminField>
          </div>

          <div className="rounded-2xl border border-line bg-sand p-4">
            <p className="eyebrow text-cerulean">Connections</p>
            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              <AdminField label="Related products (hold Ctrl/Cmd to pick more)">
                <select
                  multiple
                  className="field h-28"
                  value={draft.relatedSlugs ?? []}
                  onChange={(event) => set("relatedSlugs", Array.from(event.target.selectedOptions).map((option) => option.value))}
                >
                  {products.map((item) => (
                    <option key={item.id} value={item.slug}>{item.name || item.slug}</option>
                  ))}
                </select>
              </AdminField>
              <div className="space-y-2 text-xs">
                <p className="font-semibold text-navy/70">Storefront links</p>
                {draft.category.slug ? (
                  <Link to={`/shop?category=${draft.category.slug}`} className="flex items-center gap-1 text-berry hover:underline">
                    View category: {draft.category.name || draft.category.slug} <ExternalLink className="size-3" />
                  </Link>
                ) : null}
                {draft.collections.map((item) => (
                  <Link key={item.slug} to={`/collections/${item.slug}`} className="flex items-center gap-1 text-berry hover:underline">
                    Collection: {item.name || item.slug} <ExternalLink className="size-3" />
                  </Link>
                ))}
                {(draft.relatedSlugs ?? []).map((slug) => (
                  <Link key={slug} to={`/product/${slug}`} className="flex items-center gap-1 text-cerulean hover:underline">
                    Related: {slug} <ExternalLink className="size-3" />
                  </Link>
                ))}
              </div>
            </div>
          </div>

          <AdminField label="Short description">
            <input className="field" value={draft.shortDescription ?? ""} onChange={(event) => set("shortDescription", event.target.value)} />
          </AdminField>
          <AdminField label="Description">
            <textarea className="field min-h-24" value={draft.description} onChange={(event) => set("description", event.target.value)} />
          </AdminField>

          <div className="grid gap-3 sm:grid-cols-2">
            <AdminField label="Sizes (comma separated)">
              <input className="field" value={draft.sizes.join(", ")} onChange={(event) => set("sizes", splitList(event.target.value))} />
            </AdminField>
            <AdminField label="Colours (comma separated)">
              <input className="field" value={draft.colors.join(", ")} onChange={(event) => set("colors", splitList(event.target.value))} />
            </AdminField>
            <AdminField label="Badges (comma separated)">
              <input className="field" value={draft.badges.join(", ")} onChange={(event) => set("badges", splitList(event.target.value))} />
            </AdminField>
            <AdminField label="Tags (comma separated)">
              <input className="field" value={draft.tags.join(", ")} onChange={(event) => set("tags", splitList(event.target.value))} />
            </AdminField>
            <AdminField label="Fabric">
              <input className="field" value={draft.fabric ?? ""} onChange={(event) => set("fabric", event.target.value)} />
            </AdminField>
            <AdminField label="Care">
              <input className="field" value={draft.care ?? ""} onChange={(event) => set("care", event.target.value)} />
            </AdminField>
          </div>

          <label className="flex items-center gap-2 text-xs font-semibold text-navy">
            <input
              type="checkbox"
              checked={draft.isFeatured}
              onChange={(event) => set("isFeatured", event.target.checked)}
              className="size-4 accent-berry"
            />
            Feature this product on the storefront
          </label>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <p className="text-xs font-semibold text-navy/70">Images · {draft.images.length}</p>
              <label className="cursor-pointer rounded-full border border-line px-3 py-1.5 text-[11px] font-bold text-berry hover:bg-blush">
                {saving ? "Uploading…" : "Upload images"}
                <input type="file" accept="image/*" multiple className="hidden" onChange={(event) => addImages(event.target.files)} />
              </label>
            </div>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
              {draft.images.map((image, index) => (
                <div key={`${image.url}-${index}`} className="group relative overflow-hidden rounded-xl border border-line bg-blush">
                  <img src={displayUrl(image.url)} alt={image.altText} className="aspect-square w-full object-cover" />
                  <div className="absolute inset-x-0 bottom-0 flex justify-between bg-white/90 p-1 opacity-0 transition group-hover:opacity-100">
                    <button type="button" onClick={() => moveImage(index, -1)} className="px-1 text-[10px] text-mauve">←</button>
                    <button
                      type="button"
                      onClick={() => set("images", draft.images.filter((_, i) => i !== index))}
                      className="px-1 text-[10px] text-berry"
                    >
                      Remove
                    </button>
                    <button type="button" onClick={() => moveImage(index, 1)} className="px-1 text-[10px] text-mauve">→</button>
                  </div>
                </div>
              ))}
              <label className="flex aspect-square cursor-pointer items-center justify-center rounded-xl border border-dashed border-line text-mauve hover:border-berry hover:text-berry">
                <Plus className="size-5" />
                <input type="file" accept="image/*" multiple className="hidden" onChange={(event) => addImages(event.target.files)} />
              </label>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-line px-6 py-4">
          {canDelete ? (
            <button onClick={onDelete} className="btn btn-outline mr-auto h-10 border-berry/30 px-4 text-xs text-berry hover:border-berry">
              <Trash2 className="size-4" /> Move to trash
            </button>
          ) : null}
          <button onClick={onCancel} className="btn btn-outline h-10 px-5 text-xs">Cancel</button>
          <button
            onClick={() => onSave({ ...draft, slug: draft.slug || slugify(draft.name) })}
            disabled={!draft.name || saving}
            className="btn btn-primary h-10 px-6 text-xs disabled:opacity-50"
          >
            <Save className="size-4" /> Save product
          </button>
        </div>
      </div>
    </div>
  );
}

function AdminField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block text-[11px] font-semibold text-navy/70">
      {label}
      <span className="mt-1 block">{children}</span>
    </label>
  );
}

function Categories({
  catalog,
  displayUrl,
  upload,
  onTrash,
  onChange,
}: {
  catalog: CatalogData;
  displayUrl: (url: string) => string;
  upload: (file: File) => Promise<string>;
  onTrash: TrashHandler;
  onChange: (categories: Category[]) => void;
}) {
  const [editing, setEditing] = useState<Category | null>(null);

  function blank(): Category {
    return { id: `cat_${Date.now()}`, name: "", slug: "", description: null, image: null, sortOrder: catalog.categories.length + 1 };
  }

  return (
    <>
      <Panel
        title={`Categories · ${catalog.categories.length}`}
        subtitle="These chips appear on the shop filter and home grid."
        action={<button onClick={() => setEditing(blank())} className="btn btn-primary h-9 px-4 text-xs"><Plus className="size-4" /> New category</button>}
      >
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {catalog.categories.map((category) => (
            <div key={category.id} className="flex items-center gap-3 rounded-xl border border-line p-3">
              <img src={category.image ? displayUrl(category.image) : ""} alt="" className="size-12 rounded-lg bg-blush object-cover" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-navy">{category.name}</p>
                <p className="truncate text-[10px] text-mauve">/{category.slug}</p>
              </div>
              <button onClick={() => setEditing(clone(category))} className="p-1 text-mauve hover:text-cerulean" aria-label="Edit"><Pencil className="size-4" /></button>
              <button
                onClick={() => onTrash("category", category.name, category)}
                className="p-1 text-mauve hover:text-berry"
                aria-label={`Move ${category.name} to trash`}
              >
                <Trash2 className="size-4" />
              </button>
            </div>
          ))}
        </div>
      </Panel>
      {editing ? (
        <SimpleEditor
          title="Category"
          item={editing}
          fields={[
            { key: "name", label: "Name" },
            { key: "slug", label: "Slug" },
            { key: "description", label: "Description", multiline: true },
            { key: "sortOrder", label: "Sort order", type: "number" },
          ]}
          image={editing.image}
          displayUrl={displayUrl}
          upload={upload}
          onCancel={() => setEditing(null)}
          onSave={(next) => {
            const saved = { ...next, slug: next.slug || slugify(next.name) } as Category;
            const exists = catalog.categories.some((item) => item.id === saved.id);
            onChange(exists ? catalog.categories.map((item) => (item.id === saved.id ? saved : item)) : [...catalog.categories, saved]);
            setEditing(null);
          }}
        />
      ) : null}
    </>
  );
}

function Collections({
  catalog,
  displayUrl,
  upload,
  onTrash,
  onChange,
}: {
  catalog: CatalogData;
  displayUrl: (url: string) => string;
  upload: (file: File) => Promise<string>;
  onTrash: TrashHandler;
  onChange: (collections: Collection[]) => void;
}) {
  const [editing, setEditing] = useState<Collection | null>(null);

  function blank(): Collection {
    return {
      id: `col_${Date.now()}`,
      name: "",
      slug: "",
      eyebrow: null,
      description: null,
      image: null,
      videoUrl: null,
      sortOrder: catalog.collections.length + 1,
      isFeatured: false,
    };
  }

  return (
    <>
      <Panel
        title={`Collections · ${catalog.collections.length}`}
        subtitle="Curated edits shown on the home page and collection pages."
        action={<button onClick={() => setEditing(blank())} className="btn btn-primary h-9 px-4 text-xs"><Plus className="size-4" /> New collection</button>}
      >
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {catalog.collections.map((collection) => (
            <div key={collection.id} className="flex items-center gap-3 rounded-xl border border-line p-3">
              <img src={collection.image ? displayUrl(collection.image) : ""} alt="" className="size-12 rounded-lg bg-blush object-cover" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-navy">{collection.name}</p>
                <p className="truncate text-[10px] text-mauve">/{collection.slug}</p>
              </div>
              <button onClick={() => setEditing(clone(collection))} className="p-1 text-mauve hover:text-cerulean" aria-label="Edit"><Pencil className="size-4" /></button>
              <button
                onClick={() => onTrash("collection", collection.name, collection)}
                className="p-1 text-mauve hover:text-berry"
                aria-label={`Move ${collection.name} to trash`}
              >
                <Trash2 className="size-4" />
              </button>
            </div>
          ))}
        </div>
      </Panel>
      {editing ? (
        <SimpleEditor
          title="Collection"
          item={editing}
          fields={[
            { key: "name", label: "Name" },
            { key: "slug", label: "Slug" },
            { key: "eyebrow", label: "Eyebrow" },
            { key: "description", label: "Description", multiline: true },
            { key: "videoUrl", label: "Video URL (Instagram/YouTube/Facebook)" },
            { key: "sortOrder", label: "Sort order", type: "number" },
          ]}
          image={editing.image}
          displayUrl={displayUrl}
          upload={upload}
          onCancel={() => setEditing(null)}
          onSave={(next) => {
            const saved = { ...next, slug: next.slug || slugify(next.name) } as Collection;
            const exists = catalog.collections.some((item) => item.id === saved.id);
            onChange(exists ? catalog.collections.map((item) => (item.id === saved.id ? saved : item)) : [...catalog.collections, saved]);
            setEditing(null);
          }}
        />
      ) : null}
    </>
  );
}

type SimpleField = { key: string; label: string; multiline?: boolean; type?: string };

function SimpleEditor<T extends { id: string; name: string; slug: string; image?: string | null; videoUrl?: string | null; isFeatured?: boolean }>({
  title,
  item,
  fields,
  image,
  displayUrl,
  upload,
  onCancel,
  onSave,
}: {
  title: string;
  item: T;
  fields: SimpleField[];
  image: string | null;
  displayUrl: (url: string) => string;
  upload: (file: File) => Promise<string>;
  onCancel: () => void;
  onSave: (item: T) => void;
}) {
  const [draft, setDraft] = useState<T>(item);
  return (
    <div className="fixed inset-0 z-[55] flex justify-end bg-plum/40">
      <button className="absolute inset-0" onClick={onCancel} aria-label="Close editor" />
      <div className="relative flex h-full w-full max-w-lg flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-line px-6 py-4">
          <h2 className="text-xl font-semibold text-plum">{title} editor</h2>
          <button onClick={onCancel} className="rounded-full p-2 text-mauve hover:bg-blush" aria-label="Close"><X className="size-5" /></button>
        </div>
        <div className="flex-1 space-y-3 overflow-y-auto p-6">
          {fields.map((field) => (
            <AdminField key={field.key} label={field.label}>
              {field.multiline ? (
                <textarea
                  className="field min-h-20"
                  value={String((draft as Record<string, unknown>)[field.key] ?? "")}
                  onChange={(event) => setDraft({ ...draft, [field.key]: event.target.value } as T)}
                />
              ) : (
                <input
                  className="field"
                  type={field.type ?? "text"}
                  value={String((draft as Record<string, unknown>)[field.key] ?? "")}
                  onChange={(event) =>
                    setDraft({
                      ...draft,
                      [field.key]: field.type === "number" ? Number(event.target.value) : event.target.value,
                    } as T)
                  }
                />
              )}
            </AdminField>
          ))}
          <label className="flex items-center gap-2 text-xs font-semibold text-navy">
            <input
              type="checkbox"
              checked={Boolean(draft.isFeatured)}
              onChange={(event) => setDraft({ ...draft, isFeatured: event.target.checked } as T)}
              className="size-4 accent-berry"
            />
            Feature this item
          </label>
          <div>
            <p className="mb-2 text-[11px] font-semibold text-navy/70">Image</p>
            {image ? <img src={displayUrl(image)} alt="" className="mb-2 aspect-video w-full rounded-xl object-cover" /> : null}
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-line px-3 py-2 text-[11px] font-bold text-berry hover:bg-blush">
              <Upload className="size-3.5" /> Upload image
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={async (event) => {
                  const file = event.target.files?.[0];
                  if (file) setDraft({ ...draft, image: await upload(file) } as T);
                }}
              />
            </label>
          </div>
        </div>
        <div className="flex justify-end gap-2 border-t border-line px-6 py-4">
          <button onClick={onCancel} className="btn btn-outline h-10 px-5 text-xs">Cancel</button>
          <button onClick={() => onSave({ ...draft, slug: draft.slug || slugify(draft.name) })} className="btn btn-primary h-10 px-6 text-xs">
            <Save className="size-4" /> Save
          </button>
        </div>
      </div>
    </div>
  );
}

function MediaLibrary({
  media,
  displayUrl,
  catalog,
  upload,
  onTrash,
  onHero,
}: {
  media: MediaMeta[];
  displayUrl: (url: string) => string;
  catalog: CatalogData;
  upload: (file: File) => Promise<string>;
  onTrash: TrashHandler;
  onHero: (ref: string) => void;
}) {
  const [dragging, setDragging] = useState(false);
  const trashedRefs = new Set(
    catalog.trash
      .filter((item) => item.kind === "media")
      .map((item) => (item.data as { ref?: string } | null)?.ref)
      .filter((ref): ref is string => Boolean(ref)),
  );
  const visibleMedia = media.filter((item) => !trashedRefs.has(`media:${item.id}`));

  async function handleFiles(files: FileList | null) {
    if (!files?.length) return;
    await Promise.all([...files].map(upload));
  }

  return (
    <div className="space-y-6">
      <Panel title="Upload photos & videos" subtitle="Upload once, then use the file anywhere in the store. Large files are stored securely.">
        <label
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(event) => {
            event.preventDefault();
            setDragging(false);
            handleFiles(event.dataTransfer.files);
          }}
          className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed py-12 text-center transition ${
            dragging ? "border-berry bg-blush" : "border-line bg-sand hover:border-cerulean"
          }`}
        >
          <Upload className="size-7 text-berry" />
          <p className="mt-3 text-sm font-semibold text-plum">Drop images or videos here</p>
          <p className="mt-1 text-xs text-mauve">or click to browse · PNG, JPG, WEBP, MP4</p>
          <input type="file" accept="image/*,video/*" multiple className="hidden" onChange={(event) => handleFiles(event.target.files)} />
        </label>
      </Panel>

      <Panel title={`Library · ${visibleMedia.length}`} subtitle="Current hero video is highlighted below. Deleted uploads stay in Trash until emptied.">
        {visibleMedia.length === 0 ? (
          <p className="py-10 text-center text-xs text-mauve">No uploads yet. Add your first image or video above.</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {visibleMedia.map((item) => {
              const ref = `media:${item.id}`;
              const isHero = catalog.heroVideo === ref;
              return (
                <div key={item.id} className={`overflow-hidden rounded-xl border bg-white ${isHero ? "border-cerulean ring-2 ring-cerulean/15" : "border-line"}`}>
                  <div className="relative aspect-square bg-blush">
                    {item.type.startsWith("video") ? (
                      <video src={displayUrl(ref)} muted loop autoPlay playsInline className="size-full object-cover" />
                    ) : (
                      <img src={displayUrl(ref)} alt={item.name} className="size-full object-cover" />
                    )}
                    {isHero ? <span className="absolute left-2 top-2 rounded-full bg-cerulean px-2 py-1 text-[9px] font-bold text-white">Hero video</span> : null}
                  </div>
                  <div className="p-2.5">
                    <p className="truncate text-[11px] font-semibold text-navy">{item.name}</p>
                    <p className="mt-0.5 text-[10px] text-mauve">{formatBytes(item.size)} · {item.type.split("/")[1]}</p>
                    <div className="mt-2 flex gap-2">
                      {item.type.startsWith("video") ? (
                        <button onClick={() => onHero(ref)} className="text-[10px] font-bold text-cerulean hover:underline">Use as hero</button>
                      ) : null}
                      <button onClick={() => onTrash("media", item.name, { ...item, ref })} className="ml-auto text-[10px] font-bold text-berry hover:underline">Move to trash</button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Panel>
    </div>
  );
}

function ContentEditor({
  catalog,
  displayUrl,
  upload,
  onTrash,
  onChange,
}: {
  catalog: CatalogData;
  displayUrl: (url: string) => string;
  upload: (file: File) => Promise<string>;
  onTrash: TrashHandler;
  onChange: (catalog: CatalogData) => void;
}) {
  const [tab, setTab] = useState<ContentTab>("banners");
  const mutate = (fn: (draft: CatalogData) => void) => {
    const draft = clone(catalog);
    fn(draft);
    onChange(draft);
  };

  return (
    <Panel title="Home page content" subtitle="Edit the banners, customer reviews and FAQs shown on the home page.">
      <div className="mb-5 flex gap-1 rounded-full bg-sand p-1">
        {contentTabs.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.key}
              onClick={() => setTab(item.key)}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-full py-2 text-[11px] font-bold transition ${
                tab === item.key ? "bg-white text-plum shadow-sm" : "text-mauve hover:text-berry"
              }`}
            >
              <Icon className="size-3.5" /> {item.label}
            </button>
          );
        })}
      </div>

      {tab === "banners" ? (
        <div className="grid gap-3 md:grid-cols-2">
          {catalog.banners.map((banner, index) => (
            <div key={banner.key} className="rounded-xl border border-line p-3">
              <div className="mb-2 flex items-center justify-between">
                <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-mauve">Banner {index + 1}</p>
                <button
                  onClick={() => onTrash("banner", banner.headline || `Banner ${index + 1}`, banner)}
                  className="text-mauve hover:text-berry"
                  aria-label={`Move banner ${index + 1} to trash`}
                >
                  <Trash2 className="size-3.5" />
                </button>
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                <ContentInput label="Eyebrow" value={banner.eyebrow ?? ""} onChange={(value) => mutate((draft) => { draft.banners[index].eyebrow = value; })} />
                <ContentInput label="CTA label" value={banner.ctaLabel ?? ""} onChange={(value) => mutate((draft) => { draft.banners[index].ctaLabel = value; })} />
              </div>
              <ContentInput label="Headline" value={banner.headline ?? ""} onChange={(value) => mutate((draft) => { draft.banners[index].headline = value; })} />
              <ContentInput label="CTA link" value={banner.ctaHref ?? ""} onChange={(value) => mutate((draft) => { draft.banners[index].ctaHref = value; })} />
              <div className="mt-2 flex items-center gap-2">
                {banner.image ? <img src={displayUrl(banner.image)} alt="" className="size-12 rounded-lg object-cover" /> : null}
                <label className="cursor-pointer rounded-full border border-line px-3 py-1.5 text-[10px] font-bold text-berry hover:bg-blush">
                  Upload image
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (event) => {
                      const file = event.target.files?.[0];
                      if (!file) return;
                      const image = await upload(file);
                      mutate((draft) => { draft.banners[index].image = image; });
                    }}
                  />
                </label>
              </div>
            </div>
          ))}
          <button
            onClick={() =>
              mutate((draft) => {
                draft.banners.push({
                  id: `ban_${Date.now()}`,
                  key: `banner-${Date.now()}`,
                  eyebrow: "New story",
                  headline: "A new little moment",
                  body: null,
                  image: null,
                  ctaLabel: "Explore",
                  ctaHref: "/shop",
                  sortOrder: draft.banners.length + 1,
                } as Banner);
              })
            }
            className="flex min-h-40 items-center justify-center rounded-xl border border-dashed border-line text-xs font-semibold text-mauve hover:border-berry hover:text-berry"
          >
            <Plus className="mr-1 size-4" /> Add banner
          </button>
        </div>
      ) : null}

      {tab === "testimonials" ? (
        <div className="grid gap-3 md:grid-cols-2">
          {catalog.testimonials.map((testimonial, index) => (
            <div key={testimonial.id} className="rounded-xl border border-line p-3">
              <div className="flex justify-between">
                <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-mauve">Review {index + 1}</p>
                <button onClick={() => onTrash("testimonial", testimonial.authorName, testimonial)} className="text-mauve hover:text-berry" aria-label={`Move testimonial ${index + 1} to trash`}>
                  <Trash2 className="size-3.5" />
                </button>
              </div>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                <ContentInput label="Author" value={testimonial.authorName} onChange={(value) => mutate((draft) => { draft.testimonials[index].authorName = value; })} />
                <ContentInput label="Location" value={testimonial.location ?? ""} onChange={(value) => mutate((draft) => { draft.testimonials[index].location = value; })} />
              </div>
              <ContentInput label="Quote" value={testimonial.quote} onChange={(value) => mutate((draft) => { draft.testimonials[index].quote = value; })} />
              <ContentInput label="Rating" value={String(testimonial.rating)} onChange={(value) => mutate((draft) => { draft.testimonials[index].rating = Number(value) || 5; })} />
            </div>
          ))}
          <button
            onClick={() =>
              mutate((draft) => {
                draft.testimonials.push({
                  id: `test_${Date.now()}`,
                  authorName: "Happy parent",
                  location: "Erode",
                  quote: "The fabric is so gentle on my little one.",
                  rating: 5,
                } as Testimonial);
              })
            }
            className="flex min-h-40 items-center justify-center rounded-xl border border-dashed border-line text-xs font-semibold text-mauve hover:border-berry hover:text-berry"
          >
            <Plus className="mr-1 size-4" /> Add testimonial
          </button>
        </div>
      ) : null}

      {tab === "faqs" ? (
        <div className="space-y-3">
          {catalog.faqs.map((faq, index) => (
            <div key={faq.id} className="rounded-xl border border-line p-3">
              <div className="flex justify-between">
                <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-mauve">FAQ {index + 1}</p>
                <button onClick={() => onTrash("faq", faq.question, faq)} className="text-mauve hover:text-berry" aria-label={`Move FAQ ${index + 1} to trash`}>
                  <Trash2 className="size-3.5" />
                </button>
              </div>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                <ContentInput label="Question" value={faq.question} onChange={(value) => mutate((draft) => { draft.faqs[index].question = value; })} />
                <ContentInput label="Category" value={faq.category ?? ""} onChange={(value) => mutate((draft) => { draft.faqs[index].category = value; })} />
              </div>
              <ContentInput label="Answer" value={faq.answer} onChange={(value) => mutate((draft) => { draft.faqs[index].answer = value; })} />
            </div>
          ))}
          <button
            onClick={() =>
              mutate((draft) => {
                draft.faqs.push({ id: `faq_${Date.now()}`, question: "New question?", answer: "Add an answer here.", category: "General" } as Faq);
              })
            }
            className="flex w-full items-center justify-center rounded-xl border border-dashed border-line py-4 text-xs font-semibold text-mauve hover:border-berry hover:text-berry"
          >
            <Plus className="mr-1 size-4" /> Add FAQ
          </button>
        </div>
      ) : null}
    </Panel>
  );
}

function ContentInput({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <label className="block text-[10px] font-semibold text-navy/80">
      {label}
      <input value={value} onChange={(event) => onChange(event.target.value)} className="field mt-1 h-9 text-xs" />
    </label>
  );
}

function ContactPanel({ contact, onSave }: { contact: ContactInfo; onSave: (contact: ContactInfo) => void }) {
  const [draft, setDraft] = useState<ContactInfo>(contact ?? defaultContact);
  useEffect(() => setDraft(contact ?? defaultContact), [contact]);
  const set = (key: keyof ContactInfo, value: string) => setDraft((current) => ({ ...current, [key]: value }));

  return (
    <Panel title="Contact details" subtitle="These appear in the footer, contact section and WhatsApp button. Edit them, then click Save.">
      <div className="grid gap-3 sm:grid-cols-2">
        <AdminField label="Email">
          <input className="field" type="email" value={draft.email} onChange={(event) => set("email", event.target.value)} />
        </AdminField>
        <AdminField label="Phone">
          <input className="field" value={draft.phone} onChange={(event) => set("phone", event.target.value)} placeholder="+91 95979 58497" />
        </AdminField>
        <AdminField label="Address">
          <input className="field" value={draft.address} onChange={(event) => set("address", event.target.value)} />
        </AdminField>
        <AdminField label="WhatsApp link">
          <input className="field" value={draft.whatsapp} onChange={(event) => set("whatsapp", event.target.value)} placeholder="https://wa.me/…" />
        </AdminField>
        <AdminField label="Instagram URL">
          <input className="field" value={draft.instagram} onChange={(event) => set("instagram", event.target.value)} />
        </AdminField>
        <AdminField label="Facebook URL">
          <input className="field" value={draft.facebook} onChange={(event) => set("facebook", event.target.value)} />
        </AdminField>
        <AdminField label="YouTube URL">
          <input className="field" value={draft.youtube} onChange={(event) => set("youtube", event.target.value)} />
        </AdminField>
      </div>
      <div className="mt-4 flex flex-wrap gap-2 text-xs text-mauve">
        <span className="inline-flex items-center gap-1 rounded-full bg-blush px-3 py-1.5 font-semibold text-berry"><Mail className="size-3.5" /> Email</span>
        <span className="inline-flex items-center gap-1 rounded-full bg-blush px-3 py-1.5 font-semibold text-berry"><Phone className="size-3.5" /> Call</span>
        <span className="inline-flex items-center gap-1 rounded-full bg-blush px-3 py-1.5 font-semibold text-berry"><MessageCircle className="size-3.5" /> WhatsApp</span>
        <span className="inline-flex items-center gap-1 rounded-full bg-blush px-3 py-1.5 font-semibold text-berry"><AtSign className="size-3.5" /> Instagram</span>
        <span className="inline-flex items-center gap-1 rounded-full bg-blush px-3 py-1.5 font-semibold text-berry"><Share2 className="size-3.5" /> Facebook</span>
        <span className="inline-flex items-center gap-1 rounded-full bg-blush px-3 py-1.5 font-semibold text-berry"><Video className="size-3.5" /> YouTube</span>
      </div>
      <button onClick={() => onSave(draft)} className="btn btn-primary mt-5 h-10 px-6 text-xs">
        <Save className="size-4" /> Save contact links
      </button>
    </Panel>
  );
}

type LocalOrder = {
  id: string;
  number: string;
  email: string;
  total: number;
  status: string;
  paymentMethod: string;
  createdAt: string;
};

function useLocalOrders() {
  const [orders, setOrders] = useState<LocalOrder[]>([]);
  useEffect(() => {
    setOrders(readJson<LocalOrder[]>("babycon.orders", []));
  }, []);
  return [orders, setOrders] as const;
}

function OrdersSection({ notify }: { notify: (message: string) => void }) {
  const [orders, setOrders] = useLocalOrders();
  const subscribers = readJson<string[]>("babycon.newsletter", []);

  function setStatus(index: number, status: string) {
    const next = orders.map((order, i) => (i === index ? { ...order, status } : order));
    localStorage.setItem("babycon.orders", JSON.stringify(next));
    setOrders(next);
    notify("Order status updated");
  }

  return (
    <div className="space-y-6">
      <Panel title={`Orders · ${orders.length}`} subtitle="Checkout orders saved in this browser.">
        {orders.length === 0 ? (
          <p className="py-10 text-center text-xs text-mauve">No orders yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-xs">
              <thead className="text-[10px] uppercase tracking-[0.12em] text-mauve">
                <tr><th className="pb-2">Order</th><th className="pb-2">Customer</th><th className="pb-2">Total</th><th className="pb-2">Payment</th><th className="pb-2">Status</th></tr>
              </thead>
              <tbody className="divide-y divide-line">
                {orders.map((order, index) => (
                  <tr key={order.id}>
                    <td className="py-2.5 font-semibold text-navy">{order.number}</td>
                    <td className="py-2.5 text-mauve">{order.email}</td>
                    <td className="py-2.5 text-plum">₹{order.total}</td>
                    <td className="py-2.5 text-mauve">{order.paymentMethod}</td>
                    <td className="py-2.5">
                      <select value={order.status} onChange={(event) => setStatus(index, event.target.value)} className="rounded-lg border border-line bg-white px-2 py-1 text-[11px]">
                        {["PENDING", "CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED"].map((status) => (
                          <option key={status}>{status}</option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
      <Panel title={`Newsletter · ${subscribers.length}`} subtitle="Subscribers stored locally.">
        <div className="flex flex-wrap gap-2">
          {subscribers.length === 0 ? <p className="text-xs text-mauve">No subscribers yet.</p> : null}
          {subscribers.map((email) => (
            <span key={email} className="rounded-full bg-blush px-3 py-1.5 text-[11px] font-semibold text-berry">{email}</span>
          ))}
        </div>
      </Panel>
    </div>
  );
}

const trashLabels: Record<TrashKind, string> = {
  product: "Product",
  category: "Category",
  collection: "Collection",
  banner: "Banner",
  testimonial: "Testimonial",
  faq: "FAQ",
  media: "Upload",
};

function TrashSection({
  items,
  displayUrl,
  onRestore,
  onDeleteForever,
  onEmpty,
}: {
  items: TrashItem[];
  displayUrl: (url: string) => string;
  onRestore: (id: string) => void;
  onDeleteForever: (id: string) => Promise<void>;
  onEmpty: () => Promise<void>;
}) {
  function previewUrl(item: TrashItem): string | null {
    const data = item.data as { image?: unknown; images?: { url?: string }[] } | null;
    if (typeof data?.image === "string" && data.image) return data.image;
    const first = data?.images?.[0]?.url;
    return typeof first === "string" && first ? first : null;
  }

  return (
    <div className="space-y-6">
      <Panel
        title={`Trash · ${items.length}`}
        subtitle="Removed items stay here until you restore them or delete them forever."
        action={
          items.length > 0 ? (
            <button onClick={() => void onEmpty()} className="btn btn-outline h-9 border-berry/30 px-4 text-xs text-berry hover:border-berry">
              <Trash2 className="size-4" /> Empty trash
            </button>
          ) : undefined
        }
      >
        {items.length === 0 ? (
          <div className="py-12 text-center">
            <Trash2 className="mx-auto size-8 text-mauve/50" />
            <p className="mt-3 text-sm font-semibold text-plum">Nothing in the trash</p>
            <p className="mt-1 text-xs text-mauve">Deleted products, categories, collections, media and content will appear here.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {items.map((item) => {
              const preview = previewUrl(item);
              return (
                <div key={item.id} className="flex flex-wrap items-center gap-3 rounded-xl border border-line bg-white p-3">
                  {preview ? (
                    <img src={displayUrl(preview)} alt="" className="size-12 rounded-lg bg-blush object-cover" />
                  ) : (
                    <span className="flex size-12 items-center justify-center rounded-lg bg-blush text-berry">
                      <Trash2 className="size-4" />
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-blush px-2 py-0.5 text-[10px] font-bold text-berry">{trashLabels[item.kind]}</span>
                      <p className="truncate text-xs font-semibold text-navy">{item.label}</p>
                    </div>
                    <p className="mt-1 text-[10px] text-mauve">Deleted {new Date(item.deletedAt).toLocaleString()}</p>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => onRestore(item.id)} className="btn btn-outline h-8 border-cerulean/30 px-3 text-[11px] text-cerulean hover:border-cerulean">
                      <RotateCcw className="size-3.5" /> Restore
                    </button>
                    <button onClick={() => void onDeleteForever(item.id)} className="btn btn-outline h-8 border-berry/30 px-3 text-[11px] text-berry hover:border-berry">
                      Delete forever
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Panel>
    </div>
  );
}

function Settings({
  catalog,
  media,
  displayUrl,
  upload,
  contact,
  onContact,
  onHero,
  onPoster,
  onAgeGroups,
  onReset,
}: {
  catalog: CatalogData;
  media: MediaMeta[];
  displayUrl: (url: string) => string;
  upload: (file: File) => Promise<string>;
  contact: ContactInfo;
  onContact: (contact: ContactInfo) => void;
  onHero: (ref: string) => void;
  onPoster: (ref: string) => void;
  onAgeGroups: (groups: AgeGroup[]) => void;
  onReset: () => void;
}) {
  const videos = media.filter((item) => item.type.startsWith("video"));

  function exportCatalog() {
    const blob = new Blob([JSON.stringify(catalog, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "babycon-catalog.json";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <Panel title="How to update your store" subtitle="Everything on this page changes what customers see on the live storefront.">
        <div className="grid gap-3 text-xs sm:grid-cols-3">
          <div className="rounded-xl bg-sand p-3">
            <p className="font-bold text-navy">1. Contact details</p>
            <p className="mt-1 leading-relaxed text-mauve">Phone, email, address, WhatsApp and social links. Edit them, then click <strong className="text-navy">Save contact links</strong>.</p>
          </div>
          <div className="rounded-xl bg-sand p-3">
            <p className="font-bold text-navy">2. Home page look</p>
            <p className="mt-1 leading-relaxed text-mauve">Change the hero video, cover photo and the round <strong className="text-navy">Shop by age</strong> photos.</p>
          </div>
          <div className="rounded-xl bg-sand p-3">
            <p className="font-bold text-navy">3. Shop by age circles</p>
            <p className="mt-1 leading-relaxed text-mauve">Add a new circle, rename it, change its link or delete it. Click <strong className="text-navy">Save age circles</strong> when finished.</p>
          </div>
        </div>
        <p className="mt-3 text-[11px] leading-relaxed text-mauve">
          Changes are saved and normally appear on the live site within a few seconds.
        </p>
      </Panel>

      <ContactPanel contact={contact} onSave={onContact} />
      <Panel title="Home page video (hero)" subtitle="Choose an uploaded video or keep the bundled default. This plays at the top of the home page.">
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => onHero("/videos/hero.mp4")}
            className={`rounded-full border px-4 py-2 text-xs font-bold ${catalog.heroVideo === "/videos/hero.mp4" ? "border-plum bg-plum text-white" : "border-line bg-white text-navy"}`}
          >
            Bundled default
          </button>
          {videos.map((item) => (
            <button
              key={item.id}
              onClick={() => onHero(`media:${item.id}`)}
              className={`rounded-full border px-4 py-2 text-xs font-bold ${catalog.heroVideo === `media:${item.id}` ? "border-plum bg-plum text-white" : "border-line bg-white text-navy"}`}
            >
              {item.name}
            </button>
          ))}
        </div>
        <p className="mt-3 text-[11px] text-mauve">Upload new videos in Photos &amp; videos, then come back here to select one.</p>
      </Panel>

      <Panel title="Home page cover photo" subtitle="Shown while the hero video loads and on slower connections.">
        <div className="flex flex-wrap items-center gap-4">
          <img src={displayUrl(catalog.heroPoster)} alt="Current hero poster" className="h-24 w-40 rounded-xl object-cover" />
          <div>
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-line bg-white px-4 py-2 text-xs font-bold text-berry hover:bg-blush">
              <Upload className="size-3.5" /> Upload cover photo
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={async (event) => {
                  const file = event.target.files?.[0];
                  if (file) onPoster(await upload(file));
                }}
              />
            </label>
            <p className="mt-2 text-[10px] text-mauve">Use a wide photo for the best result. Changes save automatically.</p>
          </div>
        </div>
      </Panel>

      <AgeCirclesPanel
        ageGroups={catalog.ageGroups ?? defaultAgeGroups}
        displayUrl={displayUrl}
        upload={upload}
        onSave={onAgeGroups}
      />

      <Panel title="Store details" subtitle="These come from Contact details above and appear in the storefront footer.">
        <div className="grid gap-3 text-xs text-mauve sm:grid-cols-3">
          <div className="rounded-xl bg-sand p-3"><p className="font-bold text-navy">Location</p><p className="mt-1">{contact.address}</p></div>
          <div className="rounded-xl bg-sand p-3"><p className="font-bold text-navy">Email</p><p className="mt-1 break-all">{contact.email}</p></div>
          <div className="rounded-xl bg-sand p-3"><p className="font-bold text-navy">Phone</p><p className="mt-1">{contact.phone}</p></div>
        </div>
      </Panel>

      <Panel title="Backup and reset" subtitle="Download a copy of your catalog or start again from the original demo content.">
        <div className="flex flex-wrap gap-2">
          <button onClick={exportCatalog} className="btn btn-outline h-10 px-5 text-xs"><Download className="size-4" /> Export catalog JSON</button>
          <button onClick={onReset} className="btn h-10 border border-berry/30 bg-berry/10 px-5 text-xs text-berry hover:bg-berry/20">
            <RotateCcw className="size-4" /> Reset studio
          </button>
        </div>
        <p className="mt-3 text-[11px] leading-relaxed text-mauve">
          Catalog edits are published for every visitor. Photos and videos are stored securely; if uploading is unavailable, they stay in this browser.
        </p>
      </Panel>
    </div>
  );
}

function AgeCirclesPanel({
  ageGroups,
  displayUrl,
  upload,
  onSave,
}: {
  ageGroups: AgeGroup[];
  displayUrl: (url: string) => string;
  upload: (file: File) => Promise<string>;
  onSave: (groups: AgeGroup[]) => void;
}) {
  const ageGroupsKey = JSON.stringify(ageGroups);
  const [draft, setDraft] = useState<AgeGroup[]>(ageGroups);
  useEffect(() => setDraft(JSON.parse(ageGroupsKey) as AgeGroup[]), [ageGroupsKey]);

  const update = (index: number, patch: Partial<AgeGroup>) =>
    setDraft((current) => current.map((group, i) => (i === index ? { ...group, ...patch } : group)));

  const add = () =>
    setDraft((current) => [
      ...current,
      {
        id: `age_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
        label: "New age",
        sub: "Tell customers",
        href: "/shop?sort=newest",
        image: current[0]?.image ?? defaultAgeGroups[0].image,
      },
    ]);

  const move = (index: number, direction: -1 | 1) =>
    setDraft((current) => {
      const target = index + direction;
      if (target < 0 || target >= current.length) return current;
      const next = [...current];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });

  const remove = (index: number) => {
    if (!window.confirm("Remove this age circle?")) return;
    setDraft((current) => current.filter((_, i) => i !== index));
  };

  const changed = JSON.stringify(draft) !== ageGroupsKey;

  return (
    <Panel
      title="Shop by age circles"
      subtitle="These round photos appear at the top of the home page and in the Shop by Age menu."
      action={
        <button onClick={add} className="btn btn-outline h-9 px-4 text-xs">
          <Plus className="size-4" /> Add circle
        </button>
      }
    >
      {draft.length === 0 ? (
        <p className="rounded-xl border border-dashed border-line py-8 text-center text-xs text-mauve">
          No age circles yet. Click <strong className="text-navy">Add circle</strong> to create one.
        </p>
      ) : (
        <div className="space-y-3">
          {draft.map((group, index) => (
            <div key={group.id} className="grid gap-3 rounded-xl border border-line p-3 sm:grid-cols-[104px_1fr_auto]">
              <div className="text-center">
                {group.image ? (
                  <img src={displayUrl(group.image)} alt={group.label} className="mx-auto aspect-square w-24 rounded-full object-cover" />
                ) : (
                  <div className="mx-auto flex aspect-square w-24 items-center justify-center rounded-full bg-blush text-[10px] text-mauve">No photo</div>
                )}
                <label className="mt-2 inline-flex cursor-pointer items-center gap-1 text-[10px] font-bold text-berry hover:underline">
                  <Upload className="size-3" /> Change photo
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (event) => {
                      const file = event.target.files?.[0];
                      if (file) update(index, { image: await upload(file) });
                    }}
                  />
                </label>
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                <AdminField label="Circle title">
                  <input className="field" value={group.label} onChange={(event) => update(index, { label: event.target.value })} placeholder="NB – 3M" />
                </AdminField>
                <AdminField label="Small text">
                  <input className="field" value={group.sub} onChange={(event) => update(index, { sub: event.target.value })} placeholder="Newborn" />
                </AdminField>
                <div className="sm:col-span-2">
                  <AdminField label="Link when clicked">
                    <input className="field" value={group.href} onChange={(event) => update(index, { href: event.target.value })} placeholder="/collections/new-born-essentials" />
                  </AdminField>
                </div>
              </div>
              <div className="flex items-start gap-1 sm:flex-col">
                <button
                  onClick={() => move(index, -1)}
                  disabled={index === 0}
                  title="Move left"
                  aria-label="Move circle left"
                  className="rounded-lg border border-line px-2 py-1.5 text-xs text-navy disabled:opacity-30"
                >
                  ←
                </button>
                <button
                  onClick={() => move(index, 1)}
                  disabled={index === draft.length - 1}
                  title="Move right"
                  aria-label="Move circle right"
                  className="rounded-lg border border-line px-2 py-1.5 text-xs text-navy disabled:opacity-30"
                >
                  →
                </button>
                <button
                  onClick={() => remove(index)}
                  title="Delete circle"
                  aria-label="Delete circle"
                  className="rounded-lg border border-berry/30 px-2 py-1.5 text-berry hover:bg-berry/10"
                >
                  <Trash2 className="size-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button
          onClick={() =>
            onSave(
              draft.map((group) => ({
                ...group,
                label: group.label.trim() || "Age",
                href: group.href.trim() || "/shop",
              })),
            )
          }
          className="btn btn-primary h-10 px-6 text-xs"
        >
          <Save className="size-4" /> Save age circles
        </button>
        <button onClick={() => setDraft(ageGroups)} disabled={!changed} className="btn btn-outline h-10 px-5 text-xs disabled:opacity-40">
          Cancel changes
        </button>
        {changed ? <span className="text-[11px] font-semibold text-berry">Unsaved changes</span> : null}
      </div>
      <p className="mt-3 text-[11px] leading-relaxed text-mauve">
        Tip: use a square photo. Link examples: <code>/collections/new-born-essentials</code> or <code>/shop?sort=newest</code>.
      </p>
    </Panel>
  );
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
