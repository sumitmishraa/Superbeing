"use client";

import { useState } from "react";
import { useHydrated, useStore } from "@/lib/store";
import { cleanEmail } from "@/lib/validate";

/** Email sign-up for a coming-soon product. Preview store: the address is checked but not sent anywhere. */
export function NotifyForm({ slug }: { slug: string }) {
  const notify = useStore((s) => s.addNotify);
  const done = useStore((s) => s.notify.includes(slug));
  const hydrated = useHydrated();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");

  if (hydrated && done) return <p className="c-field c-enter p-4 text-[1rem] text-[var(--c-ink)]" role="status">You are on the list. We will email you when it is ready.</p>;

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        if (!cleanEmail(email)) return setError("Enter an email address like name@example.com.");
        notify(slug);
      }}
    >
      <label htmlFor="notify-email" className="c-h3 block">
        Email
      </label>
      <div className="mt-2 flex gap-2">
        <input
          id="notify-email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            setError("");
          }}
          aria-invalid={!!error}
          aria-describedby={error ? "notify-err" : undefined}
          className="c-input min-w-0 flex-1"
        />
        <button type="submit" className="btn btn-dark">
          Notify me
        </button>
      </div>
      {error && (
        <p id="notify-err" className="mt-2 text-[0.9375rem] font-medium text-[var(--c-ink)]" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}
