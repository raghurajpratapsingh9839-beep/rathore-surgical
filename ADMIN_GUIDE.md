# RATHORE SURGICAL — Admin Operations Guide

## 1. Accessing the Admin Dashboard
- Open **`http://localhost:5173/admin`** in your browser (or click **Admin Portal** in the website footer).
- Sign in with the admin email and password configured during `npm run seed:db`.
- If Supabase credentials have not yet been added to `.env`, the login screen displays a setup banner indicating the database is not connected.

## 2. Dashboard Tabs & Workflows

### Overview
- Displays live counts for **Total Enquiries**, **New Enquiries**, **Pending Enquiries**, **Active Products**, and **New Messages**.
- Shows the 5 most recent customer enquiries and the latest 12 security/activity audit events.

### Enquiries
- **Search & Filter**: Filter by status (`NEW`, `PENDING`, `CONTACTED`, `QUOTED`, `CLOSED`, `SPAM`) or search by customer name, phone number, organization, or reference code (`ENQ-...`).
- **Inspect & Update**: Click any enquiry to view customer contact details, hospital/organization, itemized instruments (`code`, `name`, `specification`, `quantity`), update its status, and record internal follow-up notes.

### Products & Images
- Manage all primary instruments (`RS-01`–`RS-10`), `3 mm Inserts`, and `Scissors & Graspers` tips.
- **Add / Edit Product**: Click **Add Product** or **Edit** on any product card to update codes, names, dimensions (`Size`, `Length`), category, active visibility, or attach a future `.glb`/`.gltf` `modelUrl`.
- **Product Image Management**: Upload a PNG/JPEG/WebP photograph (up to 5 MB) directly to Supabase Storage, or choose any extracted catalogue image under `/assets/catalogue/`.
- **Delete Product**: Permanently removes an item after confirmation. Changes sync automatically to the public 3D website.

### Contact Messages
- View general contact enquiries submitted via the Contact Message tab, search by sender/subject, and update status (`NEW`, `READ`, `REPLIED`, `ARCHIVED`) along with internal notes.

### Activity Logs
- Chronological security and operational audit log tracking admin logins, failed login attempts, product CRUD actions, image uploads, and enquiry/contact status changes.
