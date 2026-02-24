TableTap POS  |  Product Requirements Document	v1.0  |  February 2026

**TableTap POS**

*Product Requirements Document*


|**Version**|1\.0|
| :- | :- |

|**Date**|February 2026|
| :- | :- |

|**Type**|Technical Assessment Submission|
| :- | :- |

|**Platform**|Web Browser (Desktop / Tablet)|
| :- | :- |

|**Stack**|Next.js 14 + Supabase + Tailwind CSS|
| :- | :- |

|**Timeline**|1 Week MVP|
| :- | :- |

|**Currency**|USD ($) + US Sales Tax|
| :- | :- |


*Restaurant & Cafe Point of Sale with Inventory Management*


# **1. Project Overview**
TableTap is a web-based Point of Sale and Inventory Management System designed for independent restaurants and cafes. It replaces manual workflows with a single integrated platform giving every stakeholder exactly the tools they need for their role.

|**Field**|**Detail**|
| :- | :- |
|**Project Name**|TableTap POS|
|**Type**|Web-based POS + Inventory Management System|
|**Target Segment**|Independent restaurants and cafes (1-3 locations)|
|**Platform**|Web browser — desktop and tablet optimized|
|**Tech Stack**|Next.js 14 (App Router) + Supabase (PostgreSQL + Auth + Realtime) + Tailwind CSS|
|**Timeline**|1 week (technical assessment submission)|
|**Currency**|USD ($)|
|**Tax System**|US Sales Tax — configurable rate per category|
|**Payment Modes**|Cash, Card (simulated / dummy — no real gateway)|
|**Receipt Output**|PDF download / browser print|


# **2. Product Vision**
TableTap replaces the paper notebooks, WhatsApp messages, and manual stock counts that small restaurant and cafe owners rely on today.

### **Core Promise**
*"Less chaos at the counter. More control for the owner. Every sale automatically tracked, every ingredient automatically deducted."*

### **Design Philosophy**
- Dark mode, professional, fintech-grade UI
- Fast, keyboard-friendly POS screen optimized for 1024px tablet
- Data-rich owner dashboard with visual charts
- Zero training needed for cashiers — tap and go


# **3. Target Users**
## **User 1 — Owner**
The owner accesses all modules: POS, inventory, reports, and settings. They review daily sales, check stock alerts, and manage the menu — often remotely.

**Pain Points:**

- No real-time visibility when not on-site
- Food cost is unclear — waste and over-portioning go untracked
- End-of-day reconciliation is manual and error-prone
- No data to support menu or staffing decisions

**Goal:**

Know exactly what sold, what it cost, and what is running low — without being physically present.

## **User 2 — Cashier / Billing Staff**
The primary POS operator. Takes counter orders and processes payments. Access restricted to: POS, Order History, and Table Map.

**Pain Points:**

- Slow order entry during rush hours
- Unclear modifier options lead to kitchen errors
- Manual discount calculations are slow and error-prone
- No quick way to flag unavailable items mid-service

**Goal:**

Process an order and payment in under 60 seconds.

## **User 3 — Waiter**
Takes table orders and submits them via a shared tablet. Same access level as Cashier.

**Pain Points:**

- Carrying paper pads and running back to the counter to place orders
- Errors in transcription from pad to POS

**Goal:**

Take an order at the table and submit it from a tablet without leaving the floor.


# **4. Core Features**
## **Feature 1 — Authentication & Role-Based Access**
1. Two roles: OWNER and CASHIER
1. Login via email + password (Supabase Auth)
1. Role stored in user profile table; read on login to determine redirect
1. Owner gets full app access; Cashier gets POS + Table Map + Order History only
1. Restricted route access redirects to /unauthorized
1. Session persists via Supabase Auth cookies; auto-logout after 8 hours of inactivity
1. Owner can create staff accounts from Settings (name, email, temp password, role)
1. Owner can deactivate a staff account without deleting it

## **Feature 2 — Menu Management  [Owner Only]**
1. Menu organized into Categories. Owner can create, rename, and delete categories.
1. Each item has: Name (max 60 chars), Description (max 200 chars), Category, Base Price (USD), Tax category, Image (optional), Variants with price overrides, Available toggle
1. Items displayed in POS as a category-tab grid
1. If Available = false, item appears greyed out and cannot be added to cart
1. Owner can toggle availability from Menu Management or directly from the POS quick toggle
1. All menu changes take effect in real-time via Supabase Realtime subscriptions

## **Feature 3 — Table Management**
1. Tables displayed as a fixed grid (4 columns) with table number and status badge
1. Each occupied table shows guest count and elapsed time (e.g. '2 guests, 42m')

|**From Status**|**To Status**|**Trigger**|
| :- | :- | :- |
|FREE|OCCUPIED|New order assigned to table|
|OCCUPIED|BILL REQUESTED|Cashier marks Request Bill|
|BILL REQUESTED|FREE|Payment completed|

1. Clicking an occupied table opens the active order for that table
1. Owner configures total tables in Settings (min 1, max 50)
1. Takeaway orders appear in a separate Takeaway Queue panel beside the table grid

## **Feature 4 — POS Order Management  [Core Feature]**
**Screen Layout (Two-Panel):**

- LEFT PANEL (60%): Menu grid with category tabs — item cards show name, price, thumbnail
- RIGHT PANEL (40%): Active cart — items, subtotal, tax, discount, total. Sticky, full viewport height.

**Order Creation:**

1. Select order type: Dine-In or Takeaway
1. Dine-In: select table from mini picker (FREE tables only) — order created with status OPEN

**Cart Interactions:**

- Tap item → added at qty 1; tap again → qty increments
- Long-press → modifier modal with free-text note (max 100 chars) and variant selector
- Inline qty edit; trash icon removes item; Clear All requires confirmation

**Discount:**

- Type: Percentage (%) or Flat Amount ($). Applied to subtotal before tax.
- Reason required: Manager Approved / Loyalty / Staff Meal / Promotional / Other

**Order Summary:**

- Subtotal → Discount (negative) → Tax (rate x taxable amount) → TOTAL

**Order Actions:**

- Hold Order: saves as HELD, retrievable from Order History
- Cancel Order: status CANCELLED, frees table, reason required
- Charge button → payment screen; Search bar for live item filter (min 2 chars)

## **Feature 5 — Payment Processing  [Simulated]**
1. Payment modal triggered by Charge button; shows order summary and Total Due
1. Cash: Amount Tendered input; Change Due auto-calculated; Confirm disabled if tendered < total
1. Card: Dummy input fields (number, expiry, CVV) — not validated; Charge Card succeeds immediately
1. Split payment: select Cash + Card, enter amount for each; sum must equal total
1. On success: order PAID, table FREE, inventory deduction triggered, receipt generated, POS resets

## **Feature 6 — Receipt Generation**
1. Auto-generated on payment confirmation
1. Content: Business info, Order number (ORD-YYYYMMDD-NNNN), Date/time, Order type + table, Cashier, itemized lines, Subtotal / Discount / Tax / Total, Payment methods, Change, Footer message
1. Rendered as print-friendly narrow HTML (~80mm, thermal receipt style)
1. Print Receipt button: browser print dialog
1. Download PDF: react-to-print or jsPDF
1. Skip Receipt option closes modal without printing

## **Feature 7 — Inventory Management  [Owner Only]**
### **7.1  Raw Materials / Ingredients**
Each ingredient: Name, Unit (g / kg / ml / L / pcs / oz / lb), Current stock quantity, Reorder threshold, Cost per unit (USD).

### **7.2  Recipe / Bill of Materials (BOM)**
Each menu item can have a recipe with ingredient quantities per unit sold. Variants can have different recipes. Items without a recipe are sold normally but trigger no deduction.

*Example: 1 Cappuccino = 18g Espresso Beans + 120ml Whole Milk*

### **7.3  Auto-Deduction on Sale**
When an order is PAID, the system iterates each line item, looks up the BOM, and deducts ingredient quantities. Stock is clamped at 0 if deduction would go negative; an alert is logged.

### **7.4  Manual Stock Adjustment**
Add Stock or Remove Stock with a required reason. All adjustments logged with timestamp, amount, and reason.

### **7.5  Waste / Spoilage Logging**
Form: select ingredient, quantity, reason (Expired / Dropped / Over-prepared / Other). Entries stored and visible in Inventory Report.

### **7.6  Low Stock Alerts**
- Dashboard warning banner listing all ingredients at or below reorder threshold
- Inventory list highlights low-stock rows in amber; critical stock (= 0) in red

## **Feature 8 — Reports & Analytics  [Owner Only]**
### **8.1  Owner Dashboard**
Single-screen overview: Today's Revenue, Order Count, Average Order Value, Low Stock Alert count, weekly/monthly quick stats, Top 5 Items Today, and a live Recent Orders feed (last 10).

### **8.2  Daily Sales Summary Report**
- Date range picker (default: today)
- Total revenue, order count by type (Dine-In vs Takeaway)
- Revenue by day — bar chart; Payment mode breakdown (Cash vs Card) — donut chart
- Total discounts given, tax collected, net revenue; Download as PDF

### **8.3  Top Selling Items Report**
- Date range picker (default: last 7 days)
- Ranked table: Rank / Item Name / Units Sold / Revenue — sortable by either column
- Bar chart of top 10 items by revenue
- Bottom 5 worst performers with option to mark unavailable directly from the report

### **8.4  Inventory Report**
- Full ingredient list: stock, unit, threshold, status (OK / LOW / CRITICAL)
- Stock value (qty x cost); total inventory value
- Waste log table; Estimated days remaining (stock / avg daily consumption over last 7 days)
- Download as PDF

## **Feature 9 — Settings  [Owner Only]**
1. **Business Profile:** Name, address, phone, website, logo, receipt footer message (max 120 chars)
1. **Tax Configuration:** Default sales tax rate, reduced rate, inclusive/exclusive toggle
1. **Table Configuration:** Total tables (1-50), rename tables, soft-delete removed tables
1. **Staff Management:** List/create/edit/deactivate staff accounts; owner cannot deactivate own account
1. **Order History:** Full order list with filters by date, status, type, cashier; reprint receipt for any PAID order


# **5. Screen Inventory**

|**Screen ID**|**Screen Name**|**Role Access**|
| :- | :- | :- |
|**SCR-01**|Login Page|Public|
|**SCR-02**|Owner Dashboard|Owner only|
|**SCR-03**|POS — New Order|Owner + Cashier|
|**SCR-04**|POS — Payment Modal|Owner + Cashier|
|**SCR-05**|POS — Receipt View|Owner + Cashier|
|**SCR-06**|Table Map|Owner + Cashier|
|**SCR-07**|Order History|Owner + Cashier|
|**SCR-08**|Menu Management|Owner only|
|**SCR-09**|Category Management|Owner only|
|**SCR-10**|Item Detail / Edit|Owner only|
|**SCR-11**|Recipe / BOM Editor|Owner only|
|**SCR-12**|Inventory — Ingredients|Owner only|
|**SCR-13**|Inventory — Waste Log|Owner only|
|**SCR-14**|Reports — Sales|Owner only|
|**SCR-15**|Reports — Items|Owner only|
|**SCR-16**|Reports — Inventory|Owner only|
|**SCR-17**|Settings — Business|Owner only|
|**SCR-18**|Settings — Tax|Owner only|
|**SCR-19**|Settings — Tables|Owner only|
|**SCR-20**|Settings — Staff|Owner only|
|**SCR-21**|Unauthorized Page|All (redirect target)|


# **6. Key User Flows**
## **Flow A — Cashier Processes a Dine-In Order (Happy Path)**
1. Cashier logs in and is redirected to Table Map (SCR-06)
1. Clicks New Order button
1. Selects order type Dine-In; mini table picker appears showing FREE tables
1. Selects Table T4; order is created and T4 status turns OCCUPIED
1. POS screen opens with menu grid on the left panel
1. Taps Cappuccino — added to cart at qty 1 ($4.50); taps again — qty becomes 2
1. Long-presses Burger; modifier modal opens; types 'no pickles'; confirms
1. Cart shows: 2x Cappuccino $9.00 + 1x Burger $12.00
1. Subtotal: $21.00 | Tax (8%): $1.68 | Total: $22.68
1. Clicks Charge; payment modal opens (SCR-04)
1. Selects CASH; enters $25.00; Change Due: $2.32 shown
1. Clicks Confirm Payment; order marked PAID; inventory deduction runs
1. Receipt view appears (SCR-05); cashier clicks Print Receipt
1. T4 status returns to FREE; POS resets to new order state

## **Flow B — Owner Checks Low Stock and Adjusts Inventory**
1. Owner logs in and lands on Dashboard (SCR-02)
1. Sees Low Stock banner: '3 ingredients below reorder threshold'
1. Clicks banner; navigated to Inventory Ingredients page (SCR-12)
1. Sees 'Whole Milk' highlighted amber: 800ml remaining, threshold 1000ml
1. Clicks Adjust Stock; modal opens
1. Selects Add Stock, enters 5000ml, reason 'Restock'; confirms
1. Whole Milk updated to 5800ml; status returns to OK
1. Low Stock banner disappears for Whole Milk

## **Flow C — Owner Reviews Daily Sales**
1. Owner navigates to Reports > Sales (SCR-14)
1. Date range defaults to today
1. Sees: Revenue $842.50; Orders 38 (28 dine-in, 10 takeaway)
1. Donut chart: Cash $310.00 (36.8%) | Card $532.50 (63.2%)
1. Bar chart shows peak revenue at 12pm and 7pm
1. Clicks Download as PDF; browser print dialog opens

## **Flow D — Owner Sets Up a New Menu Item with Recipe**
1. Owner navigates to Menu Management (SCR-08)
1. Clicks Add Item; Item Detail form opens (SCR-10)
1. Fills in: Name 'Matcha Latte', Category 'Beverages', Price $5.50, Tax: Taxable, Available: ON
1. Saves item; it immediately appears in the Beverages grid on POS
1. Clicks Manage Recipe on the new item; Recipe Editor opens (SCR-11)
1. Adds ingredient: Matcha Powder — 8g per unit
1. Adds ingredient: Whole Milk — 200ml per unit
1. Saves recipe; every Matcha Latte sold now auto-deducts 8g Matcha Powder and 200ml Whole Milk


# **7. Success Metrics**
## **Functional Completeness**
- All 9 feature groups are implemented and working end-to-end
- Role-based access correctly restricts all Owner-only screens
- Inventory auto-deduction fires correctly on every paid order
- Reports display accurate data based on real order records
- Receipt PDF generation works in Chrome and Safari

## **Code Quality**
- TypeScript used throughout (no implicit any)
- Supabase Row Level Security (RLS) policies enforce role access at the database level — not just UI
- Server actions / API routes used for all DB writes (no direct client-side mutations for sensitive ops)
- No hardcoded credentials or secrets in source code (.env.local only)
- Components are modular and reusable (cart, receipt, modals)

## **UX / Design Quality**
- Dark mode applied consistently across all screens
- POS screen is fully usable on a 1024px tablet viewport
- Loading states shown for all async operations
- Empty states handled gracefully — no blank screens
- Error states show user-friendly messages (not raw DB errors)
- All forms have proper validation with inline error messages


# **8. Out of Scope  (Phase 2)**
The following are explicitly excluded from this submission. They are documented here to demonstrate product thinking and provide a clear Phase 2 roadmap.

|**Feature**|**Rationale**|
| :- | :- |
|**Kitchen Display System (KDS)**|Requires additional hardware consideration and a separate real-time display interface.|
|**Customer Loyalty / Points**|Requires CRM-level data model and customer-facing flows.|
|**Online Ordering Integration**|Requires public-facing ordering UI and webhook integrations with delivery platforms.|
|**Multi-Branch Support**|Requires tenant isolation architecture change at the database level.|
|**Supplier Purchase Orders**|Separate supplier relationship workflow; out of scope for core POS MVP.|
|**Accounting / P&L Integration**|Requires third-party accounting API integration (QuickBooks / Xero).|
|**Combo / Bundle Items**|Deferred to keep recipe data model simple for MVP.|
|**Real Payment Gateway**|Out of scope for a simulated demo environment.|
|**Mobile App (iOS / Android)**|Web on tablet covers the use case; native app is Phase 2.|


# **9. Development Phases  (1-Week Plan)**
### **Day 1 — Foundation**
- Initialize Next.js 14 project with Supabase integration
- Configure Tailwind CSS with dark mode theme tokens
- Set up Supabase: Auth, database schema, RLS policies
- Build Login page + auth middleware for route protection
- Implement role-based redirect on login

### **Day 2 — Menu & Table Management**
- Build Category and Menu Item CRUD (owner screens)
- Build Table grid view with status display
- Seed database with sample categories, items, and tables
- Build item availability real-time toggle via Supabase

### **Day 3 — POS Core**
- Build POS two-panel layout
- Implement cart logic: add, remove, quantity, modifiers
- Implement discount modal and tax calculation
- Order type selection (dine-in / takeaway) and table picker

### **Day 4 — Payment & Receipt**
- Build payment modal (Cash + Card simulated flows)
- Implement split payment logic and change calculator
- Build receipt HTML template
- Implement browser print and PDF download (react-to-print)
- Connect payment confirmation to order status updates

### **Day 5 — Inventory System**
- Build Ingredients CRUD
- Build Recipe / BOM editor (link ingredients to menu items)
- Implement auto-deduction trigger on order PAID event
- Build manual stock adjustment and waste logging forms
- Build low stock alert banner on dashboard

### **Day 6 — Reports & Dashboard**
- Build Owner Dashboard with live stats
- Build Daily Sales Summary report with Recharts bar + donut charts
- Build Top Selling Items report
- Build Inventory Report with estimated days remaining
- Implement PDF export for all reports

### **Day 7 — Settings, Polish & Testing**
- Build all Settings screens (Business, Tax, Tables, Staff)
- Build Order History screen with filters
- Add error states, loading states, and empty states throughout
- Cross-browser testing: Chrome, Safari, Edge
- Tablet viewport QA at 1024px
- Final README with setup instructions and demo credentials


# **10. Privacy & Safety**
1. No real customer PII is collected. Orders are anonymous — no customer name or contact required.
1. Staff passwords are hashed by Supabase Auth (bcrypt). No plaintext passwords stored anywhere.
1. Supabase RLS ensures cashiers can only read/write their own session orders.
1. All Supabase credentials stored in environment variables (.env.local). Service role key never exposed to the client bundle.
1. Payment data is fully simulated. No real card numbers are transmitted or stored at any point.

**Demo Credentials (for assessor — add to README):**

- Owner   — owner@demo.com   | Demo1234!
- Cashier — cashier@demo.com | Demo1234!


# **11. Definition of Done**
A feature is considered DONE when all of the following are true:

- Feature works end-to-end in a browser without console errors
- Role restrictions enforced and tested with both Owner and Cashier accounts
- Data persists correctly in Supabase after page refresh
- Loading state shown during all async operations
- Empty and error states handled with meaningful UI feedback
- Screen is readable on a 1024px tablet viewport
- No TypeScript errors (tsc --noEmit passes)
- Code committed with a clear, descriptive commit message


# **12. Design System**
Vibe: Dark mode professional — fintech-grade, clean, high contrast. No skeuomorphic elements. Data must breathe.

## **Colour Palette**

|**Token**|**Hex Value**|**Usage**|
| :- | :- | :- |
|**Background Primary**|#0F1117|Near-black — main app background|
|**Background Secondary**|#1A1D27|Cards, panels, sidebars|
|**Background Elevated**|#22263A|Modals, dropdowns, hover states|
|**Border**|#2E3347|Subtle dividers, card borders|
|**Accent Primary**|#6C63FF|Purple — primary CTA buttons, active states|
|**Accent Secondary**|#3ECFCF|Teal — secondary actions, links|
|**Status Green**|#22C55E|FREE table, stock OK, success|
|**Status Amber**|#F59E0B|OCCUPIED table, low stock warning|
|**Status Red**|#EF4444|BILL REQUESTED, critical stock, errors|
|**Status Blue**|#3B82F6|Info banners, held orders|
|**Text Primary**|#F1F5F9|Main body text, headings|
|**Text Secondary**|#94A3B8|Labels, helper text, metadata|
|**Text Disabled**|#475569|Disabled inputs, unavailable items|

## **Typography**
*Font Family: Inter (Google Fonts) across all styles*

|**Style**|**Spec**|**Usage**|
| :- | :- | :- |
|**Heading 1**|28px / 700|Page titles|
|**Heading 2**|22px / 600|Section headers|
|**Heading 3**|18px / 600|Card titles|
|**Body**|14px / 400|Default body text|
|**Small**|12px / 400|Labels, timestamps, badges|
|**Mono**|14px / JetBrains Mono|Order numbers, prices in tables|

## **Component Specs**
- Border radius — cards: 12px | buttons: 8px | inputs: 8px | badges: 9999px (pill)
- Primary Button: bg #6C63FF, white text, height 44px, padding 0 20px, font 14px/600
- Secondary Button: border #2E3347, text #F1F5F9, hover bg #22263A
- Danger Button: bg #EF4444, white text
- Input fields: bg #22263A, border #2E3347, text #F1F5F9, focus border #6C63FF, height 44px
- Table rows: alternating #1A1D27 / #1E2130 | header: bg #22263A, text #94A3B8, 12px/600 uppercase
- Icons: Lucide React — 20px default, 16px in tables, 24px in sidebar nav

## **Layout**
- Sidebar navigation: 240px fixed width, left-aligned, bg #1A1D27
- Main content area: fluid, min-width 780px, padding 32px
- POS left panel: 60% | POS right panel: 40% (sticky, full viewport height)
- Table map grid: 4 columns, auto rows, gap 16px
Confidential — Technical Assessment Submission	Page 
