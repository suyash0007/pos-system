export interface Category {
    id: string;
    name: string;
    sort_order: number;
    created_at: string;
}

export interface MenuItem {
    id: string;
    category_id: string | null;
    name: string;
    description: string | null;
    base_price: number;
    tax_category: 'taxable' | 'reduced' | 'non_taxable';
    image_url: string | null;
    is_available: boolean;
    sort_order: number;
}

export interface Table {
    id: string;
    table_number: number;
    label: string | null;
    status: 'free' | 'occupied' | 'bill_requested';
    current_order_id: string | null;
    occupied_at: string | null;
}

export interface Ingredient {
    id: string;
    name: string;
    unit: string;
    current_stock: number;
    reorder_threshold: number;
    cost_per_unit: number;
    status?: 'ok' | 'low' | 'critical';
}
