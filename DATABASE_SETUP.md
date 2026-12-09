# RATHORE SURGICAL — Supabase PostgreSQL Setup Guide

## 1. Prerequisites
1. A [Supabase](https://supabase.com) project (PostgreSQL 15+).
2. Node.js 20+ installed locally.
3. Project dependencies installed at both root and `server/`:
   ```bash
   npm install
   cd server && npm install
   ```

## 2. Database Schema & Migrations
Run the three SQL migration files in order inside the **Supabase Dashboard -> SQL Editor**:

1. **`supabase/migrations/001_initial_schema.sql`**
   Creates all 7 relational tables, primary keys, foreign keys, check constraints, indexes, and automatic `updated_at` triggers:
   - `admin_users`
   - `product_categories`
   - `products`
   - `customer_enquiries`
   - `enquiry_items`
   - `contact_messages`
   - `activity_logs`

2. **`supabase/migrations/002_rls_policies.sql`**
   - Enables Row-Level Security (RLS) on all 7 tables.
   - Allows `anon` read-only access to `product_categories` and active `products`.
   - Revokes direct table access to `admin_users`, `customer_enquiries`, `enquiry_items`, `contact_messages`, and `activity_logs`.
   - Creates the `product-images` public storage bucket for admin-uploaded product photos.

3. **`supabase/migrations/003_seed_catalogue.sql`**
   - Seeds the 6 catalogue categories.
   - Seeds all 10 primary instruments (`RS-01` through `RS-10`), 3 dedicated `3 mm Inserts` (Page 08), and all 32 `Scissors & Graspers` tip items (Page 07) directly from `Rathore_Surgical_Full_Catalogue.pdf`.

## 3. Environment Configuration (`.env`)
Copy `.env.example` to `.env` in the project root and populate:

```env
PORT=4000
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173
SERVE_FRONTEND=false

SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
SUPABASE_SERVICE_ROLE_KEY=YOUR_SUPABASE_SERVICE_ROLE_KEY
SUPABASE_STORAGE_BUCKET=product-images

JWT_SECRET=GENERATE_A_LONG_RANDOM_64_CHAR_STRING
JWT_EXPIRES_IN=8h
COOKIE_NAME=rs_admin_token

ADMIN_EMAIL=admin@rathoresurgical.local
ADMIN_FULL_NAME=Kalpnath Singh
ADMIN_PASSWORD=CHOOSE_A_STRONG_PASSWORD
```

> **Security Warning:** Never prefix `SUPABASE_SERVICE_ROLE_KEY` or `JWT_SECRET` with `VITE_`, and never commit `.env` to version control.

## 4. Seed Admin User & Catalogue via CLI
After configuring `.env` and applying SQL migrations `001` and `002`, run:
```bash
npm run seed:db
```
This idempotently upserts categories, all 45 catalogue products (`RS-01`–`RS-10`, Page 07 tips, Page 08 `3 mm Inserts`), and hashes `ADMIN_PASSWORD` using `bcryptjs` (cost factor 12) into `admin_users`.

## 5. Run Full-Stack Locally
Start the Express API (port `4000`) and Vite React frontend (port `5173`):
```bash
# Terminal 1 — Backend API
npm run dev:api

# Terminal 2 — 3D Frontend + Admin Dashboard (/admin)
npm run dev
```
Vite proxies `/api/*` requests to `http://localhost:4000` automatically (`vite.config.ts`).

Verify health at `http://localhost:5173/api/health`. When configured properly, `"database.connected"` returns `true`.
