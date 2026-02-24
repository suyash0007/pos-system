'use server'

import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'

export async function signIn(formData: FormData) {
    const email = formData.get('email') as string
    const password = formData.get('password') as string

    if (!email || !password) {
        return { error: 'Email and password are required' }
    }

    const supabase = createClient()

    const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
    })

    if (error) {
        return { error: error.message }
    }

    // Fetch user profile to get role
    const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', data.user.id)
        .single()

    if (profileError || !profile) {
        console.error('Error fetching profile:', profileError)
        // Fallback to a default or logout if profile missing
        await supabase.auth.signOut()
        return { error: 'Staff account not found. Please contact your manager.' }
    }

    revalidatePath('/', 'layout')

    // Redirect based on role
    if (profile.role === 'owner') {
        redirect('/dashboard')
    } else {
        redirect('/pos')
    }
}

export async function signOut() {
    const supabase = createClient()
    await supabase.auth.signOut()
    revalidatePath('/', 'layout')
    redirect('/login')
}
