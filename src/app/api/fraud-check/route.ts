import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase-server";
import { assessDeliveryRisk, BD_PHONE_REGEX, normalizeBdPhone } from "@/lib/validation";

async function saveOrderRisk(
  supabase: Awaited<ReturnType<typeof createServerSupabase>>,
  orderId: string | null,
  risk_level: "low" | "medium" | "high",
  risk_ratio: string
) {
  if (!orderId) return;
  await supabase
    .from("orders")
    .update({ risk_level, risk_ratio, updated_at: new Date().toISOString() })
    .eq("id", orderId);
}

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
    .select("bdcourier_api_key, steadfast_api_key, steadfast_secret_key")
    .eq("user_id", user.id)
    .maybeSingle();

  const smartPosKey = (merchant?.bdcourier_api_key || process.env.FRAUDCHECKER_API_KEY || "").trim();

  // 1. SmartPOS BD Free Fraud Checker (1,000/mo free, 5 couriers)
  if (smartPosKey) {
    try {
      const res = await fetch("https://fraudchecker.smartposbd.com/api/v1/fraud-check", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          "X-API-KEY": smartPosKey,
        },
        body: JSON.stringify({ phone }),
        signal: AbortSignal.timeout(8000),
      });

      const json = await res.json().catch(() => null);
      if (res.ok && json && typeof json.total_parcel !== "undefined") {
        const total = Number(json.total_parcel || 0);
        const delivered = Number(json.success_parcel || 0);
        const cancelled = Number(json.cancel_parcel || 0);
        const score = Number(json.score ?? (total > 0 ? (delivered / total) * 100 : 0));
        const statusStr = String(json.status || "").toLowerCase();
        const reports = Number(json.unresolved_reports || 0);

        let risk_level: "low" | "medium" | "high" = "low";
        if (statusStr.includes("high") || reports > 0 || (total > 0 && score < 50)) {
          risk_level = "high";
        } else if (statusStr.includes("moderate") || statusStr.includes("medium") || (total > 0 && score < 80)) {
          risk_level = "medium";
        }

        const risk_ratio = total > 0 ? `${Math.round(score)}% (${delivered}/${total})` : "New";
        const action =
          risk_level === "high"
            ? reports > 0
              ? `Take advance (${reports} report${reports > 1 ? "s" : ""})`
              : "Take advance"
            : risk_level === "medium"
            ? "Confirm by call"
            : "OK to ship";

        const FIXED_COURIERS = [
          ["steadfast", "Steadfast"],
          ["pathao", "Pathao"],
          ["redx", "RedX"],
          ["carrybee", "CarryBee"],
          ["paperfly", "Paperfly"],
        ] as const;
        const rawMap = (json.response || {}) as Record<
          string,
          { data?: { total?: number; success?: number; cancel?: number } }
        >;
        const couriers = FIXED_COURIERS.map(([key, name]) => {
          const d = rawMap[key]?.data || {};
          return {
            name,
            total: Number(d.total || 0),
            delivered: Number(d.success || 0),
            cancelled: Number(d.cancel || 0),
          };
        });


        await saveOrderRisk(supabase, orderId, risk_level, risk_ratio);
        return NextResponse.json({ risk_level, risk_ratio, total, delivered, cancelled, action, couriers });
      }
    } catch {
      // Fall through to next provider on timeout/network issue
    }
  }

  // 2. Free built-in Courier Merchant API check (uses keys already saved in Settings)
  const courierApiKey = (merchant?.steadfast_api_key || "").trim();
  const courierSecretKey = (merchant?.steadfast_secret_key || "").trim();
  if (courierApiKey && courierSecretKey) {
    try {
      const baseUrl = (process.env.STEADFAST_BASE_URL || "https://portal.packzy.com/api/v1").replace(/\/+$/, "");
      const res = await fetch(`${baseUrl}/fraud_check/${phone}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          "Api-Key": courierApiKey,
          "Secret-Key": courierSecretKey,
        },
        signal: AbortSignal.timeout(8000),
      });

      const json = await res.json().catch(() => null);
      if (res.ok && json && typeof json.total_delivered !== "undefined") {
        const delivered = Number(json.total_delivered || 0);
        const cancelled = Number(json.total_cancelled || 0);
        const total = Number(json.total_parcels ?? delivered + cancelled);
        const risk = assessDeliveryRisk(delivered, cancelled);
        const action =
          risk.risk_level === "high"
            ? "Take advance"
            : risk.risk_level === "medium"
            ? "Confirm by call"
            : "OK to ship";

        await saveOrderRisk(supabase, orderId, risk.risk_level, risk.risk_ratio);
        return NextResponse.json({
          risk_level: risk.risk_level,
          risk_ratio: risk.risk_ratio,
          total,
          delivered,
          cancelled,
          action,
          couriers: [],
        });
      }
    } catch {
      // Fall through to local history
    }
  }

  // 3. Local shop order history fallback
  const { data: history } = await supabase
    .from("orders")
    .select("status")
    .eq("recipient_phone", phone);
  const delivered = (history || []).filter((h) => h.status === "delivered").length;
  const cancelled = (history || []).filter((h) => h.status === "cancelled").length;
  const local = assessDeliveryRisk(delivered, cancelled);
  const action = local.risk_level === "high" ? "Take advance" : "OK to ship";

  await saveOrderRisk(supabase, orderId, local.risk_level, local.risk_ratio);
  return NextResponse.json({
    risk_level: local.risk_level,
    risk_ratio: local.risk_ratio,
    total: delivered + cancelled,
    delivered,
    cancelled,
    action,
    couriers: [],
  });
}
