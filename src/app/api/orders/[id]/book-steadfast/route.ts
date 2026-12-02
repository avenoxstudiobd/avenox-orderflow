import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase-server";
import { bookSteadfastParcel } from "@/lib/steadfast";

export async function POST(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const supabase = await createServerSupabase();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: order, error: orderErr } = await supabase.from("orders").select("*").eq("id", id).maybeSingle();
  if (orderErr || !order) return NextResponse.json({ error: "Order not found" }, { status: 404 });

  if (order.consignment_id) {
    return NextResponse.json({ error: `Already booked with courier (CID: ${order.consignment_id})` }, { status: 409 });
  }

  const { data: merchant } = await supabase
    .from("merchants")
    .select("steadfast_api_key, steadfast_secret_key")
    .eq("id", order.merchant_id)
    .maybeSingle();

  const apiKey = (merchant?.steadfast_api_key || "").trim();
  const secretKey = (merchant?.steadfast_secret_key || "").trim();
  const isDemo = process.env.STEADFAST_DEMO_MODE === "true";

  if (!isDemo && (!apiKey || !secretKey)) {
    return NextResponse.json(
      { error: "Add your Courier Api-Key and Secret-Key in Settings before booking live parcels." },
      { status: 400 }
    );
  }

  try {
    const booked = await bookSteadfastParcel(
      {
        invoice: order.invoice_no,
        recipient_name: order.recipient_name,
        recipient_phone: order.recipient_phone,
        recipient_address: order.recipient_address,
        cod_amount: Number(order.cod_amount),
        note: order.note || "",
      },
      { apiKey, secretKey }
    );

    const { error: updateErr } = await supabase
      .from("orders")
      .update({
        status: "booked",
        consignment_id: booked.consignment_id,
        tracking_code: booked.tracking_code,
        courier_status: booked.courier_status,
        courier_updated_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq("id", order.id);

    if (updateErr) return NextResponse.json({ error: updateErr.message }, { status: 500 });
    return NextResponse.json(booked);
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Courier booking failed" }, { status: 502 });
  }
}
