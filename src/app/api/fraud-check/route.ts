import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase-server";
import { assessDeliveryRisk, BD_PHONE_REGEX, normalizeBdPhone } from "@/lib/validation";

export async function POST(request: Request) {
  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json().catch(() => null);
  const phone = normalizeBdPhone(String(body?.phone || ""));
  const orderId = body?.orderId ? String(body.orderId) : null;

  if (!BD_PHONE_REGEX.test(phone)) {
    return NextResponse.json({ error: "Enter a valid 11-digit BD phone (01XXXXXXXXX)." }, { status: 400 });
  }

  const { data: merchant } = await supabase
    .from("merchants")
    .select("bdcourier_api_key")
    .eq("user_id", user.id)
    .maybeSingle();

  const apiKey = (merchant?.bdcourier_api_key || process.env.BDCOURIER_API_KEY || "").trim();
  if (!apiKey) {
    const { data: history } = await supabase
      .from("orders")
      .select("status")
      .eq("recipient_phone", phone);
    const delivered = (history || []).filter((h) => h.status === "delivered").length;
    const cancelled = (history || []).filter((h) => h.status === "cancelled").length;
    const local = assessDeliveryRisk(delivered, cancelled);
    return NextResponse.json({
      risk_level: local.risk_level,
      risk_ratio: local.risk_ratio,
      total: delivered + cancelled,
      delivered,
      cancelled,
      label: local.risk_level === "low" ? "Safe" : local.risk_level,
      action: local.risk_level === "high" ? "Take advance" : "OK to ship",
    });
  }


  try {
    const res = await fetch("https://api.bdcourier.com/courier-check", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({ phone }),
      signal: AbortSignal.timeout(8000),
    });

    const json = await res.json().catch(() => null);
    if (!res.ok || !json || json.status === "error") {
      return NextResponse.json(
        { error: json?.message || "Fraud-check provider returned an error." },
        { status: 502 }
      );
    }

    const summary = json.data?.summary || {};
    const total = Number(summary.total_parcel || 0);
    const delivered = Number(summary.success_parcel || 0);
    const cancelled = Number(summary.cancelled_parcel || 0);

    const rawLevel = String(json.risk_verdict?.level || json.risk_level || "").toLowerCase();
    let risk_level: "low" | "medium" | "high";
    if (rawLevel === "high" || rawLevel === "danger") risk_level = "high";
    else if (rawLevel === "medium") risk_level = "medium";
    else if (rawLevel === "safe" || rawLevel === "low") risk_level = "low";
    else risk_level = assessDeliveryRisk(delivered, cancelled).risk_level;

    const pct = total > 0 ? Math.round((delivered / total) * 100) : 0;
    const risk_ratio = total > 0 ? `${pct}% (${delivered}/${total})` : "New";

    if (orderId) {
      await supabase
        .from("orders")
        .update({ risk_level, risk_ratio, updated_at: new Date().toISOString() })
        .eq("id", orderId);
    }

    return NextResponse.json({
      risk_level,
      risk_ratio,
      total,
      delivered,
      cancelled,
      label: json.risk_verdict?.label || risk_level,
      action: json.risk_verdict?.action || "",
    });
  } catch {
    return NextResponse.json({ error: "Fraud-check request timed out. Try again." }, { status: 504 });
  }
}
