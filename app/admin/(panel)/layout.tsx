import Link from "next/link";
import { redirect } from "next/navigation";
import type { Role } from "@prisma/client";
import { ExternalLink, LogOut } from "lucide-react";
import { auth } from "@/auth";
import { AdminNav } from "@/components/admin/admin-nav";
import { Logo } from "@/components/brand/logo";
import { initials } from "@/lib/format";
import { signOutAction } from "../actions";

export const instant = false;

const STAFF_ROLES = new Set<Role>(["ADMIN", "MANAGER", "VIEWER"]);

export default async function AdminPanelLayout({ children }: LayoutProps<"/admin">) {
  const session = await auth();

  if (!session?.user?.role || !STAFF_ROLES.has(session.user.role)) {
    redirect("/admin/login");
  }

  const userName = session.user.name ?? "Babycon team";
  const userInitials = initials(userName);

  return (
    <div className="min-h-svh bg-[#f7f3ec] lg:grid lg:grid-cols-[256px_minmax(0,1fr)]">
      <aside className="bg-forest text-cream lg:sticky lg:top-0 lg:flex lg:h-svh lg:flex-col">
        <div className="flex h-16 items-center justify-between px-5 lg:h-auto lg:px-6 lg:pb-7 lg:pt-7">
          <Logo className="text-cream" />
          <span className="text-[9px] uppercase tracking-[0.22em] text-cream/45 lg:hidden">
            Admin
          </span>
          <form action={signOutAction} className="hidden lg:block">
            <button
              type="submit"
              className="text-[9px] uppercase tracking-[0.18em] text-cream/40 transition-colors hover:text-cream"
            >
              Sign out
            </button>
          </form>
        </div>

        <div className="px-4 pb-4 lg:hidden">
          <AdminNav layout="horizontal" />
        </div>

        <div className="hidden px-4 lg:block">
          <AdminNav />
        </div>

        <div className="mt-auto hidden p-4 lg:block">
          <div className="rounded-lg border border-white/10 bg-white/5 p-3">
            <div className="flex items-center gap-3">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-clay/25 text-[11px] font-medium text-cream">
                {userInitials}
              </div>
              <div className="min-w-0">
                <p className="truncate text-[12.5px] leading-tight text-cream">{userName}</p>
                <p className="mt-1 truncate text-[9px] uppercase tracking-[0.16em] text-cream/45">
                  {session.user.role}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-2 flex items-center justify-between gap-2 px-1">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-[9px] uppercase tracking-[0.16em] text-cream/45 transition-colors hover:text-cream"
            >
              View store
              <ExternalLink className="size-3" aria-hidden />
            </Link>
            <form action={signOutAction}>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 text-[9px] uppercase tracking-[0.16em] text-cream/45 transition-colors hover:text-cream"
              >
                Sign out
                <LogOut className="size-3" aria-hidden />
              </button>
            </form>
          </div>
        </div>
      </aside>

      <div className="flex min-h-svh flex-col">
        <header className="flex h-14 items-center justify-between border-b border-line bg-cream/85 px-5 backdrop-blur lg:h-16 lg:px-10">
          <p className="text-[9.5px] uppercase tracking-[0.2em] text-muted-foreground">
            Babycon studio
          </p>
          <div className="flex items-center gap-3">
            <span className="hidden text-[11px] text-muted-foreground sm:inline">
              {session.user.email}
            </span>
            <Link
              href="/"
              className="hidden items-center gap-1.5 text-[9.5px] uppercase tracking-[0.16em] text-ink/60 transition-colors hover:text-clay sm:inline-flex"
            >
              View store
              <ExternalLink className="size-3" aria-hidden />
            </Link>
            <span className="flex size-8 items-center justify-center rounded-full bg-forest text-[10px] font-medium text-cream lg:hidden">
              {userInitials}
            </span>
            <form action={signOutAction} className="lg:hidden">
              <button
                type="submit"
                aria-label="Sign out"
                className="flex size-8 items-center justify-center rounded-full border border-line bg-white text-ink/60 transition-colors hover:text-clay"
              >
                <LogOut className="size-3.5" aria-hidden />
              </button>
            </form>
          </div>
        </header>

        <main className="flex-1 px-5 py-6 sm:px-8 lg:px-10 lg:py-9">{children}</main>

        <footer className="flex flex-col gap-1 border-t border-line px-5 py-4 text-[9px] uppercase tracking-[0.16em] text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-10">
          <span>Babycon admin · Step 2 verification build</span>
          <span>All prices in INR · Asia/Kolkata</span>
        </footer>
      </div>
    </div>
  );
}
