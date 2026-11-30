"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, BookOpen, Check, Copy, FileSpreadsheet, KeyRound, Rocket, Settings } from "lucide-react";

const GOOGLE_APPS_SCRIPT = `function doPost(e) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const d = JSON.parse(e.postData.contents);
  const tabName = (d.business_name || "Orders").slice(0, 50);
  let sheet = ss.getSheetByName(tabName);
  if (!sheet) {
    sheet = ss.insertSheet(tabName);
    sheet.appendRow(["Date", "Invoice", "Business", "Product", "Qty", "Customer", "Phone", "Address", "Zone", "Advance", "COD", "Status"]);
  }
  sheet.appendRow([
    d.created_at, d.invoice_no, d.business_name, d.product_name, d.quantity,
    d.recipient_name, "'" + d.recipient_phone, d.recipient_address,
    d.delivery_zone, d.advance_paid, d.cod_amount, d.status
  ]);
  return ContentService.createTextOutput(JSON.stringify({ ok: true }))
    .setMimeType(ContentService.MimeType.JSON);
}`;

export default function HowItWorksPage() {
  const [copied, setCopied] = useState(false);

  async function copyScript() {
    try {
      await navigator.clipboard.writeText(GOOGLE_APPS_SCRIPT);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 text-[var(--ink)]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/admin" className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--muted)] hover:text-[var(--ink)]">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Orders &amp; Dispatch
        </Link>
        <Link
          href="/admin/settings"
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 text-xs font-semibold text-white hover:bg-emerald-500"
        >
          <Settings className="h-3.5 w-3.5" /> Open Courier &amp; Shop Settings
        </Link>
      </div>

      <div className="mt-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/15 px-3 py-1 font-mono text-xs font-semibold text-emerald-400">
          <BookOpen className="h-3.5 w-3.5" /> SELLER SETUP GUIDE
        </span>
        <h1 className="font-display mt-3 text-2xl font-bold text-[var(--ink)]">How Avenox OrderFlow Works</h1>
        <p className="mt-1.5 text-xs leading-relaxed text-[var(--muted)]">
          Follow these three quick guides to run daily orders, connect your private Courier Merchant API, and auto-backup every order to your own Google Sheet.
        </p>
      </div>

      {/* Section 1: Daily Workflow */}
      <section className="mt-6 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface-2)] text-emerald-400">
            <Rocket className="h-4 w-4" />
          </span>
          <div>
            <h2 className="font-display text-base font-bold text-[var(--ink)]">1. Daily Order-to-Dispatch Workflow</h2>
            <p className="text-xs text-[var(--muted)]">Go from Facebook/WhatsApp inbox message to printed barcode in under 20 seconds.</p>
          </div>
        </div>

        <ol className="mt-5 space-y-3 text-xs leading-relaxed text-[var(--muted)]">
          <li className="rounded-xl border border-[var(--border)] bg-[var(--surface-2)] p-3.5">
            <strong className="text-[var(--ink)]">Step 1 — Add Inbox Order &amp; Smart Paste:</strong> Click <strong className="text-[var(--ink)]">+ Add Inbox Order</strong>, paste the customer&apos;s Messenger/WhatsApp text into <strong className="text-[var(--ink)]">Smart Paste</strong> (it auto-extracts the 11-digit BD phone number), enter any <strong className="text-[var(--ink)]">Advance Paid (৳)</strong>, and save. Remaining COD is calculated automatically.
          </li>
          <li className="rounded-xl border border-[var(--border)] bg-[var(--surface-2)] p-3.5">
            <strong className="text-[var(--ink)]">Step 2 — Check Fraud Risk &amp; Send Bangla WhatsApp:</strong> Each phone number displays a <strong className="text-[var(--ink)]">Low / Medium / High Risk</strong> badge based on past delivery history. Click <strong className="text-[var(--ink)]">WA (BN)</strong> to send a pre-filled Bangla confirmation message in 1 click.
          </li>
          <li className="rounded-xl border border-[var(--border)] bg-[var(--surface-2)] p-3.5">
            <strong className="text-[var(--ink)]">Step 3 — Book Courier &amp; Print 80mm / A4 Label:</strong> Click <strong className="text-[var(--ink)]">Courier</strong> to book the parcel directly under your merchant account and get a Consignment ID (CID). Then click <strong className="text-[var(--ink)]">Label</strong> to print a clean 80mm thermal or A4 barcode invoice.
          </li>
          <li className="rounded-xl border border-[var(--border)] bg-[var(--surface-2)] p-3.5">
            <strong className="text-[var(--ink)]">Step 4 — Track Real Net Profit:</strong> Mark booked orders as <strong className="text-[var(--ink)]">Delivered</strong> or <strong className="text-[var(--ink)]">Returned</strong>. Your top ledger automatically deducts Product Cost (COGS) and Return Delivery Losses to show your true net profit.
          </li>
        </ol>
      </section>

      {/* Section 2: Courier API Setup */}
      <section className="mt-6 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface-2)] text-sky-400">
            <KeyRound className="h-4 w-4" />
          </span>
          <div>
            <h2 className="font-display text-base font-bold text-[var(--ink)]">2. How to Find &amp; Connect Your Courier API Key</h2>
            <p className="text-xs text-[var(--muted)]">Every shop connects its own private API keys so COD payouts settle directly into your own bank/bKash.</p>
          </div>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-2)] p-4 text-xs leading-relaxed text-[var(--muted)]">
            <p className="font-semibold text-[var(--ink)]">On Desktop / Laptop</p>
            <ol className="mt-2 list-decimal space-y-1.5 pl-4">
              <li>Log in to your <strong className="text-[var(--ink)]">Courier Merchant Portal</strong> in your browser.</li>
              <li>In the top/left menu, click <strong className="text-[var(--ink)]">More &rarr; API</strong> (or <strong className="text-[var(--ink)]">Settings &rarr; API</strong>).</li>
              <li>Click <strong className="text-[var(--ink)]">View / Generate API Key</strong> to reveal your <strong className="text-[var(--ink)]">Api-Key</strong> and <strong className="text-[var(--ink)]">Secret-Key</strong>.</li>
              <li>If the API tab is locked on a new account, click <strong className="text-[var(--ink)]">Request API</strong> or contact your courier merchant support to enable it.</li>
            </ol>
          </div>

          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-2)] p-4 text-xs leading-relaxed text-[var(--muted)]">
            <p className="font-semibold text-[var(--ink)]">On Mobile Phone</p>
            <ol className="mt-2 list-decimal space-y-1.5 pl-4">
              <li>Open your <strong className="text-[var(--ink)]">Courier Merchant Portal</strong> in <strong className="text-[var(--ink)]">Chrome / Safari</strong> (most courier mobile apps hide API keys—use the web portal).</li>
              <li>Tap the <strong className="text-[var(--ink)]">Menu (&equiv;)</strong> icon &rarr; tap <strong className="text-[var(--ink)]">More &rarr; API</strong> (turn on <strong className="text-[var(--ink)]">Desktop site</strong> in Chrome if you don&apos;t see it).</li>
              <li>Tap <strong className="text-[var(--ink)]">Copy</strong> on both your <strong className="text-[var(--ink)]">Api-Key</strong> and <strong className="text-[var(--ink)]">Secret-Key</strong>.</li>
            </ol>
          </div>
        </div>

        <ol className="mt-4 list-decimal space-y-2 pl-5 text-xs leading-relaxed text-[var(--muted)]">
          <li>Come back to Avenox OrderFlow and open <Link href="/admin/settings" className="font-semibold text-emerald-400 underline">Courier &amp; Shop Settings</Link>.</li>
          <li>Fill in your <strong className="text-[var(--ink)]">Default Shop Name</strong>, <strong className="text-[var(--ink)]">Shop Hotline</strong>, and <strong className="text-[var(--ink)]">Pickup Address</strong> (printed on your 80mm/A4 labels).</li>
          <li>Paste your <strong className="text-[var(--ink)]">Courier Api-Key</strong> and <strong className="text-[var(--ink)]">Courier Secret-Key</strong>, then click <strong className="text-[var(--ink)]">Save Settings</strong>.</li>
          <li><strong className="text-[var(--ink)]">(Optional) Auto Status Updates:</strong> Enter any random secret in <strong className="text-[var(--ink)]">Webhook Bearer Token</strong>, save, and add your webhook URL in your courier portal so delivered/returned statuses sync automatically.</li>
        </ol>
      </section>

      {/* Section 3: Google Sheets Setup */}
      <section className="mt-6 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface-2)] text-emerald-400">
            <FileSpreadsheet className="h-4 w-4" />
          </span>
          <div>
            <h2 className="font-display text-base font-bold text-[var(--ink)]">3. How to Connect Your Private Google Sheet (60 Seconds)</h2>
            <p className="text-xs text-[var(--muted)]">Each business connects its own private Google Sheet on its own Google Drive—nobody else can see your sheet.</p>
          </div>
        </div>

        <ol className="mt-5 list-decimal space-y-2.5 pl-5 text-xs leading-relaxed text-[var(--muted)]">
          <li>Open <strong className="text-[var(--ink)]">sheets.new</strong> on your Google account to create a fresh Google Sheet (e.g. <code className="text-[var(--ink)]">My Shop Orders</code>).</li>
          <li>In the top menu, click <strong className="text-[var(--ink)]">Extensions &rarr; Apps Script</strong>.</li>
          <li>Delete everything in the editor, paste the script below, and press <strong className="text-[var(--ink)]">Ctrl + S</strong> to save.</li>
          <li>Click <strong className="text-[var(--ink)]">Deploy &rarr; New deployment</strong> &rarr; click the gear icon &rarr; choose <strong className="text-[var(--ink)]">Web app</strong>.</li>
          <li>Set <strong className="text-[var(--ink)]">Execute as: Me</strong> and <strong className="text-[var(--ink)]">Who has access: Anyone</strong>, then click <strong className="text-[var(--ink)]">Deploy</strong> and authorize access.</li>
          <li>Copy the <strong className="text-[var(--ink)]">Web app URL</strong> (ends with <code className="text-[var(--ink)]">/exec</code>), paste it into <Link href="/admin/settings" className="font-semibold text-emerald-400 underline">Courier &amp; Shop Settings</Link> &rarr; <strong className="text-[var(--ink)]">Google Sheets Auto-Sync</strong>, and click <strong className="text-[var(--ink)]">Save Settings</strong>.</li>
          <p className="mt-3 rounded-lg border border-amber-500/25 bg-amber-500/10 px-3 py-2 text-xs text-amber-300">
          <strong>Using a phone?</strong> The Google Sheets mobile app hides <em>Extensions &rarr; Apps Script</em>. Open <strong>sheets.google.com</strong> in Chrome and turn on <strong>Desktop site</strong> (from the 3-dot menu) to complete the 60-second setup once.
        </p>
        </ol>

        <div className="mt-4 overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--bg)]">
          <div className="flex items-center justify-between border-b border-[var(--border)] bg-[var(--surface-2)] px-3.5 py-2">
            <span className="font-mono text-xs text-[var(--muted)]">Google Apps Script (Code.gs)</span>
            <button
              type="button"
              onClick={copyScript}
              className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-xs font-semibold text-[var(--ink)] hover:opacity-85"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? "Copied!" : "Copy Script"}
            </button>
          </div>
          <pre className="overflow-x-auto p-3.5 font-mono text-xs leading-relaxed text-[var(--ink)]">
            <code>{GOOGLE_APPS_SCRIPT}</code>
          </pre>
        </div>
      </section>
    </div>
  );
}