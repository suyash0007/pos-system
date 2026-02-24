'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

export async function getTables() {
    const supabase = createClient()
    const { data, error } = await supabase
        .from('tables')
        .select('*')
        .order('table_number', { ascending: true })

    if (error) return { error: error.message }
    return { data }
}

export async function addTable(tableNumber: number, label?: string) {
    const supabase = createClient()
    const { data, error } = await supabase
        .from('tables')
        .insert({
            table_number: tableNumber,
            label: label || `T${tableNumber}`,
            status: 'free'
        })
        .select()
        .single()

    if (error) return { error: error.message }

    revalidatePath('/tables')
    return { data }
}

export async function deleteTable(id: string) {
    const supabase = createClient()
    const { error } = await supabase
        .from('tables')
        .delete()
        .eq('id', id)

    if (error) return { error: error.message }

    revalidatePath('/tables')
    return { success: true }
}

export async function updateTableStatus(id: string, status: 'free' | 'occupied' | 'bill_requested') {
    const supabase = createClient()
    const { error } = await supabase
        .from('tables')
        .update({ status })
        .eq('id', id)

    if (error) return { error: error.message }

    revalidatePath('/tables')
    return { success: true }
}

export async function seedInitialTables(count: number) {
    const supabase = createClient()

    const tables = Array.from({ length: count }, (_, i) => ({
        table_number: i + 1,
        label: `T${i + 1}`,
        status: 'free'
    }))

    const { error } = await supabase
        .from('tables')
        .insert(tables)

    if (error) return { error: error.message }

    revalidatePath('/tables')
    return { success: true }
}
