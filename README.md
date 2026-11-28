# FitWithAj — Gym Management Suite

A modern, dark-first gym management web application built with **React**, **Vite**, **Tailwind CSS**, **Framer Motion**, and **Recharts**. All data is stored locally in the browser (`localStorage` / `sessionStorage`) with INR (`₹`) currency formatting and `DD/MM/YYYY` date formatting.

## Features
- **Authentication**: Split-screen glassmorphic login page with `Admin` and `Receptionist` roles, `Remember me` (`localStorage` vs `sessionStorage`), and protected routes.
- **Dashboard**: Interactive KPI cards with sparklines & drilldowns, 7-day Revenue & Check-In charts, Membership Plan donut chart, Peak Hours attendance heatmap, Expiring Soon WhatsApp reminders, and Today's Classes progress bars.
- **Members**: Directory with auto-calculated expiry dates, status badges (`Active`, `Expiring Soon`, `Expired`), search, filters, and CSV export.
- **Membership Plans**: Manage Monthly, Quarterly, Half-Yearly, and Yearly plans.
- **Attendance**: Quick search check-in with automatic blocking for expired memberships and per-member visit history.
- **Payments**: Record `Cash` / `UPI` / `Card` payments, auto-update expiry on renewals, track pending dues, and print receipts.
- **Trainers & Classes**: Trainer profiles and weekly class schedule (`Yoga`, `Zumba`, `Strength`, `Cardio`) with overbooking prevention.
- **Command Palette**: Press `Cmd+K` / `Ctrl+K` for instant global search.

## Demo Credentials
| Role | Username | Password |
| :--- | :--- | :--- |
| Admin | `admin` | `admin123` |
| Receptionist | `reception` | `rec123` |

## Run Locally
```bash
# 1. Install dependencies
npm install

# 2. Start development server
npm run dev
```
*(On Windows PowerShell with restricted script execution, use `npm.cmd install` and `npm.cmd run dev`.)*

## Build for Production
```bash
npm run build
npm run preview
```

## Deploy to Vercel
1. Push this repository to GitHub, GitLab, or Bitbucket.
2. Import the project in [Vercel](https://vercel.com/new).
3. Vercel auto-detects **Vite**:
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. `vercel.json` is already configured with an SPA rewrite (`/(.*) -> /index.html`) so React Router routes work on page refresh.
5. Click **Deploy**.
