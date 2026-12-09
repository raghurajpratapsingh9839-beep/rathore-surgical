# RATHORE SURGICAL — Backend & Full-Stack Architecture

## 1. Phase 1 Project Audit Summary

### Existing Frontend Stack & Structure
- **Framework**: React `18.3.1` + TypeScript `5.7.2` + Vite `6.0.5` + Tailwind CSS `4.0.0`
- **3D Visualization**: `three` `0.170.0`, `@react-three/fiber` `8.17.10`, `@react-three/drei` `9.117.3`
- **UI & Icons**: `lucide-react` `0.468.0`, custom Luxury Black + Metallic Silver + Gold styling in `src/index.css`
- **Catalogue Source of Truth (`src/data/catalogue.ts`)**:
  - `COMPANY_INFO`: Rathore Surgical, Attn: Kalpnath Singh, Gala No. 4, Narayan Industry, Building No. 2, Near Blue Bell Industrial, Chinchpada, Vasai (East), Maharashtra - 401208, Mobile `9272607119`.
  - `PRIMARY_PRODUCTS`: 10 coded laparoscopic instruments (`RS-01` through `RS-10`) extracted from Pages 02–06 of `Rathore_Surgical_Full_Catalogue.pdf`, with authentic extracted PNG images under `public/assets/catalogue/` and `modelUrl: null` ready for future `.glb`/`.gltf` files.
  - `SCISSORS_AND_GRASPERS`: 32 surgical tip configurations extracted from Page 07 (`public/assets/inserts/sg-*.png`).
  - `THREE_MM_INSERTS`: 3 specialized `3 mm` inserts (`Mixer 90 deg`, `Oval Bowl`, `Curved Scissor`) extracted from Page 08 (`public/assets/inserts/3mm-*.png`).
- **Existing Enquiry Flow (`src/App.tsx`, `src/components/layout/EnquiryDrawer.tsx`, `src/components/sections/ContactSection.tsx`, `src/utils/whatsapp.ts`)**:
  - Multi-item enquiry state (`EnquiryLineItem[]`) managed in `App.tsx`, editable in both `EnquiryDrawer` and `ContactSection`.
  - Currently constructs a `https://wa.me/919272607119?text=...` URL and offers clipboard copy, without server persistence or admin tracking.

### Required Frontend Integration Changes (Non-Breaking)
1. **Live Catalogue Sync (`src/hooks/useCatalogueData.ts`)**: Fetch products and categories from `GET /api/products` and gracefully merge/fallback to the static verified PDF catalogue (`src/data/catalogue.ts`) when the backend or Supabase is not yet configured—guaranteeing the 3D showcase never breaks.
2. **Backend Enquiry & Contact Submission (`src/lib/api.ts`, `ContactSection.tsx`, `EnquiryDrawer.tsx`)**:
   - Add required Customer Phone / Email fields, optional Organization & City, honeypot anti-spam field, loading/success/error states, and `"Submit Enquiry & Save"` + `"Send via WhatsApp"` dual workflow.
   - Add a dedicated Contact Message submission form tab/panel alongside the multi-item Enquiry Builder.
3. **Admin Dashboard (`/admin`, `src/pages/AdminPage.tsx`, `src/components/admin/*`)**:
   - Client-side route handling for `/admin` inside `App.tsx` (matching the Luxury Black + Metallic Silver + Gold theme) with zero disruption to the main `/` 3D site and `#section` anchors.
   - Secure cookie/JWT session login, Overview KPIs, Enquiry management (search, status filter, detail drawer, status updates, notes), Contact Message management, Product & Image management (Add/Edit/Delete + image upload/path preview), and Activity Log viewer.

---

## 2. Backend Architecture (Node.js + Express + TypeScript + Supabase)

```text
server/
├── package.json
├── tsconfig.json
├── vitest.config.ts
└── src/
    ├── index.ts                     # Server bootstrap & graceful shutdown
    ├── app.ts                       # Express app wiring (Helmet, CORS, Cookies, Rate Limiters, Routes, Error Handler)
    ├── config/
    │   └── env.ts                   # Zod-validated environment configuration (strict separation of secrets)
    ├── db/
    │   ├── supabaseClient.ts        # Lazy/safe Supabase service-role client (server-only)
    │   ├── repository.ts            # DatabaseRepository interface & domain types
    │   └── supabaseRepository.ts    # Production PostgreSQL repository using @supabase/supabase-js
    ├── middleware/
    │   ├── auth.ts                  # JWT verification (HttpOnly cookie or Bearer header) & role check
    │   ├── validate.ts              # Zod request validation middleware (body, query, params)
    │   ├── rateLimit.ts             # Tiered express-rate-limit policies (auth, public forms, general)
    │   └── errorHandler.ts          # AppError class & safe JSON error serialization
    ├── validators/
    │   └── schemas.ts               # All Zod schemas (auth, products, enquiries, contacts, uploads)
    ├── services/
    │   ├── authService.ts           # Password verification (bcryptjs), JWT signing, login audit logs
    │   ├── productService.ts        # Public & Admin product CRUD, image path/URL handling, audit logs
    │   ├── enquiryService.ts        # Multi-item enquiry validation, spam/dedup check, status lifecycle
    │   └── contactService.ts        # Contact message validation, spam/dedup check, status lifecycle
    ├── controllers/
    │   ├── healthController.ts
    │   ├── authController.ts
    │   ├── productController.ts
    │   ├── enquiryController.ts
    │   └── contactController.ts
    ├── routes/
    │   ├── index.ts
    │   ├── healthRoutes.ts
    │   ├── authRoutes.ts
    │   ├── productRoutes.ts
    │   ├── enquiryRoutes.ts
    │   ├── contactRoutes.ts
    │   └── adminRoutes.ts
    ├── utils/
    │   ├── crypto.ts                # Hashing helpers (IP hash, dedup hash, reference codes)
    │   └── catalogueSeedData.ts     # Exact RS-01..RS-10 + Page 7/8 seed mirror for CLI seeding
    └── scripts/
        └── seedDatabase.ts          # Idempotent CLI seed for categories, catalogue products & initial admin
```

### Security & Trust Boundaries
1. **Server-Side Only Secrets**: `SUPABASE_SERVICE_ROLE_KEY` and `JWT_SECRET` live strictly inside `server/src/config/env.ts` (`.env`, gitignored) and are never exposed to Vite (`VITE_*`) or frontend HTTP responses.
2. **Row-Level Security (RLS)**: Enabled across all 7 PostgreSQL tables (`admin_users`, `product_categories`, `products`, `customer_enquiries`, `enquiry_items`, `contact_messages`, `activity_logs`). Only active catalogue products/categories are readable via public policies; all sensitive customer enquiries, messages, logs, and admin records are isolated behind backend API authentication.
3. **Spam & Duplicate Prevention**: Public enquiry & contact endpoints enforce `express-rate-limit`, Zod length/format validation, hidden honeypot check (`website`), and a 5-minute SHA-256 `dedup_hash` guard against accidental or automated duplicate posts.
4. **Honest Database Readiness**: When Supabase credentials are omitted from `.env`, `/api/health` explicitly reports `database.configured: false, connected: false`, and database-dependent routes return `503 Service Unavailable` with actionable setup guidance instead of fabricating data.
