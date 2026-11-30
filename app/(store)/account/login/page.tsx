import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, Leaf, Package, ShieldCheck } from "lucide-react";
import { auth } from "@/auth";
import { Logo } from "@/components/brand/logo";
import { CustomerLoginForm } from "./login-form";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to your Babycon account to track orders and save your favourites.",
};

export default async function CustomerLoginPage() {
  const session = await auth();
  if (session?.user) redirect("/account");

  return (
    <main className="grid min-h-[calc(100svh-72px)] bg-cream lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]">
      <section className="flex flex-col px-5 py-12 sm:px-10 lg:px-14 xl:px-20">
        <div className="mx-auto flex w-full max-w-[400px] flex-1 flex-col justify-center">
          <Link href="/" className="mb-10 inline-flex lg:hidden">
            <Logo />
          </Link>
          <p className="eyebrow text-clay">Your account</p>
          <h1 className="mt-3 font-serif text-[42px] font-light leading-[1.02] tracking-[-0.03em] text-ink sm:text-[52px]">
            Welcome back.
          </h1>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">
            Sign in to track orders, keep your wishlist and check out faster.
          </p>

          <CustomerLoginForm />

          <p className="mt-6 text-center text-sm text-muted-foreground">
            New to Babycon?{" "}
            <Link href="/account/register" className="text-ink underline decoration-line underline-offset-4 hover:text-coral">
              Create an account
            </Link>
          </p>
        </div>

        <div className="mx-auto mt-10 flex w-full max-w-[400px] flex-col gap-2 border-t border-line pt-5 text-[9px] uppercase tracking-[0.16em] text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <span>Customer account</span>
          <Link href="/admin/login" className="hover:text-ink">
            Staff sign in
          </Link>
        </div>
      </section>

      <aside className="relative hidden overflow-hidden bg-forest lg:block">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.08),transparent_55%)]" />
        <div className="relative flex h-full flex-col justify-end p-10 text-cream xl:p-14">
          <p className="eyebrow text-cream/55">Made for the little things</p>
          <blockquote className="mt-4 max-w-md font-serif text-[34px] font-light leading-[1.12] tracking-[-0.02em] xl:text-[40px]">
            “Softness they wear, calm you keep.”
          </blockquote>
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-cream/65">
            Small-batch essentials in gentle fabrics, delivered across India.
          </p>

          <div className="mt-8 flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-cream/15 bg-cream/5 px-3 py-1.5 text-[9px] uppercase tracking-[0.14em] text-cream/70">
              <Package className="size-3" aria-hidden />
              Order tracking
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-cream/15 bg-cream/5 px-3 py-1.5 text-[9px] uppercase tracking-[0.14em] text-cream/70">
              <Leaf className="size-3" aria-hidden />
              Gentle fabrics
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-cream/15 bg-cream/5 px-3 py-1.5 text-[9px] uppercase tracking-[0.14em] text-cream/70">
              <ShieldCheck className="size-3" aria-hidden />
              Secure checkout
            </span>
          </div>

          <Link
            href="/shop"
            className="mt-10 inline-flex w-fit items-center gap-2 border-b border-cream/25 pb-1 text-[10px] uppercase tracking-[0.18em] text-cream/75 transition-colors hover:border-cream hover:text-cream"
          >
            Continue shopping
            <ArrowRight className="size-3.5" aria-hidden />
          </Link>
        </div>
      </aside>
    </main>
  );
}
