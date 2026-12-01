# Avenox OrderFlow

**Order-to-courier dispatch, fraud risk scoring, 80mm thermal barcodes, Google Sheets auto-sync, and live net profit tracking for Bangladeshi F-commerce sellers.**

**Live App:** [(https://avenox-orderflow.vercel.app/)]((https://avenox-orderflow.vercel.app/)) · **Studio:** Avenox Studio (Dhaka, Bangladesh)

---

## Overview

Bangladeshi Facebook and WhatsApp sellers lose hours every evening copying messy inbox addresses into courier portals, printing labels, and absorbing surprise return-delivery losses. **Avenox OrderFlow** unifies the entire post-inbox workflow into a single dark/light operations console—from smart-paste intake to 1-click courier booking and real net profit accounting.

---

## Key Capabilities

- **Smart-Paste Inbox Intake:** Extracts 11-digit Bangladeshi phone numbers (`01[3-9]XXXXXXXX`) from Messenger/WhatsApp messages and calculates **Remaining COD** automatically after bKash/Nagad advance payments.
- **Fake-Order Risk Shield:** Flags **Low / Medium / High Risk** delivery ratios beside customer phone numbers before packing so sellers can collect advance delivery fees on risky orders.
- **1-Click Courier Dispatch:** Multi-tenant merchant API integration where each shop connects its own private Courier API Key & Secret Key so COD payouts settle directly into their own account—with duplicate-booking protection and live webhook status sync.
- **80mm Thermal & A4 Barcode Labels:** Generates print-ready thermal (`76mm/80mm`) and A4 invoices with Code128 consignment barcodes, shop branding, advance breakdown, and bold COD collect amounts.
- **1-Click Bangla WhatsApp Tracking:** Pre-filled Bangla order confirmation and dispatch messages directly from every order row.
- **Live Net Profit & Return-Loss Ledger:** Automatically computes `Delivered Revenue - Product Cost (COGS) - Return Delivery Loss = Estimated Net Profit`, alongside live **7-Day COD Volume** and **Order Status Split** analytics.
- **Private Google Sheets Auto-Sync:** Each merchant can link their own private Google Sheet (via a built-in 60-second setup guide in `/admin/guide`) for real-time order backups.
- **Built-In Plan Management:** Free **Starter** tier (30 orders/month) with instant **Growth Plan** activation via bKash/Nagad or promo code.

---

## Architecture & Stack

| Component | Technology |
| :--- | :--- |
| **Application** | Next.js 15 (App Router), React 19, TypeScript |
| **Interface** | Tailwind CSS, Space Grotesk & Inter Typography, Dark/Light Theme |
| **Database & Auth** | Supabase (PostgreSQL, Row Level Security, SSR Authentication) |
| **Validation & Printing** | Zod, JsBarcode (Code128), Lucide Icons |
| **Infrastructure** | Vercel Edge & Serverless Functions |

---

## Security & Multi-Tenancy

- Strict **Row Level Security (RLS)** isolates every merchant's orders, customer records, courier credentials, and Google Sheet sync URLs at the database level.
- All courier API calls, promo verifications, and webhook updates execute strictly server-side; secret keys are never exposed to the browser.

---

## Copyright

© 2026 **Avenox Studio** · Dhaka, Bangladesh. All rights reserved.  
This repository contains proprietary source code for **Avenox OrderFlow** and is not licensed for redistribution or self-hosting.
