TableTap POS  |  Technical Requirements Document	v1.0  |  February 2026

**TableTap POS**

*Technical Requirements Document*

|**Version**|1\.0|
| :- | :- |

|**Date**|February 2026|
| :- | :- |

|**Based On**|PRD v1.0|
| :- | :- |

|**Stack**|Next.js 14 + Supabase + Tailwind + shadcn/ui|
| :- | :- |

|**Hosting**|Vercel (free tier)|
| :- | :- |

|**Target**|Solo builder, 1-2 hrs/day, 1 week|
| :- | :- |

|**Budget**|$0/month — free tiers only|
| :- | :- |


*Vibe Coding Friendly — AI Tool Optimized (Claude / Cursor / v0.dev / Bolt)*


# **1. Document Overview**
This TRD translates the TableTap POS PRD into exact technical specifications that AI coding tools can implement directly. Every table name, field name, API route, and package name is specified precisely — no ambiguity.

|**Constraint**|**Decision**|**Reason**|
| :- | :- | :- |
|**Platform**|Web (Next.js 14 App Router)|PRD specified web-only, desktop/tablet|
|**Hosting**|Vercel free tier|Zero cost, auto-deploy from GitHub|
|**Backend**|Supabase (existing account)|Auth + DB + Realtime + Storage in one|
|**Budget**|$0/month|Free tiers only — Vercel + Supabase free|
|**Build Time**|7 days @ 1-2 hrs/day|Realistic for intermediate developer|
|**Experience**|Intermediate — Next.js + Supabase|Skip basics, use advanced patterns|


# **2. System Architecture**
TableTap uses a 3-tier architecture with Next.js as the full-stack framework, Supabase as the Backend-as-a-Service, and Vercel as the hosting layer.

## **Architecture Layers**

|**Layer**|**Technology**|**Responsibility**|
| :- | :- | :- |
|**Client (Browser)**|Next.js 14 App Router + React 18|UI rendering, local cart state, real-time subscriptions|
|**Server Layer**|Next.js Server Actions + API Routes|Business logic, DB writes, inventory deduction, auth checks|
|**Database**|Supabase PostgreSQL|All persistent data — orders, menu, inventory, staff|
|**Auth**|Supabase Auth (JWT)|Login, session management, role enforcement|
|**Realtime**|Supabase Realtime (WebSocket)|Live table status, menu availability, low stock alerts|
|**File Storage**|Supabase Storage|Menu item images, business logo|
|**Hosting**|Vercel (free tier)|Auto-deploy from GitHub main branch|

## **Request Flow (simplified)**

|<p>**Browser (React Client)**</p><p>`  `↓  User action (e.g. tap Charge)</p><p>Next.js Server Action  (validates session, checks RLS, runs business logic)</p><p>`  `↓  SQL via Supabase client (server-side, service role)</p><p>Supabase PostgreSQL  (RLS policies as second security layer)</p><p>`  `↓  Response back to Server Action</p><p>`  `↓  Supabase Realtime pushes update to all subscribed clients</p><p>Browser re-renders (table status, stock alerts, order feed)</p>|
| :- |

## **Offline Strategy**
No offline support is implemented. The app requires an internet connection. Rationale: adding offline-first with IndexedDB + sync conflict resolution would add 3-5 days to the build. For 1-2 hrs/day, always-online is the correct tradeoff. Graceful degradation: if the network drops mid-order, the cart is preserved in React state (client memory) and the cashier sees a 'Connection lost — please reconnect' banner. No data is lost unless the browser tab is closed.


# **3. Technology Stack**
Every package below is specified with its exact npm name. AI tools should use these verbatim.

## **Core Framework & Tooling**

|**Component**|**Package / Version**|**Why This Choice**|
| :- | :- | :- |
|**Framework**|next@14.x (App Router)|File-based routing, Server Actions, streaming — best AI tool support|
|**Language**|typescript@5.x|Type safety catches bugs before runtime; AI tools generate better typed code|
|**Styling**|tailwindcss@3.x|Dark mode utility classes, no CSS files to manage|
|**UI Components**|shadcn/ui (copy-paste)|Pre-built accessible components; fully customisable; zero lock-in|
|**Icons**|lucide-react@0.x|MIT license, consistent style, ships with shadcn/ui|
|**Form Handling**|react-hook-form@7.x|Minimal re-renders, easy validation, works with shadcn/ui|
|**Validation**|zod@3.x|Schema validation shared between client and Server Actions|
|**State Management**|React useState + useContext|Cart state is local; no Redux needed for this scope|

## **Backend & Data**

|**Component**|**Package / Version**|**Why This Choice**|
| :- | :- | :- |
|**Supabase Client**|@supabase/supabase-js@2.x|Official client; works in both browser and server (Server Actions)|
|**Supabase SSR**|@supabase/ssr@0.x|Cookie-based auth for Next.js App Router — required for session on server|
|**DB Migrations**|Supabase CLI (supabase)|Local dev, migration files, seed scripts all in one CLI|

## **Charts, PDF & Utilities**

|**Component**|**Package / Version**|**Why This Choice**|
| :- | :- | :- |
|**Charts**|recharts@2.x|React-native charts, best AI tool coverage, composable API|
|**PDF / Print**|react-to-print@2.x|Simplest receipt printing — wraps browser print dialog, no PDF parser needed|
|**Date Handling**|date-fns@3.x|Lightweight, tree-shakeable, no moment.js bloat|
|**Class Utilities**|clsx + tailwind-merge|Required by shadcn/ui for conditional class merging|
|**Env Variables**|@t3-oss/env-nextjs|Type-safe env var validation at build time — catches missing keys early|

## **Dev Tools**

|**Tool**|**Package**|**Purpose**|
| :- | :- | :- |
|**Linting**|eslint + eslint-config-next|Catch errors before runtime|
|**Formatting**|prettier@3.x|Consistent code style for AI-generated code|
|**Git Hooks**|husky + lint-staged|Run lint + type-check before every commit|


# **4. Database Schema**
All tables use PostgreSQL via Supabase. Primary keys are UUIDs (gen\_random\_uuid()). All tables have created\_at (timestamptz, default now()) and updated\_at (timestamptz) unless noted. RLS is enabled on all tables.

## **4.1  profiles**
*Extends Supabase auth.users. One row per user. Created via trigger on auth.users insert.*

|**Field**|**Type**|**Constraints**|**Notes**|
| :- | :- | :- | :- |
|**id**|uuid|PK, FK auth.users|References auth.users(id) ON DELETE CASCADE|
|**full\_name**|text|NOT NULL|Staff display name|
|**role**|text|NOT NULL|'owner' or 'cashier' — enforced by CHECK constraint|
|**is\_active**|boolean|DEFAULT true|Set false to deactivate without deleting|
|**created\_at**|timestamptz|DEFAULT now()||

## **4.2  business\_settings**
*Single-row table (one business per deployment). Use upsert to update.*

|**Field**|**Type**|**Constraints**|**Notes**|
| :- | :- | :- | :- |
|**id**|uuid|PK|Single row — use upsert|
|**business\_name**|text|NOT NULL|Displayed on receipts and header|
|**address**|text|||
|**phone**|text|||
|**logo\_url**|text||Supabase Storage URL|
|**receipt\_footer**|text|max 120 chars|Footer message on printed receipts|
|**tax\_rate\_default**|numeric(5,4)|DEFAULT 0.0825|e.g. 0.0825 = 8.25%. Applied to taxable items|
|**tax\_rate\_reduced**|numeric(5,4)|DEFAULT 0|Reduced rate category|
|**tax\_inclusive**|boolean|DEFAULT false|false = tax added on top of price|
|**total\_tables**|integer|DEFAULT 10|Max tables on the floor plan|

## **4.3  categories**

|**Field**|**Type**|**Constraints**|**Notes**|
| :- | :- | :- | :- |
|**id**|uuid|PK||
|**name**|text|NOT NULL, UNIQUE|e.g. 'Beverages', 'Mains'|
|**sort\_order**|integer|DEFAULT 0|Controls tab order in POS menu grid|
|**created\_at**|timestamptz|DEFAULT now()||

## **4.4  menu\_items**

|**Field**|**Type**|**Constraints**|**Notes**|
| :- | :- | :- | :- |
|**id**|uuid|PK||
|**category\_id**|uuid|FK categories(id)|ON DELETE SET NULL|
|**name**|text|NOT NULL|max 60 chars|
|**description**|text||max 200 chars|
|**base\_price**|numeric(10,2)|NOT NULL|USD, 2 decimal places|
|**tax\_category**|text|NOT NULL|'taxable' | 'reduced' | 'non\_taxable'|
|**image\_url**|text||Supabase Storage public URL|
|**is\_available**|boolean|DEFAULT true|false = greyed out in POS, cannot add to cart|
|**sort\_order**|integer|DEFAULT 0|Position within category|
|**created\_at**|timestamptz|DEFAULT now()||
|**updated\_at**|timestamptz||Updated via trigger|

## **4.5  menu\_item\_variants**

|**Field**|**Type**|**Constraints**|**Notes**|
| :- | :- | :- | :- |
|**id**|uuid|PK||
|**menu\_item\_id**|uuid|FK menu\_items(id)|ON DELETE CASCADE|
|**name**|text|NOT NULL|e.g. 'Small', 'Large'|
|**price\_override**|numeric(10,2)||If NULL, use base\_price from menu\_items|
|**sort\_order**|integer|DEFAULT 0|Display order in variant selector|

## **4.6  tables**

|**Field**|**Type**|**Constraints**|**Notes**|
| :- | :- | :- | :- |
|**id**|uuid|PK||
|**table\_number**|integer|NOT NULL, UNIQUE|e.g. 1, 2, 3 — displayed as T1, T2|
|**label**|text||Custom name, defaults to 'T{table\_number}'|
|**status**|text|NOT NULL|'free' | 'occupied' | 'bill\_requested'|
|**current\_order\_id**|uuid|FK orders(id)|NULL when free|
|**occupied\_at**|timestamptz||Set when status → occupied; used to calc elapsed time|
|**is\_deleted**|boolean|DEFAULT false|Soft delete — preserves historical orders|

## **4.7  orders**

|**Field**|**Type**|**Constraints**|**Notes**|
| :- | :- | :- | :- |
|**id**|uuid|PK||
|**order\_number**|text|NOT NULL, UNIQUE|Format: ORD-YYYYMMDD-NNNN. Generated server-side.|
|**order\_type**|text|NOT NULL|'dine\_in' | 'takeaway'|
|**table\_id**|uuid|FK tables(id)|NULL for takeaway orders|
|**cashier\_id**|uuid|FK profiles(id)|Staff member who created the order|
|**status**|text|NOT NULL|'open' | 'held' | 'paid' | 'cancelled'|
|**subtotal**|numeric(10,2)|NOT NULL|Sum of all line totals before discount|
|**discount\_amount**|numeric(10,2)|DEFAULT 0|Absolute dollar amount deducted|
|**discount\_type**|text||'percentage' | 'flat' | NULL|
|**discount\_reason**|text||'manager\_approved' | 'loyalty' | 'staff\_meal' | 'promotional' | 'other'|
|**tax\_amount**|numeric(10,2)|NOT NULL|Calculated: (subtotal - discount) × effective\_rate|
|**total\_amount**|numeric(10,2)|NOT NULL|subtotal - discount + tax|
|**payment\_method**|text||'cash' | 'card' | 'split'|
|**cash\_tendered**|numeric(10,2)||For cash payments; change = cash\_tendered - total|
|**card\_amount**|numeric(10,2)||For split payments|
|**notes**|text||Optional order-level note|
|**cancel\_reason**|text||Required if status = cancelled|
|**created\_at**|timestamptz|DEFAULT now()|Order creation time|
|**paid\_at**|timestamptz||Set when status → paid|

## **4.8  order\_items**

|**Field**|**Type**|**Constraints**|**Notes**|
| :- | :- | :- | :- |
|**id**|uuid|PK||
|**order\_id**|uuid|FK orders(id)|ON DELETE CASCADE|
|**menu\_item\_id**|uuid|FK menu\_items(id)||
|**variant\_id**|uuid|FK menu\_item\_variants(id)|NULL if no variant selected|
|**item\_name**|text|NOT NULL|Snapshot of name at time of order|
|**variant\_name**|text||Snapshot of variant name|
|**quantity**|integer|NOT NULL, > 0||
|**unit\_price**|numeric(10,2)|NOT NULL|Price at time of order (snapshot)|
|**line\_total**|numeric(10,2)|NOT NULL|quantity × unit\_price|
|**modifier\_note**|text||Free-text modifier e.g. 'no pickles', max 100 chars|

## **4.9  ingredients**

|**Field**|**Type**|**Constraints**|**Notes**|
| :- | :- | :- | :- |
|**id**|uuid|PK||
|**name**|text|NOT NULL, UNIQUE|e.g. 'Whole Milk', 'Espresso Beans'|
|**unit**|text|NOT NULL|'g' | 'kg' | 'ml' | 'l' | 'pcs' | 'oz' | 'lb'|
|**current\_stock**|numeric(12,3)|NOT NULL, >= 0|Updated on each sale and manual adjustment|
|**reorder\_threshold**|numeric(12,3)|NOT NULL, >= 0|Alert fires when current\_stock <= this value|
|**cost\_per\_unit**|numeric(10,4)|DEFAULT 0|USD cost per unit — used for stock valuation|
|**created\_at**|timestamptz|DEFAULT now()||
|**updated\_at**|timestamptz||Updated via trigger|

## **4.10  recipes  (Bill of Materials)**

|**Field**|**Type**|**Constraints**|**Notes**|
| :- | :- | :- | :- |
|**id**|uuid|PK||
|**menu\_item\_id**|uuid|FK menu\_items(id)|ON DELETE CASCADE|
|**variant\_id**|uuid|FK menu\_item\_variants|NULL = applies to base item (no variant)|
|**ingredient\_id**|uuid|FK ingredients(id)||
|**quantity\_used**|numeric(12,3)|NOT NULL, > 0|Amount consumed per 1 unit sold|

## **4.11  stock\_adjustments**

|**Field**|**Type**|**Constraints**|**Notes**|
| :- | :- | :- | :- |
|**id**|uuid|PK||
|**ingredient\_id**|uuid|FK ingredients(id)||
|**adjustment\_type**|text|NOT NULL|'restock' | 'spoilage' | 'breakage' | 'correction' | 'sale\_deduction'|
|**quantity\_change**|numeric(12,3)|NOT NULL|Positive = added, Negative = removed|
|**reason\_note**|text||Free-text reason|
|**order\_id**|uuid|FK orders(id)|Set only for sale\_deduction type|
|**performed\_by**|uuid|FK profiles(id)|Staff who made the adjustment|
|**created\_at**|timestamptz|DEFAULT now()||

# **5. API Design**
All data mutations use Next.js Server Actions (app/actions/). Read-heavy operations use Supabase client directly in Server Components. The pattern below lists each action with its exact function name, purpose, inputs, outputs, and which role can call it.

## **5.1  Auth Actions  (/app/actions/auth.ts)**

|**Function**|**Purpose + Inputs / Outputs**|**Role**|
| :- | :- | :- |
|**signIn(email, password)**|<p>Signs user in via Supabase Auth</p><p>In: email: string, password: string</p><p>Out: { user, role } | { error: string }</p>|Public|
|**signOut()**|<p>Clears Supabase session cookie</p><p>In: none</p><p>Out: void</p>|All|
|**createStaffAccount(data)**|<p>Creates auth user + profiles row</p><p>In: { full\_name, email, password, role }</p><p>Out: { profile } | { error }</p>|Owner|
|**toggleStaffActive(id, is\_active)**|<p>Activates or deactivates a staff account</p><p>In: id: uuid, is\_active: boolean</p><p>Out: { success } | { error }</p>|Owner|

## **5.2  Order Actions  (/app/actions/orders.ts)**

|**Function**|**Purpose + Inputs / Outputs**|**Role**|
| :- | :- | :- |
|**createOrder(data)**|<p>Creates new order + sets table to occupied</p><p>In: { order\_type, table\_id?, cashier\_id }</p><p>Out: { order\_id, order\_number } | { error }</p>|Owner + Cashier|
|**addOrderItems(order\_id, items)**|<p>Inserts order\_items rows</p><p>In: order\_id: uuid, items: OrderItem[]</p><p>Out: { success } | { error }</p>|Owner + Cashier|
|**updateOrderDiscount(order\_id, data)**|<p>Sets discount on an open order</p><p>In: { order\_id, type, amount, reason }</p><p>Out: { success } | { error }</p>|Owner + Cashier|
|**holdOrder(order\_id)**|<p>Sets order status to held</p><p>In: order\_id: uuid</p><p>Out: { success } | { error }</p>|Owner + Cashier|
|**cancelOrder(order\_id, reason)**|<p>Cancels order, frees table</p><p>In: order\_id: uuid, reason: string</p><p>Out: { success } | { error }</p>|Owner + Cashier|
|**processPayment(data)**|<p>KEY ACTION — atomic transaction:</p><p>1\. Sets order status to paid</p><p>2\. Sets table status to free</p><p>3\. Triggers inventory deduction</p><p>4\. Records payment details</p><p>In: { order\_id, method, cash\_tendered?, card\_amount? }</p><p>Out: { order, receipt\_data } | { error }</p>|Owner + Cashier|

## **5.3  Menu Actions  (/app/actions/menu.ts)**

|**Function**|**Purpose + Inputs / Outputs**|**Role**|
| :- | :- | :- |
|**createMenuItem(data)**|<p>Creates item + optional variants</p><p>In: { name, category\_id, base\_price, tax\_category, description?, image\_url?, variants? }</p><p>Out: { item } | { error }</p>|Owner|
|**updateMenuItem(id, data)**|<p>Updates any field on a menu item</p><p>In: id: uuid, data: Partial<MenuItem></p><p>Out: { item } | { error }</p>|Owner|
|**toggleItemAvailability(id, is\_available)**|<p>Flips available flag — broadcasts via Realtime</p><p>In: id: uuid, is\_available: boolean</p><p>Out: { success } | { error }</p>|Owner|
|**deleteMenuItem(id)**|<p>Soft delete (set is\_available=false) if item has order history</p><p>In: id: uuid</p><p>Out: { success } | { error }</p>|Owner|
|**saveRecipe(menu\_item\_id, variant\_id, ingredients)**|<p>Upserts recipe rows for a menu item</p><p>In: menu\_item\_id, variant\_id?, ingredients: {ingredient\_id, quantity\_used}[]</p><p>Out: { success } | { error }</p>|Owner|

## **5.4  Inventory Actions  (/app/actions/inventory.ts)**

|**Function**|**Purpose + Inputs / Outputs**|**Role**|
| :- | :- | :- |
|**deductInventory(order\_id)**|<p>Called internally by processPayment</p><p>Looks up BOM for each order\_item, deducts stock</p><p>Logs each deduction as stock\_adjustment (sale\_deduction)</p><p>Clamps stock at 0, logs alert if threshold crossed</p><p>In: order\_id: uuid</p><p>Out: { deductions[], alerts[] } | { error }</p>|Server only|
|**adjustStock(ingredient\_id, qty, type, note)**|<p>Manual stock adjustment</p><p>In: { ingredient\_id, quantity\_change, adjustment\_type, reason\_note }</p><p>Out: { new\_stock } | { error }</p>|Owner|
|**logWaste(ingredient\_id, qty, reason)**|<p>Records waste/spoilage entry</p><p>In: { ingredient\_id, quantity, reason }</p><p>Out: { success } | { error }</p>|Owner|

## **5.5  Reports Queries  (/app/actions/reports.ts)**

|**Function**|**Purpose + Query Description**|
| :- | :- |
|**getDailySalesSummary(from, to)**|<p>Aggregates orders WHERE status='paid' AND paid\_at BETWEEN from AND to</p><p>Returns: total\_revenue, order\_count, dine\_in\_count, takeaway\_count, total\_discounts, total\_tax, cash\_total, card\_total</p>|
|**getTopSellingItems(from, to)**|<p>JOINs order\_items → orders (paid, date range)</p><p>Groups by menu\_item\_id, sums quantity and line\_total</p><p>Returns: ranked array of { item\_name, units\_sold, revenue }</p>|
|**getInventoryReport()**|<p>Returns all ingredients with current\_stock, reorder\_threshold, cost\_per\_unit</p><p>Calculates: stock\_value (current\_stock × cost\_per\_unit)</p><p>Calculates: days\_remaining (current\_stock / avg\_daily\_consumption last 7 days)</p>|
|**getWasteLog(from, to)**|<p>Fetches stock\_adjustments WHERE type IN ('spoilage','breakage')</p><p>JOINs ingredients for name/unit</p><p>Returns: dated list of waste entries</p>|
|**getHourlyOrderHeatmap(from, to)**|<p>Groups paid orders by hour of day</p><p>Returns: array[24] of { hour, order\_count, revenue }</p>|


# **6. Security & Rate Limiting**

## **6.1  Row Level Security (RLS) Policies**
Every table has RLS enabled. The following policies are the minimum required. AI tools should implement these exactly.

|**Table**|**Policy**|**SQL Condition**|
| :- | :- | :- |
|**profiles**|Users read own profile|auth.uid() = id|
|**profiles**|Owner reads all profiles|EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'owner')|
|**orders**|Cashier: insert own orders|cashier\_id = auth.uid()|
|**orders**|Owner: full access|EXISTS (...role = 'owner')|
|**menu\_items**|All authenticated: SELECT|auth.role() = 'authenticated'|
|**menu\_items**|Owner: INSERT/UPDATE/DELETE|EXISTS (...role = 'owner')|
|**ingredients**|Owner: full access|EXISTS (...role = 'owner')|
|**stock\_adjustments**|Owner: full access|EXISTS (...role = 'owner')|
|**business\_settings**|All authenticated: SELECT|auth.role() = 'authenticated'|
|**business\_settings**|Owner: UPDATE|EXISTS (...role = 'owner')|

## **6.2  Environment Variables**
Store in .env.local (never commit). Validate at build time using @t3-oss/env-nextjs.

|**Variable**|**Scope**|**Notes**|
| :- | :- | :- |
|**NEXT\_PUBLIC\_SUPABASE\_URL**|Client + Server|Supabase project URL — safe to expose|
|**NEXT\_PUBLIC\_SUPABASE\_ANON\_KEY**|Client + Server|Anon key — safe to expose (RLS protects data)|
|**SUPABASE\_SERVICE\_ROLE\_KEY**|Server only|NEVER expose to client. Used in Server Actions for admin ops.|

## **6.3  Additional Security Rules**
- All DB writes happen in Server Actions — never directly from browser-side Supabase client calls
- Server Actions validate the session using createServerClient(@supabase/ssr) before executing
- Discount application is logged with reason — cashier cannot delete discount log entries
- No real payment data is processed — card fields are dummy UI only, no values stored
- Rate limiting: Vercel free tier applies request limits naturally. No custom rate limiter needed at this scale.
- Image uploads go to Supabase Storage private bucket — served via signed URLs


# **7. Realtime Subscriptions**
Supabase Realtime (WebSocket) is used for three live-update scenarios. Each subscription uses the channel pattern from @supabase/supabase-js v2.

|**Channel Name**|**Table / Event**|**Where Used / What Updates**|
| :- | :- | :- |
|**table-status**|tables — UPDATE|Table Map screen — re-renders table cards when any status changes|
|**menu-availability**|menu\_items — UPDATE|POS menu grid — greys out / re-enables items when is\_available changes|
|**stock-alerts**|ingredients — UPDATE|Owner Dashboard — refreshes low stock banner when current\_stock changes|

All three channels use supabase.channel('name').on('postgres\_changes', ...).subscribe(). Unsubscribe on component unmount to prevent memory leaks.


# **8. Deployment Strategy**

## **Step-by-Step First Deployment**
1. Create GitHub repository — push Next.js project to main branch
1. Go to vercel.com — import repository — framework: Next.js (auto-detected)
1. Add environment variables in Vercel dashboard: NEXT\_PUBLIC\_SUPABASE\_URL, NEXT\_PUBLIC\_SUPABASE\_ANON\_KEY, SUPABASE\_SERVICE\_ROLE\_KEY
1. Vercel auto-deploys on every push to main — production URL assigned immediately
1. In Supabase dashboard: Authentication > URL Configuration — add Vercel production URL to redirect\_urls
1. Run database migrations: supabase db push (or paste migration SQL in Supabase SQL editor)
1. Seed demo data: owner@demo.com + cashier@demo.com accounts, sample menu, sample tables
1. Verify: login as owner → see dashboard → login as cashier → verify restricted access

## **Ongoing Deploy Workflow**
- git push origin main → Vercel auto-builds and deploys in ~60 seconds
- Database schema changes: create migration file via supabase migration new → push via supabase db push
- Preview deployments: every PR gets a Vercel preview URL for testing before merge
- Rollback: Vercel dashboard > Deployments > click any previous build > Promote to Production

## **Local Development Setup**
git clone <repo> && cd tabletap

npm install

Copy .env.example to .env.local — fill in Supabase credentials

npx supabase start (starts local Supabase instance via Docker)

npx supabase db reset (runs all migrations + seed script)

npm run dev — app runs at http://localhost:3000


# **9. Performance Requirements**

|**Metric**|**Target**|**How to Achieve**|
| :- | :- | :- |
|**POS initial page load**|< 2 seconds|Server Components for menu fetch; image lazy loading; next/image for thumbnails|
|**Add item to cart**|< 50ms (instant)|Pure local React state — no network call on cart update|
|**Payment processing**|< 3 seconds|Server Action: single DB transaction. Supabase free tier handles this comfortably.|
|**Table map load**|< 1 second|Server Component fetches all tables in one query; Realtime updates are incremental|
|**Dashboard load**|< 2 seconds|Parallel data fetching via Promise.all in Server Component|
|**Report generation**|< 4 seconds|Aggregation queries on indexed paid\_at and created\_at columns|
|**Realtime update latency**|< 500ms|Supabase Realtime WebSocket — typical latency 100-300ms|
|**Minimum viewport**|1024px width|POS designed for tablet; no mobile breakpoints required|

## **Database Indexes Required**
These indexes must be created in migration files — not optional:

- orders(paid\_at) — for date-range report queries
- orders(status) — for filtering paid/open/held orders
- orders(cashier\_id) — for per-staff report filtering
- order\_items(order\_id) — for JOIN in inventory deduction and reports
- order\_items(menu\_item\_id) — for top-selling items query
- ingredients(current\_stock) — for low stock threshold comparisons
- stock\_adjustments(ingredient\_id, created\_at) — for waste log queries


# **10. Cost Estimate**

## **Free Tier Limits**

|**Service**|**Free Tier Limit**|**Expected Usage**|**Buffer**|
| :- | :- | :- | :- |
|**Supabase DB**|500MB storage|< 50MB for 10k orders|10x headroom|
|**Supabase Auth**|50,000 MAU|< 10 staff accounts|5000x headroom|
|**Supabase Realtime**|200 concurrent connections|< 5 at any time|40x headroom|
|**Supabase Storage**|1GB|< 100MB (menu images)|10x headroom|
|**Vercel Bandwidth**|100GB/month|< 1GB/month|100x headroom|
|**Vercel Functions**|100GB-hrs compute|Minimal for Server Actions|Large headroom|

## **Cost at Scale**

|**Scenario**|**Users / Orders**|**Monthly Cost**|**Notes**|
| :- | :- | :- | :- |
|**Development**|1-5 staff, < 100 orders/day|$0|All free tiers|
|**Small Cafe**|3-5 staff, ~200 orders/day|$0|Still within free tiers|
|**Busy Restaurant**|8-10 staff, ~500 orders/day|~$25/month|Supabase Pro $25/mo|
|**Multi-location**|20+ staff, 1000+ orders/day|~$50+/month|Out of PRD scope|


# **11. Development Checklist**
Ordered by dependency. Do not skip ahead — each day builds on the previous. At 1-2 hrs/day this is a 7-day schedule.

### **Day 1 — Foundation & Auth (2 hrs)**
- npx create-next-app@latest tabletap --typescript --tailwind --app
- npx shadcn-ui@latest init (select dark theme, slate base colour)
- npm install @supabase/supabase-js @supabase/ssr
- Create Supabase project migration: profiles table + auth trigger
- Create business\_settings table migration
- Build /login page using shadcn/ui Form + Input + Button
- Build auth middleware (middleware.ts) — redirects based on role
- Test: owner login redirects to /dashboard, cashier to /pos

### **Day 2 — Menu & Table Management (2 hrs)**
- Create migrations: categories, menu\_items, menu\_item\_variants, tables
- Build /dashboard/menu — category tabs + item grid (owner only)
- Build ItemCard component with availability toggle
- Build /dashboard/tables settings — configure total tables
- Set up Supabase Realtime channel for menu\_items availability
- Seed: 3 categories, 10 menu items, 10 tables
- Test: toggle item availability, see real-time update in second browser tab

### **Day 3 — POS Core — Cart & Orders (2 hrs)**
- Build /pos two-panel layout (60/40 split, sticky right panel)
- Build MenuGrid component — category tab filter + item cards
- Build CartPanel component — items list, qty controls, modifiers modal
- Build OrderTypeSelector component (dine-in / takeaway toggle)
- Build TablePicker mini modal (shows FREE tables only)
- Implement createOrder() Server Action
- Test: create dine-in order, table turns OCCUPIED in real-time

### **Day 4 — Payment & Receipt (2 hrs)**
- Build DiscountModal component — type selector, amount, reason dropdown
- Build PaymentModal — Cash + Card flows, change calculator
- Implement processPayment() Server Action (atomic transaction)
- Build ReceiptTemplate component (print-friendly, narrow layout)
- Integrate react-to-print — Print button + PDF download
- Test full flow: order → discount → pay cash → print receipt → table FREE

### **Day 5 — Inventory System (2 hrs)**
- Create migrations: ingredients, recipes, stock\_adjustments
- Build /dashboard/inventory — ingredients list with status badges
- Build RecipeEditor component — link ingredients to menu items
- Implement deductInventory() — called inside processPayment()
- Build StockAdjustmentModal — add/remove stock with reason
- Build WasteLogForm component
- Test: sell item with recipe → verify ingredient stock decreases

### **Day 6 — Reports & Dashboard (2 hrs)**
- Build /dashboard — KPI cards (revenue, orders, AOV, low stock count)
- Set up Supabase Realtime for ingredients low-stock banner
- Build /dashboard/reports/sales — date picker + bar chart (Recharts) + donut chart
- Build /dashboard/reports/items — ranked table + bar chart
- Build /dashboard/reports/inventory — stock table + waste log + days remaining
- Add PDF download buttons (react-to-print on report pages)

### **Day 7 — Settings, Polish & Submission (2 hrs)**
- Build /dashboard/settings/business — business profile form
- Build /dashboard/settings/tax — tax rate configuration
- Build /dashboard/settings/staff — create/deactivate staff accounts
- Build /pos/history — order history with filters
- Add loading skeletons (shadcn/ui Skeleton) to all async pages
- Add empty states and error boundaries throughout
- Test tablet viewport at 1024px (Chrome DevTools device emulation)
- Write README: setup instructions + demo credentials
- Deploy to Vercel, verify production build


# **12. Technical Success Criteria**
The build is considered technically complete when all of the following pass:

## **Functional Tests**

|**#**|**Test Scenario**|**Expected Result**|
| :- | :- | :- |
|**T01**|Login as owner → navigate to /dashboard|Owner dashboard loads with KPI cards|
|**T02**|Login as cashier → try to access /dashboard/inventory|Redirected to /unauthorized|
|**T03**|Create dine-in order, select T3 → submit|T3 status = occupied in Table Map|
|**T04**|Add Cappuccino + Burger to cart with modifier 'no pickles'|Cart shows items, modifier displayed|
|**T05**|Apply 10% discount → check order total|Discount subtracted before tax|
|**T06**|Process cash payment $30 on $22.68 order|Change due = $7.32 displayed|
|**T07**|Complete payment → check table T3|T3 status = free|
|**T08**|Complete payment for item with BOM recipe|Ingredient stock decreases by recipe amounts|
|**T09**|Reduce Whole Milk to below threshold|Low stock banner appears on dashboard|
|**T10**|Owner views Sales report — filter last 7 days|Bar chart and donut chart render with data|
|**T11**|Owner views Top Items report|Ranked table shows items sorted by revenue|
|**T12**|Toggle item unavailable from POS quick toggle|Item greys out in second open POS tab within 500ms|
|**T13**|Print receipt after payment|Browser print dialog opens with formatted receipt|
|**T14**|Login as cashier — Staff Management not visible in nav|Nav shows only POS, Tables, Order History|
|**T15**|tsc --noEmit|Zero TypeScript errors|

## **Non-Functional Criteria**
- Lighthouse Performance score >= 80 on /pos page (Chrome DevTools)
- No console errors in production build on any tested flow
- All forms show inline validation errors on invalid submit
- All loading states use shadcn/ui Skeleton (no blank white flashes)
- RLS verified: direct Supabase REST call with cashier JWT cannot read ingredients table
- README contains: setup steps, env var list, demo credentials, and deploy command
Confidential — Technical Assessment	Page 
