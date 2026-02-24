'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

export async function createOrder(payload: {
    order_number: string,
    order_type: 'dine_in' | 'takeaway',
    table_id: string | null,
    subtotal: number,
    tax_amount: number,
    total_amount: number,
    items: {
        menu_item_id: string,
        item_name: string,
        quantity: number,
        unit_price: number,
        line_total: number
    }[],
    payment_method: 'cash' | 'card'
}) {
    const supabase = createClient()

    // 1. Get current user (cashier)
    const { data: { user } } = await supabase.auth.getUser()

    // 2. Inventory Check (Validation)
    try {
        const menuItemIds = payload.items.map(i => i.menu_item_id)
        const { data: recipes } = await supabase
            .from('recipes')
            .select('ingredient_id, quantity_used, menu_item_id')
            .in('menu_item_id', menuItemIds)

        if (recipes && recipes.length > 0) {
            // Aggregate total needed for each ingredient
            const totalNeeded: Record<string, number> = {}
            for (const item of payload.items) {
                const itemRecipes = recipes.filter(r => r.menu_item_id === item.menu_item_id)
                for (const recipe of itemRecipes) {
                    const amountNeeded = recipe.quantity_used * item.quantity
                    totalNeeded[recipe.ingredient_id] = (totalNeeded[recipe.ingredient_id] || 0) + amountNeeded
                }
            }

            // Fetch FRESH stock from ingredients table (bypass potentially stale joins)
            const { data: freshIngredients } = await supabase
                .from('ingredients')
                .select('id, name, current_stock, unit')
                .in('id', Object.keys(totalNeeded))

            if (freshIngredients) {
                for (const ing of freshIngredients) {
                    const needed = totalNeeded[ing.id]
                    const stock = Number(ing.current_stock)

                    // Use a small epsilon for floating point comparison (e.g., 0.0001)
                    if (stock < needed - 0.0001) {
                        console.log(`[Inventory Check Failed] ${ing.name}: Stock(${stock}) < Needed(${needed})`)
                        return {
                            error: `${ing.name} needs to be stock in. (Available: ${stock.toFixed(1)}${ing.unit}, Required: ${needed.toFixed(1)}${ing.unit})`
                        }
                    }
                }
            }
        }
    } catch (err) {
        console.error('Inventory validation failed:', err)
    }

    // 3. Start Order Insertion
    const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert({
            order_number: payload.order_number,
            order_type: payload.order_type,
            table_id: payload.table_id,
            cashier_id: user?.id,
            subtotal: payload.subtotal,
            tax_amount: payload.tax_amount,
            total_amount: payload.total_amount,
            status: 'paid',
            payment_method: payload.payment_method,
            paid_at: new Date().toISOString()
        })
        .select()
        .single()

    if (orderError) return { error: orderError.message }

    // 4. Insert Order Items
    const orderItems = payload.items.map(item => ({
        order_id: order.id,
        menu_item_id: item.menu_item_id,
        item_name: item.item_name,
        quantity: item.quantity,
        unit_price: item.unit_price,
        line_total: item.line_total
    }))

    const { error: itemsError } = await supabase
        .from('order_items')
        .insert(orderItems)

    if (itemsError) return { error: itemsError.message }

    // 5. Deduct Stock
    try {
        for (const item of payload.items) {
            const { data: recipes } = await supabase
                .from('recipes')
                .select('*')
                .eq('menu_item_id', item.menu_item_id)

            if (recipes) {
                for (const recipe of recipes) {
                    const deduction = recipe.quantity_used * item.quantity
                    const { data: currentIng } = await supabase
                        .from('ingredients')
                        .select('current_stock')
                        .eq('id', recipe.ingredient_id)
                        .single()

                    if (currentIng) {
                        const newStock = Math.max(0, Number(currentIng.current_stock) - deduction)
                        await supabase
                            .from('ingredients')
                            .update({ current_stock: newStock })
                            .eq('id', recipe.ingredient_id)

                        await supabase.from('stock_adjustments').insert({
                            ingredient_id: recipe.ingredient_id,
                            adjustment_type: 'sale_deduction',
                            quantity_change: -deduction,
                            order_id: order.id,
                            reason_note: `Automated deduction for Order ${payload.order_number}`
                        })
                    }
                }
            }
        }
    } catch (err) {
        console.error('Stock deduction final error:', err)
    }

    // 6. Update Table Status
    if (payload.table_id) {
        await supabase
            .from('tables')
            .update({ current_order_id: order.id })
            .eq('id', payload.table_id)
    }

    revalidatePath('/pos')
    revalidatePath('/tables')
    revalidatePath('/reports')
    revalidatePath('/inventory')
    revalidatePath('/dashboard')
    revalidatePath('/')

    return { success: true, orderId: order.id }
}

export async function getOrderDetails(orderId: string) {
    const supabase = createClient()

    const { data: order, error: orderError } = await supabase
        .from('orders')
        .select(`
            *,
            order_items (*)
        `)
        .eq('id', orderId)
        .single()

    if (orderError) return { error: orderError.message }
    return { data: order }
}

export async function getPaginatedOrders({
    page = 1,
    pageSize = 10,
    search = '',
    startDate,
    endDate
}: {
    page?: number,
    pageSize?: number,
    search?: string,
    startDate?: string,
    endDate?: string
}) {
    const supabase = createClient()

    let query = supabase
        .from('orders')
        .select(`
            *,
            order_items (count)
        `, { count: 'exact' })

    if (search) {
        query = query.ilike('order_number', `%${search}%`)
    }

    if (startDate) {
        query = query.gte('created_at', startDate)
    }

    if (endDate) {
        query = query.lte('created_at', endDate)
    }

    const { data, error, count } = await query
        .order('created_at', { ascending: false })
        .range((page - 1) * pageSize, page * pageSize - 1)

    if (error) return { error: error.message }

    return {
        data: data || [],
        metadata: {
            total: count || 0,
            page,
            pageSize,
            totalPages: Math.ceil((count || 0) / pageSize)
        }
    }
}
