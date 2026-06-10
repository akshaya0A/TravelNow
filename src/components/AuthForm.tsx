"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { useState } from "react";

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const form = new FormData(e.currentTarget);
    const payload = Object.fromEntries(form.entries());

    const res = await fetch(`/api/auth/${mode}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(data.error ?? "Something went wrong");
      return;
    }
    router.push("/dashboard");
    router.refresh();
  }

  const isSignup = mode === "signup";

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      {isSignup && (
        <div>
          <label className="field-label" htmlFor="name">
            Full name
          </label>
          <input
            id="name"
            name="name"
            className="input"
            placeholder="Jordan Rivera"
            required
            minLength={2}
          />
        </div>
      )}
      <div>
        <label className="field-label" htmlFor="email">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          className="input"
          placeholder="you@email.com"
          required
        />
      </div>
      <div>
        <label className="field-label" htmlFor="password">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          className="input"
          placeholder={isSignup ? "At least 8 characters" : "••••••••"}
          required
          minLength={isSignup ? 8 : 1}
        />
      </div>
      {isSignup && (
        <div>
          <label className="field-label" htmlFor="location">
            Where are you based? <span className="muted">(optional)</span>
          </label>
          <input
            id="location"
            name="location"
            className="input"
            placeholder="Lisbon, Portugal"
          />
        </div>
      )}

      {error && (
        <div className="pill pill-coral w-full justify-center py-2">{error}</div>
      )}

      <button className="btn btn-primary w-full mt-1" disabled={loading}>
        {loading ? "Please wait…" : isSignup ? "Create my account" : "Log in"}
      </button>

      <p className="text-sm muted text-center">
        {isSignup ? (
          <>
            Already a member?{" "}
            <Link href="/login" className="link-coral">
              Log in
            </Link>
          </>
        ) : (
          <>
            New here?{" "}
            <Link href="/signup" className="link-coral">
              Join free
            </Link>
          </>
        )}
      </p>
    </form>
  );
}
