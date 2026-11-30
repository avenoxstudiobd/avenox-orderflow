import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase-server";

export async function POST(request: Request) {
  const supabase = await createServerSupabase();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json().catch(() => null);
  const entered = String(body?.code || "").trim().toUpperCase();
  const expected = (process.env.UPGRADE_PROMO_CODE || "AVENOXVIP").trim().toUpperCase();

  if (!entered || entered !== expected) {
    return NextResponse.json(
      { error: "Invalid promo code. Contact Avenox Studio for access." },
      { status: 403 }
    );
  }

  const { error } = await supabase
    .from("merchants")
    .upsert(
      { user_id: user.id, plan: "growth", promo_code_used: entered, updated_at: new Date().toISOString() },
      { onConflict: "user_id" }
    );

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true, plan: "growth" });
}
