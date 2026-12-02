import { z } from "zod";

export const BD_PHONE_REGEX = /^01[3-9]\d{8}$/;

export function normalizeBdPhone(raw: string): string {
  const digits = raw.replace(/[^\d]/g, "");
  return digits.length === 13 && digits.startsWith("8801") ? digits.slice(2) : digits;
}

export function extractBdPhoneFromText(text: string): string | null {
  const match = text.replace(/[-\s]/g, "").match(/(?:\+?88)?(01[3-9]\d{8})/);
  return match ? match[1] : null;
}

export function formatBdt(amount: number): string {
  const val = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `${val < 0 ? "-৳" : "৳"}${Math.abs(val).toLocaleString("en-IN")}`;
}

export function generateInvoiceNo(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `AOF-${y}${m}${d}-${rand}`;
}

export function computeRemainingCod(unitPrice: number, quantity: number, deliveryFee: number, advancePaid = 0) {
  const gross = Math.max(0, unitPrice * quantity + deliveryFee);
  const clampedAdvance = Math.min(gross, Math.max(0, Number(advancePaid) || 0));
  return { gross, advancePaid: clampedAdvance, codAmount: Math.max(0, gross - clampedAdvance) };
}

/**
 * shortcut: local Supabase order-history risk heuristic; upgrade to live Courier/BdCourier fraud-check API when volume grows.
 */
export function assessDeliveryRisk(deliveredCount: number, cancelledCount: number) {
  const total = deliveredCount + cancelledCount;
  if (total === 0) return { risk_level: "low" as const, risk_ratio: "New" };
  const pct = Math.round((deliveredCount / total) * 100);
  const risk_level = pct < 50 ? ("high" as const) : pct < 80 ? ("medium" as const) : ("low" as const);
  return { risk_level, risk_ratio: `${pct}% (${deliveredCount}/${total})` };
}

export function computeNetProfitSummary(
  orders: Array<{
    status: string;
    unit_price: number;
    unit_cost?: number;
    quantity: number;
    delivery_fee: number;
    consignment_id?: string | null;
  }>
) {
  let deliveredRevenue = 0;
  let productCost = 0;
  let returnDeliveryLoss = 0;
  for (const o of orders) {
    if (o.status === "delivered") {
      deliveredRevenue += Number(o.unit_price || 0) * Number(o.quantity || 1);
      productCost += Number(o.unit_cost || 0) * Number(o.quantity || 1);
    } else if (o.status === "cancelled" && o.consignment_id) {
      returnDeliveryLoss += Number(o.delivery_fee || 0);
    }
  }
  return {
    deliveredRevenue,
    productCost,
    returnDeliveryLoss,
    netProfit: deliveredRevenue - productCost - returnDeliveryLoss,
  };
}

export function buildBanglaWhatsAppUrl(order: {
  business_name?: string;
  product_name: string;
  quantity: number;
  recipient_name: string;
  recipient_phone: string;
  recipient_address: string;
  invoice_no: string;
  cod_amount: number;
  advance_paid?: number;
  consignment_id?: string | null;
}) {
  const shop = order.business_name || "Avenox Essentials";
  const item = `${order.product_name} x${order.quantity}`;
  const text = order.consignment_id
    ? `আসসালামু আলাইকুম ${order.recipient_name},
আপনার অর্ডার (${order.invoice_no} — ${item}) কুরিয়ারে বুক করা হয়েছে।
Consignment ID: ${order.consignment_id}
বাকি COD: ${formatBdt(order.cod_amount)} (অগ্রিম: ${formatBdt(order.advance_paid || 0)})
পার্সেলটি রিসিভ করার জন্য ফোন খোলা রাখুন। ধন্যবাদ!
— ${shop}`
    : `আসসালামু আলাইকুম ${order.recipient_name},
আপনার অর্ডার (${order.invoice_no} — ${item}) কনফার্মেশনের জন্য মেসেজ দিলাম।
ঠিকানা: ${order.recipient_address}
বাকি COD: ${formatBdt(order.cod_amount)}
অর্ডারটি কি কুরিয়ারে পাঠিয়ে দেবো?
— ${shop}`;
  return `https://wa.me/88${order.recipient_phone}?text=${encodeURIComponent(text)}`;
}

export const createOrderSchema = z.object({
  business_name: z.string().trim().min(2, "Enter business name").max(80),
  product_name: z.string().trim().min(2, "Product name is required").max(120),
  product_category: z.string().trim().max(60).optional().default("General"),
  unit_price: z.coerce.number().min(0, "Invalid sell price"),
  unit_cost: z.coerce.number().min(0, "Invalid unit cost").default(0),
  quantity: z.coerce.number().int().min(1).max(50).default(1),
  delivery_zone: z.enum(["inside_dhaka", "outside_dhaka"]),
  advance_paid: z.coerce.number().min(0).default(0),
  recipient_name: z.string().trim().min(2, "Enter customer name").max(100),
  recipient_phone: z
    .string()
    .transform(normalizeBdPhone)
    .refine((v) => BD_PHONE_REGEX.test(v), "Enter a valid 11-digit BD mobile number (01XXXXXXXXX)"),
  recipient_address: z.string().trim().min(6, "Enter complete delivery address").max(250),
  note: z.string().trim().max(200).optional().default(""),
});
