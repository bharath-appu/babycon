"use client";

import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import { CircleExclamationPoint, Eye, EyeOff, LoaderCircle, LockKeyhole, Mail, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { customerRegisterAction, type CustomerAuthState } from "../actions";

const initialState: CustomerAuthState = {};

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
          Creating account…
        </>
      ) : (
        "Create account"
      )}
    </Button>
  );
}

export function CustomerRegisterForm() {
  const [state, formAction] = useActionState(customerRegisterAction, initialState);
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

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
        <Label htmlFor="register-name" className="text-[11px] uppercase tracking-[0.14em] text-ink/70">
          Full name
        </Label>
        <div className="relative">
          <User
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <Input
            id="register-name"
            name="name"
            type="text"
            autoComplete="name"
            placeholder="Ananya Rao"
            required
            value={name}
            onChange={(event) => setName(event.target.value)}
            aria-invalid={Boolean(state.error)}
            className="h-11 rounded-md border-line bg-white pl-9 text-sm"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="register-email" className="text-[11px] uppercase tracking-[0.14em] text-ink/70">
          Email address
        </Label>
        <div className="relative">
          <Mail
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <Input
            id="register-email"
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            placeholder="you@example.com"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            aria-invalid={Boolean(state.error)}
            className="h-11 rounded-md border-line bg-white pl-9 text-sm"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="register-password" className="text-[11px] uppercase tracking-[0.14em] text-ink/70">
          Password
        </Label>
        <div className="relative">
          <LockKeyhole
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <Input
            id="register-password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            placeholder="At least 8 characters"
            required
            minLength={8}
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
            {showPassword ? <EyeOff className="size-4" aria-hidden /> : <Eye className="size-4" aria-hidden />}
          </button>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="register-confirm" className="text-[11px] uppercase tracking-[0.14em] text-ink/70">
          Confirm password
        </Label>
        <div className="relative">
          <LockKeyhole
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <Input
            id="register-confirm"
            name="confirmPassword"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            placeholder="Repeat your password"
            required
            minLength={8}
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            aria-invalid={Boolean(state.error)}
            className="h-11 rounded-md border-line bg-white pl-9 text-sm"
          />
        </div>
      </div>

      <SubmitButton />
    </form>
  );
}
