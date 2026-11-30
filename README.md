# FitWithAj — Gym Management Suite

A dark-first, offline-capable PWA gym management web application built with **React**, **Vite**, **Tailwind CSS**, **Framer Motion**, and **Recharts**. All data is persisted locally in browser `localStorage` / `sessionStorage` with INR (`₹`) currency formatting, `DD/MM/YYYY` dates, and **English / Hindi / Marathi** multi-language support.

## Key Features
- **Authentication & Security**: Split-screen glassmorphic login (`Admin` / `Receptionist`), first-login default password enforcement (`/change-password`), CSP meta tag, and role-based access control.
- **Dashboard**: Clickable hero KPI cards with sparklines & drilldowns, 3-day expiry reminder banner, Revenue & Check-In charts, Revenue vs Expenses & Net Profit (Admin-only), Peak Hours heatmap, and Follow-ups Due Today.
- **Members & Profiles (`/members`, `/members/:id`)**: 10-digit Indian mobile & duplicate-phone validation, auto-calculated expiry, Freeze Membership, base64 photo upload, SVG plan progress ring, attendance streak, BMI & weight progress chart, and printable QR ID card.
- **Attendance (`/attendance`)**: Quick Search and `html5-qrcode` camera Scan Check-In mode with beep feedback and automatic blocking for expired/frozen memberships.
- **Billing, Invoices & Offers (`/payments`, `/invoices/:id`, `/offers`)**: Partial payments, balance due tracking, `FWA-0001` printable/PDF invoices with `upi://pay` QR codes, WhatsApp sharing, and percent/flat coupon codes.
- **Lead Tracker & Renewals (`/enquiries`, `/renewals`)**: Kanban & Table lead views with one-click **Convert to member**, plus 7/15/30-day renewal tabs with editable WhatsApp templates.
- **Reports, Expenses & Audit Log (`/reports`, `/expenses`, `/audit-log`)**: Date-filtered CSV & PDF exports, studio expense tracking, and an Admin-only Audit Log.
- **Data Safety (`/settings`)**: 6-second **Undo** soft deletes for Members and Payments, JSON Backup & Restore, and offline PWA support.

## Demo Credentials
| Role | Username | Default Password |
| :--- | :--- | :--- |
| Admin | `admin` | `admin123` *(prompted to change on first login)* |
| Receptionist | `reception` | `rec123` |

## Run Locally
```bash
# 1. Install dependencies
npm install

# 2. Start development server
npm run dev
```
*(On Windows PowerShell with restricted script execution, use `npm.cmd install` and `npm.cmd run dev`.)*

## Deploy to GitHub Pages
1. Ensure `base` in `vite.config.js` matches your repository name (`'/fitwithaj/'`).
2. Push to the `main` branch:
   ```bash
   git push -u origin main
   ```
3. In GitHub **Settings → Pages**, set **Source** to **GitHub Actions**.
4. `.github/workflows/deploy.yml` builds and deploys automatically to `https://ironera94-aj.github.io/fitwithaj/`.

## Fonts (100% Self-Hosted)
All typography is bundled locally via Fontsource (`latin` + `devanagari` subsets only, `font-display: swap`) with zero external Google Fonts or CDN requests. Each font style has a lazy loader in `src/fonts/` so only the active style is downloaded at startup, and the service worker (`public/sw.js`) caches `.woff2` assets for offline use.

To add a new font style:
1. Install its Fontsource package (prefer `@fontsource-variable/*`, or `@fontsource/*` weights `400/500/600/700`).
2. Add a `@font-face` CSS file under `src/fonts/css/` pointing to the `latin` `.woff2` file with `font-display: swap`.
3. Create a loader module in `src/fonts/<style-id>.js` and register it in `FONT_LOADERS` inside `src/fonts/index.js`.
4. Add the style entry (with system fallbacks) to `FONT_STYLES` in `src/context/ThemeContext.jsx`.
