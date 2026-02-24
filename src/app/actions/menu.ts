'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

/**
 * DATA AGGREGATION
 */
export async function getMenuData() {
    const supabase = createClient()

    // Fetch both in parallel
    const [itemsRes, categoriesRes] = await Promise.all([
        supabase
            .from('menu_items')
            .select('*, categories(name)')
            .order('name', { ascending: true }),
        supabase
            .from('categories')
            .select('*')
            .order('sort_order', { ascending: true })
    ])

    return {
        items: itemsRes.data || [],
        categories: categoriesRes.data || [],
        error: itemsRes.error?.message || categoriesRes.error?.message
    }
}

export async function seedMenuData() {
    const supabase = createClient()

    // 1. Create Categories
    const categories = [
        { name: 'Mains', sort_order: 1 },
        { name: 'Starters', sort_order: 2 },
        { name: 'Beverages', sort_order: 3 },
        { name: 'Dessert', sort_order: 4 }
    ]

    const { data: catData, error: catError } = await supabase
        .from('categories')
        .upsert(categories, { onConflict: 'name' })
        .select()

    if (catError) return { error: catError.message }

    const catMap = Object.fromEntries(catData.map(c => [c.name, c.id]))

    // 2. Create Items
    const items = [
        {
            name: 'Classic Wagyu Burger',
            category_id: catMap['Mains'],
            base_price: 18.50,
            description: 'Premium wagyu beef patty with caramelized onions and truffle mayo.',
            image_url: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?q=80&w=1000&auto=format&fit=crop',
            is_available: true,
            tax_category: 'taxable'
        },
        {
            name: 'Truffle Mushroom Pasta',
            category_id: catMap['Mains'],
            base_price: 22.00,
            description: 'Handmade pappardelle with wild mushrooms and black truffle cream sauce.',
            image_url: 'https://images.unsplash.com/photo-1473093226795-af9932fe5856?q=80&w=1000&auto=format&fit=crop',
            is_available: true,
            tax_category: 'taxable'
        },
        {
            name: 'Crispy Calamari',
            category_id: catMap['Starters'],
            base_price: 12.50,
            description: 'Tender squid rings with lemon aioli and herb garnish.',
            image_url: 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?q=80&w=1000&auto=format&fit=crop',
            is_available: true,
            tax_category: 'taxable'
        },
        {
            name: 'Bruschetta Trio',
            category_id: catMap['Starters'],
            base_price: 9.00,
            description: 'Classic tomato, balsamic glaze, and whipped feta toppings.',
            image_url: 'https://images.unsplash.com/photo-1572656631137-7935297eff55?q=80&w=1000&auto=format&fit=crop',
            is_available: true,
            tax_category: 'taxable'
        },
        {
            name: 'Iced Caramel Latte',
            category_id: catMap['Beverages'],
            base_price: 5.50,
            description: 'Double shot espresso with velvety milk and rich caramel syrup.',
            image_url: 'https://images.unsplash.com/photo-1553909489-eb2175c514a1?q=80&w=1000&auto=format&fit=crop',
            is_available: true,
            tax_category: 'taxable'
        },
        {
            name: 'Molten Lava Cake',
            category_id: catMap['Dessert'],
            base_price: 10.50,
            description: 'Warm dark chocolate cake with a gooey center and vanilla bean gelato.',
            image_url: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?q=80&w=1000&auto=format&fit=crop',
            is_available: true,
            tax_category: 'taxable'
        }
    ]

    const { error: itemError } = await supabase
        .from('menu_items')
        .upsert(items, { onConflict: 'name' })

    if (itemError) return { error: itemError.message }

    revalidatePath('/menu')
    revalidatePath('/pos')
    return { success: true }
}

/**
 * CATEGORIES
 */
export async function getCategories() {
    const supabase = createClient()
    const { data, error } = await supabase
        .from('categories')
        .select('*')
        .order('sort_order', { ascending: true })

    if (error) return { error: error.message }
    return { data }
}

export async function addCategory(name: string) {
    const supabase = createClient()
    const { data, error } = await supabase
        .from('categories')
        .insert({ name })
        .select()
        .single()

    if (error) return { error: error.message }
    revalidatePath('/menu')
    return { data }
}

export async function deleteCategory(id: string) {
    const supabase = createClient()
    const { error } = await supabase
        .from('categories')
        .delete()
        .eq('id', id)

    if (error) return { error: error.message }
    revalidatePath('/menu')
    return { success: true }
}

/**
 * MENU ITEMS
 */
export async function getMenuItems() {
    const supabase = createClient()
    const { data, error } = await supabase
        .from('menu_items')
        .select('*, categories(name)')
        .order('name', { ascending: true })

    if (error) return { error: error.message }
    return { data }
}

export async function addMenuItem(formData: any) {
    const supabase = createClient()
    const { data, error } = await supabase
        .from('menu_items')
        .insert({
            name: formData.name,
            category_id: formData.category_id,
            base_price: parseFloat(formData.base_price),
            description: formData.description,
            image_url: formData.image_url,
            is_available: true,
            tax_category: 'taxable',
        })
        .select()
        .single()

    if (error) return { error: error.message }
    revalidatePath('/menu')
    revalidatePath('/pos')
    return { data }
}

export async function toggleMenuItemAvailability(id: string, is_available: boolean) {
    const supabase = createClient()
    const { error } = await supabase
        .from('menu_items')
        .update({ is_available })
        .eq('id', id)

    if (error) return { error: error.message }
    revalidatePath('/menu')
    revalidatePath('/pos')
    return { success: true }
}

export async function deleteMenuItem(id: string) {
    const supabase = createClient()
    const { error } = await supabase
        .from('menu_items')
        .delete()
        .eq('id', id)

    if (error) return { error: error.message }
    revalidatePath('/menu')
    return { success: true }
}
