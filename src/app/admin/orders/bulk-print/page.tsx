"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import JsBarcode from "jsbarcode";
import { ArrowLeft, Printer } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { createBrowserSupabase } from "@/lib/supabase";
import { formatBdt } from "@/lib/validation";

interface PrintOrder {
  id: string;
  invoice_no: string;
  business_name: string;
  product_name: string;
  quantity: number;
  advance_paid: number;
  cod_amount: number;
  recipient_name: string;
  recipient_phone: string;
  recipient_address: string;
  consignment_id: string | null;
  created_at: string;
}

function BulkPrintContent() {
  const params = useSearchParams();
  const [orders, setOrders] = useState<PrintOrder[]>([]);
  const [shopPhone, setShopPhone] = useState("01700-000000");
  const [mode, setMode] = useState<"thermal" | "a4">("thermal");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const ids = (params.get("ids") || "").split(",").filter(Boolean);
    if (ids.length === 0) {
      setLoading(false);
      return;
    }
    (async () => {
      const supabase = createBrowserSupabase();
      const { data } = await supabase.from("orders").select("*").in("id", ids);
      if (data) setOrders(data as PrintOrder[]);
      const { data: merchant } = await supabase.from("merchants").select("shop_phone").maybeSingle();
      if (merchant?.shop_phone) setShopPhone(merchant.shop_phone);
      setLoading(false);
    })();
  }, [params]);

  useEffect(() => {
    orders.forEach((o) => {
      const el = document.getElementById(`barcode-${o.id}`);
      if (el) {
        JsBarcode(el, o.consignment_id || o.invoice_no, {
          format: "CODE128",
          width: 1.6,
          height: 44,
          displayValue: true,
          fontSize: 12,
          margin: 4,
        });
      }
    });
  }, [orders, mode]);

  if (loading) return <div className="p-8 text-center text-sm text-slate-500">Loading {orders.length} labels...</div>;
  if (orders.length === 0) {
    return (
      <div className="p-8 text-center text-sm text-slate-500">
        No orders selected. <Link href="/admin" className="underline">Back to Orders</Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 p-4">
      <div className="no-print mx-auto mb-4 flex max-w-2xl flex-wrap items-center justify-between gap-2">
        <Link href="/admin" className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700">
          <ArrowLeft className="h-3.5 w-3.5" /> Back ({orders.length} labels)
        </Link>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMode("thermal")}
            className={`min-h-[38px] rounded-lg px-3 text-xs font-semibold ${mode === "thermal" ? "bg-slate-900 text-white" : "border border-slate-300 bg-white text-slate-700"}`}
          >
            80mm Thermal
          </button>
          <button
            type="button"
            onClick={() => setMode("a4")}
            className={`min-h-[38px] rounded-lg px-3 text-xs font-semibold ${mode === "a4" ? "bg-slate-900 text-white" : "border border-slate-300 bg-white text-slate-700"}`}
          >
            A4 Invoice
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 text-xs font-semibold text-white"
          >
            <Printer className="h-3.5 w-3.5" /> Print All ({orders.length})
          </button>
        </div>
      </div>

      <div className="space-y-6">
        {orders.map((order) => {
          const gross = Number(order.cod_amount || 0) + Number(order.advance_paid || 0);
          return (
            <div
              key={order.id}
              className={`mx-auto break-after-page border-2 border-black bg-white text-black ${mode === "thermal" ? "thermal-sheet w-[80mm] p-3 text-xs" : "max-w-2xl p-8 text-sm"}`}
            >
              <div className="border-b-2 border-black pb-2 text-center">
                <div className="flex items-center justify-center gap-1.5">
                  <BrandLogo className="h-4 w-4" />
                  <p className="text-base font-bold uppercase">{order.business_name}</p>
                </div>
                <p className="tabular-nums text-[11px]">Hotline: {shopPhone}</p>
              </div>
              <div className="my-2 flex justify-between border-b border-dashed border-black pb-2 text-[11px]">
                <span className="font-mono font-bold">{order.invoice_no}</span>
                <span>{new Date(order.created_at).toLocaleDateString("en-GB")}</span>
              </div>
              <div className="my-2 flex flex-col items-center border-b border-dashed border-black pb-2">
                <p className="text-[10px] font-bold uppercase">{order.consignment_id ? "Courier Consignment ID" : "Order Reference"}</p>
                <svg id={`barcode-${order.id}`} className="max-w-full" />
              </div>
              <div className="my-2 space-y-1 border-b border-dashed border-black pb-2">
                <p className="text-[10px] font-bold uppercase">Deliver To:</p>
                <p className="font-bold">{order.recipient_name}</p>
                <p className="tabular-nums font-bold">{order.recipient_phone}</p>
                <p className="leading-snug">{order.recipient_address}</p>
              </div>
              <div className="my-2 space-y-1 border-b border-dashed border-black pb-2">
                <div className="flex justify-between">
                  <span>{order.product_name} &times; {order.quantity}</span>
                  <span className="tabular-nums font-bold">{formatBdt(gross)}</span>
                </div>
                <div className="flex justify-between text-[11px]">
                  <span>Advance Paid</span>
                  <span className="tabular-nums">-{formatBdt(order.advance_paid)}</span>
                </div>
              </div>
              <div className="mt-3 border-2 border-black p-2 text-center">
                <p className="text-[10px] font-bold uppercase">Remaining COD (Collect)</p>
                <p className="tabular-nums text-xl font-bold">{formatBdt(order.cod_amount)}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function BulkPrintPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-sm text-slate-500">Loading labels...</div>}>
      <BulkPrintContent />
    </Suspense>
  );
}