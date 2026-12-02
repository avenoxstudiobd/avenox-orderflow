import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { createServiceSupabase } from "@/lib/supabase-server";

const STATUS_MAP: Record<string, "booked" | "delivered" | "cancelled"> = {
  delivered: "delivered",
  partial_delivered: "delivered",
  cancelled: "cancelled",
  cancelled_approval_pending: "cancelled",
};

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  return bufA.length === bufB.length && crypto.timingSafeEqual(bufA, bufB);
}

export async function POST(request: Request) {
  const token = (request.headers.get("authorization") || "").replace(/^Bearer\s+/i, "").trim();
  if (!token) return NextResponse.json({ error: "Missing Bearer token" }, { status: 401 });

  const body = await request.json().catch(() => null);
  if (!body || !body.consignment_id) return NextResponse.json({ error: "Invalid webhook payload" }, { status: 400 });

  const supabase = createServiceSupabase();
  const { data: order } = await supabase
    .from("orders")
    .select("id, merchant_id, courier_updated_at")
    .eq("consignment_id", String(body.consignment_id))
    .maybeSingle();

  if (!order) return NextResponse.json({ ok: true, ignored: "unknown_consignment" });

  const { data: merchant } = await supabase
    .from("merchants")
    .select("webhook_token")
    .eq("id", order.merchant_id)
    .maybeSingle();

  const expectedToken = merchant?.webhook_token || process.env.STEADFAST_WEBHOOK_TOKEN || "";
  if (!expectedToken || !safeEqual(token, expectedToken)) {
    return NextResponse.json({ error: "Invalid webhook token" }, { status: 403 });
  }

  const incomingAt = body.updated_at ? new Date(body.updated_at) : new Date();
  if (order.courier_updated_at && incomingAt <= new Date(order.courier_updated_at)) {
    return NextResponse.json({ ok: true, ignored: "stale_event" });
  }

  const rawStatus = String(body.status || "").toLowerCase();
  const mappedStatus = STATUS_MAP[rawStatus];

  await supabase
    .from("orders")
    .update({
      courier_status: rawStatus || "updated",
      ...(mappedStatus ? { status: mappedStatus } : {}),
      courier_updated_at: incomingAt.toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq("id", order.id);

  return NextResponse.json({ ok: true });
}