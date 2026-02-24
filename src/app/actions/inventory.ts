'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

export async function getIngredients() {
    const supabase = createClient()
    const { data, error } = await supabase
        .from('ingredients')
        .select('*')
        .order('name', { ascending: true })

    if (error) return { error: error.message }
    return { data }
}

export async function addIngredient(formData: any) {
    const supabase = createClient()
    const { data, error } = await supabase
        .from('ingredients')
        .insert({
            name: formData.name,
            unit: formData.unit,
            current_stock: Math.max(0, parseFloat(formData.current_stock) || 0),
            reorder_threshold: Math.max(0, parseFloat(formData.reorder_threshold) || 0),
            cost_per_unit: Math.max(0, parseFloat(formData.cost_per_unit) || 0),
        })
        .select()
        .single()

    if (error) return { error: error.message }

    revalidatePath('/inventory')
    return { data }
}

export async function updateIngredient(id: string, formData: any) {
    const supabase = createClient()
    const { error } = await supabase
        .from('ingredients')
        .update({
            name: formData.name,
            unit: formData.unit,
            current_stock: Math.max(0, parseFloat(formData.current_stock) || 0),
            reorder_threshold: Math.max(0, parseFloat(formData.reorder_threshold) || 0),
            cost_per_unit: Math.max(0, parseFloat(formData.cost_per_unit) || 0),
            updated_at: new Date().toISOString()
        })
        .eq('id', id)

    if (error) return { error: error.message }

    revalidatePath('/inventory')
    return { success: true }
}

export async function deleteIngredient(id: string) {
    const supabase = createClient()
    const { error } = await supabase
        .from('ingredients')
        .delete()
        .eq('id', id)

    if (error) return { error: error.message }

    revalidatePath('/inventory')
    return { success: true }
}

export async function seedIngredients() {
    const supabase = createClient()

    const ingredients = [
        { name: 'Wagyu Beef', unit: 'kg', current_stock: 15.5, reorder_threshold: 5, cost_per_unit: 45.00 },
        { name: 'Burger Buns', unit: 'pcs', current_stock: 48, reorder_threshold: 20, cost_per_unit: 0.85 },
        { name: 'Truffle Oil', unit: 'ml', current_stock: 500, reorder_threshold: 100, cost_per_unit: 0.12 },
        { name: 'Wild Mushrooms', unit: 'kg', current_stock: 4.2, reorder_threshold: 2, cost_per_unit: 18.00 },
        { name: 'Pappardelle', unit: 'kg', current_stock: 8.0, reorder_threshold: 3, cost_per_unit: 6.50 },
        { name: 'Calamari (Squid)', unit: 'kg', current_stock: 10.0, reorder_threshold: 4, cost_per_unit: 22.00 },
        { name: 'Espresso Beans', unit: 'kg', current_stock: 5.5, reorder_threshold: 2, cost_per_unit: 28.00 },
        { name: 'Whole Milk', unit: 'L', current_stock: 24, reorder_threshold: 10, cost_per_unit: 1.20 },
        { name: 'Guittard Chocolate', unit: 'kg', current_stock: 3.5, reorder_threshold: 1, cost_per_unit: 35.00 },
        { name: 'Unsalted Butter', unit: 'kg', current_stock: 12.0, reorder_threshold: 4, cost_per_unit: 9.50 },
    ]

    const { error } = await supabase
        .from('ingredients')
        .upsert(ingredients, { onConflict: 'name' })

    if (error) return { error: error.message }

    revalidatePath('/inventory')
    return { success: true }
}

export async function createMissingIngredients(ingredients: { name: string, unit: string, quantity?: number }[]) {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    // Prepare for batch insert
    const records = ingredients.map(i => ({
        name: i.name,
        unit: i.unit,
        // Set initial stock to twice the required amount
        current_stock: (i.quantity || 0) * 2,
        // Set reorder threshold to the single portion amount as a default
        reorder_threshold: i.quantity || 0
    }))

    const { data: createdIngredients, error: error } = await supabase
        .from('ingredients')
        .insert(records)
        .select()

    if (error) return { error: error.message }

    // Log the initial stock adjustment
    if (createdIngredients && createdIngredients.length > 0) {
        const adjustments = createdIngredients.map(ing => ({
            ingredient_id: ing.id,
            adjustment_type: 'restock',
            quantity_change: ing.current_stock,
            performed_by: user?.id,
            reason_note: `Initial stock for AI suggested item (2x required)`
        }))

        await supabase.from('stock_adjustments').insert(adjustments)
    }

    revalidatePath('/inventory')
    return { data: createdIngredients }
}
