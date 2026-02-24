# 🍽️ TableTap POS - Premium Point of Sale & Inventory System

TableTap POS is a sophisticated, full-stack Point of Sale (POS) solution designed for modern restaurants and cafes. Built with **Next.js 14**, **Supabase**, and **Tailwind CSS**, it combines a high-performance ordering interface with a powerful, automated inventory management engine.

![TableTap POS Banner](https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?q=80&w=1200&auto=format&fit=crop)

---

## 🚀 Key Features

### 🛒 Dynamic POS Terminal
- **Seamless Ordering**: Create orders for both Dine-In and Takeaway with a single click.
- **Visual Table Management**: Interactive grid showing real-time table statuses (Free, Occupied, Reserved).
- **Persistent Cart**: Orders are saved locally and synced across sessions to prevent data loss.
- **Printable Receipts**: Professional, formatted receipt generation for every completed transaction.

### 📦 Intelligent Inventory Management
- **Automated Deduction**: Ingredients are automatically deducted from stock the moment an order is placed.
- **Pre-Order Validation**: Smart engine that blocks orders if ingredients are insufficient, displaying detailed requirements (e.g., *"Available: 2.5kg, Required: 4.0kg"*).
- **Critical Alerts**: Visual indicators for items below reorder thresholds.
- **Stock History**: Detailed logging of every adjustment, sale, and restock.

### 🧠 AI-Powered Recipe Intelligence
- **Smart Suggester**: Use the integrated AI engine to instantly generate professional-grade recipes for any dish named in your menu. No manual data entry required for standard culinary items.
- **Ingredient Analysis**: The AI provides precise measurements and units for every component, from main proteins to subtle garnishes.

### 🔄 Zero-Touch Inventory Onboarding
- **Automatic Ingredient Creation**: If a suggested recipe contains items not currently in your database, TableTap detects the gap and creates them automatically with a single click.
- **Instant Safety Stock**: Newly created ingredients are initialized with an "Instant-Ready" stock level (2x the required recipe amount) and a intelligent reorder threshold, ensuring your kitchen is ready to serve immediately after adding a new dish.
- **Automated Log Audit**: Every AI-driven inventory creation is logged in the adjustment history with full traceability.

### 📊 Advanced Analytics
- **Live Sales Dashboard**: Real-time tracking of daily revenue and order volume.
- **Comparative Reports**: Switch between Daily, Weekly, and Monthly views with interactive sales charts.
- **Performance Insights**: Track top-selling categories and peak ordering times.

---

## 🛠️ Tech Stack

- **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS, Framer Motion
- **Backend & Auth**: Supabase (PostgreSQL, Realtime, Auth)
- **Icons**: Lucide React
- **UI Components**: Shadcn UI (Customized)
- **Charts**: Recharts

---

## 📄 Project Documentation

Comprehensive planning and technical documentation have been prepared for this project:
- **[PRD (Product Requirements Document)]**: Deep-dive into the business logic, user personas, and core product vision.
- **[TRD (Technical Requirements Document)]**: Detailed technical architecture, database schema, API designs, and security protocols.

---

## ⚙️ Getting Started

### 1. Prerequisites
- Node.js 18.x or later
- npm or pnpm
- A Supabase project

### 2. Environment Setup
Create a `.env.local` file in the root directory and add your Supabase credentials:

```bash
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
GOOGLE_AI_API_KEY=your_google_ai_api_key
NEXT_PUBLIC_BUSINESS_NAME=your_business_name
```

### 3. Installation
```bash
npm install
```

### 4. Database Setup
TableTap POS requires specific tables in Supabase:
- `orders` & `order_items`
- `ingredients` & `recipes`
- `tables`
- `stock_adjustments`
- `menu_categories` & `menu_items`

*Note: You can find the SQL schema in the `/supabase/migrations` folder (if available) or contact the administrator for the seed script.*

### 5. Running Regionally
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) to access the terminal.

---

## 🎨 Design Philosophy

TableTap POS is built with a **Premium Dark Aesthetics** focus. It uses a curated color palette:
- **Accent Primary**: `#A855F7` (Electric Purple)
- **Background**: Deep Onyx (`#0A0A0A`) with elevated Zinc layers
- **Typography**: Inter & Outfit for a modern, clean look
- **UX**: Micro-interactions on buttons, glassmorphic navbars, and smooth page transitions.

---

