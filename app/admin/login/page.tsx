import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Database, Package, ShieldCheck } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { LoginForm } from "./login-form";

export const metadata: Metadata = {
  title: "Admin sign in",
  description: "Sign in to the Babycon studio.",
  robots: { index: false, follow: false },
};

export default function AdminLoginPage() {
  return (
    <main className="grid min-h-svh bg-cream lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <section className="flex min-h-svh flex-col px-5 py-6 sm:px-10 lg:px-14 xl:px-20">
        <div className="flex items-center justify-between gap-4">
          <Logo />
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-[9.5px] uppercase tracking-[0.16em] text-ink/55 transition-colors hover:text-clay"
          >
            <ArrowLeft className="size-3" aria-hidden />
            Back to store
          </Link>
        </div>

        <div className="mx-auto flex w-full max-w-[400px] flex-1 flex-col justify-center py-12">
          <p className="eyebrow text-clay">Babycon studio</p>
          <h1 className="mt-3 font-serif text-[42px] font-light leading-[1.02] tracking-[-0.03em] text-ink sm:text-[52px]">
            Welcome back.
          </h1>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">
            Sign in to manage products, orders and the little details behind the store.
          </p>

          <LoginForm />
        </div>

        <div className="flex flex-col gap-2 border-t border-line pt-5 text-[9px] uppercase tracking-[0.16em] text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <span>Protected staff area</span>
          <span>Admin · Manager · Viewer</span>
        </div>
      </section>

      <aside className="relative hidden overflow-hidden bg-forest lg:block">
        <Image
          src="/images/banners/hero-1.jpg"
          alt="A softly styled newborn essentials set from Babycon"
          fill
          priority
          sizes="50vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-forest via-forest/35 to-forest/5" />

        <div className="absolute inset-x-0 bottom-0 p-10 text-cream xl:p-14">
          <p className="eyebrow text-cream/55">The studio</p>
          <blockquote className="mt-4 max-w-md font-serif text-[34px] font-light leading-[1.12] tracking-[-0.02em] xl:text-[40px]">
            “Every piece begins with the fabric.”
          </blockquote>
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-cream/65">
            Small-batch essentials, made with care in Chennai — and a catalog that is now
            fully in your hands.
          </p>

          <div className="mt-8 flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-cream/15 bg-cream/5 px-3 py-1.5 text-[9px] uppercase tracking-[0.14em] text-cream/70">
              <Package className="size-3" aria-hidden />
              104 products
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-cream/15 bg-cream/5 px-3 py-1.5 text-[9px] uppercase tracking-[0.14em] text-cream/70">
              <Database className="size-3" aria-hidden />
              PostgreSQL seeded
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-cream/15 bg-cream/5 px-3 py-1.5 text-[9px] uppercase tracking-[0.14em] text-cream/70">
              <ShieldCheck className="size-3" aria-hidden />
              JWT sessions · 7 days
            </span>
          </div>
        </div>
      </aside>
    </main>
  );
}
