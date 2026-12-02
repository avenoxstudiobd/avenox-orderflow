import { BrandLogo } from "@/components/BrandLogo";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

const BRANDS = [
  "DHAKA LEATHER CO",
  "SYLHET ORGANICS",
  "CHITTAGONG THREADS",
  "UTTARA GADGETS",
  "MIRPUR ATTIRE",
  "RAJSHAHI SILK HOUSE",
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#09090B] text-[#FAFAFA]">
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#09090B]/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/20 bg-zinc-900 text-white">
              <BrandLogo className="h-5 w-5" />
            </span>
            <span className="font-display text-sm font-semibold tracking-tight">Avenox OrderFlow</span>
          </div>
          <nav className="hidden items-center gap-6 text-xs font-medium text-zinc-400 md:flex">
            <a href="#features" className="hover:text-white">Features</a>
            <a href="#pricing" className="hover:text-white">Pricing</a>
          </nav>
          <div className="flex items-center gap-2">
            <Link href="/login" className="px-3 py-2 text-xs font-medium text-zinc-200 hover:text-white">Sign in</Link>
            <Link href="/login?mode=signup" className="inline-flex min-h-[36px] items-center rounded-lg bg-white px-4 text-xs font-semibold text-zinc-950 hover:bg-zinc-200">
              Start free
            </Link>
          </div>
        </div>
      </header>

      <section className="relative overflow-hidden border-b border-white/10">
        <div className="infiner-grid pointer-events-none absolute inset-0" />
        <div className="relative mx-auto max-w-5xl px-5 pb-16 pt-16 text-center sm:pb-24 sm:pt-24">
          <p className="animate-rise font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-400">
            Avenox Studio &middot; Commerce Infrastructure for Bangladesh
          </p>
          <h1 className="animate-rise delay-1 font-display mx-auto mt-5 max-w-3xl text-4xl font-bold leading-[1.06] tracking-[-0.035em] sm:text-6xl">
            The order &amp; courier engine built for serious F-commerce.
          </h1>
          <p className="animate-rise delay-2 mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-zinc-400 sm:text-base">
            ফেসবুক ও হোয়াটসঅ্যাপের সব অর্ডার এক ড্যাশবোর্ডে আনুন — ফেক অর্ডার রিস্ক চেক, bKash অগ্রিম হিসাব, ১ ক্লিকে কুরিয়ার বুকিং, ৮০মিমি থার্মাল স্টিকার ও লাইভ নেট প্রফিট।
          </p>
          <div className="animate-rise delay-3 mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/login?mode=signup" className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-white px-6 text-xs font-semibold text-zinc-950 hover:bg-zinc-200">
              Start free &mdash; 30 orders/mo <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/login" className="inline-flex min-h-[46px] items-center justify-center rounded-lg border border-white/20 bg-zinc-900 px-6 text-xs font-semibold text-white hover:border-white/40">
              Sign in to Dashboard
            </Link>
          </div>
        </div>
      </section>

      <section className="border-b border-white/10 bg-[#111113] py-6">
        <div className="mx-auto max-w-6xl overflow-hidden px-5">
          <div className="marquee-track flex items-center gap-12 font-mono text-xs uppercase tracking-[0.18em] text-zinc-400">
            {[...BRANDS, ...BRANDS].map((b, i) => (
              <span key={`${b}-${i}`}>{b}</span>
            ))}
          </div>
        </div>
      </section>

      <section id="features" className="mx-auto max-w-6xl px-5 py-20">
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-zinc-400">Architecture</p>
        <h2 className="font-display mt-2 text-3xl font-bold tracking-[-0.03em] sm:text-4xl">Built for speed at 6 PM dispatch rush.</h2>
        <div className="mt-10 grid gap-4 md:grid-cols-12">
          <div className="card-lift rounded-xl border border-white/10 bg-[#111113] p-6 md:col-span-7">
            <p className="font-mono text-[11px] text-zinc-400">01 / SMART INTAKE</p>
            <h3 className="font-display mt-3 text-lg font-semibold">Smart-Paste &amp; Automatic Advance COD</h3>
            <p className="mt-2 text-sm text-zinc-400">Paste messy inbox messages to extract 11-digit BD phones and subtract bKash/Nagad advances automatically.</p>
          </div>
          <div className="card-lift rounded-xl border border-white/10 bg-[#111113] p-6 md:col-span-5">
            <p className="font-mono text-[11px] text-zinc-400">02 / RISK SHIELD</p>
            <h3 className="font-display mt-3 text-lg font-semibold">Fake-Order Risk Ratios</h3>
            <p className="mt-2 text-sm text-zinc-400">Spot repeat return numbers beside every phone before packing so you collect delivery fees upfront.</p>
          </div>
          <div className="card-lift rounded-xl border border-white/10 bg-[#111113] p-6 md:col-span-5">
            <p className="font-mono text-[11px] text-zinc-400">03 / FULFILLMENT</p>
            <h3 className="font-display mt-3 text-lg font-semibold">1-Click Booking &amp; 80mm Barcodes</h3>
            <p className="mt-2 text-sm text-zinc-400">Book straight to your courier API with duplicate-booking protection and print crisp 80mm stickers.</p>
          </div>
          <div className="card-lift rounded-xl border border-white/10 bg-[#111113] p-6 md:col-span-7">
            <p className="font-mono text-[11px] text-zinc-400">04 / RETENTION &amp; PROFIT</p>
            <h3 className="font-display mt-3 text-lg font-semibold">Bangla WhatsApp, Google Sheets &amp; Net Profit</h3>
            <p className="mt-2 text-sm text-zinc-400">Send pre-filled Bangla tracking updates in 1 tap, auto-sync orders to your private Google Sheet, and track real Net Profit.</p>
          </div>
        </div>
      </section>

      <section id="pricing" className="mx-auto max-w-5xl px-5 py-20">
        <div className="text-center">
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-zinc-400">Pricing</p>
          <h2 className="font-display mt-2 text-3xl font-bold tracking-[-0.03em]">Start free. Unlock unlimited at 30 orders.</h2>
        </div>
        <div className="mt-10 grid gap-5 md:grid-cols-2">
          <div className="card-lift flex flex-col justify-between rounded-xl border border-white/10 bg-[#111113] p-7">
            <div>
              <p className="font-mono text-xs uppercase text-zinc-400">Starter</p>
              <p className="font-display tabular-nums mt-3 text-4xl font-bold">৳0 <span className="text-xs font-normal text-zinc-400">/ month</span></p>
              <p className="mt-3 text-xs text-zinc-400">Up to 30 orders/month, courier booking, 80mm labels, Bangla WhatsApp, Google Sheets sync, and profit tracking.</p>
            </div>
            <Link href="/login?mode=signup" className="mt-7 inline-flex min-h-[44px] w-full items-center justify-center rounded-lg border border-white/20 text-xs font-semibold hover:border-white/40">
              Create free account
            </Link>
          </div>
          <div className="card-lift flex flex-col justify-between rounded-xl border border-white/25 bg-[#18181B] p-7">
            <div>
              <p className="font-mono text-xs uppercase text-emerald-400">Growth Shop</p>
              <p className="font-display tabular-nums mt-3 text-4xl font-bold">
                ৳499 <span className="text-xs font-normal text-zinc-400">/ month</span>
              </p>
              <p className="mt-3 text-xs text-zinc-400">
                Unlimited orders, multiple page names, live webhook sync, and instant WhatsApp or promo code activation.
              </p>
            </div>
            <a
              href="https://wa.me/8801711383417?text=Assalamu%20Alaikum%20Avenox%20Studio!%20I%20want%20to%20activate%20the%20Growth%20Shop%20plan%20(%E0%A7%B3499%2Fmonth)."
              target="_blank"
              rel="noreferrer"
              className="mt-7 inline-flex min-h-[44px] w-full items-center justify-center rounded-lg bg-white text-xs font-semibold text-zinc-950 hover:bg-zinc-200"
            >
              Upgrade via WhatsApp &rarr;
            </a>
          </div>
        </div>
      </section>

      <footer className="relative overflow-hidden border-t border-white/10 bg-[#050507] pt-16 pb-10">
        <div className="mx-auto max-w-6xl px-5">
          <div className="grid gap-10 pb-14 sm:grid-cols-2 lg:grid-cols-5">
            <div className="space-y-4 lg:col-span-2">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-zinc-900 text-white">
                  <BrandLogo className="h-5 w-5" />
                </span>
                <div>
                  <p className="font-display text-sm font-bold tracking-tight text-white">Avenox OrderFlow</p>
                  <p className="font-mono text-[10px] uppercase tracking-widest text-zinc-500">By Avenox Studio</p>
                </div>
              </div>
              <p className="max-w-sm text-xs leading-relaxed text-zinc-400">
                Order-to-courier dispatch, fake-order risk scoring, 80mm thermal barcodes, and live net profit tracking built for Bangladeshi F-commerce sellers.
              </p>
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-[11px] font-medium text-emerald-400">
                <span className="animate-live-dot h-1.5 w-1.5 rounded-full bg-emerald-400" />
                All dispatch systems operational
              </div>
            </div>

            <div>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-widest text-zinc-300">Product</p>
              <ul className="mt-4 space-y-2.5 text-xs text-zinc-400">
                <li><a href="#features" className="transition hover:text-white">Features</a></li>
                <li><a href="#pricing" className="transition hover:text-white">Pricing (BDT)</a></li>
                <li><Link href="/admin" className="transition hover:text-white">Seller Console</Link></li>
                <li><Link href="/login?mode=signup" className="transition hover:text-white">Create Free Account</Link></li>
              </ul>
            </div>

            <div>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-widest text-zinc-300">Workflows</p>
              <ul className="mt-4 space-y-2.5 text-xs text-zinc-400">
                <li><a href="#features" className="transition hover:text-white">Smart-Paste Intake</a></li>
                <li><a href="#features" className="transition hover:text-white">Fraud Risk Ratios</a></li>
                <li><a href="#features" className="transition hover:text-white">80mm &amp; A4 Barcodes</a></li>
                <li><a href="#features" className="transition hover:text-white">Google Sheets Auto-Sync</a></li>
              </ul>
            </div>

            <div>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-widest text-zinc-300">Avenox Studio</p>
              <ul className="mt-4 space-y-2.5 text-xs text-zinc-400">
                <li><Link href="/login" className="transition hover:text-white">Merchant Sign In</Link></li>
                <li><a href="#pricing" className="transition hover:text-white">bKash / Nagad Upgrade</a></li>
                <li className="text-zinc-500">Dhaka, Bangladesh</li>
              </ul>
            </div>
          </div>

          <div className="pointer-events-none select-none border-t border-white/10 pt-8 text-center">
            <p className="font-display bg-gradient-to-b from-white/15 to-transparent bg-clip-text text-5xl font-bold tracking-[-0.04em] text-transparent sm:text-7xl lg:text-8xl">
              AVENOX ORDERFLOW
            </p>
          </div>

          <div className="mt-6 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 font-mono text-[11px] text-zinc-500 sm:flex-row">
            <span>&copy; {new Date().getFullYear()} AVENOX STUDIO. ALL RIGHTS RESERVED.</span>
            <span>BUILT FOR BANGLADESHI F-COMMERCE &middot; DHAKA, BD</span>
          </div>
        </div>
      </footer>
    </div>
  );
}