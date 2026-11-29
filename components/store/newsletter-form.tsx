"use client";

import { useState } from "react";
import { Check, Send } from "lucide-react";
import { toast } from "sonner";

export function NewsletterForm({ compact = false }: { compact?: boolean }) {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);

  return (
    <form
      className="w-full"
      onSubmit={(event) => {
        event.preventDefault();
        if (!email.trim()) return;
        setDone(true);
        setEmail("");
        toast.success("You're on the list — welcome to Babycon.");
        window.setTimeout(() => setDone(false), 3000);
      }}
    >
      <div
        className={
          compact
            ? "flex items-center gap-2 rounded-full border border-cream/25 bg-cream/10 p-1.5 pl-4"
            : "flex items-center gap-2 rounded-full border border-line bg-white p-1.5 pl-5 shadow-sm"
        }
      >
        <input
          type="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="Your email address"
          aria-label="Email address"
          className={
            compact
              ? "h-9 min-w-0 flex-1 bg-transparent text-sm text-cream outline-none placeholder:text-cream/50"
              : "h-9 min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-muted-foreground"
          }
        />
        <button
          type="submit"
          className={
            compact
              ? "inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-coral px-4 text-xs font-semibold text-white transition hover:bg-coral-dark"
              : "inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-coral px-4 text-xs font-semibold text-white transition hover:bg-coral-dark"
          }
        >
          {done ? <Check className="size-3.5" /> : <Send className="size-3.5" />}
          {done ? "Joined" : "Join"}
        </button>
      </div>
    </form>
  );
}
