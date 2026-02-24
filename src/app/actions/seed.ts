'use server'

import { createAdminClient } from '@/utils/supabase/server'

/**
 * SEEDING SCRIPT - ONLY RUN ONCE IN DEV
 * Creates the initial owner account.
 */
export async function seedAdminAccount() {
    const supabase = createAdminClient()

    const adminEmail = 'owner@tabletap.com'
    const adminPassword = 'Password123!' // Change this immediately after login

    // 1. Check if user already exists
    const { data: { users }, error: listError } = await supabase.auth.admin.listUsers()

    if (listError) {
        return { error: `Failed to check users: ${listError.message}` }
    }

    const existingAdmin = users.find(u => u.email === adminEmail)

    if (existingAdmin) {
        // Check if profile exists
        const { data: existingProfile } = await supabase
            .from('profiles')
            .select('id')
            .eq('id', existingAdmin.id)
            .single()

        if (!existingProfile) {
            // Profile missing, insert it
            const { error: insertError } = await supabase
                .from('profiles')
                .insert({
                    id: existingAdmin.id,
                    full_name: 'Admin Owner',
                    role: 'owner'
                })

            if (insertError) {
                return { error: `Admin exists in Auth, but profile creation failed: ${insertError.message}` }
            }
            return { success: true, message: 'Admin exists in Auth. Profile was missing and has been created.' }
        }

        // Profile exists, update role to owner just in case
        const { error: updateError } = await supabase
            .from('profiles')
            .update({ role: 'owner' })
            .eq('id', existingAdmin.id)

        if (updateError) {
            return { error: `Admin exists but profile update failed: ${updateError.message}` }
        }

        return { success: true, message: 'Admin account already exists and profile is correct.' }
    }

    // 2. Create the user
    const { data: { user }, error: createError } = await supabase.auth.admin.createUser({
        email: adminEmail,
        password: adminPassword,
        email_confirm: true,
        user_metadata: {
            full_name: 'Admin Owner',
            role: 'owner'
        }
    })

    if (createError) {
        return { error: `Failed to create admin: ${createError.message}` }
    }

    if (!user) {
        return { error: 'Unknown error: user not created' }
    }

    // 3. Ensure profile is owner (trigger should handle this, but let's be safe)
    const { error: profileError } = await supabase
        .from('profiles')
        .update({ role: 'owner' })
        .eq('id', user.id)

    if (profileError) {
        // If trigger didn't run yet, we might need to insert
        await supabase.from('profiles').insert({
            id: user.id,
            full_name: 'Admin Owner',
            role: 'owner'
        })
    }

    return {
        success: true,
        message: `Admin account created! Email: ${adminEmail} Password: ${adminPassword}`
    }
}
