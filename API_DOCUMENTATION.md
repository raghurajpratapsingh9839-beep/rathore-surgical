# RATHORE SURGICAL — REST API Documentation

Base URL (via Vite dev proxy): `http://localhost:5173/api`  
Direct Express Server: `http://localhost:4000/api`

All responses return JSON with `{ success: boolean, ... }`. Errors use a standardized envelope:
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Human-readable error description"
  }
}
```

---

## 1. Public Endpoints

### `GET /api/health`
Reports server status and live Supabase PostgreSQL connectivity.
- **200 OK**:
  ```json
  {
    "success": true,
    "status": "ok",
    "timestamp": "2026-12-01T00:00:00.000Z",
    "database": {
      "provider": "supabase",
      "configured": true,
      "connected": true,
      "latencyMs": 28,
      "message": "Connected to Supabase PostgreSQL."
    },
    "authConfigured": true
  }
  ```

### `GET /api/categories`
Lists all product categories ordered by `display_order`.

### `GET /api/products`
Lists active catalogue products.
- **Query Params**:
  - `type`: `all | primary | three_mm_insert | scissors_graspers_tip` (default `all`)
  - `search`: optional substring filter on name, code, or size

### `GET /api/products/:id`
Returns a single product by UUID (`404 PRODUCT_NOT_FOUND` if missing).

### `POST /api/enquiries`
Submits a multi-item customer enquiry (`20/15min` IP rate limit + honeypot `website` + 5-min duplicate hash guard).
- **Body**:
  ```json
  {
    "customerName": "Dr. Ramesh Kulkarni",
    "phone": "9820112233",
    "email": "dr@clinic.example",
    "organization": "Apex Laparoscopy Clinic",
    "city": "Pune",
    "message": "Need quote for 5 mm range.",
    "source": "website_form",
    "items": [
      {
        "productCode": "RS-01",
        "productName": "KAL STORZ GRASPAR",
        "specification": "Size: 5 mm, Length: 360 mm",
        "quantity": 2
      }
    ]
  }
  ```
- **201 Created**: `{ "success": true, "enquiry": { "id", "referenceCode", "status": "new", "totalItems": 1, "totalQuantity": 2, "createdAt" } }`
- **409 Conflict**: `DUPLICATE_ENQUIRY` if identical phone + items + message submitted within 5 minutes.

### `POST /api/contact`
Submits a general contact message (`20/15min` rate limit + honeypot + duplicate guard).
- **Body**: `{ "name", "phone", "email?", "organization?", "subject?", "message" }`
- **201 Created**: `{ "success": true, "contact": { "id", "referenceCode", "status": "new", "createdAt" } }`

---

## 2. Authentication Endpoints

### `POST /api/auth/login`
Authenticates an admin user (`12/15min` rate limit). Sets an `HttpOnly`, `SameSite=Lax` JWT cookie (`rs_admin_token`) and returns `{ success: true, token, admin }`.

### `POST /api/auth/logout`
Clears the session cookie.

### `GET /api/auth/me` *(Protected)*
Validates the current session cookie or `Authorization: Bearer <token>` header and returns `{ success: true, admin }`.

---

## 3. Protected Admin Endpoints
All routes below require valid Admin JWT authentication (`401 UNAUTHORIZED` otherwise).

### `GET /api/admin/dashboard`
Returns KPI counts (`totalEnquiries`, `newEnquiries`, `pendingEnquiries`, `resolvedEnquiries`, `totalProducts`, `activeProducts`, `totalContacts`, `newContacts`), recent enquiries, and recent activity logs.

### Enquiries Management
- `GET /api/admin/enquiries?status=all&search=&limit=50&offset=0`
- `GET /api/admin/enquiries/:id`
- `PATCH /api/admin/enquiries/:id/status` — Body: `{ "status": "new|pending|contacted|quoted|closed|spam", "adminNotes": "..." }`

### Product & Image Management
- `GET /api/admin/products?type=all&includeInactive=true&search=`
- `POST /api/admin/products` — Create a new product
- `PATCH /api/admin/products/:id` — Partial update (specs, imageUrl, modelUrl, active toggle)
- `DELETE /api/admin/products/:id` — Permanently delete product
- `POST /api/admin/products/upload-image` — `multipart/form-data` with field `image` (PNG/JPEG/WebP, max 5 MB) uploaded to Supabase Storage

### Contact Messages Management
- `GET /api/admin/contacts?status=all&search=&limit=50&offset=0`
- `PATCH /api/admin/contacts/:id/status` — Body: `{ "status": "new|read|replied|archived", "adminNotes": "..." }`

### Security & Operational Audit Trail
- `GET /api/admin/activity?limit=50`
