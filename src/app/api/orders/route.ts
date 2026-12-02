import { NextResponse } from "next/server";
import { DEFAULTS } from "@/config/product";
import { createServerSupabase } from "@/lib/supabase-server";
import { assessDeliveryRisk, computeRemainingCod, createOrderSchema, generateInvoiceNo } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const supabase = await createServerSupabase();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const raw = await request.json();
    const parsed = createOrderSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid order details" }, { status: 400 });
    }

    let { data: merchant } = await supabase
      .from("merchants")
      .select("id, plan, inside_dhaka_fee, outside_dhaka_fee, google_sheet_webhook_url")
      .eq("user_id", user.id)
      .maybeSingle();

    if (!merchant) {
      const { data: created, error: createErr } = await supabase
        .from("merchants")
        .insert({ user_id: user.id, shop_name: parsed.data.business_name })
        .select("id, plan, inside_dhaka_fee, outside_dhaka_fee, google_sheet_webhook_url")
        .single();
      if (createErr || !created) {
        return NextResponse.json({ error: createErr?.message || "Failed to initialize merchant profile" }, { status: 500 });
      }
      merchant = created;
    }

    if (merchant.plan !== "growth") {
      const monthStart = new Date();
      monthStart.setDate(1);
      monthStart.setHours(0, 0, 0, 0);
      const { count } = await supabase
        .from("orders")
        .select("id", { count: "exact", head: true })
        .eq("merchant_id", merchant.id)
        .gte("created_at", monthStart.toISOString());
      if ((count || 0) >= 30) {
        return NextResponse.json(
          { error: "You have reached the 30-order monthly Starter limit.", code: "LIMIT_REACHED" },
          { status: 402 }
        );
      }
    }

    const deliveryFee =
      parsed.data.delivery_zone === "inside_dhaka"
        ? Number(merchant.inside_dhaka_fee ?? DEFAULTS.insideDhakaFee)
        : Number(merchant.outside_dhaka_fee ?? DEFAULTS.outsideDhakaFee);

    const { advancePaid, codAmount } = computeRemainingCod(
      parsed.data.unit_price,
      parsed.data.quantity,
      deliveryFee,
      parsed.data.advance_paid
    );

    const { data: history } = await supabase
      .from("orders")
      .select("status")
      .eq("recipient_phone", parsed.data.recipient_phone);
    const delivered = (history || []).filter((h) => h.status === "delivered").length;
    const cancelled = (history || []).filter((h) => h.status === "cancelled").length;
    const risk = assessDeliveryRisk(delivered, cancelled);

    const { data: order, error } = await supabase
      .from("orders")
      .insert({
        merchant_id: merchant.id,
        invoice_no: generateInvoiceNo(),
        business_name: parsed.data.business_name,
        source: "inbox",
        product_name: parsed.data.product_name,
        product_category: parsed.data.product_category || "General",
        quantity: parsed.data.quantity,
        unit_price: parsed.data.unit_price,
        unit_cost: parsed.data.unit_cost,
        delivery_zone: parsed.data.delivery_zone,
        delivery_fee: deliveryFee,
        advance_paid: advancePaid,
        cod_amount: codAmount,
        risk_level: risk.risk_level,
        risk_ratio: risk.risk_ratio,
        recipient_name: parsed.data.recipient_name,
        recipient_phone: parsed.data.recipient_phone,
        recipient_address: parsed.data.recipient_address,
        note: parsed.data.note,
        status: "pending",
      })
      .select("id, invoice_no, advance_paid, cod_amount, risk_level, risk_ratio, status")
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    if (merchant.google_sheet_webhook_url) {
      try {
        const sheetUrl = new URL(merchant.google_sheet_webhook_url);
        const isAllowedGoogleScript =
          sheetUrl.protocol === "https:" &&
          sheetUrl.hostname === "script.google.com" &&
          sheetUrl.pathname.startsWith("/macros/s/");

        if (isAllowedGoogleScript) {
          fetch(sheetUrl.toString(), {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            signal: AbortSignal.timeout(5000),
            body: JSON.stringify({
              created_at: new Date().toISOString(),
              invoice_no: order.invoice_no,
              business_name: parsed.data.business_name,
              product_name: parsed.data.product_name,
              quantity: parsed.data.quantity,
              recipient_name: parsed.data.recipient_name,
              recipient_phone: parsed.data.recipient_phone,
              recipient_address: parsed.data.recipient_address,
              delivery_zone: parsed.data.delivery_zone,
              advance_paid: advancePaid,
              cod_amount: codAmount,
              status: order.status,
            }),
          }).catch(() => {});
        }
      } catch {
        // Ignore malformed URLs safely
      }
    }

    return NextResponse.json({ order }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid JSON request" }, { status: 400 });
  }
}