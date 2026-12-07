import { NextResponse } from "next/server";
import { createServerSupabase, createServiceSupabase } from "@/lib/supabase-server";

export async function DELETE(request: Request) {
  const supabase = await createServerSupabase();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json().catch(() => null);
  if (String(body?.confirm || "").trim().toUpperCase() !== "DELETE") {
    return NextResponse.json({ error: 'Type "DELETE" to confirm account deletion.' }, { status: 400 });
  }

  const adminSupabase = createServiceSupabase();
  const { error } = await adminSupabase.auth.admin.deleteUser(user.id);
  if (error) {
    return NextResponse.json({ error: error.message || "Could not delete account" }, { status: 500 });
  }

  await supabase.auth.signOut().catch(() => {});
  return NextResponse.json({ ok: true });
}