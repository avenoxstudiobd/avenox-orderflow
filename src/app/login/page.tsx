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
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [signupModal, setSignupModal] = useState<{
    type: "instant" | "confirm_email";
    email: string;
    shopName: string;
  } | null>(null);

  useEffect(() => {
    if (params.get("mode") === "signup") setMode("signup");
  }, [params]);

  function resetForm() {
    setShopName("");
    setEmail("");
    setPassword("");
    setAcceptedTerms(false);
    setError(null);
  }

  function switchMode(next: "signin" | "signup") {
    setMode(next);
    resetForm();
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (mode === "signup" && !acceptedTerms) {
      setError("Please confirm you are 18+ and accept the Terms & Privacy Policy.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createBrowserSupabase();
      const cleanEmail = email.trim();

      if (mode === "signin") {
        const { error: authError } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });
        if (authError) {
          setError(authError.message);
          return;
        }
        router.push("/admin");
        router.refresh();
        return;
      }

      const name = shopName.trim() || "My Shop";
      const { data, error: signUpError } = await supabase.auth.signUp({
        email: cleanEmail,
        password,
        options: { data: { shop_name: name } },
      });

      if (signUpError) {
        setError(signUpError.message);
        return;
      }

      // Supabase returns empty identities when the email is already registered with email confirmation on
      if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
        setError("An account with this email already exists. Please sign in instead.");
        return;
      }

      if (data.user && data.session) {
        await supabase.from("merchants").upsert(
          {
            user_id: data.user.id,
            shop_name: name,
            plan: "starter",
            terms_accepted_at: new Date().toISOString(),
          },
          { onConflict: "user_id" }
        );
        try {
          localStorage.setItem("avenox_last_business", name);
        } catch {}
        resetForm();
        setSignupModal({ type: "instant", email: cleanEmail, shopName: name });
        return;
      }

      resetForm();
      setSignupModal({ type: "confirm_email", email: cleanEmail, shopName: name });
    } catch {
      setError("Network error. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[var(--bg)] px-4 py-12 text-[var(--ink)]">
      <div className="infiner-grid pointer-events-none absolute inset-0" />

      <div className="relative z-10 w-full max-w-md rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-2xl">
        <div className="mb-5 flex items-center justify-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface-2)] text-[var(--ink)]">
            <BrandLogo className="h-5 w-5" />
          </span>
          <span className="font-display text-base font-bold tracking-tight text-[var(--ink)]">
            Avenox OrderFlow
          </span>
        </div>

        <div className="grid grid-cols-2 gap-1 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] p-1">
          <button
            type="button"
            onClick={() => switchMode("signin")}
            className={`min-h-[40px] rounded-lg text-xs font-semibold transition ${
              mode === "signin"
                ? "bg-[var(--ink)] text-[var(--bg)] shadow-sm"
                : "text-[var(--muted)] hover:text-[var(--ink)]"
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => switchMode("signup")}
            className={`min-h-[40px] rounded-lg text-xs font-semibold transition ${
              mode === "signup"
                ? "bg-[var(--ink)] text-[var(--bg)] shadow-sm"
                : "text-[var(--muted)] hover:text-[var(--ink)]"
            }`}
          >
            Create Account
          </button>
        </div>

        <h1 className="font-display mt-5 text-xl font-bold text-[var(--ink)]">
          {mode === "signup" ? "Create your free seller account" : "Sign in to your console"}
        </h1>
        <p className="mt-1 text-xs text-[var(--muted)]">Includes 30 free orders/month. Upgrade anytime.</p>

        {error && (
          <div className="mt-4 rounded-xl border border-red-500/30 bg-red-500/15 px-3 py-2 text-xs text-red-400">
            {error}
          </div>
        )}

        <form key={mode} onSubmit={handleSubmit} autoComplete="off" className="mt-4 space-y-3.5">
          {mode === "signup" && (
            <div>
              <label className="mb-1 block text-xs font-semibold text-[var(--ink)]">
                Business / Facebook Page Name
              </label>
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
            <label className="flex cursor-pointer items-start gap-2.5 pt-1 text-xs text-[var(--muted)]">
              <input
                type="checkbox"
                checked={acceptedTerms}
                onChange={(e) => setAcceptedTerms(e.target.checked)}
                required
                className="mt-0.5 h-4 w-4 rounded border-[var(--border)] accent-emerald-500"
              />
              <span>
                I am 18+ and agree to the{" "}
                <Link href="/legal" target="_blank" className="text-emerald-400 underline hover:text-emerald-300">
                  Terms of Service &amp; Privacy Policy
                </Link>
                .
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

        <Link
          href="/"
          className="mt-5 block text-center text-xs font-medium text-[var(--muted)] transition hover:text-[var(--ink)]"
        >
          &larr; Back to Home
        </Link>
      </div>

      {signupModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-sm rounded-2xl border border-emerald-500/30 bg-[var(--surface)] p-6 text-center shadow-2xl">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            </div>

            <h2 className="font-display text-lg font-bold text-[var(--ink)]">
              {signupModal.type === "instant" ? "Sign Up Complete!" : "Account Created!"}
            </h2>

            <p className="mt-2 text-xs leading-relaxed text-[var(--muted)]">
              {signupModal.type === "instant" ? (
                <>
                  Welcome to Avenox OrderFlow,{" "}
                  <span className="font-semibold text-[var(--ink)]">{signupModal.shopName}</span>. Your dashboard is
                  ready.
                </>
              ) : (
                <>
                  We sent a confirmation link to{" "}
                  <span className="font-semibold text-[var(--ink)]">{signupModal.email}</span>. Open your inbox (or
                  Spam folder) and click the link to activate your account, then sign in.
                </>
              )}
            </p>

            {signupModal.type === "instant" ? (
              <button
                type="button"
                onClick={() => {
                  router.push("/admin");
                  router.refresh();
                }}
                className="mt-5 min-h-[44px] w-full rounded-xl bg-emerald-600 text-sm font-semibold text-white transition hover:bg-emerald-500"
              >
                Go to Dashboard &rarr;
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setSignupModal(null);
                  switchMode("signin");
                }}
                className="mt-5 min-h-[44px] w-full rounded-xl bg-emerald-600 text-sm font-semibold text-white transition hover:bg-emerald-500"
              >
                Got it, Go to Sign In
              </button>
            )}
          </div>
        </div>
      )}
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