"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { createBrowserSupabase } from "@/lib/supabase";
import { BrandLogo } from "@/components/BrandLogo";

function AuthForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [shopName, setShopName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [agreedLegal, setAgreedLegal] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (params.get("mode") === "signup") setMode("signup");
  }, [params]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setLoading(true);
    const supabase = createBrowserSupabase();

    if (mode === "signin") {
      const { error: authError } = await supabase.auth.signInWithPassword({ email, password });
      setLoading(false);
      if (authError) {
        setError(authError.message);
        return;
      }
      router.push("/admin");
      router.refresh();
      return;
    }

    if (!agreedLegal) {
      setLoading(false);
      setError("Please agree to the Terms of Service and Privacy Policy to continue.");
      return;
    }

    const { data, error: signUpError } = await supabase.auth.signUp({ email, password });
    if (signUpError) {
      setLoading(false);
      setError(signUpError.message);
      return;
    }

    if (data.user && data.session) {
      const name = shopName.trim() || "My Shop";
      await supabase.from("merchants").upsert(
        {
          user_id: data.user.id,
          shop_name: name,
          plan: "starter",
          terms_accepted_at: new Date().toISOString(),
        },
        { onConflict: "user_id" }
      );
      try { localStorage.setItem("avenox_last_business", name); } catch {}
      setLoading(false);
      router.push("/admin");
      router.refresh();
      return;
    }

    setLoading(false);
    setMessage("Account created! Check your email to confirm (or disable email confirmation in Supabase Auth for instant signup).");
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[var(--bg)] px-4 py-12 text-[var(--ink)]">
      <div className="infiner-grid pointer-events-none absolute inset-0" />
      <div className="relative z-10 w-full max-w-md rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-2xl">
        <div className="mb-5 flex items-center justify-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface-2)] text-[var(--ink)]">
            <BrandLogo className="h-5 w-5" />
          </span>
          <span className="font-display text-base font-bold tracking-tight text-[var(--ink)]">Avenox OrderFlow</span>
        </div>

        <div className="grid grid-cols-2 gap-1 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] p-1">
          <button
            type="button"
            onClick={() => setMode("signin")}
            className={`min-h-[40px] rounded-lg text-xs font-semibold transition ${
              mode === "signin" ? "bg-[var(--ink)] text-[var(--bg)] shadow-sm" : "text-[var(--muted)] hover:text-[var(--ink)]"
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => setMode("signup")}
            className={`min-h-[40px] rounded-lg text-xs font-semibold transition ${
              mode === "signup" ? "bg-[var(--ink)] text-[var(--bg)] shadow-sm" : "text-[var(--muted)] hover:text-[var(--ink)]"
            }`}
          >
            Create Account
          </button>
        </div>

        <h1 className="font-display mt-5 text-xl font-bold text-[var(--ink)]">
          {mode === "signup" ? "Create your free seller account" : "Sign in to your console"}
        </h1>
        <p className="mt-1 text-xs text-[var(--muted)]">Includes 30 free orders/month. Upgrade anytime.</p>

        {error && <div className="mt-4 rounded-xl border border-red-500/30 bg-red-500/15 px-3 py-2 text-xs text-red-400">{error}</div>}
        {message && <div className="mt-4 rounded-xl border border-emerald-500/30 bg-emerald-500/15 px-3 py-2 text-xs text-emerald-400">{message}</div>}

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          {mode === "signup" && (
            <div>
              <label className="mb-1 block text-xs font-semibold text-[var(--ink)]">Business / Facebook Page Name</label>
              <input
                required
                value={shopName}
                onChange={(e) => setShopName(e.target.value)}
                placeholder="e.g. Dhaka Leather House"
                className="min-h-[44px] w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3.5 text-sm text-[var(--ink)] placeholder:text-[var(--muted)] outline-none focus:border-emerald-500"
              />
            </div>
          )}
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--ink)]">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="owner@yourshop.com"
              className="min-h-[44px] w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3.5 text-sm text-[var(--ink)] placeholder:text-[var(--muted)] outline-none focus:border-emerald-500"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--ink)]">Password</label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              className="min-h-[44px] w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3.5 text-sm text-[var(--ink)] placeholder:text-[var(--muted)] outline-none focus:border-emerald-500"
            />
          </div>

          {mode === "signup" && (
            <label className="flex items-start gap-2.5 text-xs text-[var(--muted)]">
              <input
                type="checkbox"
                checked={agreedLegal}
                onChange={(e) => setAgreedLegal(e.target.checked)}
                className="mt-0.5 h-4 w-4 shrink-0 accent-emerald-500"
              />
              <span>
                I am 18+ and agree to the{" "}
                <Link href="/legal#terms" target="_blank" className="text-emerald-400 underline">Terms</Link>,{" "}
                <Link href="/legal#privacy" target="_blank" className="text-emerald-400 underline">Privacy Policy</Link>, and{" "}
                <Link href="/legal#refund" target="_blank" className="text-emerald-400 underline">Refund Policy</Link>.
              </span>
            </label>
          )}

          <button
            type="submit"
            disabled={loading}
            className="min-h-[44px] w-full rounded-xl bg-emerald-600 text-sm font-semibold text-white transition hover:bg-emerald-500 disabled:opacity-50"
          >
            {loading ? "Please wait..." : mode === "signup" ? "Create Free Account" : "Sign In"}
          </button>
        </form>

        <Link href="/" className="mt-5 block text-center text-xs font-medium text-[var(--muted)] transition hover:text-[var(--ink)]">
          &larr; Back to Home
        </Link>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-xs text-[var(--muted)]">Loading...</div>}>
      <AuthForm />
    </Suspense>
  );
}