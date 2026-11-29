"use client";

import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import { CircleExclamationPoint, Eye, EyeOff, LoaderCircle, LockKeyhole, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { loginAction, type LoginState } from "./actions";

const initialState: LoginState = {};

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <Button
      type="submit"
      size="lg"
      disabled={pending}
      className="h-11 w-full rounded-md bg-forest text-[11px] font-medium uppercase tracking-[0.18em] text-cream hover:bg-forest/90"
    >
      {pending ? (
        <>
          <LoaderCircle className="size-4 animate-spin" aria-hidden />
          Signing in…
        </>
      ) : (
        "Sign in to admin"
      )}
    </Button>
  );
}

export function LoginForm() {
  const [state, formAction] = useActionState(loginAction, initialState);
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  function fillDemoCredentials() {
    setEmail("admin@babycon.in");
    setPassword("BabyconAdmin2026!");
  }

  return (
    <form action={formAction} className="mt-8 space-y-5" noValidate>
      {state.error ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-md border border-destructive/20 bg-destructive/5 px-3.5 py-3 text-sm text-destructive"
        >
          <CircleExclamationPoint className="mt-0.5 size-4 shrink-0" aria-hidden />
          <p>{state.error}</p>
        </div>
      ) : null}

      <div className="space-y-2">
        <Label htmlFor="email" className="text-[11px] uppercase tracking-[0.14em] text-ink/70">
          Email address
        </Label>
        <div className="relative">
          <Mail
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="username"
            inputMode="email"
            placeholder="you@babycon.in"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            aria-invalid={Boolean(state.error)}
            className="h-11 rounded-md border-line bg-white pl-9 text-sm"
          />
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between gap-4">
          <Label htmlFor="password" className="text-[11px] uppercase tracking-[0.14em] text-ink/70">
            Password
          </Label>
          <span className="text-[11px] text-muted-foreground">Staff accounts only</span>
        </div>
        <div className="relative">
          <LockKeyhole
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <Input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            placeholder="••••••••••••"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            aria-invalid={Boolean(state.error)}
            className="h-11 rounded-md border-line bg-white pl-9 pr-11 text-sm"
          />
          <button
            type="button"
            onClick={() => setShowPassword((visible) => !visible)}
            className="absolute right-2 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-muted hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? (
              <EyeOff className="size-4" aria-hidden />
            ) : (
              <Eye className="size-4" aria-hidden />
            )}
          </button>
        </div>
      </div>

      <SubmitButton />

      <div className="rounded-md border border-dashed border-line bg-sand/50 px-3.5 py-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
              Demo access
            </p>
            <p className="mt-1 text-sm text-ink">admin@babycon.in</p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={fillDemoCredentials}
            className="h-8 rounded-md border-line bg-white text-[10px] uppercase tracking-[0.14em]"
          >
            Use demo login
          </Button>
        </div>
      </div>
    </form>
  );
}
