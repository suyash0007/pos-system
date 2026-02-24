'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

export async function getRecipe(menuItemId: string) {
    const supabase = createClient()
    const { data, error } = await supabase
        .from('recipes')
        .select(`
            *,
            ingredients (name, unit)
        `)
        .eq('menu_item_id', menuItemId)

    if (error) return { error: error.message }
    return { data }
}

export async function saveRecipe(menuItemId: string, ingredients: { ingredient_id: string, quantity_used: number }[]) {
    const supabase = createClient()

    // 1. Clear existing recipe
    const { error: deleteError } = await supabase
        .from('recipes')
        .delete()
        .eq('menu_item_id', menuItemId)

    if (deleteError) return { error: deleteError.message }

    // 2. Insert new recipe items
    if (ingredients.length === 0) return { success: true }

    const recipeItems = ingredients.map(i => ({
        menu_item_id: menuItemId,
        ingredient_id: i.ingredient_id,
        quantity_used: i.quantity_used
    }))

    const { error: insertError } = await supabase
        .from('recipes')
        .insert(recipeItems)

    if (insertError) return { error: insertError.message }

    revalidatePath('/menu')
    revalidatePath('/reports')
    return { success: true }
}
