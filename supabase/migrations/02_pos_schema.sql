-- 1. Create categories table
CREATE TABLE public.categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 2. Create menu_items table
CREATE TABLE public.menu_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  description TEXT,
  base_price NUMERIC(10,2) NOT NULL,
  tax_category TEXT NOT NULL CHECK (tax_category IN ('taxable', 'reduced', 'non_taxable')) DEFAULT 'taxable',
  image_url TEXT,
  is_available BOOLEAN DEFAULT true,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 3. Create menu_item_variants table
CREATE TABLE public.menu_item_variants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  menu_item_id UUID REFERENCES public.menu_items(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  price_override NUMERIC(10,2),
  sort_order INTEGER DEFAULT 0
);

-- 4. Create orders table
CREATE TABLE public.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number TEXT NOT NULL UNIQUE,
  order_type TEXT NOT NULL CHECK (order_type IN ('dine_in', 'takeaway')),
  table_id UUID, -- Will link to tables later
  cashier_id UUID REFERENCES public.profiles(id),
  status TEXT NOT NULL CHECK (status IN ('open', 'held', 'paid', 'cancelled')) DEFAULT 'open',
  subtotal NUMERIC(10,2) NOT NULL DEFAULT 0,
  discount_amount NUMERIC(10,2) DEFAULT 0,
  discount_type TEXT CHECK (discount_type IN ('percentage', 'flat')),
  discount_reason TEXT,
  tax_amount NUMERIC(10,2) NOT NULL DEFAULT 0,
  total_amount NUMERIC(10,2) NOT NULL DEFAULT 0,
  payment_method TEXT CHECK (payment_method IN ('cash', 'card', 'split')),
  cash_tendered NUMERIC(10,2),
  card_amount NUMERIC(10,2),
  notes TEXT,
  cancel_reason TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  paid_at TIMESTAMPTZ
);

-- 5. Create tables table
CREATE TABLE public.tables (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  table_number INTEGER NOT NULL UNIQUE,
  label TEXT,
  status TEXT NOT NULL CHECK (status IN ('free', 'occupied', 'bill_requested')) DEFAULT 'free',
  current_order_id UUID REFERENCES public.orders(id) ON DELETE SET NULL,
  occupied_at TIMESTAMPTZ,
  is_deleted BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Add Foreign Key to orders for table_id now that tables exists
ALTER TABLE public.orders ADD CONSTRAINT fk_orders_table FOREIGN KEY (table_id) REFERENCES public.tables(id);

-- 6. Create order_items table
CREATE TABLE public.order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID REFERENCES public.orders(id) ON DELETE CASCADE,
  menu_item_id UUID REFERENCES public.menu_items(id),
  variant_id UUID REFERENCES public.menu_item_variants(id),
  item_name TEXT NOT NULL,
  variant_name TEXT,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  unit_price NUMERIC(10,2) NOT NULL,
  line_total NUMERIC(10,2) NOT NULL,
  modifier_note TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 7. Create ingredients table
CREATE TABLE public.ingredients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  unit TEXT NOT NULL,
  current_stock NUMERIC(12,3) NOT NULL DEFAULT 0,
  reorder_threshold NUMERIC(12,3) NOT NULL DEFAULT 0,
  cost_per_unit NUMERIC(10,4) DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 8. Create recipes (Bill of Materials) table
CREATE TABLE public.recipes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  menu_item_id UUID REFERENCES public.menu_items(id) ON DELETE CASCADE,
  variant_id UUID REFERENCES public.menu_item_variants(id) ON DELETE CASCADE,
  ingredient_id UUID REFERENCES public.ingredients(id) ON DELETE CASCADE,
  quantity_used NUMERIC(12,3) NOT NULL CHECK (quantity_used > 0)
);

-- 9. Create stock_adjustments table
CREATE TABLE public.stock_adjustments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ingredient_id UUID REFERENCES public.ingredients(id) ON DELETE CASCADE,
  adjustment_type TEXT NOT NULL CHECK (adjustment_type IN ('restock', 'spoilage', 'breakage', 'correction', 'sale_deduction')),
  quantity_change NUMERIC(12,3) NOT NULL,
  reason_note TEXT,
  order_id UUID REFERENCES public.orders(id),
  performed_by UUID REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 10. Enable RLS
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.menu_item_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tables ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ingredients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.recipes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stock_adjustments ENABLE ROW LEVEL SECURITY;

-- 11. RLS Policies
-- Categories: All authenticated can read, Owner can write
CREATE POLICY "Auth users can read categories" ON public.categories FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Owners can manage categories" ON public.categories FOR ALL USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'owner'));

-- Menu Items: All authenticated can read, Owner can write
CREATE POLICY "Auth users can read menu items" ON public.menu_items FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Owners can manage menu items" ON public.menu_items FOR ALL USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'owner'));

-- Tables: All authenticated can read, Owner can write
CREATE POLICY "Auth users can read tables" ON public.tables FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Owners can manage tables" ON public.tables FOR ALL USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'owner'));

-- Orders & Order Items: All authenticated can read/write (for now, simpler for POS)
CREATE POLICY "Auth users can manage orders" ON public.orders FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Auth users can manage order items" ON public.order_items FOR ALL USING (auth.role() = 'authenticated');

-- Inventory: Owner has full access
CREATE POLICY "Owners can manage inventory" ON public.ingredients FOR ALL USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'owner'));
CREATE POLICY "Owners can manage recipes" ON public.recipes FOR ALL USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'owner'));
CREATE POLICY "Owners can manage stock adjustments" ON public.stock_adjustments FOR ALL USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'owner'));

-- 12. Indexes for performance
CREATE INDEX idx_orders_paid_at ON public.orders(paid_at);
CREATE INDEX idx_orders_status ON public.orders(status);
CREATE INDEX idx_orders_cashier_id ON public.orders(cashier_id);
CREATE INDEX idx_order_items_order_id ON public.order_items(order_id);
CREATE INDEX idx_ingredients_current_stock ON public.ingredients(current_stock);
