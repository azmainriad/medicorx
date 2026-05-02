# MedicoRx — NOOR PHARMA Pharmacy Management System

> A full-stack e-commerce pharmacy platform built with **Next.js 14**, **MongoDB** (Mongoose), and **Tailwind CSS**. Supports a customer-facing storefront, a complete admin management suite, and a FIFO-based inventory system.

---

## Table of Contents

1. [Tech Stack](#tech-stack)
2. [File Structure](#file-structure)
3. [Database Entities & Attributes](#database-entities--attributes)
4. [Entity Relationships](#entity-relationships)
5. [Functional Architecture](#functional-architecture)
6. [Module Overview](#module-overview)
7. [API Reference](#api-reference)
8. [WAE Model](#wae-model)
9. [Setup & Running](#setup--running)

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 14 (App Router) |
| Language | JavaScript (JSX) |
| Database | MongoDB via Mongoose 9 |
| Styling | Tailwind CSS 3 |
| Charts | Recharts 3 |
| Auth | Custom HTTP-only cookie sessions |
| State | React Context API (Auth + Cart) |
| Deployment | Vercel / Node.js server |

---

## File Structure

```
medicorx/
├── app/
│   ├── layout.js                    # Root layout — wraps AuthProvider, CartProvider, ToastProvider
│   ├── globals.css
│   ├── loading.jsx
│   ├── not-found.jsx
│   │
│   ├── (auth)/                      # Route group — centered card layout, no navbar
│   │   ├── layout.jsx
│   │   ├── login/page.jsx           # Login form with auth-guard redirect
│   │   └── register/page.jsx        # Registration form with auth-guard redirect
│   │
│   ├── (customer)/                  # Route group — CustomerNavbar layout
│   │   ├── layout.jsx
│   │   ├── page.jsx                 # Home page: hero, categories, featured medicines
│   │   ├── shop/
│   │   │   ├── page.jsx             # Browse medicines with filters/search sidebar
│   │   │   └── [id]/page.jsx        # Medicine detail page
│   │   ├── cart/page.jsx            # Cart review with live totals
│   │   ├── checkout/
│   │   │   ├── page.jsx             # Checkout wrapper (Suspense)
│   │   │   ├── CheckoutClient.jsx   # Checkout form + order placement
│   │   │   └── success/page.jsx     # Post-checkout success redirect
│   │   ├── order-success/page.jsx   # Order confirmation page
│   │   ├── orders/
│   │   │   ├── page.jsx             # My orders list
│   │   │   ├── [id]/page.jsx        # Order detail with timeline
│   │   │   └── [id]/invoice/page.jsx# Printable NOOR PHARMA invoice
│   │   └── notifications/page.jsx   # Customer notifications
│   │
│   ├── (admin)/                     # Route group — AdminSidebar layout, server-side auth guard
│   │   ├── layout.jsx               # Checks session role === "Admin", redirects otherwise
│   │   ├── dashboard/page.jsx       # Stats cards + Recharts (Line, Bar, Pie)
│   │   ├── medicines/
│   │   │   ├── page.jsx             # Medicine catalog table with status badges
│   │   │   ├── add/page.jsx         # Add medicine form
│   │   │   └── [id]/edit/page.jsx   # Edit medicine form
│   │   ├── admin-orders/
│   │   │   ├── page.jsx             # Orders list with status filter tabs
│   │   │   └── [id]/page.jsx        # Order detail: status update, payment toggle
│   │   ├── inventory/page.jsx       # Full inventory table with stock editing
│   │   └── reports/page.jsx         # Sales reports with date range + charts
│   │
│   └── api/                         # Next.js Route Handlers (server-side only)
│       ├── auth/
│       │   ├── login/route.js       # POST — validates credentials, sets session cookie
│       │   ├── logout/route.js      # POST — clears session cookie
│       │   ├── me/route.js          # GET  — returns current user from session
│       │   └── register/route.js    # POST — creates customer account
│       ├── categories/route.js      # GET  — all medicine categories
│       ├── shop/
│       │   ├── medicines/route.js   # GET  — public medicine list with aggregation
│       │   └── medicines/[id]/route.js # GET — single medicine detail
│       ├── orders/
│       │   ├── route.js             # GET (my orders) | POST (place order + FIFO inventory)
│       │   ├── [id]/route.js        # GET single order detail
│       │   └── [id]/cancel/route.js # PATCH — customer cancels order
│       ├── notifications/
│       │   ├── route.js             # GET customer notifications
│       │   ├── [id]/read/route.js   # PATCH mark one read
│       │   └── read-all/route.js    # PATCH mark all read
│       └── admin/
│           ├── dashboard/route.js         # GET — stats + alerts + recent orders
│           ├── medicines/route.js         # GET (list) | POST (create medicine+inventory)
│           ├── medicines/[id]/route.js    # PUT (update) | DELETE (soft-delete)
│           ├── orders/route.js            # GET — all orders (paginated, filterable)
│           ├── orders/[id]/route.js       # GET — order detail with items
│           ├── orders/[id]/status/route.js# PATCH — forward-only status update
│           ├── orders/[id]/payment/route.js# PATCH — toggle payment status
│           └── reports/
│               ├── sales/route.js         # GET — daily sales, revenue, top medicines
│               ├── inventory/route.js     # GET — full inventory report
│               └── top-medicines/route.js # GET — top selling medicines
│
├── components/
│   ├── AdminSidebar.jsx     # Fixed sidebar with nav links for admin pages
│   ├── CustomerNavbar.jsx   # Sticky navbar with cart badge, user dropdown
│   ├── MedicineForm.jsx     # Shared reusable form for add/edit medicine
│   ├── LogoutButton.jsx     # Client component that calls /api/auth/logout
│   └── Toast.jsx            # Toast notification system (Context + provider)
│
├── context/
│   ├── AuthContext.jsx      # Global auth state — fetches /api/auth/me on load
│   └── CartContext.jsx      # Cart state with localStorage persistence
│
├── lib/
│   ├── db.js                # MongoDB connection singleton (connectDB)
│   ├── session.js           # Server-side session read/write (HTTP-only cookie, HMAC)
│   └── useAuth.js           # Client-side auth hook alias
│
├── models/
│   ├── User.js              # Mongoose User model
│   ├── Medicine.js          # Mongoose Medicine model
│   ├── Category.js          # Mongoose Category model
│   ├── Inventory.js         # Mongoose Inventory (batch) model
│   ├── Order.js             # Mongoose Order model
│   ├── OrderItem.js         # Mongoose OrderItem model
│   ├── Transaction.js       # Mongoose Transaction model
│   ├── Notification.js      # Mongoose Notification model
│   └── Pharmacy.js          # Mongoose Pharmacy model (single record)
│
├── scripts/
│   ├── seedAdmin.js         # Seeds default admin user
│   └── seedMedicines.js     # Seeds sample medicines, categories, inventory
│
├── .env.local               # MONGODB_URI, SESSION_SECRET
├── next.config.mjs
├── tailwind.config.js
└── package.json
```

---

## Database Entities & Attributes

### `users`
| Field | Type | Notes |
|-------|------|-------|
| `_id` | ObjectId | Primary key |
| `name` | String | Full name |
| `email` | String | Unique, indexed |
| `phone` | String | |
| `address` | String | |
| `password` | String | Bcrypt hashed |
| `role` | String | `"Admin"` \| `"Customer"` |
| `pharmacyId` | ObjectId | Ref → pharmacies |
| `createdAt` | Date | Auto |

### `medicines`
| Field | Type | Notes |
|-------|------|-------|
| `_id` | ObjectId | |
| `name` | String | Trade name |
| `genericName` | String | |
| `categoryId` | ObjectId | Ref → categories |
| `pharmacyId` | ObjectId | Ref → pharmacies |
| `description` | String | |
| `manufacturer` | String | |
| `dosageForm` | String | Tablet/Syrup/etc |
| `strength` | String | e.g. 500mg |
| `requiresPrescription` | Boolean | |
| `active` | Boolean | Soft-delete flag |
| `createdAt` / `updatedAt` | Date | |

### `categories`
| Field | Type | Notes |
|-------|------|-------|
| `_id` | ObjectId | |
| `categoryName` | String | e.g. Analgesic |
| `pharmacyId` | ObjectId | Ref → pharmacies |

### `inventories`
| Field | Type | Notes |
|-------|------|-------|
| `_id` | ObjectId | |
| `medicineId` | ObjectId | Ref → medicines |
| `pharmacyId` | ObjectId | |
| `batchNo` | String | Batch identifier |
| `quantity` | Number | Current stock |
| `purchasePrice` | Number | Cost price |
| `sellingPrice` | Number | Retail price |
| `expiryDate` | Date | |
| `createdAt` | Date | Used for FIFO ordering |

### `orders`
| Field | Type | Notes |
|-------|------|-------|
| `_id` | ObjectId | |
| `userId` | ObjectId | Ref → users |
| `pharmacyId` | ObjectId | |
| `customerName` | String | Snapshot at order time |
| `customerPhone` | String | |
| `customerAddress` | String | |
| `specialInstructions` | String | |
| `status` | String | Pending → Accepted → Packed → Delivered \| Cancelled |
| `totalAmount` | Number | |
| `orderDate` | Date | |

### `orderitems`
| Field | Type | Notes |
|-------|------|-------|
| `_id` | ObjectId | |
| `orderId` | ObjectId | Ref → orders |
| `medicineId` | ObjectId | Ref → medicines |
| `quantity` | Number | |
| `price` | Number | Unit price snapshot |
| `subtotal` | Number | qty × price |

### `transactions`
| Field | Type | Notes |
|-------|------|-------|
| `_id` | ObjectId | |
| `orderId` | ObjectId | Ref → orders |
| `userId` | ObjectId | |
| `paymentMethod` | String | `"Cash on Delivery"` |
| `paymentStatus` | String | `"Pending"` \| `"Paid"` |
| `amount` | Number | |

### `notifications`
| Field | Type | Notes |
|-------|------|-------|
| `_id` | ObjectId | |
| `userId` | ObjectId | Ref → users |
| `orderId` | ObjectId | Ref → orders |
| `message` | String | |
| `read` | Boolean | |
| `createdAt` | Date | |

### `pharmacies`
| Field | Type | Notes |
|-------|------|-------|
| `_id` | ObjectId | |
| `name` | String | e.g. "Noor Pharma" |
| `address` | String | |
| `phone` | String | |

---

## Entity Relationships

```
Pharmacy ──< Category           (one pharmacy has many categories)
Pharmacy ──< Medicine           (one pharmacy has many medicines)
Pharmacy ──< User               (one pharmacy has many users)
Category ──< Medicine           (one category has many medicines)
Medicine ──< Inventory          (one medicine has many batch records)
User     ──< Order              (one user places many orders)
Order    ──< OrderItem          (one order has many line items)
OrderItem >── Medicine          (each line item refs one medicine)
Order    ──1 Transaction        (one order has one transaction record)
Order    ──< Notification       (one order can trigger many notifications)
User     ──< Notification       (one user receives many notifications)
```

---

## Functional Architecture

```
Browser (React Client)
│
├── AuthContext    ← polls /api/auth/me on mount
├── CartContext    ← localStorage persistence, add/remove/qty
└── ToastContext   ← global notification toasts
│
│   HTTP (fetch)
▼
Next.js App Router (Server)
│
├── Route Groups
│   ├── (auth)      → No auth guard, redirects away if already logged in
│   ├── (customer)  → Public, CustomerNavbar injected
│   └── (admin)     → Server-side session check in layout.jsx → redirects if not Admin
│
├── API Routes (/app/api/...)
│   ├── Auth: login sets signed HMAC cookie, logout clears it, me reads it
│   ├── Shop: public medicine browsing via MongoDB aggregation pipelines
│   ├── Orders: FIFO inventory deduction on checkout (atomic $inc)
│   └── Admin: protected routes verify session role before all operations
│
└── MongoDB (Mongoose)
    └── Single connection singleton in lib/db.js
```

---

## Module Overview

### 1. Authentication Module
- **Login** (`/login`): Email + password form. On success, server sets a signed HTTP-only cookie containing `{userId, name, role}`. Client `AuthContext` updates state.
- **Register** (`/register`): Creates a `Customer` role user. Auto-logs in after registration.
- **Session** (`lib/session.js`): HMAC-SHA256 signed JSON cookie. No third-party auth library.
- **Guard**: Admin layout uses server `getSession()` and server-redirects unauthorized users. Login/register pages use client-side `useEffect` to redirect already-logged-in users.

### 2. E-Commerce Storefront (Customer)
- **Home** (`/`): Hero section, category grid (from DB), featured 8 in-stock medicines, "How It Works" steps.
- **Shop** (`/shop`): Left sidebar filters (search, category radio, price range, in-stock toggle) with 300ms debounce. Grid of `MedicineCard` components with quantity selector and "Add to Cart" button.
- **Medicine Detail** (`/shop/[id]`): Full medicine info, stock count, add-to-cart with quantity.
- **Cart** (`/cart`): Live subtotal updates, quantity adjustment, remove items. Grand total with "Proceed to Checkout".
- **Checkout** (`/checkout`): Pre-fills customer name/phone/address from profile. Special instructions field. "Place Order" calls `POST /api/orders` which deducts inventory FIFO and creates Order + OrderItems + Transaction atomically.
- **Orders** (`/orders`): List of customer's own orders. Click to view detail with status timeline.
- **Invoice** (`/orders/[id]/invoice`): Print-ready A4 layout branded **NOOR PHARMA**. Auto-triggers `window.print()`.
- **Notifications** (`/notifications`): In-app messages when order status changes.

### 3. Cart System
- Stored in `CartContext` (React Context + `localStorage` key `medicorx_cart`).
- Actions: `addItem`, `removeItem`, `updateQuantity`, `clearCart`.
- Computed: `itemCount`, `grandTotal`.
- Stock guard: cannot add more than available `maxStock`.

### 4. Admin Management Suite
- **Dashboard** (`/dashboard`): 4 stat cards (today's orders, today's revenue, month revenue, pending count). Recharts: Line chart (revenue trend), Bar chart (daily orders), Horizontal Bar (top medicines by units sold), Pie chart (sales distribution). Low Stock + Near Expiry alerts with direct edit links.
- **Medicine Catalog** (`/medicines`): Paginated table (20/page). Columns: Name, Generic, Category, Stock, Price, Expiry, Status, Actions. Status badges: In Stock (green), Low Stock <20 (yellow), Expired (red). Soft-delete (sets `active: false`).
- **Add/Edit Medicine** (`/medicines/add`, `/medicines/[id]/edit`): Shared `MedicineForm` component. Creates both `Medicine` and `Inventory` records in one POST. Edit updates existing records.
- **Order Management** (`/admin-orders`): Filter tabs (All/Pending/Accepted/Packed/Delivered/Cancelled). Paginated table. Click row or "Manage" → detail page.
- **Order Detail** (`/admin-orders/[id]`): Customer info card, order items table, status timeline. Forward-only status dropdown (cannot regress). "Mark as Paid" button. Auto-creates `Notification` for customer on status change.
- **Reports** (`/reports`): Date-range picker. Summary cards (total orders, revenue, avg order value). Recharts Line chart (revenue trend) + Bar chart (daily orders). Top 10 medicines table. Full inventory table with expiry warnings.
- **Inventory** (`/inventory`): Sortable table of all inventory batches. Inline stock and price editing.

### 5. Inventory System
- Each medicine can have **multiple batch records** in `inventories` collection.
- **FIFO deduction**: On checkout, batches are sorted by `createdAt` ascending. Quantity is deducted from the oldest batch first. If a batch is exhausted, the remainder is taken from the next batch. Uses MongoDB `$inc` with atomic updates.
- **Stock aggregation**: For display purposes, all batch quantities for a medicine are summed using `$lookup` + `$group` in aggregation pipelines.

### 6. Reports & Analytics
- Sales data aggregated from `orders` and `orderitems` collections using MongoDB `$group`, `$lookup`, `$unwind` pipeline stages.
- Date-range filtering using `$gte`/`$lte` on `orderDate`.
- Top medicines: group `orderitems` by `medicineId`, sum `quantity` and `subtotal`.
- All charts rendered client-side using **Recharts** `ResponsiveContainer` for responsive layout.

---

## API Reference

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | Login, sets session cookie |
| POST | `/api/auth/logout` | Clears session cookie |
| GET | `/api/auth/me` | Returns current user |
| POST | `/api/auth/register` | Register new customer |

### Public / Customer
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/categories` | All categories |
| GET | `/api/shop/medicines` | Medicines list (search, filter, price) |
| GET | `/api/shop/medicines/[id]` | Single medicine detail |
| GET | `/api/orders` | Customer's own orders |
| POST | `/api/orders` | Place new order (FIFO inventory) |
| GET | `/api/orders/[id]` | Order detail |
| PATCH | `/api/orders/[id]/cancel` | Cancel order (customer) |
| GET | `/api/notifications` | Customer notifications |
| PATCH | `/api/notifications/[id]/read` | Mark one read |
| PATCH | `/api/notifications/read-all` | Mark all read |

### Admin (requires Admin session)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/dashboard` | Stats, alerts, recent orders |
| GET | `/api/admin/medicines` | Paginated medicine catalog |
| POST | `/api/admin/medicines` | Create medicine + inventory |
| PUT | `/api/admin/medicines/[id]` | Update medicine |
| DELETE | `/api/admin/medicines/[id]` | Soft-delete medicine |
| GET | `/api/admin/orders` | All orders (paginated, filterable) |
| GET | `/api/admin/orders/[id]` | Order detail |
| PATCH | `/api/admin/orders/[id]/status` | Update order status |
| PATCH | `/api/admin/orders/[id]/payment` | Toggle payment status |
| GET | `/api/admin/reports/sales` | Sales report (date range) |
| GET | `/api/admin/reports/inventory` | Inventory report |
| GET | `/api/admin/reports/top-medicines` | Top selling medicines |

---

## WAE Model

The **Web Application Extension (WAE)** model describes MedicoRx as a layered, extensible web system.

```
┌─────────────────────────────────────────────────────────┐
│                   PRESENTATION LAYER                     │
│  React Components (Client)  +  Next.js Pages (Server)   │
│                                                         │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │  Customer UI  │  │   Admin UI   │  │   Auth UI    │  │
│  │  (storefront) │  │  (dashboard) │  │  (login/reg) │  │
│  └──────────────┘  └──────────────┘  └──────────────┘  │
└───────────────────────────┬─────────────────────────────┘
                            │ HTTP fetch (JSON)
┌───────────────────────────▼─────────────────────────────┐
│                  APPLICATION LAYER                        │
│              Next.js API Route Handlers                   │
│                                                         │
│  ┌────────────┐ ┌────────────┐ ┌────────────────────┐   │
│  │  Auth APIs  │ │ Shop APIs  │ │    Admin APIs      │   │
│  │  /api/auth/ │ │ /api/shop/ │ │ /api/admin/        │   │
│  └────────────┘ └────────────┘ └────────────────────┘   │
│                                                         │
│  Cross-cutting: Session validation, Role-based access    │
└───────────────────────────┬─────────────────────────────┘
                            │ Mongoose ODM
┌───────────────────────────▼─────────────────────────────┐
│                    DATA LAYER                             │
│                  MongoDB Database                         │
│                                                         │
│  Collections:                                           │
│  users · medicines · categories · inventories           │
│  orders · orderitems · transactions                     │
│  notifications · pharmacies                             │
└─────────────────────────────────────────────────────────┘

EXTENSION POINTS (WAE):
───────────────────────
E1. Authentication     → Swap session cookies for JWT or OAuth2 (NextAuth)
E2. Payment Gateway    → Replace COD with bKash / Stripe / SSLCommerz
E3. Notifications      → Add email/SMS (Nodemailer, Twilio) alongside in-app
E4. Multi-Pharmacy     → pharmacyId on every entity enables SaaS multi-tenancy
E5. Prescription Upload→ Add file field to Order for scanned prescriptions
E6. Mobile App         → All APIs are REST-compatible; connect React Native
E7. Reporting Export   → Add CSV/PDF export layer on top of aggregation APIs
E8. Real-time Updates  → Add Socket.io for live order status push to customers
```

### WAE Interaction Model

| Actor | Entry Point | Actions | Data Flows |
|-------|------------|---------|------------|
| **Customer** | `/` → `/shop` → `/cart` → `/checkout` | Browse, filter, add to cart, place order, view orders, cancel, print invoice | Reads: medicines, categories, orders. Writes: orders, orderitems, transactions |
| **Admin** | `/login` → `/dashboard` | Manage medicines, process orders, view reports, monitor stock | Reads: all collections. Writes: medicines, inventory, orders, notifications |
| **System** | Background (on checkout) | FIFO inventory deduction, transaction creation, notification dispatch | Writes: inventories, transactions, notifications |

---

## Setup & Running

### Prerequisites
- Node.js 18+
- MongoDB (local `localhost:27017` or Atlas)

### Environment Variables

Create `.env.local` in the project root:

```env
MONGODB_URI=mongodb://localhost:27017/medicorx
SESSION_SECRET=your-32-character-random-secret-here
```

### Install & Run

```bash
# Install dependencies
npm install

# Seed admin user
node scripts/seedAdmin.js

# Seed sample medicines (optional)
node scripts/seedMedicines.js

# Start development server
npm run dev
```

App runs at **http://localhost:3000**

### Default Admin Credentials
```
Username: admin
Password: admin123
```

### Production Build

```bash
npm run build
npm start
```

---

## Key Design Decisions

| Decision | Rationale |
|----------|-----------|
| **No NextAuth** | Custom session gives full control over cookie shape and role encoding without external dependencies |
| **Route Groups** | `(admin)`, `(customer)`, `(auth)` allow different layouts without URL impact. Admin routes auto-redirect non-admins at the server layout level |
| **Aggregation Pipelines** | All data-heavy queries use MongoDB `$lookup` + `$group` instead of N+1 Mongoose populate calls |
| **FIFO Inventory** | Sorting batches by `createdAt` ascending ensures oldest stock ships first, reducing expiry waste |
| **Soft Delete** | Medicines are flagged `active: false` rather than removed, preserving historical order data integrity |
| **`active: { $ne: false }`** | Queries use "not-equal-false" instead of "equal-true" so pre-existing seeded documents without the `active` field are included |

---

*MedicoRx — Built with Next.js 14 · MongoDB · Tailwind CSS · Recharts*
