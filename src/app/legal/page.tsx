import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";

const CONTACT_EMAIL = "support@avenoxstudio.com"; // Replace with your real email
const CONTACT_WHATSAPP = "+880 1700-000000";      // Replace with your real WhatsApp

export default function LegalPage() {
  return (
    <div className="min-h-screen bg-[var(--bg)] px-4 py-10 text-[var(--ink)]">
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link href="/" className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--muted)] hover:text-[var(--ink)]">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Home
          </Link>
          <div className="flex items-center gap-3 text-xs font-semibold text-emerald-400">
            <a href="#privacy" className="hover:underline">Privacy</a>
            <a href="#terms" className="hover:underline">Terms</a>
            <a href="#refund" className="hover:underline">Refunds</a>
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface-2)]">
              <BrandLogo className="h-5 w-5" />
            </span>
            <div>
              <h1 className="font-display text-xl font-bold">Avenox OrderFlow — Legal &amp; Privacy</h1>
              <p className="text-xs text-[var(--muted)]">Operated by Avenox Studio &middot; Dhaka, Bangladesh &middot; Effective December 2026</p>
            </div>
          </div>
        </div>

        {/* Privacy Policy */}
        <section id="privacy" className="space-y-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 text-xs leading-relaxed text-[var(--muted)]">
          <h2 className="font-display text-base font-bold text-[var(--ink)]">1. Privacy Policy</h2>
          <p>
            <strong className="text-[var(--ink)]">Data We Collect:</strong> We collect only what is required to run your seller dashboard: your account email, shop profile (name, hotline, pickup address), optional courier API credentials and Google Sheet Web App URL, and the order records you enter.
          </p>
          <p>
            <strong className="text-[var(--ink)]">Strictly Private &amp; No AI Training:</strong> Your customer orders, phone numbers, courier keys, and sales figures are isolated to your account via database Row Level Security. We never sell your data, share it with other merchants, or use your order data to train AI models.
          </p>
          <p>
            <strong className="text-[var(--ink)]">Cookies:</strong> Avenox OrderFlow uses only strictly necessary authentication session cookies to keep you signed in and local browser storage for your Dark/Light theme preference. We do not run third-party ad trackers on the console.
          </p>
          <p>
            <strong className="text-[var(--ink)]">Sub-Processors:</strong> To deliver the service, data is processed by our core infrastructure providers: <strong className="text-[var(--ink)]">Supabase</strong> (PostgreSQL database &amp; authentication) and <strong className="text-[var(--ink)]">Vercel</strong> (application hosting). If you optionally connect a Courier API or your own Google Sheet, order details are transmitted directly to those services at your request.
          </p>
          <p>
            <strong className="text-[var(--ink)]">Data Access &amp; Deletion:</strong> You can edit or delete individual orders anytime inside your dashboard, export your orders to your private Google Sheet, or request full account and data deletion by emailing <strong className="text-[var(--ink)]">{CONTACT_EMAIL}</strong> (completed within 7 business days).
          </p>
        </section>

        {/* Terms of Service */}
        <section id="terms" className="space-y-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 text-xs leading-relaxed text-[var(--muted)]">
          <h2 className="font-display text-base font-bold text-[var(--ink)]">2. Terms of Service</h2>
          <p>
            <strong className="text-[var(--ink)]">Eligibility &amp; Business Use:</strong> Avenox OrderFlow is a business operations tool intended for merchants aged 18 and older operating online stores.
          </p>
          <p>
            <strong className="text-[var(--ink)]">Your Courier &amp; COD Settlements:</strong> Each seller connects their own Courier Merchant API credentials. Avenox Studio does not hold, process, or take custody of your Cash-on-Delivery (COD) funds; all courier deliveries and payouts remain strictly between you and your courier provider.
          </p>
          <p>
            <strong className="text-[var(--ink)]">Plans &amp; Fair Use:</strong> The Starter plan includes up to 30 orders per calendar month at ৳0. The Growth Shop plan is ৳499/month for unlimited orders. Attempting to bypass plan limits, abuse webhooks, or enter unauthorized external URLs may result in account suspension.
          </p>
          <p>
            <strong className="text-[var(--ink)]">Service Availability:</strong> We aim for high uptime, but Avenox OrderFlow is provided &ldquo;as is&rdquo; and we are not liable for downtime or delivery delays caused by third-party courier APIs, mobile networks, or Google services.
          </p>
        </section>

        {/* Refund Policy */}
        <section id="refund" className="space-y-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 text-xs leading-relaxed text-[var(--muted)]">
          <h2 className="font-display text-base font-bold text-[var(--ink)]">3. Refund &amp; Cancellation Policy</h2>
          <p>
            Because every merchant can test Avenox OrderFlow free for up to 30 orders per month on the Starter plan before upgrading, monthly Growth Shop payments (৳499/month) are generally non-refundable once activated.
          </p>
          <p>
            If you were accidentally double-charged or experienced a verified technical issue that prevented you from using your paid plan within 48 hours of activation, contact us on WhatsApp or email within 48 hours for a full review and refund. You may cancel renewal at any time with no lock-in.
          </p>
        </section>

        {/* Real Business Contact */}
        <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 text-xs text-[var(--muted)]">
          <h2 className="font-display text-base font-bold text-[var(--ink)]">4. Business Contact</h2>
          <p className="mt-2">
            <strong className="text-[var(--ink)]">Avenox Studio</strong> &middot; Dhaka, Bangladesh
          </p>
          <p className="mt-1">
            Email: <a href={`mailto:${CONTACT_EMAIL}`} className="text-emerald-400 underline">{CONTACT_EMAIL}</a> &middot; WhatsApp Support: <span className="tabular-nums text-[var(--ink)]">{CONTACT_WHATSAPP}</span>
          </p>
        </section>
      </div>
    </div>
  );
}