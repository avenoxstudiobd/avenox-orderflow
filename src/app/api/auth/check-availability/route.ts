import { NextResponse } from "next/server";
import { createServiceSupabase } from "@/lib/supabase-server";

function escapeLike(str: string) {
  return str.replace(/[%_\\]/g, "\\$&");
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const shopName = String(body?.shopName || "").trim();
  const shopSlug = String(body?.shopSlug || "").trim().toLowerCase();

  if (!shopName || !shopSlug) {
    return NextResponse.json({ error: "Business name and Shop ID are required." }, { status: 400 });
  }

  const admin = createServiceSupabase();

  const [{ data: slugHit }, { data: nameHit }] = await Promise.all([
    admin.from("merchants").select("id").eq("shop_slug", shopSlug).limit(1).maybeSingle(),
    admin.from("merchants").select("id").ilike("shop_name", escapeLike(shopName)).limit(1).maybeSingle(),
  ]);

  if (slugHit) {
    return NextResponse.json(
      { ok: false, error: `Shop ID "${shopSlug}" is already taken. Please choose a different one.` },
      { status: 409 }
    );
  }

  if (nameHit) {
    return NextResponse.json(
      { ok: false, error: `Business name "${shopName}" is already registered. Please choose a different one.` },
      { status: 409 }
    );
  }

  return NextResponse.json({ ok: true });
}