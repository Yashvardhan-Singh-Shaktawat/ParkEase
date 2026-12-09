# ParkEase — Smart Parking Slot Reservation Portal (MERN)

ParkEase is a full-stack MERN smart parking reservation portal featuring a hand-crafted editorial design system, deterministic slot-level occupancy simulation, offline-first reservation sync, rule-based parking intelligence, and a JWT-protected operations console.

## Stack

- **Frontend (`client/`):** React + Vite, React Router v6, Tailwind CSS (custom palette tokens only), Radix UI Primitives (`Dialog`, `Tabs`, `Slider`, `Switch`, `ToggleGroup`, `Checkbox`), Recharts, Phosphor Icons, Framer Motion, `date-fns`, `qrcode.react`, `html-to-image`.
- **Backend (`server/`):** Node.js, Express, Mongoose (MongoDB), Zod validation, JWT (`httpOnly` cookie + `Bearer` token), Helmet, Morgan.

## Setup

### 1. Server

```bash
cd server
cp .env.example .env
npm install
npm run seed
npm run dev
```

### 2. Client

```bash
cd client
cp .env.example .env
npm install
npm run dev
```

Open `http://localhost:5173` for the public portal and `http://localhost:5173/admin` for the admin console (default seed credentials in `.env.example`: `admin@parkease.com` / `parkease-admin-2026`).

## Environment Variables

**`server/.env`**
- `PORT=5000`
- `MONGO_URI=mongodb://127.0.0.1:27017/parkease`
- `JWT_SECRET=change-me`
- `ADMIN_EMAIL=admin@parkease.com`
- `ADMIN_PASSWORD=parkease-admin-2026`
- `CLIENT_URL=http://localhost:5173`

**`client/.env`**
- `VITE_API_URL=http://localhost:5000/api`

## Design Decisions

1. **Restricted Botanical & Editorial Palette:** Tailwind's default colour palette is replaced entirely (`theme.colors`) with Jonquil (`#EAC800`), Arylide Yellow (`#EAD465`), Vanilla (`#F5EAB9`), Olive (`#7E8407`), Dark Moss Green (`#254E06`), Paper (`#FBF6DF`), Ink (`#1A3804`), and Clay (`#A8512B`). No generic blues, purples, or greys can be used by accident.
2. **Typography Hierarchy:** `Bricolage Grotesque` for high-impact display headings (`-0.02em` tracking), `Instrument Sans` for clean UI copy, and `DM Mono` for slot IDs, ticket codes, and rupee pricing.
3. **Pixel-Aligned Geometry:** `0px` radius on full-width colour bands and swatch cards, `4px` on interactive controls and cards, `999px` on small pills only, paired with `2px` solid Moss borders and `6px 6px 0` hard offset shadows.
4. **Offline-First & Rule-Based Intelligence:** If MongoDB/API is offline, the app runs seamlessly from `localStorage` and `facilities.json` while queueing `POST`/`PATCH` events for automatic retry when online. The Insights engine combines deterministic `mulberry32` hourly occupancy profiles with live search logs and booking history.

