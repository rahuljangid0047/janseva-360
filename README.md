# JanSeva 360 – Smart Civic Issue Management System

**JanSeva 360** is a full-stack smart civic grievance reporting, tracking, and municipal management platform built with **React, Vite, Tailwind CSS, Node.js, Express, Supabase (PostgreSQL + Storage) / MongoDB (with automatic local JSON persistence fallback), Leaflet + OpenStreetMap, Recharts, and Lucide React**.

---

## Key Features

- **Home Page**: Hero call-to-action, live citywide resolution statistics, 3-step workflow overview, clickable civic categories, and recent public complaints feed.
- **Submit Complaint**: Detailed form with image upload (`multer`), OpenStreetMap interactive pin-dropper, GPS location detection, and **Smart Civic AI** triage:
  - Automatic category suggestion with confidence score
  - Priority level suggestion (`Low`, `Medium`, `High`, `Critical`)
  - Department recommendation
  - Geospatial + text similarity duplicate complaint detection
  - Generates a unique tracking ID (`JS360-YYYY-XXXX`)
- **Track Complaint**: Search any complaint by Tracking ID to view a 5-stage visual progress timeline (`Submitted → Under Review → Assigned → In Progress → Resolved`), photo evidence, map pin, and official remarks.
- **Live Complaint Map**: Interactive Leaflet + OpenStreetMap map with color-coded markers (toggleable by Status or Category), category/status filters, and synchronized issue inspector.
- **Citizen Dashboard**: Role-protected personal dashboard showing KPI metrics, profile info, and private complaint history.
- **Admin Dashboard**: Protected municipal command center with Recharts analytics (14-day submission/resolution trends and category breakdown), multi-filter search queue, photo inspection, department assignment, status transitions, and official remarks.

---

## Project Structure

```text
WebNova/
├── package.json              # Root helper scripts
├── .env.example              # Environment variable template
├── README.md
├── server/                   # Express.js + Supabase + Mongoose + JWT + Multer API
│   ├── .env.example          # Backend environment template
│   ├── supabase/schema.sql   # PostgreSQL tables, RLS policies & Storage bucket SQL
│   ├── src/
│   │   ├── config/           # constants.js, supabase.js, db.js (Supabase -> Mongo -> Local)
│   │   ├── middleware/       # auth.js (JWT + role guards), upload.js (Multer + Supabase Storage)
│   │   ├── models/           # Mongoose User & Complaint schemas
│   │   ├── routes/           # /api/auth, /api/complaints, /api/admin
│   │   ├── utils/            # smartAi.js, seedData.js, store.js
│   │   ├── app.js            # Express app & /api/ai/analyze
│   │   └── index.js          # Server entry point
│   ├── uploads/samples/      # Built-in civic SVG evidence images
│   └── tests/api.test.js     # End-to-end API & Supabase adapter test suite
└── client/                   # React + Vite + Tailwind CSS SPA
    ├── src/components/       # Navbar, Footer, LeafletMap, ProgressTimeline, DemoGuideModal
    ├── src/context/          # AuthContext
    ├── src/pages/            # Home, Submit, Track, LiveMap, Citizen, Admin, Login
    └── src/services/api.js
```

---

## Installation & Setup

### 1. Install Dependencies
```bash
npm run install:all
```

### 2. Configure Database & Environment Variables (Supabase / MongoDB / Local Demo)
Copy `.env.example` to `server/.env`:
```bash
cp .env.example server/.env
```
- **Supabase Mode (Recommended Cloud DB + Storage)**:
  1. Create a Supabase project at [supabase.com](https://supabase.com).
  2. Open **SQL Editor** in your Supabase Dashboard and execute `server/supabase/schema.sql` (creates `users`, `complaints`, RLS policies, `public_complaints` view, and the `complaint-images` Storage bucket).
  3. Set `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` in `server/.env`.
  4. On server startup, JanSeva 360 automatically connects to Supabase PostgreSQL, enables Supabase Storage for uploaded photos, and seeds the initial demo accounts and 12 sample complaints if tables are empty.
- **MongoDB Mode**: Set `MONGO_URI=mongodb://127.0.0.1:27017/janseva360` in `server/.env` (used if Supabase is not configured).
- **Zero-Config Local Persistence Mode**: If neither Supabase nor MongoDB is configured, the backend automatically persists all data in `server/data/db.json` with realistic sample complaints pre-seeded.

### 3. Run Development Servers
Run both the backend API (`http://localhost:5000`) and Vite frontend (`http://localhost:5173`) together:
```bash
npm run dev
```
Or run them in separate terminals:
```bash
npm run dev:server
npm run dev:client
```

### 4. Production Build & Tests
```bash
npm run build
npm start
```
When built, `server/src/app.js` automatically serves `client/dist` alongside `/api` and `/uploads`.

Run the automated end-to-end API test suite:
```bash
npm test
```

---

## Demo Login Credentials (Hackathon Presentation)

| Role | Email | Password |
| :--- | :--- | :--- |
| **Citizen** | `aarav@janseva.demo` | `Citizen@123` |
| **Citizen 2** | `priya@janseva.demo` | `Citizen@123` |
| **Municipal Admin** | `admin@janseva.gov.in` | `Admin@360` |

### Sample Tracking IDs
- `JS360-2026-4812` (In Progress — Roads & Highways Department)
- `JS360-2026-3904` (Resolved — Sanitation & Waste Management)
- `JS360-2026-5120` (Assigned — Water Supply Board)
- `JS360-2026-7218` (Resolved — Streetlight & Electrical Wing)

---

## Smart AI Transparency Note
The built-in **Smart Civic AI Engine** (`server/src/utils/smartAi.js`) uses deterministic keyword scoring, hazard-cue priority heuristics, department mapping, and Haversine + Jaccard duplicate detection. It operates locally without requiring paid external LLM keys and clearly labels itself as a rule-based engine.
