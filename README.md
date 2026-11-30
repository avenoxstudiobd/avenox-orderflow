# Avenox OrderFlow (by Avenox Studio)

Seller order management, fraud risk indicator, bKash/Nagad advance deduction, 1-click **Steadfast Courier** dispatch, 1-click Bangla WhatsApp tracking, 80mm thermal/A4 label printing, and live Net Profit & Return-Loss tracking for Bangladeshi F-commerce businesses.

## Setup (Local & Vercel Free Tier)
1. Install packages:
   ```bash
   npm install
   ```
2. Copy env template:
   ```bash
   cp .env.example .env.local
   ```
3. Create a free Supabase project, open **SQL Editor**, and run `supabase/schema.sql`.
4. Add an admin user in Supabase **Authentication -> Users -> Add User** (email + password).
5. Fill in `.env.local` with your Supabase keys (keep `STEADFAST_DEMO_MODE=true` for safe testing).
6. Run the self-check and start locally:
   ```bash
   npm run test:check
   npm run dev
   ```
7. Sign in at `/login`, open `/admin/settings` to save your shop profile & Steadfast API credentials (`portal.packzy.com -> More -> API`), and switch `STEADFAST_DEMO_MODE=false` when going live.
