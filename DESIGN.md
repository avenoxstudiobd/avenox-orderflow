# DESIGN.md - Avenox OrderFlow

## 1. Visual Theme and Atmosphere
Utilitarian, high-contrast operational UI built for Bangladeshi F-commerce teams. Crisp white surfaces on a `#FAFAFA` canvas, slate typography, one emerald primary accent (`#059669`), and zero decorative gradients or glassmorphism.

## 2. Color Palette and Roles
- Canvas: `#FAFAFA` | Surface: `#FFFFFF` | Border: `#E2E8F0`
- Primary Ink: `#0F172A` | Muted Ink: `#64748B`
- Primary Action: `#059669` (Hover `#047857`)
- Risk / Status: Low & Delivered (`#047857`/`#D1FAE5`), Medium & Pending (`#B45309`/`#FEF3C7`), Booked (`#0369A1`/`#E0F2FE`), High Risk & Cancelled (`#B91C1C`/`#FEE2E2`).

## 3. Typography & Responsive Rules
- `Inter` + `Hind Siliguri` with `tabular-nums` for BDT (`৳`) and 11-digit BD phones.
- Mobile-first from 320px to 1440px, `>=44px` tap targets, stacked mobile cards `<768px`, structured table `>=768px`, strictly black-and-white 80mm thermal / A4 print styles.
