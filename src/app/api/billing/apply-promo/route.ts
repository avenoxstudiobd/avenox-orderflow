import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { createServerSupabase, createServiceSupabase } from "@/lib/supabase-server";

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  return bufA.length === bufB.length && crypto.timingSafeEqual(bufA, bufB);
}

export async function POST(request: Request) {
  const supabase = await createServerSupabase();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const expected = (process.env.UPGRADE_PROMO_CODE || "").trim().toUpperCase();
  if (!expected) {
    return NextResponse.json({ error: "Promo upgrades are currently disabled." }, { status: 503 });
  }

  const body = await request.json().catch(() => null);
  const entered = String(body?.code || "").trim().toUpperCase();
  if (!entered || !safeEqual(entered, expected)) {
    return NextResponse.json(
      { error: "Invalid promo code. Contact Avenox Studio for access." },
      { status: 403 }
    );
  }

  const adminSupabase = createServiceSupabase();
  const { error } = await adminSupabase
    .from("merchants")
    .upsert(
      { user_id: user.id, plan: "growth", promo_code_used: entered, updated_at: new Date().toISOString() },
      { onConflict: "user_id" }
    );

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true, plan: "growth" });
}