"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BrandLogo } from "@/components/BrandLogo";
import { Plus, Printer, Send, Settings, LogOut, Search, X, Sun, Moon, Trash2, BookOpen, Menu, Pencil, ShieldAlert } from "lucide-react";
import { createBrowserSupabase } from "@/lib/supabase";
import {
  buildBanglaWhatsAppUrl,
  computeNetProfitSummary,
  computeRemainingCod,
  extractBdPhoneFromText,
  formatBdt,
} from "@/lib/validation";
import { DEFAULTS } from "@/config/product";

const SUPPORT_WHATSAPP = "8801711383417"; 

interface OrderRow {
  id: string;
  invoice_no: string;
  business_name: string;
  product_name: string;
  product_category?: string;
  quantity: number;
  unit_price: number;
  unit_cost: number;
  delivery_zone: "inside_dhaka" | "outside_dhaka";
  delivery_fee: number;
  advance_paid: number;
  cod_amount: number;
  risk_level: "low" | "medium" | "high";
  risk_ratio: string;
  recipient_name: string;
  recipient_phone: string;
  recipient_address: string;
  status: "pending" | "confirmed" | "booked" | "delivered" | "cancelled";
  consignment_id: string | null;
  tracking_code: string | null;
  courier_status: string | null;
  created_at: string;
}

const STATUS_BADGE: Record<OrderRow["status"], string> = {
  pending: "border border-amber-500/30 bg-amber-500/15 text-amber-400",
  confirmed: "border border-blue-500/30 bg-blue-500/15 text-blue-400",
  booked: "border border-sky-500/30 bg-sky-500/15 text-sky-400",
  delivered: "border border-emerald-500/30 bg-emerald-500/15 text-emerald-400",
  cancelled: "border border-red-500/30 bg-red-500/15 text-red-400",
};

const RISK_BADGE: Record<OrderRow["risk_level"], string> = {
  low: "border-emerald-500/30 bg-emerald-500/15 text-emerald-400",
  medium: "border-amber-500/30 bg-amber-500/15 text-amber-400",
  high: "border-red-500/30 bg-red-500/15 text-red-400",
};

export default function AdminDashboard() {
  const router = useRouter();
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>("all");
  const [query, setQuery] = useState("");
  const [bookingId, setBookingId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [isLight, setIsLight] = useState(false);

  useEffect(() => {
    setIsLight(document.documentElement.classList.contains("light"));
  }, []);

  function toggleTheme() {
    const next = !isLight;
    setIsLight(next);
    document.documentElement.classList.toggle("light", next);
    try { localStorage.setItem("avenox_theme", next ? "light" : "dark"); } catch {}
  }

  const [showInboxModal, setShowInboxModal] = useState(false);
  const [plan, setPlan] = useState<"starter" | "growth">("starter");
  const [shopName, setShopName] = useState("");
  const [showSubscribeModal, setShowSubscribeModal] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [showAccountModal, setShowAccountModal] = useState(false);
  const [accountDetails, setAccountDetails] = useState({
    email: "",
    shopSlug: "",
    phone: "",
    address: "",
    hasCourierKey: false,
    hasGoogleSheet: false,
    joinedAt: "",
  });
  const [deleteConfirmText, setDeleteConfirmText] = useState("");
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [editingOrderId, setEditingOrderId] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkBooking, setBulkBooking] = useState(false);
  const [promoCode, setPromoCode] = useState("");
  const [promoError, setPromoError] = useState<string | null>(null);

  const [inBusiness, setInBusiness] = useState("");
  const [inProduct, setInProduct] = useState(DEFAULTS.productName);
  const [inCategory, setInCategory] = useState("General");
  const [salesCategoryFilter, setSalesCategoryFilter] = useState("All");
  const [inPrice, setInPrice] = useState(DEFAULTS.unitPrice);
  const [inCost, setInCost] = useState(DEFAULTS.unitCost);
  const [inQty, setInQty] = useState(1);
  const [pasteBox, setPasteBox] = useState("");
  const [inName, setInName] = useState("");
  const [inPhone, setInPhone] = useState("");
  const [inAddress, setInAddress] = useState("");
  const [inZone, setInZone] = useState<"inside_dhaka" | "outside_dhaka">("inside_dhaka");
  const [inAdvance, setInAdvance] = useState(0);
  const [checkingFraud, setCheckingFraud] = useState(false);
  const [fraudPreview, setFraudPreview] = useState<{
    risk_level: "low" | "medium" | "high";
    risk_ratio: string;
    delivered: number;
    cancelled: number;
    action?: string;
    couriers?: Array<{ name: string; total: number; delivered: number; cancelled: number }>;
  } | null>(null);



  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  }

  async function loadOrders() {
    setLoading(true);
    const supabase = createBrowserSupabase();
    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) {
      showToast(error.message || "Could not load orders");
    } else {
      setOrders((data || []) as OrderRow[]);
    }
    setLoading(false);
  }

  async function loadMerchant() {
    const supabase = createBrowserSupabase();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    let { data: merchant } = await supabase
      .from("merchants")
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle();

    if (!merchant) {
      const metaShop = (user.user_metadata?.shop_name as string | undefined)?.trim() || "My Shop";
      const metaSlug =
        (user.user_metadata?.shop_slug as string | undefined)?.trim() ||
        `${metaShop.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "shop"}-${user.id.slice(0, 4)}`;
      const { data: created } = await supabase
        .from("merchants")
        .upsert({ user_id: user.id, shop_name: metaShop, shop_slug: metaSlug, plan: "starter" }, { onConflict: "user_id" })
        .select("*")
        .maybeSingle();
      merchant = created || { plan: "starter", shop_name: metaShop, shop_slug: metaSlug };
    }

    setPlan(merchant.plan === "growth" ? "growth" : "starter");
    const resolvedShop = merchant.shop_name?.trim() || "My Shop";
    setShopName(resolvedShop);
    setInBusiness(resolvedShop);
    setAccountDetails({
      email: user.email || "",
      shopSlug: merchant.shop_slug || "—",
      phone: merchant.shop_phone || "Not set",
      address: merchant.shop_address || "Not set",
      hasCourierKey: Boolean(merchant.steadfast_api_key && merchant.steadfast_secret_key),
      hasGoogleSheet: Boolean(merchant.google_sheet_webhook_url),
      joinedAt: user.created_at ? new Date(user.created_at).toLocaleDateString() : "",
    });
    try { localStorage.setItem("avenox_last_business", resolvedShop); } catch {}
  }

  useEffect(() => {
    try {
      const saved = localStorage.getItem("avenox_last_business");
      if (saved) setInBusiness(saved);
    } catch {}
    loadOrders();
    loadMerchant();
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orders.filter((o) => {
      if (filter !== "all" && o.status !== filter) return false;
      if (!q) return true;
      return (
        o.invoice_no.toLowerCase().includes(q) ||
        o.business_name.toLowerCase().includes(q) ||
        o.product_name.toLowerCase().includes(q) ||
        o.recipient_phone.includes(q) ||
        o.recipient_name.toLowerCase().includes(q)
      );
    });
  }, [orders, filter, query]);

  const kpis = useMemo(() => {
    const active = orders.filter((o) => o.status !== "cancelled");
    return {
      total: orders.length,
      highRisk: active.filter((o) => o.risk_level === "high").length,
      advance: active.reduce((s, o) => s + Number(o.advance_paid || 0), 0),
      cod: active.reduce((s, o) => s + Number(o.cod_amount || 0), 0),
    };
  }, [orders]);

  const profit = useMemo(() => computeNetProfitSummary(orders), [orders]);

  const modalPreview = computeRemainingCod(
    inPrice,
    inQty,
    inZone === "inside_dhaka" ? DEFAULTS.insideDhakaFee : DEFAULTS.outsideDhakaFee,
    inAdvance
  );

  async function updateStatus(id: string, status: OrderRow["status"]) {
    const supabase = createBrowserSupabase();
    const { error } = await supabase
      .from("orders")
      .update({ status, courier_status: status, updated_at: new Date().toISOString() })
      .eq("id", id);
    if (!error) {
      setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status, courier_status: status } : o)));
      showToast(`Order marked ${status}`);
    }
  }

    async function toggleManualFraud(order: OrderRow) {
    const nextLevel: OrderRow["risk_level"] = order.risk_level === "high" ? "low" : "high";
    const nextRatio = nextLevel === "high" ? "Manual Flag" : "Cleared";
    const supabase = createBrowserSupabase();
    const { error } = await supabase
      .from("orders")
      .update({ risk_level: nextLevel, risk_ratio: nextRatio, updated_at: new Date().toISOString() })
      .eq("id", order.id);
    if (error) {
      showToast(error.message || "Could not update fraud flag");
      return;
    }
    setOrders((prev) =>
      prev.map((o) => (o.id === order.id ? { ...o, risk_level: nextLevel, risk_ratio: nextRatio } : o))
    );
    showToast(nextLevel === "high" ? `Flagged ${order.recipient_phone} as High Risk` : "Fraud flag cleared");
  }

  async function runLiveFraudCheck(phone: string, orderId?: string) {
    setCheckingFraud(true);
    setFraudPreview(null);
    try {
      const res = await fetch("/api/fraud-check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, orderId }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(data.error || "Fraud check failed");
        return;
      }
      if (orderId) {
        setOrders((prev) =>
          prev.map((o) =>
            o.id === orderId ? { ...o, risk_level: data.risk_level, risk_ratio: data.risk_ratio } : o
          )
        );
        showToast(`Live check: ${data.risk_level.toUpperCase()} · ${data.risk_ratio}`);
      } else {
        setFraudPreview({
          risk_level: data.risk_level,
          risk_ratio: data.risk_ratio,
          delivered: Number(data.delivered || 0),
          cancelled: Number(data.cancelled || 0),
          action: data.action,
          couriers: Array.isArray(data.couriers) ? data.couriers : [],
        });


      }
    } finally {
      setCheckingFraud(false);
    }
  }
    useEffect(() => {
    if (!showInboxModal) return;
    const clean = inPhone.replace(/[^\d]/g, "").replace(/^88(01\d{9})$/, "$1");
    if (!/^01[3-9]\d{8}$/.test(clean)) return;
    const timer = setTimeout(() => {
      runLiveFraudCheck(clean);
    }, 350);
    return () => clearTimeout(timer);
  }, [inPhone, showInboxModal]);

  async function deleteOrder(order: OrderRow) {
    if (!window.confirm(`Delete order ${order.invoice_no}? This cannot be undone.`)) return;
    const supabase = createBrowserSupabase();
    const { error } = await supabase.from("orders").delete().eq("id", order.id);
    if (error) {
      showToast(error.message || "Could not delete order");
      return;
    }
    setOrders((prev) => prev.filter((o) => o.id !== order.id));
    showToast(`Deleted ${order.invoice_no}`);
  }

  function openNewOrderModal() {
    setEditingOrderId(null);
    setFraudPreview(null);
    setInProduct(DEFAULTS.productName);
    setInCategory("General");
    setInPrice(DEFAULTS.unitPrice);
    setInCost(DEFAULTS.unitCost);
    setInQty(1);
    setPasteBox("");
    setInName("");
    setInPhone("");
    setInAddress("");
    setInZone("inside_dhaka");
    setInAdvance(0);
    setShowInboxModal(true);
  }

  function openEditModal(o: OrderRow) {
    setEditingOrderId(o.id);
    setInBusiness(o.business_name);
    setInProduct(o.product_name);
    setInCategory(o.product_category || "General");
    setInPrice(Number(o.unit_price) || 0);
    setInCost(Number(o.unit_cost) || 0);
    setInQty(Number(o.quantity) || 1);
    setPasteBox("");
    setInName(o.recipient_name);
    setInPhone(o.recipient_phone);
    setInAddress(o.recipient_address);
    setInZone(o.delivery_zone);
    setInAdvance(Number(o.advance_paid) || 0);
    setShowInboxModal(true);
  }

  function toggleSelect(id: string) {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  function toggleSelectAll() {
    const visibleIds = filtered.map((o) => o.id);
    const allSelected = visibleIds.length > 0 && visibleIds.every((id) => selectedIds.includes(id));
    setSelectedIds(allSelected ? [] : visibleIds);
  }

  async function bulkBookSelected() {
    const targets = orders.filter((o) => selectedIds.includes(o.id) && !o.consignment_id && o.status !== "cancelled");
    if (targets.length === 0) {
      showToast("No unbooked orders selected.");
      return;
    }
    setBulkBooking(true);
    let successCount = 0;
    for (const order of targets) {
      try {
        const res = await fetch(`/api/orders/${order.id}/book-steadfast`, { method: "POST" });
        const data = await res.json();
        if (res.ok) {
          successCount++;
          setOrders((prev) =>
            prev.map((o) =>
              o.id === order.id
                ? {
                    ...o,
                    status: "booked",
                    consignment_id: data.consignment_id,
                    tracking_code: data.tracking_code,
                    courier_status: data.courier_status,
                  }
                : o
            )
          );
        }
      } catch {}
    }
    setBulkBooking(false);
    setSelectedIds([]);
    showToast(`Booked ${successCount} of ${targets.length} parcels with Courier`);
  }

  async function bookSteadfast(order: OrderRow) {
    if (order.consignment_id || bookingId) return;
    setBookingId(order.id);
    try {
      const res = await fetch(`/api/orders/${order.id}/book-steadfast`, { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Booking failed");
      setOrders((prev) =>
        prev.map((o) =>
          o.id === order.id
            ? {
                ...o,
                status: "booked",
                consignment_id: data.consignment_id,
                tracking_code: data.tracking_code,
                courier_status: data.courier_status,
              }
            : o
        )
      );
      showToast(`Booked with Courier (CID: ${data.consignment_id})`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Courier error");
    } finally {
      setBookingId(null);
    }
  }

  async function handleInboxSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      localStorage.setItem("avenox_last_business", inBusiness.trim());
    } catch {}

    if (editingOrderId) {
      const cleanPhone = inPhone.replace(/[^\d]/g, "").replace(/^88(01\d{9})$/, "$1");
      if (!/^01[3-9]\d{8}$/.test(cleanPhone)) {
        showToast("Enter a valid 11-digit BD phone (01XXXXXXXXX)");
        return;
      }
      const deliveryFee = inZone === "inside_dhaka" ? DEFAULTS.insideDhakaFee : DEFAULTS.outsideDhakaFee;
      const { advancePaid, codAmount } = computeRemainingCod(inPrice, inQty, deliveryFee, inAdvance);
      const supabase = createBrowserSupabase();
      const { error } = await supabase
        .from("orders")
        .update({
          business_name: inBusiness.trim(),
          product_name: inProduct.trim(),
          product_category: inCategory.trim() || "General",
          unit_price: inPrice,
          unit_cost: inCost,
          quantity: inQty,
          delivery_zone: inZone,
          delivery_fee: deliveryFee,
          advance_paid: advancePaid,
          cod_amount: codAmount,
          recipient_name: inName.trim(),
          recipient_phone: cleanPhone,
          recipient_address: inAddress.trim(),
          updated_at: new Date().toISOString(),
        })
        .eq("id", editingOrderId);

      if (error) {
        showToast(error.message || "Could not update order");
        return;
      }
      setShowInboxModal(false);
      setEditingOrderId(null);
      loadOrders();
      showToast("Order updated!");
      return;
    }

    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        business_name: inBusiness,
        product_name: inProduct,
        product_category: inCategory.trim() || "General",
        unit_price: inPrice,
        unit_cost: inCost,
        quantity: inQty,
        delivery_zone: inZone,
        advance_paid: inAdvance,
        recipient_name: inName,
        recipient_phone: inPhone,
        recipient_address: inAddress,
      }),
    });
    const data = await res.json();
    if (res.status === 402 || data.code === "LIMIT_REACHED") {
      setShowInboxModal(false);
      setShowSubscribeModal(true);
      return;
    }
    if (!res.ok) {
      showToast(data.error || "Could not save order");
      return;
    }
    setShowInboxModal(false);
    setPasteBox("");
    setInName("");
    setInPhone("");
    setInAddress("");
    setInAdvance(0);
    loadOrders();
    showToast(`Saved ${data.order.invoice_no}`);
  }

  function handleSmartPaste(val: string) {
    setPasteBox(val);
    const phone = extractBdPhoneFromText(val);
    if (phone && !inPhone) setInPhone(phone);
    if (!inAddress && val.trim().length > 10) setInAddress(val.trim().slice(0, 240));
  }

  async function applyPromoCode(e: React.FormEvent) {
    e.preventDefault();
    setPromoError(null);
    const res = await fetch("/api/billing/apply-promo", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: promoCode }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setPromoError(data.error || "Invalid promo code");
      return;
    }
    setPlan("growth");
    setPromoCode("");
    setShowSubscribeModal(false);
    showToast("Promo code applied! Unlimited Growth Plan unlocked.");
  }

  const chartStats = useMemo(() => {
    const counts = { pending: 0, booked: 0, delivered: 0, cancelled: 0 };
    const dayKeys: string[] = [];
    const labels: string[] = [];
    const dayTotals: Record<string, number> = {};

    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() - i);
      const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
      dayKeys.push(key);
      dayTotals[key] = 0;
      labels.push(i === 0 ? "Today" : d.toLocaleDateString("en-US", { weekday: "short" }));
    }

    orders.forEach((o) => {
      if (o.status === "booked") counts.booked++;
      else if (o.status === "delivered") counts.delivered++;
      else if (o.status === "cancelled") counts.cancelled++;
      else counts.pending++;

      if (o.status !== "cancelled") {
        const od = new Date(o.created_at);
        const key = `${od.getFullYear()}-${od.getMonth()}-${od.getDate()}`;
        if (key in dayTotals) dayTotals[key] += Number(o.cod_amount || 0);
      }
    });

    const total = Math.max(1, orders.length);
    const bars = dayKeys.map((k) => dayTotals[k]);
    const maxVal = Math.max(1000, ...bars);
    return { counts, total, bars, labels, maxVal };
  }, [orders]);

  const DEFAULT_CATEGORIES = ["General", "Clothing", "Leather & Bags", "Gadgets", "Cosmetics", "Footwear", "Organic & Food"];

  const productInsights = useMemo(() => {
    const productSet = new Set<string>();
    const categorySet = new Set<string>(DEFAULT_CATEGORIES);
    const map = new Map<string, { name: string; category: string; units: number; orders: number; revenue: number }>();

    orders.forEach((o) => {
      const name = (o.product_name || "").trim();
      const cat = (o.product_category || "General").trim() || "General";
      if (name) productSet.add(name);
      categorySet.add(cat);

      if (o.status === "cancelled") return;
      const key = `${name.toLowerCase()}__${cat.toLowerCase()}`;
      const existing = map.get(key) || { name, category: cat, units: 0, orders: 0, revenue: 0 };
      existing.units += Number(o.quantity || 1);
      existing.orders += 1;
      existing.revenue += Number(o.unit_price || 0) * Number(o.quantity || 1);
      map.set(key, existing);
    });

    const allItems = Array.from(map.values()).sort((a, b) => b.units - a.units);
    const activeCategories = ["All", ...Array.from(new Set(allItems.map((i) => i.category)))];
    const visibleItems =
      salesCategoryFilter === "All"
        ? allItems
        : allItems.filter((i) => i.category === salesCategoryFilter);

    return {
      savedProducts: Array.from(productSet),
      savedCategories: Array.from(categorySet),
      activeCategories,
      visibleItems,
    };
  }, [orders, salesCategoryFilter]);

  async function logout() {
    try { localStorage.removeItem("avenox_last_business"); } catch {}
    const supabase = createBrowserSupabase();
    await supabase.auth.signOut();
    router.push("/login");
  }

  async function handleDeleteAccount() {
    if (deleteConfirmText.trim().toUpperCase() !== "DELETE") {
      showToast('Type "DELETE" to confirm');
      return;
    }
    setDeletingAccount(true);
    try {
      const res = await fetch("/api/account/delete", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirm: deleteConfirmText }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(data.error || "Could not delete account");
        setDeletingAccount(false);
        return;
      }
      router.push("/");
      router.refresh();
    } catch {
      showToast("Network error while deleting account");
      setDeletingAccount(false);
    }
  }

  return (
    <div className="flex min-h-screen bg-[var(--bg)] text-[var(--ink)]">
      <aside className="hidden w-64 shrink-0 flex-col justify-between border-r border-[var(--border)] bg-[var(--surface)] md:flex">
        <div>
          <div className="flex h-14 items-center gap-2.5 border-b border-[var(--border)] px-4">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface-2)] text-[var(--ink)]">
              <BrandLogo className="h-5 w-5" />
            </span>
            <div>
              <p className="font-display text-xs font-bold leading-tight">Avenox OrderFlow</p>
              <p className="font-mono text-xs text-[var(--muted)]">ADMIN CONSOLE</p>
            </div>
          </div>
          <nav className="space-y-1 p-3 text-xs font-semibold">
            <p className="px-2.5 pb-1 font-mono text-xs uppercase tracking-widest text-[var(--muted)]">Operations</p>
            <div className="flex min-h-[40px] items-center justify-between rounded-lg bg-[var(--surface-2)] px-2.5 text-[var(--ink)]">
              <span>Orders &amp; Dispatch</span>
              <span className="tabular-nums rounded bg-[var(--bg)] px-1.5 py-0.5 font-mono text-xs">{orders.length}</span>
            </div>
            <Link href="/admin/settings" className="flex min-h-[40px] items-center gap-2 rounded-lg px-2.5 text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--ink)]">
              <Settings className="h-4 w-4" /> Courier &amp; Shop Settings
            </Link>
            <Link href="/admin/guide" className="flex min-h-[40px] items-center gap-2 rounded-lg px-2.5 text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--ink)]">
              <BookOpen className="h-4 w-4" /> How It Works
            </Link>
            <button type="button" onClick={toggleTheme} className="flex min-h-[40px] w-full items-center gap-2 rounded-lg px-2.5 text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--ink)]">
              {isLight ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />} {isLight ? "Dark Mode" : "Light Mode"}
            </button>
            <button type="button" onClick={logout} className="flex min-h-[40px] w-full items-center gap-2 rounded-lg px-2.5 text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--ink)]">
              <LogOut className="h-4 w-4" /> Sign Out
            </button>
          </nav>
        </div>
        <div className="border-t border-[var(--border)] p-3">
          <button
            type="button"
            onClick={() => (plan === "growth" ? showToast("Growth Plan · Unlimited active") : setShowSubscribeModal(true))}
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] p-3 text-left"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs uppercase text-[var(--muted)]">Plan Usage</span>
              <span className="text-xs font-semibold text-emerald-400">Upgrade</span>
            </div>
            <p className="tabular-nums mt-1 text-xs font-bold text-[var(--ink)]">
              {plan === "growth" ? "Growth · Unlimited" : `Starter: ${orders.length} / 30 orders`}
            </p>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg)]">
              <div className="h-full rounded-full bg-emerald-500" style={{ width: `${plan === "growth" ? 100 : Math.min(100, Math.round((orders.length / 30) * 100))}%` }} />
            </div>
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col bg-[var(--bg)] pb-10 text-[var(--ink)]">
        <header className="sticky top-0 z-30 border-b border-[var(--border)] bg-[var(--surface)]/95 backdrop-blur-md">
          <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-2 px-4 py-3 md:px-6">
            {/* Left: Mobile shows "Welcome, ShopName" | Desktop shows Brand */}
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--ink)] text-[var(--bg)] md:hidden">
                <BrandLogo className="h-5 w-5" />
              </span>
              <button
                type="button"
                onClick={() => {
                  setDeleteConfirmText("");
                  setShowAccountModal(true);
                }}
                className="min-w-0 text-left md:hidden"
              >
                <p className="text-[11px] font-medium leading-none text-[var(--muted)]">Welcome,</p>
                <p className="font-display truncate text-sm font-bold text-[var(--ink)]">{shopName}</p>
              </button>
              <div className="hidden md:block">
                <p className="font-display text-sm font-bold text-[var(--ink)]">Avenox OrderFlow</p>
                <p className="text-xs text-[var(--muted)]">Seller Dispatch &amp; Net Profit</p>
              </div>
            </div>

            {/* Right: Actions */}
            <div className="relative flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setDeleteConfirmText("");
                  setShowAccountModal(true);
                }}
                className="hidden items-center rounded-lg border border-[var(--border)] bg-[var(--surface-2)] px-3 py-2 text-xs font-medium text-[var(--muted)] transition hover:border-emerald-500/40 hover:text-[var(--ink)] lg:inline-flex"
              >
                Hello, <strong className="ml-1 font-semibold text-[var(--ink)]">{shopName}</strong>
              </button>
              <button
                type="button"
                onClick={() => (plan === "growth" ? showToast("Growth Plan · Unlimited active") : setShowSubscribeModal(true))}
                className="hidden min-h-[40px] items-center rounded-lg border border-[var(--border)] bg-[var(--surface-2)] px-3 text-xs font-semibold text-[var(--ink)] hover:opacity-80 md:inline-flex"
              >
                {plan === "growth" ? "Growth · Unlimited" : `Starter: ${orders.length}/30 · Upgrade`}
              </button>

              {/* Single-line Add Inbox Order button */}
              <button
                type="button"
                onClick={() => (plan !== "growth" && orders.length >= 30 ? setShowSubscribeModal(true) : openNewOrderModal())}
                className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-emerald-600 px-3 text-xs font-semibold text-white hover:bg-emerald-500 md:min-h-[40px]"
              >
                <Plus className="h-4 w-4 shrink-0" />
                <span className="sm:hidden">Add Order</span>
                <span className="hidden sm:inline">Add Inbox Order</span>
              </button>

              {/* Desktop quick icons */}
              <Link
                href="/admin/settings"
                className="hidden min-h-[40px] items-center justify-center rounded-lg border border-[var(--border)] px-2.5 text-[var(--ink)] hover:bg-[var(--surface-2)] md:inline-flex"
                aria-label="Settings"
              >
                <Settings className="h-4 w-4" />
              </Link>
              <button
                type="button"
                onClick={logout}
                className="hidden min-h-[40px] items-center justify-center rounded-lg border border-[var(--border)] px-2.5 text-[var(--ink)] hover:bg-[var(--surface-2)] md:inline-flex"
                aria-label="Sign out"
              >
                <LogOut className="h-4 w-4" />
              </button>

              {/* Mobile Dropdown Toggle Button */}
              <button
                type="button"
                onClick={() => setShowMobileMenu((m) => !m)}
                aria-label="Open menu"
                className="inline-flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface-2)] text-[var(--ink)] md:hidden"
              >
                {showMobileMenu ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              </button>

              {/* Mobile Dropdown Menu */}
              {showMobileMenu && (
                <div className="animate-modal absolute right-0 top-12 z-40 w-56 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-2 shadow-2xl md:hidden">
                  <button
                    type="button"
                    onClick={() => {
                      setShowMobileMenu(false);
                      plan === "growth" ? showToast("Growth Plan · Unlimited active") : setShowSubscribeModal(true);
                    }}
                    className="mb-1 flex w-full items-center justify-between rounded-lg border border-[var(--border)] bg-[var(--surface-2)] px-3 py-2 text-left text-xs font-semibold text-[var(--ink)]"
                  >
                    <span>{plan === "growth" ? "Growth Plan" : `Starter: ${orders.length}/30`}</span>
                    <span className="text-emerald-400">Upgrade</span>
                  </button>
                  <Link
                    href="/admin/settings"
                    onClick={() => setShowMobileMenu(false)}
                    className="flex min-h-[40px] items-center gap-2.5 rounded-lg px-3 text-xs font-medium text-[var(--ink)] hover:bg-[var(--surface-2)]"
                  >
                    <Settings className="h-4 w-4 text-[var(--muted)]" /> Courier &amp; Shop Settings
                  </Link>
                  <Link
                    href="/admin/guide"
                    onClick={() => setShowMobileMenu(false)}
                    className="flex min-h-[40px] items-center gap-2.5 rounded-lg px-3 text-xs font-medium text-[var(--ink)] hover:bg-[var(--surface-2)]"
                  >
                    <BookOpen className="h-4 w-4 text-[var(--muted)]" /> How It Works
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      toggleTheme();
                      setShowMobileMenu(false);
                    }}
                    className="flex min-h-[40px] w-full items-center gap-2.5 rounded-lg px-3 text-xs font-medium text-[var(--ink)] hover:bg-[var(--surface-2)]"
                  >
                    {isLight ? <Moon className="h-4 w-4 text-[var(--muted)]" /> : <Sun className="h-4 w-4 text-[var(--muted)]" />}
                    {isLight ? "Dark Mode" : "Light Mode"}
                  </button>
                  <div className="my-1 border-t border-[var(--border)]" />
                  <button
                    type="button"
                    onClick={() => {
                      setShowMobileMenu(false);
                      logout();
                    }}
                    className="flex min-h-[40px] w-full items-center gap-2.5 rounded-lg px-3 text-xs font-medium text-red-400 hover:bg-red-500/10"
                  >
                    <LogOut className="h-4 w-4" /> Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {toast && (
          <div className="animate-modal fixed bottom-4 right-4 z-50 rounded-lg border border-[var(--border)] bg-[var(--ink)] px-4 py-2.5 text-xs font-semibold text-[var(--bg)] shadow-lg">
            {toast}
          </div>
        )}

        <main className="mx-auto w-full max-w-7xl space-y-5 px-4 py-6 md:px-6">
          <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <div className="animate-rise card-lift rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
              <p className="text-xs text-[var(--muted)]">Total Orders</p>
              <p className="font-display tabular-nums mt-1 text-2xl font-bold text-[var(--ink)]">{kpis.total}</p>
            </div>
            <div className="animate-rise delay-1 card-lift rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
              <p className="text-xs text-[var(--muted)]">High-Risk Flagged</p>
              <p className="font-display tabular-nums mt-1 text-2xl font-bold text-red-400">{kpis.highRisk}</p>
            </div>
            <div className="animate-rise delay-2 card-lift rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
              <p className="text-xs text-[var(--muted)]">Advance Collected</p>
              <p className="font-display tabular-nums mt-1 text-2xl font-bold text-sky-400">{formatBdt(kpis.advance)}</p>
            </div>
            <div className="animate-rise delay-3 card-lift rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
              <p className="text-xs text-[var(--muted)]">Remaining COD</p>
              <p className="font-display tabular-nums mt-1 text-2xl font-bold text-[var(--ink)]">{formatBdt(kpis.cod)}</p>
            </div>
          </section>

          <section className="animate-rise delay-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                Net Profit &amp; Return-Loss Summary
              </p>
              <p className="text-xs text-[var(--muted)]">
                Delivered Revenue &minus; Product Cost &minus; Returned Delivery Loss
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 border-t border-[var(--border)] pt-3 lg:grid-cols-4">
              <div>
                <p className="text-xs text-[var(--muted)]">Delivered Revenue</p>
                <p className="font-display tabular-nums mt-0.5 text-base font-bold text-[var(--ink)]">{formatBdt(profit.deliveredRevenue)}</p>
              </div>
              <div>
                <p className="text-xs text-[var(--muted)]">Product Cost (COGS)</p>
                <p className="font-display tabular-nums mt-0.5 text-base font-bold text-[var(--ink)]">-{formatBdt(profit.productCost)}</p>
              </div>
              <div>
                <p className="text-xs text-[var(--muted)]">Return Delivery Loss</p>
                <p className="font-display tabular-nums mt-0.5 text-base font-bold text-red-400">-{formatBdt(profit.returnDeliveryLoss)}</p>
              </div>
              <div className="rounded-lg bg-[var(--surface-2)] px-3 py-1.5">
                <p className="text-xs font-medium text-[var(--muted)]">Estimated Net Profit</p>
                <p className={`font-display tabular-nums mt-0.5 text-lg font-bold ${profit.netProfit >= 0 ? "text-emerald-500" : "text-red-400"}`}>
                  {formatBdt(profit.netProfit)}
                </p>
              </div>
            </div>
          </section>

          <section className="animate-rise delay-3 grid gap-4 lg:grid-cols-3">
            <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 lg:col-span-2">
              <div className="mb-4 flex items-center justify-between gap-2">
                <div>
                  <p className="font-display text-sm font-bold text-[var(--ink)]">7-Day COD Volume Trend</p>
                  <p className="text-xs text-[var(--muted)]">Daily booked &amp; pending COD pipeline (৳)</p>
                </div>
                <span className="rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-0.5 font-mono text-xs font-semibold text-emerald-400">Live</span>
              </div>
              <div className="flex h-44 items-end gap-2.5 pt-4">
                {chartStats.bars.map((val, idx) => {
                  const pct = Math.max(6, Math.round((val / chartStats.maxVal) * 100));
                  const isToday = idx === chartStats.bars.length - 1;
                  return (
                    <div key={chartStats.labels[idx]} className="flex flex-1 flex-col items-center gap-2">
                      <span className="tabular-nums font-mono text-[10px] text-[var(--muted)]">
                        {val > 0 ? `${Math.round((val / 1000) * 10) / 10}k` : "0"}
                      </span>
                      <div className="flex h-28 w-full items-end rounded-lg bg-[var(--surface-2)] p-1">
                        <div
                          className={`animate-bar w-full rounded-md transition-all ${isToday ? "bg-emerald-500" : "bg-[var(--ink)] opacity-75"}`}
                          style={{ height: `${pct}%` }}
                        />
                      </div>
                      <span className="font-mono text-xs text-[var(--muted)]">{chartStats.labels[idx]}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
              <p className="font-display text-sm font-bold text-[var(--ink)]">Order Status Split</p>
              <p className="text-xs text-[var(--muted)]">Live breakdown of {orders.length} total orders</p>
              <div className="mt-4 space-y-3">
                {[
                  { label: "Pending", count: chartStats.counts.pending, color: "bg-amber-400" },
                  { label: "Booked", count: chartStats.counts.booked, color: "bg-sky-400" },
                  { label: "Delivered", count: chartStats.counts.delivered, color: "bg-emerald-400" },
                  { label: "Cancelled", count: chartStats.counts.cancelled, color: "bg-red-400" },
                ].map((item) => (
                  <div key={item.label} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[var(--muted)]">{item.label}</span>
                      <span className="tabular-nums font-mono font-semibold text-[var(--ink)]">{item.count}</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--surface-2)]">
                      <div
                        className={`h-full rounded-full ${item.color}`}
                        style={{ width: `${Math.round((item.count / chartStats.total) * 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="animate-rise delay-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-display text-sm font-bold text-[var(--ink)]">Product &amp; Category Sales</p>
                <p className="text-xs text-[var(--muted)]">Active units sold per product (excludes cancelled orders)</p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {productInsights.activeCategories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSalesCategoryFilter(cat)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-medium ${
                      salesCategoryFilter === cat
                        ? "bg-[var(--ink)] text-[var(--bg)]"
                        : "border border-[var(--border)] bg-[var(--surface-2)] text-[var(--muted)] hover:text-[var(--ink)]"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {productInsights.visibleItems.length === 0 ? (
              <p className="mt-3 text-xs text-[var(--muted)]">No sold products in this category yet.</p>
            ) : (
              <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {productInsights.visibleItems.map((item) => (
                  <div
                    key={`${item.name}-${item.category}`}
                    className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3.5 py-2.5"
                  >
                    <div className="min-w-0 pr-2">
                      <p className="truncate text-xs font-semibold text-[var(--ink)]">{item.name}</p>
                      <p className="mt-0.5 text-[11px] text-emerald-400">{item.category}</p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="font-display tabular-nums text-sm font-bold text-[var(--ink)]">{item.units} sold</p>
                      <p className="tabular-nums text-[11px] text-[var(--muted)]">{formatBdt(item.revenue)}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {["all", "pending", "confirmed", "booked", "delivered", "cancelled"].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setFilter(st)}
                  className={`min-h-[36px] shrink-0 rounded-lg px-3 text-xs font-medium capitalize ${
                    filter === st ? "bg-[var(--ink)] text-[var(--bg)]" : "border border-[var(--border)] bg-[var(--surface-2)] text-[var(--ink)]"
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search shop, product, phone..."
                className="min-h-[40px] w-full rounded-lg border border-[var(--border)] bg-[var(--surface-2)] pl-9 pr-3 text-xs text-[var(--ink)] placeholder:text-[var(--muted)] outline-none focus:border-emerald-500"
              />
            </div>
          </section>

          {selectedIds.length > 0 && (
            <div className="animate-modal flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs">
              <div className="flex items-center gap-3">
                <span className="font-semibold text-[var(--ink)]">{selectedIds.length} orders selected</span>
                <button type="button" onClick={() => setSelectedIds([])} className="text-[var(--muted)] underline hover:text-[var(--ink)]">
                  Clear
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={bulkBooking}
                  onClick={bulkBookSelected}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-emerald-600 px-3 font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
                >
                  <Send className="h-3.5 w-3.5" /> {bulkBooking ? "Booking..." : "Book Selected Courier"}
                </button>
                <Link
                  href={`/admin/orders/bulk-print?ids=${selectedIds.join(",")}`}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[var(--ink)] px-3 font-semibold text-[var(--bg)] hover:opacity-90"
                >
                  <Printer className="h-3.5 w-3.5" /> Print Selected Labels
                </Link>
              </div>
            </div>
          )}

          {loading ? (
            <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center text-sm text-[var(--muted)]">
              Loading orders...
            </div>
          ) : filtered.length === 0 ? (
            <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center text-sm text-[var(--muted)]">
              No matching orders yet. Click &ldquo;Add Inbox Order&rdquo; to create your first order.
            </div>
          ) : (
            <>
              {/* Mobile cards */}
              <div className="space-y-3 md:hidden">
                {filtered.map((o) => (
                  <div key={o.id} className="space-y-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2.5">
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(o.id)}
                          onChange={() => toggleSelect(o.id)}
                          className="mt-0.5 h-4 w-4 accent-emerald-500"
                          aria-label={`Select ${o.invoice_no}`}
                        />
                        <div>
                          <p className="tabular-nums font-mono text-xs font-semibold text-[var(--ink)]">{o.invoice_no}</p>
                          <p className="text-xs font-medium text-emerald-500">{o.business_name}</p>
                          <p className="mt-0.5 text-xs font-semibold text-[var(--ink)]">{o.product_name} &times; {o.quantity}</p>
                        </div>
                      </div>
                      <span className={`rounded-md px-2 py-0.5 text-xs font-semibold capitalize ${STATUS_BADGE[o.status]}`}>
                        {o.status}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 text-xs">
                      <span className="font-bold text-[var(--ink)]">{o.recipient_name}</span>
                      <span className="tabular-nums text-[var(--muted)]">{o.recipient_phone}</span>
                      <button
                        type="button"
                        onClick={() => toggleManualFraud(o)}
                        className={`rounded border px-1.5 py-0.5 text-xs font-semibold capitalize ${RISK_BADGE[o.risk_level]}`}
                      >
                        {o.risk_level} &middot; {o.risk_ratio}
                      </button>

                    </div>
                    <p className="text-xs text-[var(--muted)]">{o.recipient_address}</p>
                    <div className="flex items-center justify-between border-y border-[var(--border)] py-2 text-xs">
                      <span className="tabular-nums text-sky-400">Adv: {formatBdt(o.advance_paid)}</span>
                      <span className="tabular-nums text-sm font-bold text-[var(--ink)]">COD: {formatBdt(o.cod_amount)}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {!o.consignment_id && o.status !== "cancelled" ? (
                        <button
                          type="button"
                          disabled={bookingId === o.id}
                          onClick={() => bookSteadfast(o)}
                          className="min-h-[44px] rounded-lg bg-emerald-600 text-xs font-semibold text-white disabled:opacity-50"
                        >
                          {bookingId === o.id ? "Booking..." : "Book Courier"}
                        </button>
                      ) : (
                        <Link
                          href={`/admin/orders/${o.id}/print`}
                          className="inline-flex min-h-[44px] items-center justify-center gap-1 rounded-lg bg-[var(--ink)] text-xs font-semibold text-[var(--bg)]"
                        >
                          <Printer className="h-3.5 w-3.5" /> Print Label
                        </Link>
                      )}
                      <a
                        href={buildBanglaWhatsAppUrl(o)}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-emerald-500/30 bg-emerald-500/15 text-xs font-semibold text-emerald-400"
                      >
                        WhatsApp (BN)
                      </a>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => openEditModal(o)}
                        className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-2)] text-xs font-semibold text-[var(--ink)] hover:opacity-80"
                      >
                        <Pencil className="h-3.5 w-3.5" /> Edit Order
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteOrder(o)}
                        className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border border-red-500/30 bg-red-500/15 text-xs font-semibold text-red-400 hover:bg-red-500/25"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Delete Order
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop table */}
              <div className="hidden overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)] md:block">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-[var(--border)] bg-[var(--surface-2)] text-[var(--muted)]">
                    <tr>
                      <th className="w-10 px-4 py-3">
                        <input
                          type="checkbox"
                          checked={filtered.length > 0 && filtered.every((o) => selectedIds.includes(o.id))}
                          onChange={toggleSelectAll}
                          className="h-4 w-4 accent-emerald-500"
                          aria-label="Select all orders"
                        />
                      </th>
                      <th className="px-4 py-3 font-semibold">Invoice &amp; Product</th>
                      <th className="px-4 py-3 font-semibold">Customer &amp; Fraud Risk</th>
                      <th className="px-4 py-3 font-semibold">Advance / COD</th>
                      <th className="px-4 py-3 font-semibold">Status</th>
                      <th className="px-4 py-3 font-semibold">Courier</th>
                      <th className="px-4 py-3 text-right font-semibold">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border)]">
                    {filtered.map((o) => (
                      <tr key={o.id} className="hover:bg-[var(--surface-2)]/60">
                        <td className="px-4 py-3">
                          <input
                            type="checkbox"
                            checked={selectedIds.includes(o.id)}
                            onChange={() => toggleSelect(o.id)}
                            className="h-4 w-4 accent-emerald-500"
                            aria-label={`Select ${o.invoice_no}`}
                          />
                        </td>
                        <td className="px-4 py-3">
                          <p className="tabular-nums font-mono font-semibold text-[var(--ink)]">{o.invoice_no}</p>
                          <p className="text-xs font-medium text-emerald-500">{o.business_name}</p>
                          <p className="mt-0.5 text-xs text-[var(--ink)]">{o.product_name} (&times;{o.quantity})</p>
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-semibold text-[var(--ink)]">{o.recipient_name}</p>
                          <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
                            <span className="tabular-nums text-[var(--muted)]">{o.recipient_phone}</span>
                            <span className={`rounded border px-1.5 py-0.5 text-xs font-semibold capitalize ${RISK_BADGE[o.risk_level]}`}>
                              {o.risk_level} &middot; {o.risk_ratio}
                            </span>
                          </div>
                          <p className="mt-0.5 max-w-xs truncate text-xs text-[var(--muted)]">{o.recipient_address}</p>
                        </td>
                        <td className="tabular-nums px-4 py-3">
                          <p className="font-bold text-[var(--ink)]">{formatBdt(o.cod_amount)}</p>
                          <p className="text-xs text-sky-400">Adv: {formatBdt(o.advance_paid)}</p>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`rounded-md px-2 py-0.5 text-xs font-semibold capitalize ${STATUS_BADGE[o.status]}`}>
                            {o.status}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          {o.consignment_id ? (
                            <div className="tabular-nums font-mono text-xs text-sky-400">
                              CID: {o.consignment_id}
                              <span className="block font-sans text-[var(--muted)]">{o.courier_status || "in_review"}</span>
                            </div>
                          ) : (
                            <span className="text-[var(--muted)]">Not booked</span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap items-center justify-end gap-1.5">
                            <a
                              href={buildBanglaWhatsAppUrl(o)}
                              target="_blank"
                              rel="noreferrer"
                              className="rounded-lg border border-emerald-500/30 bg-emerald-500/15 px-2 py-1.5 text-xs font-semibold text-emerald-400 hover:bg-emerald-500/25"
                            >
                              WA (BN)
                            </a>
                            {!o.consignment_id && o.status !== "cancelled" && (
                              <button
                                type="button"
                                disabled={bookingId === o.id}
                                onClick={() => bookSteadfast(o)}
                                className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
                              >
                                <Send className="h-3 w-3" /> {bookingId === o.id ? "Booking..." : "Courier"}
                              </button>
                            )}
                            {o.status === "booked" && (
                              <>
                                <button type="button" onClick={() => updateStatus(o.id, "delivered")} className="rounded-lg border border-emerald-500/30 bg-emerald-500/15 px-2 py-1.5 text-xs font-semibold text-emerald-400 hover:bg-emerald-500/25">
                                  Delivered
                                </button>
                                <button type="button" onClick={() => updateStatus(o.id, "cancelled")} className="rounded-lg border border-red-500/30 bg-red-500/15 px-2 py-1.5 text-xs font-semibold text-red-400 hover:bg-red-500/25">
                                  Returned
                                </button>
                              </>
                            )}
                            <Link
                              href={`/admin/orders/${o.id}/print`}
                              className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-1.5 text-xs font-medium text-[var(--ink)] hover:opacity-80"
                            >
                              <Printer className="h-3 w-3" /> Label
                            </Link>
                            <button
                              type="button"
                              onClick={() => toggleManualFraud(o)}
                              title={o.risk_level === "high" ? "Clear fraud flag" : "Mark as High Risk / Fraud"}
                              aria-label={`Flag ${o.invoice_no}`}
                              className={`inline-flex items-center justify-center rounded-lg border p-1.5 transition ${
                                o.risk_level === "high"
                                  ? "border-red-500/40 bg-red-500/20 text-red-400"
                                  : "border-[var(--border)] bg-[var(--surface-2)] text-[var(--muted)] hover:text-amber-400"
                              }`}
                            >
                              <ShieldAlert className="h-3.5 w-3.5" />
                            </button>

                            
                            <button
                              type="button"
                              onClick={() => openEditModal(o)}
                              aria-label={`Edit ${o.invoice_no}`}
                              className="inline-flex items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface-2)] p-1.5 text-[var(--ink)] transition hover:opacity-80"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteOrder(o)}
                              aria-label={`Delete ${o.invoice_no}`}
                              className="inline-flex items-center justify-center rounded-lg border border-red-500/30 bg-red-500/15 p-1.5 text-red-400 transition hover:bg-red-500/25"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </main>

        {showInboxModal && (
          <div className="animate-backdrop fixed inset-0 z-40 flex items-center justify-center overflow-y-auto bg-black/65 p-4 backdrop-blur-sm">
            <div className="animate-modal my-auto w-full max-w-md rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-2xl">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-bold text-[var(--ink)]">
                  {editingOrderId ? "Edit Order" : "Add Inbox Order"}
                </h2>
                <button type="button" onClick={() => setShowInboxModal(false)} className="rounded-md p-1 text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--ink)]">
                  <X className="h-4 w-4" />
                </button>
              </div>
              <form onSubmit={handleInboxSubmit} className="mt-3 space-y-2.5">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[var(--ink)]">Business / Page Name</label>
                  <input required value={inBusiness} onChange={(e) => setInBusiness(e.target.value)} className="min-h-[40px] w-full rounded-lg border border-[var(--border)] bg-[var(--surface-2)] px-3 text-sm font-medium text-[var(--ink)] outline-none focus:border-emerald-500" />
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[var(--ink)]">Product Name</label>
                    <input
                      required
                      list="saved-products-list"
                      value={inProduct}
                      onChange={(e) => setInProduct(e.target.value)}
                      placeholder="Type any product name..."
                      className="min-h-[40px] w-full rounded-lg border border-[var(--border)] bg-[var(--surface-2)] px-3 text-sm text-[var(--ink)] placeholder:text-[var(--muted)] outline-none focus:border-emerald-500"
                    />
                    <datalist id="saved-products-list">
                      {productInsights.savedProducts.map((p) => (
                        <option key={p} value={p} />
                      ))}
                    </datalist>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[var(--ink)]">Product Category</label>
                    <input
                      list="saved-categories-list"
                      value={inCategory}
                      onChange={(e) => setInCategory(e.target.value)}
                      placeholder="e.g. Clothing, Gadgets"
                      className="min-h-[40px] w-full rounded-lg border border-[var(--border)] bg-[var(--surface-2)] px-3 text-sm text-[var(--ink)] placeholder:text-[var(--muted)] outline-none focus:border-emerald-500"
                    />
                    <datalist id="saved-categories-list">
                      {productInsights.savedCategories.map((c) => (
                        <option key={c} value={c} />
                      ))}
                    </datalist>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="mb-1 block text-xs text-[var(--muted)]">Sell Price (৳)</label>
                    <input type="number" min={0} value={inPrice} onChange={(e) => setInPrice(Number(e.target.value) || 0)} className="tabular-nums min-h-[38px] w-full rounded-lg border border-[var(--border)] bg-[var(--surface-2)] px-2.5 text-xs font-semibold text-[var(--ink)] outline-none focus:border-emerald-500" />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs text-[var(--muted)]">Unit Cost (৳)</label>
                    <input type="number" min={0} value={inCost} onChange={(e) => setInCost(Number(e.target.value) || 0)} className="tabular-nums min-h-[38px] w-full rounded-lg border border-[var(--border)] bg-[var(--surface-2)] px-2.5 text-xs text-[var(--ink)] outline-none focus:border-emerald-500" />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs text-[var(--muted)]">Qty</label>
                    <input type="number" min={1} max={50} value={inQty} onChange={(e) => setInQty(Math.max(1, Number(e.target.value) || 1))} className="tabular-nums min-h-[38px] w-full rounded-lg border border-[var(--border)] bg-[var(--surface-2)] px-2.5 text-xs font-semibold text-[var(--ink)] outline-none focus:border-emerald-500" />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs text-[var(--muted)]">Smart Paste (Auto-extracts 11-digit BD phone)</label>
                  <textarea rows={2} value={pasteBox} onChange={(e) => handleSmartPaste(e.target.value)} placeholder="Paste Messenger/WhatsApp text..." className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface-2)] px-3 py-1.5 text-xs text-[var(--ink)] placeholder:text-[var(--muted)] outline-none focus:border-emerald-500" />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input required value={inName} onChange={(e) => setInName(e.target.value)} placeholder="Customer Name" className="min-h-[40px] w-full rounded-lg border border-[var(--border)] bg-[var(--surface-2)] px-3 text-xs text-[var(--ink)] placeholder:text-[var(--muted)] outline-none focus:border-emerald-500" />
                                    <div className="flex gap-1.5">
                    <input
                      required
                      value={inPhone}
                      onChange={(e) => {
                        setInPhone(e.target.value);
                        setFraudPreview(null);
                      }}
                      placeholder="017XXXXXXXX"
                      className="tabular-nums min-h-[40px] w-full rounded-lg border border-[var(--border)] bg-[var(--surface-2)] px-3 text-xs text-[var(--ink)] placeholder:text-[var(--muted)] outline-none focus:border-emerald-500"
                    />
                    <button
                      type="button"
                      disabled={checkingFraud || !inPhone.trim()}
                      onClick={() => runLiveFraudCheck(inPhone)}
                      className="shrink-0 rounded-lg border border-emerald-500/30 bg-emerald-500/15 px-2.5 text-[11px] font-semibold text-emerald-400 hover:bg-emerald-500/25 disabled:opacity-40"
                    >
                      {checkingFraud ? "..." : "Check"}
                    </button>
                  </div>
                </div>
                {fraudPreview && (
                  <div className={`space-y-1 rounded-lg border px-3 py-2 text-xs ${RISK_BADGE[fraudPreview.risk_level]}`}>
                    <div className="flex items-center justify-between font-semibold">
                      <span className="capitalize">
                        Live Risk: {fraudPreview.risk_level} &middot; {fraudPreview.risk_ratio}
                      </span>
                      {fraudPreview.action && <span className="font-normal opacity-90">{fraudPreview.action}</span>}
                    </div>
                    <div className="flex gap-3 text-[11px] font-medium opacity-90">
                      <span>Received: <strong>{fraudPreview.delivered}</strong></span>
                      <span>Cancelled: <strong>{fraudPreview.cancelled}</strong></span>
                    </div>
                    {fraudPreview.couriers && fraudPreview.couriers.length > 0 && (
                      <div className="mt-1.5 grid grid-cols-2 gap-1.5 border-t border-current/15 pt-1.5 text-[11px]">
                        {fraudPreview.couriers.map((c) => (
                          <div key={c.name} className="flex items-center justify-between rounded bg-black/20 px-2 py-1">
                            <span className="font-medium">{c.name}</span>
                            <span className="tabular-nums font-mono">
                              {c.delivered}/{c.total}
                              {c.cancelled > 0 && <span className="ml-1 text-red-400">({c.cancelled}✕)</span>}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}


                <textarea required rows={2} value={inAddress} onChange={(e) => setInAddress(e.target.value)} placeholder="Full Delivery Address" className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface-2)] px-3 py-1.5 text-xs text-[var(--ink)] placeholder:text-[var(--muted)] outline-none focus:border-emerald-500" />
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="mb-1 block text-xs text-[var(--muted)]">Delivery Zone</label>
                    <select
                      value={inZone}
                      onChange={(e) => setInZone(e.target.value as "inside_dhaka" | "outside_dhaka")}
                      className="min-h-[40px] w-full rounded-lg border border-[var(--border)] bg-[var(--surface-2)] px-2 text-xs font-medium text-[var(--ink)] outline-none focus:border-emerald-500"
                    >
                      <option value="inside_dhaka">Inside Dhaka ({formatBdt(DEFAULTS.insideDhakaFee)})</option>
                      <option value="outside_dhaka">Outside Dhaka ({formatBdt(DEFAULTS.outsideDhakaFee)})</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs text-[var(--muted)]">Advance Paid (৳)</label>
                    <input
                      type="number"
                      min={0}
                      value={inAdvance}
                      onChange={(e) => setInAdvance(Number(e.target.value) || 0)}
                      placeholder="0"
                      className="tabular-nums min-h-[40px] w-full rounded-lg border border-[var(--border)] bg-[var(--surface-2)] px-2.5 text-xs font-semibold text-[var(--ink)] outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>
                <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-2)] p-3 text-xs">
                  <div className="flex justify-between text-[var(--muted)]">
                    <span>Gross Total</span>
                    <span className="tabular-nums font-semibold text-[var(--ink)]">{formatBdt(modalPreview.gross)}</span>
                  </div>
                  <div className="mt-0.5 flex justify-between text-sky-400">
                    <span>Advance Paid</span>
                    <span className="tabular-nums font-semibold">-{formatBdt(modalPreview.advancePaid)}</span>
                  </div>
                  <div className="mt-1 flex justify-between border-t border-[var(--border)] pt-1 text-sm font-bold text-[var(--ink)]">
                    <span>Remaining COD</span>
                    <span className="tabular-nums text-emerald-500">{formatBdt(modalPreview.codAmount)}</span>
                  </div>
                </div>
                <button type="submit" className="min-h-[44px] w-full rounded-lg bg-emerald-600 text-sm font-semibold text-white transition hover:bg-emerald-500">
                  {editingOrderId ? "Save Changes" : "Save Inbox Order"}
                </button>
              </form>
            </div>
          </div>
        )}

        {showSubscribeModal && (
          <div className="animate-backdrop fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
            <div className="animate-modal w-full max-w-md rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-2xl">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="inline-flex rounded-full border border-amber-500/30 bg-amber-500/15 px-2.5 py-0.5 text-xs font-semibold text-amber-400">
                    30-Order Free Limit
                  </span>
                  <h2 className="font-display mt-2 text-lg font-bold text-[var(--ink)]">Upgrade to Growth Plan</h2>
                  <p className="mt-1 text-xs text-[var(--muted)]">
                    Unlock unlimited monthly orders, multi-page names &amp; priority support.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowSubscribeModal(false)}
                  className="rounded-md p-1 text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--ink)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 space-y-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4">
                <div className="flex items-baseline justify-between">
                  <span className="text-xs font-semibold uppercase text-emerald-400">Growth Shop</span>
                  <span className="font-display tabular-nums text-xl font-bold text-[var(--ink)]">
                    ৳499 <span className="text-xs font-normal text-[var(--muted)]">/ month</span>
                  </span>
                </div>
                <p className="text-xs text-[var(--muted)]">
                  Message Avenox Studio on WhatsApp to activate your Growth Plan in minutes.
                </p>
                <a
                  href={`https://wa.me/${SUPPORT_WHATSAPP}?text=${encodeURIComponent(
                    `Assalamu Alaikum Avenox Studio! I want to upgrade my shop "${shopName}" (Shop ID: ${accountDetails.shopSlug}) to the Growth Plan (৳499/month).`
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[44px] w-full items-center justify-center rounded-lg bg-emerald-600 px-4 text-xs font-semibold text-white transition hover:bg-emerald-500"
                >
                  Upgrade via WhatsApp &rarr;
                </a>
              </div>

              <form onSubmit={applyPromoCode} className="mt-4 space-y-2.5 border-t border-[var(--border)] pt-4">
                <label className="block text-xs font-semibold text-[var(--ink)]">Have a Promo Code?</label>
                {promoError && (
                  <div className="rounded-lg border border-red-500/30 bg-red-500/15 px-3 py-2 text-xs text-red-400">
                    {promoError}
                  </div>
                )}
                <div className="flex gap-2">
                  <input
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value)}
                    placeholder="Enter promo code"
                    className="min-h-[42px] flex-1 rounded-lg border border-[var(--border)] bg-[var(--surface-2)] px-3 font-mono text-xs uppercase text-[var(--ink)] placeholder:text-[var(--muted)] outline-none focus:border-emerald-500"
                  />
                  <button
                    type="submit"
                    className="min-h-[42px] rounded-lg bg-[var(--ink)] px-4 text-xs font-semibold text-[var(--bg)] transition hover:opacity-90"
                  >
                    Apply Code
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {showAccountModal && (
          <div className="animate-backdrop fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
            <div className="animate-modal w-full max-w-md rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-2xl">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="inline-flex rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-400">
                    {plan === "growth" ? "Growth Plan · Unlimited" : `Starter Plan · ${orders.length}/30`}
                  </span>
                  <h2 className="font-display mt-2 text-lg font-bold text-[var(--ink)]">{shopName}</h2>
                  <p className="text-xs text-[var(--muted)]">{accountDetails.email}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAccountModal(false)}
                  className="rounded-md p-1 text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--ink)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 space-y-2 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] p-3.5 text-xs">
                <div className="flex justify-between gap-2">
                  <span className="text-[var(--muted)]">Shop ID</span>
                  <span className="font-mono font-semibold text-emerald-400">{accountDetails.shopSlug}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[var(--muted)]">Hotline</span>
                  <span className="tabular-nums font-medium text-[var(--ink)]">{accountDetails.phone}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[var(--muted)]">Pickup Address</span>
                  <span className="max-w-[200px] truncate text-right font-medium text-[var(--ink)]">{accountDetails.address}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[var(--muted)]">Courier API</span>
                  <span className={accountDetails.hasCourierKey ? "font-semibold text-emerald-400" : "text-[var(--muted)]"}>
                    {accountDetails.hasCourierKey ? "Connected" : "Not connected"}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[var(--muted)]">Google Sheets Sync</span>
                  <span className={accountDetails.hasGoogleSheet ? "font-semibold text-emerald-400" : "text-[var(--muted)]"}>
                    {accountDetails.hasGoogleSheet ? "Connected" : "Not connected"}
                  </span>
                </div>
                {accountDetails.joinedAt && (
                  <div className="flex justify-between gap-2">
                    <span className="text-[var(--muted)]">Member Since</span>
                    <span className="tabular-nums text-[var(--ink)]">{accountDetails.joinedAt}</span>
                  </div>
                )}
              </div>

              <div className="mt-3 flex gap-2">
                <Link
                  href="/admin/settings"
                  onClick={() => setShowAccountModal(false)}
                  className="inline-flex min-h-[40px] flex-1 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface-2)] text-xs font-semibold text-[var(--ink)] hover:opacity-85"
                >
                  Edit Shop Settings
                </Link>
                <button
                  type="button"
                  onClick={logout}
                  className="inline-flex min-h-[40px] items-center justify-center rounded-lg border border-[var(--border)] px-4 text-xs font-semibold text-[var(--muted)] hover:text-[var(--ink)]"
                >
                  Sign Out
                </button>
              </div>

              {/* Danger Zone: Delete Account */}
              <div className="mt-5 rounded-xl border border-red-500/30 bg-red-500/10 p-4">
                <p className="text-xs font-bold text-red-400">Danger Zone &mdash; Delete Account</p>
                <p className="mt-1 text-[11px] leading-relaxed text-[var(--muted)]">
                  Permanently deletes your account, shop settings, and all saved orders. Type <strong className="text-[var(--ink)]">DELETE</strong> below to confirm.
                </p>
                <div className="mt-2.5 flex gap-2">
                  <input
                    value={deleteConfirmText}
                    onChange={(e) => setDeleteConfirmText(e.target.value)}
                    placeholder="Type DELETE"
                    className="min-h-[38px] flex-1 rounded-lg border border-red-500/30 bg-[var(--surface)] px-3 font-mono text-xs uppercase text-[var(--ink)] placeholder:text-[var(--muted)] outline-none focus:border-red-500"
                  />
                  <button
                    type="button"
                    disabled={deletingAccount || deleteConfirmText.trim().toUpperCase() !== "DELETE"}
                    onClick={handleDeleteAccount}
                    className="min-h-[38px] rounded-lg bg-red-600 px-3.5 text-xs font-semibold text-white transition hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {deletingAccount ? "Deleting..." : "Delete Account"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}