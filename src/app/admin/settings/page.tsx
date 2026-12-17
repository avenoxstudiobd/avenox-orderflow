"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, Copy, Eye, EyeOff, FileSpreadsheet, Save } from "lucide-react";
import { createBrowserSupabase } from "@/lib/supabase";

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

export default function SettingsPage() {
  const [shopName, setShopName] = useState("");
  const [shopPhone, setShopPhone] = useState("01700000000");
  const [shopAddress, setShopAddress] = useState("Dhaka, Bangladesh");
  const [apiKey, setApiKey] = useState("");
  const [secretKey, setSecretKey] = useState("");
  const [webhookToken, setWebhookToken] = useState("");
  const [bdcourierKey, setBdcourierKey] = useState("");
  const [sheetWebhookUrl, setSheetWebhookUrl] = useState("");
  const [showSecrets, setShowSecrets] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [copiedScript, setCopiedScript] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const supabase = createBrowserSupabase();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase.from("merchants").select("*").eq("user_id", user.id).maybeSingle();
      if (data) {
        setShopName(data.shop_name || "");
        setShopPhone(data.shop_phone || "");
        setShopAddress(data.shop_address || "");
        setApiKey(data.steadfast_api_key || "");
        setSecretKey(data.steadfast_secret_key || "");
        setWebhookToken(data.webhook_token || "");
        setBdcourierKey(data.bdcourier_api_key || "");
        setSheetWebhookUrl(data.google_sheet_webhook_url || "");
      }
      else if (user.user_metadata?.shop_name) {
        setShopName(String(user.user_metadata.shop_name));
      }
    })();
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSavedMsg(null);
    const supabase = createBrowserSupabase();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const { error } = await supabase.from("merchants").upsert(
      {
        user_id: user.id,
        shop_name: shopName,
        shop_phone: shopPhone,
        shop_address: shopAddress,
        steadfast_api_key: apiKey,
        steadfast_secret_key: secretKey,
        webhook_token: webhookToken,
        google_sheet_webhook_url: sheetWebhookUrl.trim(),
        bdcourier_api_key: bdcourierKey.trim() || null,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id" }
    );
    setSavedMsg(error ? error.message : "Settings saved securely.");
  }

  async function copyScript() {
    try {
      await navigator.clipboard.writeText(GOOGLE_APPS_SCRIPT);
      setCopiedScript(true);
      setTimeout(() => setCopiedScript(false), 2000);
    } catch {}
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-6">
      <Link href="/admin" className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--muted)] hover:text-[var(--ink)]">
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Orders
      </Link>

      <div className="mt-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 text-[var(--ink)]">
        <h1 className="font-display text-lg font-bold text-[var(--ink)]">Shop, Courier &amp; Google Sheets Settings</h1>
        <p className="mt-1 text-xs text-[var(--muted)]">
          Your credentials and Google Sheet URL are private to your account only.
        </p>

        {savedMsg && (
          <div className="mt-4 rounded-lg border border-emerald-500/30 bg-emerald-500/15 px-3 py-2 text-xs font-medium text-emerald-400">
            {savedMsg}
          </div>
        )}

        <form onSubmit={handleSave} className="mt-5 space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--ink)]">Default Shop Name</label>
            <input required value={shopName} onChange={(e) => setShopName(e.target.value)} className="min-h-[44px] w-full rounded-lg border border-[var(--border)] bg-[var(--surface-2)] px-3 text-sm text-[var(--ink)] outline-none focus:border-emerald-500" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--ink)]">Shop Hotline (11-digit BD)</label>
            <input required value={shopPhone} onChange={(e) => setShopPhone(e.target.value)} className="tabular-nums min-h-[44px] w-full rounded-lg border border-[var(--border)] bg-[var(--surface-2)] px-3 text-sm text-[var(--ink)] outline-none focus:border-emerald-500" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--ink)]">Pickup Address</label>
            <input required value={shopAddress} onChange={(e) => setShopAddress(e.target.value)} className="min-h-[44px] w-full rounded-lg border border-[var(--border)] bg-[var(--surface-2)] px-3 text-sm text-[var(--ink)] outline-none focus:border-emerald-500" />
          </div>

          <div className="flex items-center justify-between border-t border-[var(--border)] pt-4">
            <span className="text-xs font-semibold text-[var(--ink)]">Courier API Credentials</span>
            <button type="button" onClick={() => setShowSecrets((s) => !s)} className="inline-flex items-center gap-1 text-xs font-medium text-[var(--muted)] hover:text-[var(--ink)]">
              {showSecrets ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              {showSecrets ? "Hide" : "Show"}
            </button>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--ink)]">Courier Api-Key</label>
            <input type={showSecrets ? "text" : "password"} value={apiKey} onChange={(e) => setApiKey(e.target.value)} className="min-h-[44px] w-full rounded-lg border border-[var(--border)] bg-[var(--surface-2)] px-3 font-mono text-xs text-[var(--ink)] outline-none focus:border-emerald-500" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--ink)]">Courier Secret-Key</label>
            <input type={showSecrets ? "text" : "password"} value={secretKey} onChange={(e) => setSecretKey(e.target.value)} className="min-h-[44px] w-full rounded-lg border border-[var(--border)] bg-[var(--surface-2)] px-3 font-mono text-xs text-[var(--ink)] outline-none focus:border-emerald-500" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--ink)]">Webhook Bearer Token</label>
            <input type={showSecrets ? "text" : "password"} value={webhookToken} onChange={(e) => setWebhookToken(e.target.value)} className="min-h-[44px] w-full rounded-lg border border-[var(--border)] bg-[var(--surface-2)] px-3 font-mono text-xs text-[var(--ink)] outline-none focus:border-emerald-500" />
          </div>

          <div className="space-y-3 border-t border-[var(--border)] pt-4">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--ink)]">
                <FileSpreadsheet className="h-4 w-4 text-emerald-500" /> Google Sheets Auto-Sync (Optional)
              </span>
              <button
                type="button"
                onClick={() => setShowGuide((g) => !g)}
                className="text-xs font-semibold text-emerald-400 hover:underline"
              >
                {showGuide ? "Hide 60s Guide" : "How to connect (60s)"}
              </button>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--ink)]">Your Private Google Sheet Web App URL</label>
              <input
                type="url"
                value={sheetWebhookUrl}
                onChange={(e) => setSheetWebhookUrl(e.target.value)}
                placeholder="https://script.google.com/macros/s/.../exec"
                className="min-h-[44px] w-full rounded-lg border border-[var(--border)] bg-[var(--surface-2)] px-3 font-mono text-xs text-[var(--ink)] placeholder:text-[var(--muted)] outline-none focus:border-emerald-500"
              />
            </div>

            {showGuide && (
              <div className="space-y-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] p-3.5 text-xs text-[var(--muted)]">
                <p className="font-semibold text-[var(--ink)]">Connect your own Google Sheet in 60 seconds:</p>
                <ol className="list-decimal space-y-1.5 pl-4">
                  <li>Create a new blank Google Sheet on your own Google Drive.</li>
                  <li>Click <strong className="text-[var(--ink)]">Extensions &rarr; Apps Script</strong> and replace the editor code with the script below.</li>
                  <li>Click <strong className="text-[var(--ink)]">Deploy &rarr; New deployment &rarr; Web app</strong>, set <strong className="text-[var(--ink)]">Execute as: Me</strong> and <strong className="text-[var(--ink)]">Who has access: Anyone</strong>, then click <strong className="text-[var(--ink)]">Deploy</strong>.</li>
                  <li>Copy the <code className="text-[var(--ink)]">/exec</code> URL, paste it in the box above, and click <strong className="text-[var(--ink)]">Save Settings</strong>.</li>
                </ol>
                <button
                  type="button"
                  onClick={copyScript}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-xs font-semibold text-[var(--ink)] hover:opacity-85"
                >
                  {copiedScript ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                  {copiedScript ? "Script Copied!" : "Copy Apps Script"}
                </button>
              </div>
            )}
          </div>

                    <div className="border-t border-[var(--border)] pt-4">
            <label className="mb-1 block text-xs font-semibold text-[var(--ink)]">
              Live Fraud-Check API Key (BD Courier — Optional)
            </label>
            <input
              type={showSecrets ? "text" : "password"}
              value={bdcourierKey}
              onChange={(e) => setBdcourierKey(e.target.value)}
              placeholder="Paste your free BD Courier API key"
              className="min-h-[44px] w-full rounded-lg border border-[var(--border)] bg-[var(--surface-2)] px-3 font-mono text-xs text-[var(--ink)] placeholder:text-[var(--muted)] outline-none focus:border-emerald-500"
            />
            <p className="mt-1 text-[11px] text-[var(--muted)]">
              Get a free key at{" "}
              <a
                href="https://bdcourier.com/api-docs"
                target="_blank"
                rel="noreferrer"
                className="text-emerald-400 underline"
              >
                bdcourier.com/api-docs
              </a>{" "}
              to check customer return history across all BD couriers.
            </p>
          </div>


          <button type="submit" className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 text-sm font-semibold text-white transition hover:bg-emerald-500">
            <Save className="h-4 w-4" /> Save Settings
          </button>
        </form>
      </div>
    </div>
  );
}