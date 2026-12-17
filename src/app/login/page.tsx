"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, Moon, Pause, Play, Sparkles, Sun } from "lucide-react";
import { createBrowserSupabase } from "@/lib/supabase";
import { BrandLogo } from "@/components/BrandLogo";

function slugifyShop(input: string) {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 36);
}

function generateStrongPassword() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$";
  const arr = new Uint32Array(12);
  crypto.getRandomValues(arr);
  return Array.from(arr, (n) => chars[n % chars.length]).join("");
}

const SLIDES = {
  en: [
    {
      tag: "Fake-Order Shield",
      title: "Spot risky COD buyers before you ship",
      desc: "Check BD phone numbers for repeat returns and protect your delivery budget on every order.",
    },
    {
      tag: "1-Click Dispatch",
      title: "Book courier & print 80mm labels in seconds",
      desc: "Stop copying addresses by hand. Book parcels in bulk and print clean thermal or A4 barcode labels.",
    },
    {
      tag: "Real Net Profit",
      title: "Know your exact profit after return losses",
      desc: "Revenue, COGS, and returned delivery fees calculated automatically—plus live Google Sheets sync.",
    },
  ],
  bn: [
    {
      tag: "ফেক অর্ডার শিল্ড",
      title: "পার্সেল পাঠানোর আগেই ঝুঁকিপূর্ণ কাস্টমার চিনুন",
      desc: "প্রতিটি অর্ডারে কাস্টমারের নম্বর যাচাই করে ভুয়া অর্ডার ও ডেলিভারি লস কমান।",
    },
    {
      tag: "১-ক্লিক ডিসপ্যাচ",
      title: "কুরিয়ার বুকিং ও ৮০মিমি লেবেল প্রিন্ট কয়েক সেকেন্ডে",
      desc: "হাতে ঠিকানা লেখার ঝামেলা শেষ। এক ক্লিকে বাল্ক কুরিয়ার বুকিং ও বারকোড লেবেল প্রিন্ট করুন।",
    },
    {
      tag: "আসল নিট লাভ",
      title: "রিটার্ন লস বাদ দিয়ে প্রতিদিনের আসল লাভ দেখুন",
      desc: "বিক্রি, কেনা দাম আর রিটার্ন ডেলিভারি খরচ অটো হিসাব—সাথে প্রাইভেট গুগল শিট সিঙ্ক।",
    },
  ],
};

function AuthForm() {
  const router = useRouter();
  const params = useSearchParams();

  const [lang, setLang] = useState<"en" | "bn">("en");
  const [isLight, setIsLight] = useState(false);
  const [mode, setMode] = useState<"signin" | "signup" | "forgot" | "reset">("signin");

  const [shopName, setShopName] = useState("");
  const [shopSlug, setShopSlug] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [slideIdx, setSlideIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const [signupModal, setSignupModal] = useState<{
    type: "instant" | "confirm_email";
    email: string;
    shopName: string;
    shopSlug: string;
  } | null>(null);

  useEffect(() => {
    setIsLight(document.documentElement.classList.contains("light"));
    const m = params.get("mode");
    if (m === "signup") setMode("signup");
    if (params.get("error") === "reset_expired") {
      setError("This reset link expired or was already used. Please request a new one.");
    }


    const code = params.get("code");
    if (code) {
      const supabase = createBrowserSupabase();
      supabase.auth.getSession().then(({ data }) => {
        if (!data.session) supabase.auth.exchangeCodeForSession(code);
      });
    }
  }, [params]);

  useEffect(() => {
    const supabase = createBrowserSupabase();
    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") {
        setMode("reset");
        setError(null);
        setInfo(null);
      }
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (paused) return;
    const t = setInterval(() => setSlideIdx((i) => (i + 1) % 3), 5000);
    return () => clearInterval(t);
  }, [paused]);

  function toggleTheme() {
    const next = !isLight;
    setIsLight(next);
    document.documentElement.classList.toggle("light", next);
    try {
      localStorage.setItem("avenox_theme", next ? "light" : "dark");
    } catch {}
  }

  function resetForm() {
    setShopName("");
    setShopSlug("");
    setSlugEdited(false);
    setEmail("");
    setPassword("");
    setConfirmPassword("");
    setShowPass(false);
    setShowConfirmPass(false);
    setAcceptedTerms(false);
    setError(null);
    setInfo(null);
  }

  function switchMode(next: "signin" | "signup" | "forgot") {
    setMode(next);
    resetForm();
  }

  function handleShopNameChange(val: string) {
    setShopName(val);
    if (!slugEdited) setShopSlug(slugifyShop(val));
  }

  function handleGeneratePassword() {
    const generated = generateStrongPassword();
    setPassword(generated);
    setConfirmPassword(generated);
    setShowPass(true);
    setShowConfirmPass(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setInfo(null);

    if (mode === "signup") {
      if (password !== confirmPassword) {
        setError(lang === "bn" ? "পাসওয়ার্ড দুটি মিলছে না।" : "Passwords do not match.");
        return;
      }
      if (!acceptedTerms) {
        setError(
          lang === "bn"
            ? "শর্তাবলী ও প্রাইভেসি পলিসি মেনে নিন।"
            : "Please confirm you are 18+ and accept the Terms & Privacy Policy."
        );
        return;
      }
    }

    if (mode === "reset" && password !== confirmPassword) {
      setError(lang === "bn" ? "পাসওয়ার্ড দুটি মিলছে না।" : "Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createBrowserSupabase();
      const cleanEmail = email.trim();

      if (mode === "forgot") {
        const { error: resetErr } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
          redirectTo: `${window.location.origin}/auth/callback?next=/login?mode=reset`,
        });

        if (resetErr) {
          setError(resetErr.message);
          return;
        }
        setInfo(
          lang === "bn"
            ? "পাসওয়ার্ড রিসেট লিংক আপনার ইমেইলে পাঠানো হয়েছে। ইনবক্স বা স্প্যাম ফোল্ডার চেক করুন।"
            : "Password reset link sent! Check your inbox (or Spam folder) to set a new password."
        );
        return;
      }

      if (mode === "reset") {
        const { error: updateErr } = await supabase.auth.updateUser({ password });
        if (updateErr) {
          setError(updateErr.message);
          return;
        }
        resetForm();
        setMode("signin");
        setInfo(
          lang === "bn"
            ? "পাসওয়ার্ড আপডেট হয়েছে! এখন নতুন পাসওয়ার্ড দিয়ে সাইন ইন করুন।"
            : "Password updated! You can now sign in with your new password."
        );
        return;
      }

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
      const baseSlug = slugifyShop(shopSlug || name) || `shop-${Date.now().toString().slice(-4)}`;

      const checkRes = await fetch("/api/auth/check-availability", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ shopName: name, shopSlug: baseSlug }),
      });
      const checkData = await checkRes.json().catch(() => ({}));
      if (!checkRes.ok) {
        setError(checkData.error || "Business name or Shop ID is already taken.");
        return;
      }

      const { data, error: signUpError } = await supabase.auth.signUp({
        email: cleanEmail,
        password,
        options: { data: { shop_name: name, shop_slug: baseSlug } },
      });

      if (signUpError) {
        setError(signUpError.message);
        return;
      }

      if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
        setError(
          lang === "bn"
            ? "এই ইমেইল দিয়ে আগেই অ্যাকাউন্ট খোলা আছে। সাইন ইন করুন।"
            : "An account with this email already exists. Please sign in instead."
        );
        return;
      }

      let finalSlug = baseSlug;
      if (data.user && data.session) {
        let { error: upsertErr } = await supabase.from("merchants").upsert(
          {
            user_id: data.user.id,
            shop_name: name,
            shop_slug: finalSlug,
            plan: "starter",
            terms_accepted_at: new Date().toISOString(),
          },
          { onConflict: "user_id" }
        );

        if (upsertErr?.code === "23505") {
          setError("This Business Name or Shop ID is already taken. Please choose another.");
          return;
        }

        try {
          localStorage.setItem("avenox_last_business", name);
        } catch {}
        resetForm();
        setSignupModal({ type: "instant", email: cleanEmail, shopName: name, shopSlug: finalSlug });
        return;
      }

      resetForm();
      setSignupModal({ type: "confirm_email", email: cleanEmail, shopName: name, shopSlug: finalSlug });
    } catch {
      setError(
        lang === "bn"
          ? "নেটওয়ার্ক সমস্যা। ইন্টারনেট চেক করে আবার চেষ্টা করুন।"
          : "Network error. Please check your connection and try again."
      );
    } finally {
      setLoading(false);
    }
  }

  const slides = SLIDES[lang];
  const currentSlide = slides[slideIdx];

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[var(--bg)] px-4 py-8 text-[var(--ink)]">
      <div className="infiner-grid pointer-events-none absolute inset-0" />

      <div className="relative z-10 grid w-full max-w-4xl overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl md:grid-cols-12">
        {/* Left: Auth Form */}
        <div className="p-6 sm:p-8 md:col-span-7">
          <div className="mb-5 flex items-center justify-between gap-2">
            <Link href="/" className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface-2)] text-[var(--ink)]">
                <BrandLogo className="h-5 w-5" />
              </span>
              <span className="font-display text-base font-bold tracking-tight text-[var(--ink)]">
                Avenox OrderFlow
              </span>
            </Link>

            <div className="flex items-center gap-1.5">
              <div className="inline-flex rounded-lg border border-[var(--border)] bg-[var(--surface-2)] p-0.5 text-[11px] font-semibold">
                <button
                  type="button"
                  onClick={() => setLang("en")}
                  className={`rounded-md px-2 py-1 transition ${
                    lang === "en" ? "bg-[var(--ink)] text-[var(--bg)]" : "text-[var(--muted)]"
                  }`}
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => setLang("bn")}
                  className={`rounded-md px-2 py-1 transition ${
                    lang === "bn" ? "bg-[var(--ink)] text-[var(--bg)]" : "text-[var(--muted)]"
                  }`}
                >
                  বাংলা
                </button>
              </div>
              <button
                type="button"
                onClick={toggleTheme}
                aria-label="Toggle theme"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface-2)] text-[var(--muted)] hover:text-[var(--ink)]"
              >
                {isLight ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
              </button>
            </div>
          </div>

          {(mode === "signin" || mode === "signup") && (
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
                {lang === "bn" ? "সাইন ইন" : "Sign In"}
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
                {lang === "bn" ? "নতুন অ্যাকাউন্ট" : "Create Account"}
              </button>
            </div>
          )}

          <h1 className="font-display mt-5 text-xl font-bold text-[var(--ink)]">
            {mode === "signup"
              ? lang === "bn"
                ? "ফ্রি সেলার অ্যাকাউন্ট খুলুন"
                : "Create your free seller account"
              : mode === "forgot"
              ? lang === "bn"
                ? "পাসওয়ার্ড রিসেট করুন"
                : "Reset your password"
              : mode === "reset"
              ? lang === "bn"
                ? "নতুন পাসওয়ার্ড সেট করুন"
                : "Set a new password"
              : lang === "bn"
              ? "আপনার ড্যাশবোর্ডে সাইন ইন করুন"
              : "Sign in to your console"}
          </h1>
          <p className="mt-1 text-xs text-[var(--muted)]">
            {mode === "forgot"
              ? lang === "bn"
                ? "আপনার অ্যাকাউন্টের ইমেইল দিন, আমরা রিসেট লিংক পাঠিয়ে দেব।"
                : "Enter your email and we'll send you a password reset link."
              : lang === "bn"
              ? "প্রতি মাসে ৩০টি অর্ডার ফ্রি। যেকোনো সময় আপগ্রেড করুন।"
              : "Includes 30 free orders/month. Upgrade anytime."}
          </p>

          {error && (
            <div className="mt-4 rounded-xl border border-red-500/30 bg-red-500/15 px-3 py-2 text-xs text-red-400">
              {error}
            </div>
          )}
          {info && (
            <div className="mt-4 rounded-xl border border-emerald-500/30 bg-emerald-500/15 px-3 py-2 text-xs text-emerald-400">
              {info}
            </div>
          )}

          <form key={mode} onSubmit={handleSubmit} autoComplete="off" className="mt-4 space-y-3.5">
            {mode === "signup" && (
              <>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[var(--ink)]">
                    {lang === "bn" ? "দোকান / ফেসবুক পেজের নাম" : "Business / Facebook Page Name"}
                  </label>
                  <input
                    required
                    value={shopName}
                    onChange={(e) => handleShopNameChange(e.target.value)}
                    placeholder="e.g. Dhaka Leather House"
                    className="min-h-[42px] w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3.5 text-sm text-[var(--ink)] placeholder:text-[var(--muted)] outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-[var(--ink)]">
                    {lang === "bn" ? "ইউনিক শপ আইডি (Shop ID)" : "Unique Shop ID"}
                  </label>
                  <div className="flex min-h-[42px] items-center overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface-2)] focus-within:border-emerald-500">
                    <span className="shrink-0 border-r border-[var(--border)] px-3 font-mono text-[11px] text-[var(--muted)]">
                      shop/
                    </span>
                    <input
                      required
                      value={shopSlug}
                      onChange={(e) => {
                        setSlugEdited(true);
                        setShopSlug(slugifyShop(e.target.value));
                      }}
                      placeholder="dhaka-leather-house"
                      className="h-full w-full bg-transparent px-3 font-mono text-xs text-[var(--ink)] placeholder:text-[var(--muted)] outline-none"
                    />
                  </div>
                </div>
              </>
            )}

            {mode !== "reset" && (
              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--ink)]">
                  {lang === "bn" ? "ইমেইল" : "Email"}
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="owner@yourshop.com"
                  className="min-h-[42px] w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3.5 text-sm text-[var(--ink)] placeholder:text-[var(--muted)] outline-none focus:border-emerald-500"
                />
              </div>
            )}

            {mode !== "forgot" && (
              <div>
                <div className="mb-1 flex items-center justify-between gap-2">
                  <label className="text-xs font-medium text-[var(--ink)]">
                    {mode === "reset"
                      ? lang === "bn"
                        ? "নতুন পাসওয়ার্ড"
                        : "New Password"
                      : lang === "bn"
                      ? "পাসওয়ার্ড"
                      : "Password"}
                  </label>
                  {mode === "signup" && (
                    <button
                      type="button"
                      onClick={handleGeneratePassword}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400 hover:text-emerald-300"
                    >
                      <Sparkles className="h-3 w-3" />
                      {lang === "bn" ? "অটো পাসওয়ার্ড বানান" : "Make one for me"}
                    </button>
                  )}
                  {mode === "signin" && (
                    <button
                      type="button"
                      onClick={() => switchMode("forgot")}
                      className="text-[11px] font-medium text-emerald-400 hover:text-emerald-300"
                    >
                      {lang === "bn" ? "পাসওয়ার্ড ভুলে গেছেন?" : "Forgot password?"}
                    </button>
                  )}
                </div>
                <div className="relative">
                  <input
                    type={showPass ? "text" : "password"}
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={lang === "bn" ? "কমপক্ষে ৬ অক্ষর" : "Minimum 6 characters"}
                    className="min-h-[42px] w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] pl-3.5 pr-10 text-sm text-[var(--ink)] placeholder:text-[var(--muted)] outline-none focus:border-emerald-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((v) => !v)}
                    aria-label={showPass ? "Hide password" : "Show password"}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[var(--muted)] hover:text-[var(--ink)]"
                  >
                    {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
            )}

            {(mode === "signup" || mode === "reset") && (
              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--ink)]">
                  {lang === "bn" ? "পাসওয়ার্ড নিশ্চিত করুন" : "Confirm Password"}
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPass ? "text" : "password"}
                    required
                    minLength={6}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder={lang === "bn" ? "পাসওয়ার্ড আবার লিখুন" : "Re-enter password"}
                    className="min-h-[42px] w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] pl-3.5 pr-10 text-sm text-[var(--ink)] placeholder:text-[var(--muted)] outline-none focus:border-emerald-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPass((v) => !v)}
                    aria-label={showConfirmPass ? "Hide confirm password" : "Show confirm password"}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[var(--muted)] hover:text-[var(--ink)]"
                  >
                    {showConfirmPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
            )}

            {mode === "signup" && (
              <label className="flex cursor-pointer items-start gap-2.5 pt-0.5 text-xs text-[var(--muted)]">
                <input
                  type="checkbox"
                  checked={acceptedTerms}
                  onChange={(e) => setAcceptedTerms(e.target.checked)}
                  required
                  className="mt-0.5 h-4 w-4 rounded border-[var(--border)] accent-emerald-500"
                />
                <span>
                  {lang === "bn" ? "আমার বয়স ১৮+ এবং আমি " : "I am 18+ and agree to the "}
                  <Link href="/legal" target="_blank" className="text-emerald-400 underline hover:text-emerald-300">
                    {lang === "bn" ? "শর্তাবলী ও প্রাইভেসি পলিসি" : "Terms of Service & Privacy Policy"}
                  </Link>
                  {lang === "bn" ? " মেনে নিচ্ছি।" : "."}
                </span>
              </label>
            )}

            <button
              type="submit"
              disabled={loading}
              className="min-h-[44px] w-full rounded-xl bg-emerald-600 text-sm font-semibold text-white transition hover:bg-emerald-500 disabled:opacity-50"
            >
              {loading
                ? lang === "bn"
                  ? "অপেক্ষা করুন..."
                  : "Please wait..."
                : mode === "signup"
                ? lang === "bn"
                  ? "ফ্রি অ্যাকাউন্ট খুলুন"
                  : "Create Free Account"
                : mode === "forgot"
                ? lang === "bn"
                  ? "রিসেট লিংক পাঠান"
                  : "Send Reset Link"
                : mode === "reset"
                ? lang === "bn"
                  ? "পাসওয়ার্ড আপডেট করুন"
                  : "Update Password"
                : lang === "bn"
                ? "সাইন ইন করুন"
                : "Sign In"}
            </button>
          </form>

          <div className="mt-5 flex items-center justify-between text-xs font-medium text-[var(--muted)]">
            {mode === "forgot" || mode === "reset" ? (
              <button
                type="button"
                onClick={() => switchMode("signin")}
                className="transition hover:text-[var(--ink)]"
              >
                &larr; {lang === "bn" ? "সাইন ইনে ফিরে যান" : "Back to Sign In"}
              </button>
            ) : (
              <Link href="/" className="transition hover:text-[var(--ink)]">
                &larr; {lang === "bn" ? "হোম পেজে যান" : "Back to Home"}
              </Link>
            )}
            <Link href="/legal" className="transition hover:text-[var(--ink)]">
              {lang === "bn" ? "প্রাইভেসি ও শর্তাবলী" : "Terms & Privacy"}
            </Link>
          </div>
        </div>

        {/* Right: Emerald Feature Carousel (Desktop) */}
        <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-emerald-950 via-emerald-900 to-zinc-950 p-8 text-white md:col-span-5 md:flex">
          <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-emerald-400/15 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-20 -left-16 h-56 w-56 rounded-full bg-emerald-500/10 blur-3xl" />

          <div className="relative z-10">
            <span className="inline-flex rounded-full border border-emerald-400/30 bg-emerald-400/15 px-3 py-1 font-mono text-[11px] font-semibold text-emerald-200">
              {currentSlide.tag}
            </span>
          </div>

          <div className="relative z-10 my-auto space-y-3 py-8">
            <h2 className="font-display text-2xl font-bold leading-snug text-white">
              {currentSlide.title}
            </h2>
            <p className="text-xs leading-relaxed text-emerald-100/80">{currentSlide.desc}</p>

            <div className="mt-6 rounded-xl border border-white/10 bg-black/25 p-4 backdrop-blur-sm">
              <p className="font-mono text-[10px] uppercase tracking-wider text-emerald-300">
                {lang === "bn" ? "বিল্ট ফর বাংলাদেশ এফ-কমার্স" : "Built for BD F-Commerce"}
              </p>
              <div className="mt-2.5 grid grid-cols-2 gap-2 text-xs">
                <div className="rounded-lg bg-white/5 p-2.5">
                  <p className="text-[11px] text-emerald-100/70">{lang === "bn" ? "ফ্রি স্টার্টার" : "Free Starter"}</p>
                  <p className="font-display mt-0.5 font-bold text-white">30 orders/mo</p>
                </div>
                <div className="rounded-lg bg-white/5 p-2.5">
                  <p className="text-[11px] text-emerald-100/70">{lang === "bn" ? "গ্রোথ প্ল্যান" : "Growth Plan"}</p>
                  <p className="font-display mt-0.5 font-bold text-emerald-300">৳499/mo</p>
                </div>
              </div>
            </div>
          </div>

          <div className="relative z-10 flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              {slides.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSlideIdx(idx)}
                  aria-label={`Slide ${idx + 1}`}
                  className={`h-1.5 rounded-full transition-all ${
                    slideIdx === idx ? "w-6 bg-emerald-400" : "w-1.5 bg-white/30 hover:bg-white/50"
                  }`}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? "Play slides" : "Pause slides"}
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-white/15 bg-white/10 text-white/80 hover:bg-white/20"
            >
              {paused ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
            </button>
          </div>
        </div>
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
                  <span className="font-semibold text-[var(--ink)]">{signupModal.shopName}</span>. Your Shop ID is{" "}
                  <span className="font-mono font-semibold text-emerald-400">{signupModal.shopSlug}</span>.
                </>
              ) : (
                <>
                  We sent a confirmation link to{" "}
                  <span className="font-semibold text-[var(--ink)]">{signupModal.email}</span> for Shop ID{" "}
                  <span className="font-mono font-semibold text-emerald-400">{signupModal.shopSlug}</span>. Click the
                  link in your inbox (or Spam folder), then sign in.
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