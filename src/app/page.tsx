"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  ChevronDown,
  FileSpreadsheet,
  MessageCircle,
  Package,
  Printer,
  ShieldAlert,
  Smartphone,
  Sparkles,
  TrendingUp,
  Zap,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";

const SUPPORT_WHATSAPP = "8801700000000"; // Replace with your WhatsApp (88 + 11 digits, no +)
const CONTACT_EMAIL = "support@avenoxstudio.com"; // Replace with your real email

const BRANDS = [
  "DHAKA LEATHER CO",
  "SYLHET ORGANICS",
  "CHITTAGONG THREADS",
  "UTTARA GADGETS",
  "MIRPUR ATTIRE",
  "RAJSHAHI SILK HOUSE",
];

type Lang = "bn" | "en";

const COPY = {
  bn: {
    nav: { features: "ফিচার", mobile: "মোবাইল", how: "কীভাবে কাজ করে", pricing: "প্রাইসিং", faq: "প্রশ্নোত্তর", signin: "লগইন", start: "ফ্রি শুরু করুন" },
    badge: "প্রথম ৩০টি অর্ডার/মাস ফ্রি · কার্ড লাগবে না",
    heroTitle: "ফেসবুক ও হোয়াটসঅ্যাপের সব অর্ডার চালান এক ড্যাশবোর্ড থেকে",
    heroSub: "মেসেঞ্জার অর্ডার পেস্ট করুন, ফেক অর্ডার রিস্ক দেখুন, ১ ক্লিকে কুরিয়ার বুকিং ও ৮০মিমি বারকোড প্রিন্ট করুন — সাথে প্রাইভেট Google Sheet ব্যাকআপ ও আসল নেট প্রফিট।",
    ctaPrimary: "ফ্রি অ্যাকাউন্ট খুলুন (৩০ অর্ডার ফ্রি)",
    ctaSecondary: "প্রাইসিং দেখুন",
    reassure: "Growth প্ল্যান মাত্র ৳৪৯৯/মাস · কোনো ডলার কার্ড লাগবে না · যেকোনো সময় বাতিল",
    stats: [
      { value: "৩০ অর্ডার", label: "প্রতি মাসে ফ্রি" },
      { value: "১৫ সেকেন্ড", label: "অর্ডার থেকে বারকোড" },
      { value: "১০০% প্রাইভেট", label: "আপনার কুরিয়ার ও শিট" },
    ],
    featuresTag: "সব ফিচার এক জায়গায়",
    featuresTitle: "খাতা-কলম আর এক্সেল বাদ দিন — ৬টার ডিসপ্যাচ শেষ করুন মিনিটেই",
    featuresSub: "বাংলাদেশি এফ-কমার্স পেজ ও অনলাইন শপের প্রতিদিনের কাজের জন্য তৈরি ৮টি পাওয়ারফুল মডিউল।",
    features: [
      { icon: Sparkles, title: "স্মার্ট-পেস্ট অর্ডার এন্ট্রি", desc: "মেসেঞ্জার বা হোয়াটসঅ্যাপ মেসেজ পেস্ট করলেই ১১ ডিজিটের ফোন নম্বর ও ঠিকানা অটো-ফিল হয়।" },
      { icon: ShieldAlert, title: "ফেক অর্ডার রিস্ক শিল্ড", desc: "প্যাক করার আগেই কাস্টমারের ফোন নম্বরের পাশে Low / Medium / High রিস্ক রেশিও দেখুন।" },
      { icon: Zap, title: "১ ক্লিকে ও বাল্ক কুরিয়ার বুকিং", desc: "একসাথে একাধিক অর্ডার সিলেক্ট করে সরাসরি আপনার নিজস্ব কুরিয়ার অ্যাকাউন্টে বুক করুন।" },
      { icon: Printer, title: "৮০মিমি থার্মাল ও A4 বাল্ক লেবেল", desc: "অটোমেটিক Code128 বারকোড, অ্যাডভান্স বাদ দিয়ে বাকি COD সহ এক ক্লিকে সব স্টিকার প্রিন্ট।" },
      { icon: MessageCircle, title: "১ ক্লিকে বাংলা হোয়াটসঅ্যাপ", desc: "প্রতিটি অর্ডার থেকে প্রি-ফিল্ড বাংলা কনফার্মেশন ও ট্র্যাকিং মেসেজ পাঠান ১ ট্যাপেই।" },
      { icon: TrendingUp, title: "আসল নেট প্রফিট ও রিটার্ন লস", desc: "ডেলিভারি চার্জ বাদ দিয়ে আসল সেলস, প্রোডাক্ট কস্ট (COGS) ও রিটার্ন লস হিসাব হয় অটোমেটিক।" },
      { icon: FileSpreadsheet, title: "প্রাইভেট Google Sheets অটো-সিঙ্ক", desc: "প্রতিটি নতুন অর্ডার অটোমেটিক আপনার নিজের Google Drive শিটে আলাদা পেজ ট্যাবে সেভ হবে।" },
      { icon: Package, title: "প্রোডাক্ট ও ক্যাটাগরি সেলস রিপোর্ট", desc: "নিজের পছন্দমতো প্রোডাক্ট ও ক্যাটাগরি যোগ করুন আর দেখুন কোন প্রোডাক্ট কত পিস বিক্রি হলো।" },
    ],
    mobileTag: "মোবাইল-ফার্স্ট কনসোল",
    mobileTitle: "পিসি লাগবে না — পুরো শপ চলবে আপনার ফোনেই",
    mobileSub: "দোকানে, বাসায় বা রাস্তায় থাকুন — ফোনের ব্রাউজার থেকেই অর্ডার তুলুন, ফেক অর্ডার চেক করুন, কুরিয়ার বুক দিন আর বাংলা হোয়াটসঅ্যাপ পাঠান।",
    mobilePoints: [
      "মোবাইলের জন্য আলাদা কার্ড ভিউ ও কুইক ড্রপডাউন মেনু",
      "অফিসিয়াল Google Sheet ও কুরিয়ার সেটআপের মোবাইল গাইড ভেতরেই দেওয়া",
      "ডার্ক ও লাইট মোড — সারাদিন স্ক্রিনে কাজ করলেও চোখে চাপ পড়ে না",
      "কোনো ভারী অ্যাপ ডাউনলোড ছাড়াই দ্রুত লোড হয়",
    ],
    howTag: "কীভাবে শুরু করবেন",
    howTitle: "মাত্র ৩ ধাপে আপনার শপ অটোমেট করুন",
    howSub: "কোনো টেকনিক্যাল জ্ঞান লাগে না। ২ মিনিটেই শুরু করতে পারবেন।",
    steps: [
      { num: "১", title: "ফ্রি অ্যাকাউন্ট খুলুন", desc: "আপনার বিজনেস বা ফেসবুক পেজের নাম ও ইমেইল দিয়ে ফ্রি সাইন আপ করুন — কোনো কার্ড বা কোড লাগবে না।" },
      { num: "২", title: "কুরিয়ার API ও Google Sheet যুক্ত করুন", desc: "Settings-এ গিয়ে আপনার নিজস্ব Courier Api-Key এবং চাইলে আপনার প্রাইভেট Google Sheet URL পেস্ট করুন।" },
      { num: "৩", title: "অর্ডার তুলুন ও ১ ক্লিকে ডিসপ্যাচ করুন", desc: "Smart Paste-এ অর্ডার তুলুন, রিস্ক দেখুন, বাল্ক কুরিয়ার বুকিং দিন আর ৮০মিমি বারকোড প্রিন্ট করুন।" },
    ],
    pricingTag: "স্বচ্ছ প্রাইসিং",
    pricingTitle: "ফ্রি শুরু করুন। ৩০ অর্ডার পার হলে আপগ্রেড করুন।",
    pricingSub: "কোনো গোপন চার্জ নেই। আগে ব্যবহার করে দেখুন, ভালো লাগলে তারপর Growth নিন।",
    starterTitle: "Starter",
    starterDesc: "নতুন ও ছোট পেজের জন্য সব মূল ফিচার একদম ফ্রি।",
    starterCta: "ফ্রি অ্যাকাউন্ট খুলুন",
    starterList: ["প্রতি মাসে ৩০টি অর্ডার ফ্রি", "স্মার্ট-পেস্ট ও ফেক অর্ডার রিস্ক", "১-ক্লিক ও বাল্ক কুরিয়ার বুকিং", "৮০মিমি ও A4 বারকোড প্রিন্ট", "প্রাইভেট Google Sheets অটো-সিঙ্ক", "লাইভ নেট প্রফিট ও প্রোডাক্ট সেলস"],
    growthBadge: "সবচেয়ে জনপ্রিয়",
    growthTitle: "Growth Shop",
    growthDesc: "ব্যস্ত এফ-কমার্স ও একাধিক ফেসবুক পেজের জন্য আনলিমিটেড।",
    growthCta: "WhatsApp-এ আপগ্রেড করুন →",
    growthList: ["আনলিমিটেড মাসিক অর্ডার", "একাধিক ফেসবুক পেজ ও বিজনেস নাম", "লাইভ কুরিয়ার স্ট্যাটাস ওয়েবুক সিঙ্ক", "প্রমো কোডে ইনস্ট্যান্ট অ্যাক্টিভেশন", "প্রায়োরিটি WhatsApp সাপোর্ট (ঢাকা)"],
    customBanner: "কোনো প্রশ্ন আছে বা ডেমো দেখতে চান? সরাসরি আমাদের সাথে কথা বলুন।",
    waBtn: "WhatsApp-এ কথা বলুন",
    faqTag: "সাধারণ প্রশ্ন",
    faqTitle: "আপনার মনের সব প্রশ্নের উত্তর",
    faqs: [
      { q: "ফ্রি Starter প্ল্যানে কী কী পাব?", a: "প্রতি মাসে ৩০টি অর্ডার পর্যন্ত সব ফিচার (স্মার্ট-পেস্ট, ফেক অর্ডার রিস্ক, কুরিয়ার বুকিং, ৮০মিমি লেবেল, বাংলা হোয়াটসঅ্যাপ, Google Sheets সিঙ্ক ও নেট প্রফিট) একদম ফ্রি ব্যবহার করতে পারবেন। কোনো কার্ড লাগবে না।" },
      { q: "আমার কুরিয়ারের COD টাকা কি আপনাদের অ্যাকাউন্টে যাবে?", a: "না, কখনোই না! প্রতিটি শপ Settings-এ তাদের নিজস্ব কুরিয়ার API Key ব্যবহার করে। ফলে আপনার সব COD পেমেন্ট সরাসরি আপনার নিজের ব্যাংক বা bKash-এ জমা হবে।" },
      { q: "ডেলিভারি চার্জ কি আমার প্রফিট বা সেলস হিসাবে যোগ হবে?", a: "না। কুরিয়ার কালেকশন ও প্রিন্টেড লেবেলে ডেলিভারি চার্জ (৳৭০/৳১৩০) যোগ থাকবে, কিন্তু অর্ডার Delivered হলে আপনার Revenue ও Net Profit শুধুমাত্র প্রোডাক্টের বিক্রয়মূল্য থেকেই হিসাব হবে।" },
      { q: "অন্য কোনো বিজনেস কি আমার অর্ডার বা Google Sheet দেখতে পারবে?", a: "একেবারেই না। Supabase Row Level Security দিয়ে প্রতিটি অ্যাকাউন্টের ডেটা আলাদা রাখা হয়, আর Google Sheets সিঙ্ক হয় সরাসরি আপনার নিজের Google Drive-এর প্রাইভেট শিটে।" },
      { q: "Growth প্ল্যানে (৳৪৯৯/মাস) আপগ্রেড কীভাবে করব?", a: "ড্যাশবোর্ড বা এই পেজ থেকে 'Upgrade via WhatsApp' বাটনে ক্লিক করে আমাদের মেসেজ দিন — কয়েক মিনিটের মধ্যেই আপনার অ্যাকাউন্ট আনলিমিটেড করে দেওয়া হবে (অথবা প্রমো কোড থাকলে সাথে সাথেই আনলক করতে পারবেন)।" },
      { q: "আমার ডেটা কি কোনো AI ট্রেইনিং বা অন্য কাজে ব্যবহার হবে?", a: "কখনোই না। আমরা আপনার কাস্টমারের নম্বর বা অর্ডার ডেটা বিক্রি করি না এবং কোনো AI মডেলে পাঠাই না।" },
    ],
    finalTitle: "আজই আপনার এফ-কমার্স ডিসপ্যাচ গুছিয়ে নিন",
    finalSub: "প্রথম ৩০টি অর্ডার একদম ফ্রি। কোনো কার্ড লাগবে না — ২ মিনিটেই শুরু করুন।",
  },
  en: {
    nav: { features: "Features", mobile: "Mobile", how: "How It Works", pricing: "Pricing", faq: "FAQ", signin: "Sign in", start: "Start free" },
    badge: "First 30 orders/mo FREE · No credit card required",
    heroTitle: "Run your entire Bangladeshi F-commerce dispatch from one console",
    heroSub: "Smart-paste Messenger/WhatsApp orders, spot fake-order risks, book courier parcels in 1 click, print 80mm barcodes, auto-sync to your private Google Sheet, and track true Net Profit.",
    ctaPrimary: "Create Free Account (30 Orders Free)",
    ctaSecondary: "View Pricing",
    reassure: "Growth Shop only ৳499/mo · No international card needed · Cancel anytime",
    stats: [
      { value: "30 Orders", label: "Free every month" },
      { value: "15 Seconds", label: "Inbox to barcode" },
      { value: "100% Private", label: "Your courier & sheet" },
    ],
    featuresTag: "Everything Included",
    featuresTitle: "Ditch messy notebooks & Excel — finish 6 PM dispatch in minutes",
    featuresSub: "8 purpose-built modules engineered for daily Bangladeshi F-commerce order operations.",
    features: [
      { icon: Sparkles, title: "Smart-Paste Order Intake", desc: "Paste messy Messenger or WhatsApp messages to auto-extract 11-digit BD phone numbers and addresses." },
      { icon: ShieldAlert, title: "Fake-Order Risk Shield", desc: "See Low / Medium / High delivery risk ratios beside every phone number before packing." },
      { icon: Zap, title: "1-Click & Bulk Courier Booking", desc: "Select multiple orders and book directly under your own private courier merchant account." },
      { icon: Printer, title: "80mm Thermal & A4 Bulk Labels", desc: "Print crisp Code128 barcode labels with advance deductions and bold Remaining COD in one click." },
      { icon: MessageCircle, title: "1-Click Bangla WhatsApp", desc: "Send pre-filled Bangla confirmation and consignment tracking alerts directly from every row." },
      { icon: TrendingUp, title: "True Net Profit & Return-Loss", desc: "Excludes delivery fees from revenue and auto-deducts COGS and return delivery losses." },
      { icon: FileSpreadsheet, title: "Private Google Sheets Sync", desc: "Every new order auto-saves into your own Google Drive spreadsheet in a tab per business name." },
      { icon: Package, title: "Product & Category Sales", desc: "Type custom product names & categories with autocomplete and see exact units sold per item." },
    ],
    mobileTag: "Mobile-First Console",
    mobileTitle: "No laptop needed — run your whole shop from your phone",
    mobileSub: "Whether you're at the warehouse, home, or on the move, log orders, check buyer risk, book couriers, and send Bangla WhatsApp updates straight from your phone browser.",
    mobilePoints: [
      "Clean mobile order cards & compact top dropdown menu",
      "Built-in mobile setup guides for Courier API & Google Sheets",
      "Dark & Light theme toggle for comfortable all-day use",
      "Instant web loading — no heavy app install required",
    ],
    howTag: "How It Works",
    howTitle: "Automate your dispatch in 3 simple steps",
    howSub: "Zero technical skills required. Set up in under 2 minutes.",
    steps: [
      { num: "1", title: "Create Your Free Account", desc: "Sign up with your business/page name and email — no card or invite code needed." },
      { num: "2", title: "Connect Your Courier & Sheet", desc: "Paste your private Courier Api-Key and optional Google Sheet Web App URL in Settings." },
      { num: "3", title: "Smart-Paste & Dispatch in 1 Click", desc: "Log inbox orders, spot risky buyers, bulk-book couriers, and print 80mm barcode labels." },
    ],
    pricingTag: "Simple BDT Pricing",
    pricingTitle: "Start free. Upgrade to unlimited at 30 orders.",
    pricingSub: "No hidden fees. Test every core feature free before paying a single taka.",
    starterTitle: "Starter",
    starterDesc: "Everything a growing Facebook/Instagram shop needs to get started free.",
    starterCta: "Create Free Account",
    starterList: ["Up to 30 orders/month free", "Smart-Paste & Fraud Risk Shield", "1-click & bulk courier booking", "80mm thermal & A4 bulk labels", "Private Google Sheets auto-sync", "Live Net Profit & product sales"],
    growthBadge: "Most Popular",
    growthTitle: "Growth Shop",
    growthDesc: "Unlimited scale for busy F-commerce brands and multi-page sellers.",
    growthCta: "Upgrade via WhatsApp →",
    growthList: ["Unlimited monthly orders", "Multiple Facebook page / business names", "Live courier status webhook sync", "Instant promo code activation", "Priority WhatsApp support (Dhaka)"],
    customBanner: "Have questions or want a quick walkthrough? Chat with us directly.",
    waBtn: "Chat on WhatsApp",
    faqTag: "FAQ",
    faqTitle: "Common questions answered",
    faqs: [
      { q: "What is included in the free Starter plan?", a: "You get full access to Smart-Paste, Fraud Risk Shield, Courier booking, 80mm/A4 labels, Bangla WhatsApp, private Google Sheets sync, and Net Profit tracking for up to 30 orders every month — free forever, no card required." },
      { q: "Does my COD payout go through Avenox Studio?", a: "Never. Each seller connects their own private Courier Merchant API key in Settings, so all COD cash settles directly from your courier into your own bank or mobile wallet." },
      { q: "Is the delivery charge counted as my sales revenue?", a: "No. Delivery fees (৳70/৳130) are included in the COD amount collected from the buyer, but once marked Delivered, your Revenue and Net Profit only count your actual product sell price." },
      { q: "Can any other shop see my orders or Google Sheet?", a: "No. Every merchant's orders and credentials are isolated via database Row Level Security, and Google Sheets auto-sync writes exclusively to your own private sheet on your own Google Drive." },
      { q: "How do I upgrade to the Growth Shop plan (৳499/mo)?", a: "Click 'Upgrade via WhatsApp' from your dashboard or this page to message Avenox Studio — we activate your unlimited plan within minutes (or unlock instantly if you have a promo code)." },
      { q: "Do you sell merchant data or train AI on our orders?", a: "Never. Your customer phone numbers, addresses, and sales metrics are strictly yours — never sold, shared, or used for AI training." },
    ],
    finalTitle: "Upgrade your F-commerce dispatch today",
    finalSub: "First 30 orders/month free. No card required — launch in 2 minutes.",
  },
};

export default function HomePage() {
  const [lang, setLang] = useState<Lang>("bn");
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const t = COPY[lang];

  const waUpgradeUrl = `https://wa.me/${SUPPORT_WHATSAPP}?text=${encodeURIComponent(
    "Assalamu Alaikum Avenox Studio! I want to know more / activate the Growth Shop plan (৳499/month) for Avenox OrderFlow."
  )}`;

  return (
    <div className="min-h-screen bg-[#050507] text-[#F5F5F7]">
      {/* Sticky Navbar */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#050507]/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-5">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/20 bg-zinc-900 text-white">
              <BrandLogo className="h-5 w-5" />
            </span>
            <span className="font-display text-sm font-bold tracking-tight">Avenox OrderFlow</span>
          </Link>

          <nav className="hidden items-center gap-6 text-xs font-medium text-zinc-400 lg:flex">
            <a href="#features" className="hover:text-white">{t.nav.features}</a>
            <a href="#mobile" className="hover:text-white">{t.nav.mobile}</a>
            <a href="#how-it-works" className="hover:text-white">{t.nav.how}</a>
            <a href="#pricing" className="hover:text-white">{t.nav.pricing}</a>
            <a href="#faq" className="hover:text-white">{t.nav.faq}</a>
          </nav>

          <div className="flex items-center gap-2">
            {/* Bangla / EN Toggle */}
            <div className="inline-flex rounded-lg border border-white/15 bg-[#0B0D10] p-0.5 text-[11px] font-semibold">
              <button
                type="button"
                onClick={() => setLang("bn")}
                className={`rounded-md px-2 py-1 transition ${lang === "bn" ? "bg-white text-zinc-950" : "text-zinc-400 hover:text-white"}`}
              >
                বাংলা
              </button>
              <button
                type="button"
                onClick={() => setLang("en")}
                className={`rounded-md px-2 py-1 transition ${lang === "en" ? "bg-white text-zinc-950" : "text-zinc-400 hover:text-white"}`}
              >
                EN
              </button>
            </div>
            <Link href="/login" className="hidden px-3 py-2 text-xs font-medium text-zinc-200 hover:text-white sm:inline-block">
              {t.nav.signin}
            </Link>
            <Link
              href="/login?mode=signup"
              className="inline-flex min-h-[36px] items-center rounded-lg bg-emerald-600 px-3.5 text-xs font-semibold text-white hover:bg-emerald-500"
            >
              {t.nav.start}
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section + Live Dashboard Preview */}
      <section className="relative overflow-hidden border-b border-white/10">
        <div className="infiner-grid pointer-events-none absolute inset-0" />
        <div className="relative mx-auto max-w-6xl px-4 pb-16 pt-14 sm:px-5 sm:pb-24 sm:pt-20">
          <div className="mx-auto max-w-3xl text-center">
            <span className="animate-rise inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1 text-xs font-semibold text-emerald-400">
              <span className="animate-live-dot h-1.5 w-1.5 rounded-full bg-emerald-400" />
              {t.badge}
            </span>
            <h1 className="animate-rise delay-1 font-display mt-5 text-3xl font-bold leading-[1.12] tracking-[-0.03em] sm:text-5xl lg:text-6xl">
              {t.heroTitle}
            </h1>
            <p className="animate-rise delay-2 mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-zinc-400 sm:text-base">
              {t.heroSub}
            </p>
            <div className="animate-rise delay-3 mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                href="/login?mode=signup"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 text-xs font-semibold text-white hover:bg-emerald-500"
              >
                {t.ctaPrimary} <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href="#pricing"
                className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-white/20 bg-[#0B0D10] px-6 text-xs font-semibold text-white hover:border-white/40"
              >
                {t.ctaSecondary}
              </a>
            </div>
            <p className="mt-4 text-xs text-zinc-500">{t.reassure}</p>
          </div>

          {/* 3 Key Proof Metrics */}
          <div className="mx-auto mt-10 grid max-w-2xl grid-cols-3 gap-3 text-center">
            {t.stats.map((s) => (
              <div key={s.label} className="rounded-xl border border-white/10 bg-[#0B0D10]/90 px-3 py-3.5">
                <p className="font-display text-base font-bold text-white sm:text-xl">{s.value}</p>
                <p className="mt-0.5 text-[11px] text-zinc-400">{s.label}</p>
              </div>
            ))}
          </div>

          {/* Realistic Browser Dashboard Preview Mockup */}
          <div className="animate-rise delay-4 mx-auto mt-12 max-w-5xl overflow-hidden rounded-2xl border border-white/15 bg-[#0B0D10] shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 bg-[#13161B] px-4 py-2.5">
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-red-500/70" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-500/70" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/70" />
              </div>
              <span className="rounded-md border border-white/10 bg-[#050507] px-3 py-1 font-mono text-[11px] text-zinc-400">
                avenox-orderflow / admin
              </span>
              <span className="rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-400">
                LIVE CONSOLE
              </span>
            </div>

            <div className="space-y-4 p-4 sm:p-6">
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                <div className="rounded-xl border border-white/10 bg-[#13161B] p-3.5">
                  <p className="text-[11px] text-zinc-400">Total Orders</p>
                  <p className="font-display tabular-nums mt-1 text-xl font-bold text-white">128</p>
                </div>
                <div className="rounded-xl border border-white/10 bg-[#13161B] p-3.5">
                  <p className="text-[11px] text-zinc-400">High-Risk Flagged</p>
                  <p className="font-display tabular-nums mt-1 text-xl font-bold text-red-400">7</p>
                </div>
                <div className="rounded-xl border border-white/10 bg-[#13161B] p-3.5">
                  <p className="text-[11px] text-zinc-400">Advance Collected</p>
                  <p className="font-display tabular-nums mt-1 text-xl font-bold text-sky-400">৳14,200</p>
                </div>
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5">
                  <p className="text-[11px] text-emerald-300">Estimated Net Profit</p>
                  <p className="font-display tabular-nums mt-1 text-xl font-bold text-emerald-400">৳48,650</p>
                </div>
              </div>

              <div className="overflow-x-auto rounded-xl border border-white/10 bg-[#050507]">
                <table className="w-full min-w-[600px] text-left text-xs">
                  <thead className="border-b border-white/10 bg-[#13161B] text-[11px] text-zinc-400">
                    <tr>
                      <th className="px-4 py-2.5">Invoice &amp; Product</th>
                      <th className="px-4 py-2.5">Customer &amp; Fraud Risk</th>
                      <th className="px-4 py-2.5">Advance / COD</th>
                      <th className="px-4 py-2.5 text-right">Quick Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    <tr>
                      <td className="px-4 py-3">
                        <p className="font-mono font-semibold text-white">AOF-20261204-4821</p>
                        <p className="text-[11px] text-emerald-400">Leather Bifold Wallet (&times;1)</p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-white">Naimur Rahman</p>
                        <div className="mt-0.5 flex items-center gap-1.5">
                          <span className="tabular-nums text-zinc-400">01715442291</span>
                          <span className="rounded border border-emerald-500/30 bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-400">Low &middot; 92%</span>
                        </div>
                      </td>
                      <td className="tabular-nums px-4 py-3">
                        <p className="font-bold text-white">৳860</p>
                        <p className="text-[11px] text-sky-400">Adv: ৳100</p>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <span className="mr-1.5 inline-block rounded-md border border-emerald-500/30 bg-emerald-500/15 px-2 py-1 text-[11px] font-semibold text-emerald-400">WA (BN)</span>
                        <span className="inline-block rounded-md bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white">Book Courier</span>
                      </td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3">
                        <p className="font-mono font-semibold text-white">AOF-20261204-4824</p>
                        <p className="text-[11px] text-emerald-400">Wireless Earbuds Pro (&times;1)</p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-white">Rashedul Karim</p>
                        <div className="mt-0.5 flex items-center gap-1.5">
                          <span className="tabular-nums text-zinc-400">01799220014</span>
                          <span className="rounded border border-red-500/30 bg-red-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-red-400">High &middot; 20%</span>
                        </div>
                      </td>
                      <td className="tabular-nums px-4 py-3">
                        <p className="font-bold text-white">৳1,580</p>
                        <p className="text-[11px] text-zinc-400">Adv: ৳0</p>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <span className="mr-1.5 inline-block rounded-md border border-white/15 bg-[#13161B] px-2.5 py-1 text-[11px] font-semibold text-zinc-200">80mm Label</span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Marquee Strip */}
      <section className="border-b border-white/10 bg-[#0B0D10] py-5">
        <div className="mx-auto max-w-6xl overflow-hidden px-5">
          <div className="marquee-track flex items-center gap-12 font-mono text-xs uppercase tracking-[0.18em] text-zinc-500">
            {[...BRANDS, ...BRANDS].map((b, i) => (
              <span key={`${b}-${i}`}>{b}</span>
            ))}
          </div>
        </div>
      </section>

      {/* 8-Card Feature Grid */}
      <section id="features" className="mx-auto max-w-6xl px-4 py-20 sm:px-5">
        <div className="max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-emerald-400">{t.featuresTag}</p>
          <h2 className="font-display mt-2 text-2xl font-bold tracking-[-0.03em] sm:text-4xl">{t.featuresTitle}</h2>
          <p className="mt-3 text-sm text-zinc-400">{t.featuresSub}</p>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {t.features.map((f) => {
            const Icon = f.icon;
            return (
              <div key={f.title} className="card-lift rounded-2xl border border-white/10 bg-[#0B0D10] p-5">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-[#13161B] text-emerald-400">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="font-display mt-4 text-base font-bold text-white">{f.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-zinc-400">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Mobile Showcase Section (SmartBatchMate-style Phone Frame) */}
      <section id="mobile" className="border-y border-white/10 bg-[#0B0D10] py-20">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-5 lg:grid-cols-2">
          <div>
            <span className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.18em] text-emerald-400">
              <Smartphone className="h-4 w-4" /> {t.mobileTag}
            </span>
            <h2 className="font-display mt-3 text-2xl font-bold tracking-[-0.03em] sm:text-4xl">{t.mobileTitle}</h2>
            <p className="mt-3 text-sm leading-relaxed text-zinc-400">{t.mobileSub}</p>

            <ul className="mt-6 space-y-3">
              {t.mobilePoints.map((pt) => (
                <li key={pt} className="flex items-start gap-2.5 text-xs text-zinc-200">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
                    <Check className="h-3.5 w-3.5" />
                  </span>
                  <span>{pt}</span>
                </li>
              ))}
            </ul>

            <Link
              href="/login?mode=signup"
              className="mt-8 inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-white px-6 text-xs font-semibold text-zinc-950 hover:bg-zinc-200"
            >
              {t.ctaPrimary} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {/* Realistic Phone Frame */}
          <div className="mx-auto w-full max-w-[320px] rounded-[2.2rem] border-4 border-zinc-800 bg-[#050507] p-4 shadow-2xl">
            <div className="flex items-center justify-between px-2 pb-3 font-mono text-[11px] text-zinc-400">
              <span>9:41</span>
              <span className="h-4 w-16 rounded-full bg-zinc-900" />
              <span>5G</span>
            </div>

            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <p className="text-[10px] text-zinc-400">Welcome,</p>
                <p className="font-display text-xs font-bold text-white">Avenox Essentials</p>
              </div>
              <span className="rounded-lg bg-emerald-600 px-2.5 py-1.5 text-[11px] font-semibold text-white">+ Add Order</span>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2">
              <div className="rounded-xl border border-white/10 bg-[#0B0D10] p-2.5">
                <p className="text-[10px] text-zinc-400">Today COD</p>
                <p className="font-display tabular-nums text-sm font-bold text-white">৳9,450</p>
              </div>
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-2.5">
                <p className="text-[10px] text-emerald-300">Net Profit</p>
                <p className="font-display tabular-nums text-sm font-bold text-emerald-400">৳3,820</p>
              </div>
            </div>

            <div className="mt-3 space-y-2.5 rounded-xl border border-white/10 bg-[#0B0D10] p-3">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-mono text-[11px] font-semibold text-white">AOF-20261204-4821</p>
                  <p className="text-[11px] text-emerald-400">Premium Cotton Panjabi &times; 2</p>
                </div>
                <span className="rounded border border-amber-500/30 bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-amber-400">Pending</span>
              </div>
              <div className="flex items-center gap-1.5 text-[11px]">
                <span className="font-semibold text-white">Sadia Afrin</span>
                <span className="rounded border border-emerald-500/30 bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-400">Low &middot; 92%</span>
              </div>
              <div className="flex justify-between border-y border-white/10 py-1.5 text-[11px]">
                <span className="text-sky-400">Adv: ৳300</span>
                <span className="font-bold text-white">COD: ৳3,130</span>
              </div>
              <div className="grid grid-cols-2 gap-1.5 text-center text-[11px] font-semibold">
                <span className="rounded-lg bg-emerald-600 py-2 text-white">Book Courier</span>
                <span className="rounded-lg border border-emerald-500/30 bg-emerald-500/15 py-2 text-emerald-400">WhatsApp (BN)</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3-Step How It Works */}
      <section id="how-it-works" className="mx-auto max-w-6xl px-4 py-20 sm:px-5">
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-emerald-400">{t.howTag}</p>
          <h2 className="font-display mt-2 text-2xl font-bold tracking-[-0.03em] sm:text-4xl">{t.howTitle}</h2>
          <p className="mt-2 text-sm text-zinc-400">{t.howSub}</p>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {t.steps.map((st) => (
            <div key={st.num} className="card-lift rounded-2xl border border-white/10 bg-[#0B0D10] p-6">
              <span className="font-display inline-flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/15 text-base font-bold text-emerald-400">
                {st.num}
              </span>
              <h3 className="font-display mt-4 text-base font-bold text-white">{st.title}</h3>
              <p className="mt-2 text-xs leading-relaxed text-zinc-400">{st.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="border-t border-white/10 bg-[#0B0D10] py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-5">
          <div className="text-center">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-emerald-400">{t.pricingTag}</p>
            <h2 className="font-display mt-2 text-2xl font-bold tracking-[-0.03em] sm:text-4xl">{t.pricingTitle}</h2>
            <p className="mt-2 text-sm text-zinc-400">{t.pricingSub}</p>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-2">
            {/* Starter */}
            <div className="card-lift flex flex-col justify-between rounded-2xl border border-white/10 bg-[#050507] p-7">
              <div>
                <p className="font-mono text-xs uppercase text-zinc-400">{t.starterTitle}</p>
                <p className="font-display tabular-nums mt-3 text-4xl font-bold text-white">
                  ৳0 <span className="text-xs font-normal text-zinc-400">/ {lang === "bn" ? "মাস" : "month"}</span>
                </p>
                <p className="mt-2 text-xs text-zinc-400">{t.starterDesc}</p>
                <ul className="mt-5 space-y-2.5 text-xs text-zinc-300">
                  {t.starterList.map((item) => (
                    <li key={item} className="flex items-center gap-2">
                      <Check className="h-4 w-4 shrink-0 text-emerald-400" /> {item}
                    </li>
                  ))}
                </ul>
              </div>
              <Link
                href="/login?mode=signup"
                className="mt-7 inline-flex min-h-[46px] w-full items-center justify-center rounded-xl border border-white/20 text-xs font-semibold text-white hover:border-white/40"
              >
                {t.starterCta}
              </Link>
            </div>

            {/* Growth Shop */}
            <div className="card-lift relative flex flex-col justify-between rounded-2xl border border-emerald-500/40 bg-[#13161B] p-7">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <p className="font-mono text-xs uppercase text-emerald-400">{t.growthTitle}</p>
                  <span className="rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-400">
                    {t.growthBadge}
                  </span>
                </div>
                <p className="font-display tabular-nums mt-3 text-4xl font-bold text-white">
                  ৳499 <span className="text-xs font-normal text-zinc-400">/ {lang === "bn" ? "মাস" : "month"}</span>
                </p>
                <p className="mt-2 text-xs text-zinc-400">{t.growthDesc}</p>
                <ul className="mt-5 space-y-2.5 text-xs text-zinc-200">
                  {t.growthList.map((item) => (
                    <li key={item} className="flex items-center gap-2">
                      <Check className="h-4 w-4 shrink-0 text-emerald-400" /> {item}
                    </li>
                  ))}
                </ul>
              </div>
              <a
                href={waUpgradeUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-7 inline-flex min-h-[46px] w-full items-center justify-center rounded-xl bg-emerald-600 text-xs font-semibold text-white hover:bg-emerald-500"
              >
                {t.growthCta}
              </a>
            </div>
          </div>

          <div className="mt-6 flex flex-col items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#050507] px-5 py-4 text-center sm:flex-row sm:text-left">
            <p className="text-xs text-zinc-300">{t.customBanner}</p>
            <a
              href={waUpgradeUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/15 px-4 text-xs font-semibold text-emerald-400 hover:bg-emerald-500/25"
            >
              <MessageCircle className="h-4 w-4" /> {t.waBtn}
            </a>
          </div>
        </div>
      </section>

      {/* Interactive FAQ Accordion */}
      <section id="faq" className="mx-auto max-w-4xl px-4 py-20 sm:px-5">
        <div className="text-center">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-emerald-400">{t.faqTag}</p>
          <h2 className="font-display mt-2 text-2xl font-bold tracking-[-0.03em] sm:text-4xl">{t.faqTitle}</h2>
        </div>

        <div className="mt-10 space-y-3">
          {t.faqs.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={item.q} className="overflow-hidden rounded-2xl border border-white/10 bg-[#0B0D10]">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-white hover:bg-white/[0.02]"
                >
                  <span>{item.q}</span>
                  <ChevronDown className={`h-4 w-4 shrink-0 text-zinc-400 transition-transform ${isOpen ? "rotate-180 text-emerald-400" : ""}`} />
                </button>
                {isOpen && (
                  <div className="border-t border-white/10 px-5 py-4 text-xs leading-relaxed text-zinc-400">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Final CTA Banner */}
      <section className="mx-auto max-w-5xl px-4 pb-20 sm:px-5">
        <div className="rounded-3xl border border-emerald-500/30 bg-gradient-to-b from-emerald-500/15 to-[#0B0D10] p-8 text-center sm:p-12">
          <h2 className="font-display text-2xl font-bold tracking-[-0.03em] text-white sm:text-4xl">{t.finalTitle}</h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-zinc-300">{t.finalSub}</p>
          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href="/login?mode=signup"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-white px-6 text-xs font-semibold text-zinc-950 hover:bg-zinc-200"
            >
              {t.ctaPrimary} <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href={waUpgradeUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-white/20 bg-[#050507] px-6 text-xs font-semibold text-white hover:border-white/40"
            >
              <MessageCircle className="h-4 w-4 text-emerald-400" /> {t.waBtn}
            </a>
          </div>
        </div>
      </section>

      {/* Full Multi-Column Footer */}
      <footer className="relative overflow-hidden border-t border-white/10 bg-[#050507] pt-16 pb-10">
        <div className="mx-auto max-w-6xl px-5">
          <div className="grid gap-10 pb-14 sm:grid-cols-2 lg:grid-cols-5">
            <div className="space-y-4 lg:col-span-2">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-zinc-900 text-white">
                  <BrandLogo className="h-5 w-5" />
                </span>
                <div>
                  <p className="font-display text-sm font-bold tracking-tight text-white">Avenox OrderFlow</p>
                  <p className="font-mono text-[10px] uppercase tracking-widest text-zinc-500">By Avenox Studio</p>
                </div>
              </div>
              <p className="max-w-sm text-xs leading-relaxed text-zinc-400">
                Order-to-courier dispatch, fake-order risk scoring, 80mm thermal barcodes, Google Sheets auto-sync, and live net profit tracking built for Bangladeshi F-commerce sellers.
              </p>
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-[11px] font-medium text-emerald-400">
                <span className="animate-live-dot h-1.5 w-1.5 rounded-full bg-emerald-400" />
                All dispatch systems operational
              </div>
            </div>

            <div>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-widest text-zinc-300">Product</p>
              <ul className="mt-4 space-y-2.5 text-xs text-zinc-400">
                <li><a href="#features" className="transition hover:text-white">Features</a></li>
                <li><a href="#how-it-works" className="transition hover:text-white">How It Works</a></li>
                <li><a href="#pricing" className="transition hover:text-white">Pricing (BDT)</a></li>
                <li><Link href="/admin" className="transition hover:text-white">Seller Console</Link></li>
              </ul>
            </div>

            <div>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-widest text-zinc-300">Legal</p>
              <ul className="mt-4 space-y-2.5 text-xs text-zinc-400">
                <li><Link href="/legal#privacy" className="transition hover:text-white">Privacy Policy</Link></li>
                <li><Link href="/legal#terms" className="transition hover:text-white">Terms of Service</Link></li>
                <li><Link href="/legal#refund" className="transition hover:text-white">Refund Policy</Link></li>
              </ul>
            </div>

            <div>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-widest text-zinc-300">Avenox Studio</p>
              <ul className="mt-4 space-y-2.5 text-xs text-zinc-400">
                <li><a href={waUpgradeUrl} target="_blank" rel="noreferrer" className="transition hover:text-white">WhatsApp Support</a></li>
                <li><a href={`mailto:${CONTACT_EMAIL}`} className="transition hover:text-white">{CONTACT_EMAIL}</a></li>
                <li className="text-zinc-500">Dhaka, Bangladesh</li>
              </ul>
            </div>
          </div>

          <div className="pointer-events-none select-none border-t border-white/10 pt-8 text-center">
            <p className="font-display bg-gradient-to-b from-white/15 to-transparent bg-clip-text text-5xl font-bold tracking-[-0.04em] text-transparent sm:text-7xl lg:text-8xl">
              AVENOX ORDERFLOW
            </p>
          </div>

          <div className="mt-6 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 font-mono text-[11px] text-zinc-500 sm:flex-row">
            <span>&copy; {new Date().getFullYear()} AVENOX STUDIO. ALL RIGHTS RESERVED.</span>
            <span>BUILT FOR BANGLADESHI F-COMMERCE &middot; DHAKA, BD</span>
          </div>
        </div>
      </footer>
    </div>
  );
}