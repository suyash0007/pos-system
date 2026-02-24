'use client'

import { seedAdminAccount } from '@/app/actions/seed'
import { Button } from '@/components/ui/button'
import { useState } from 'react'
import { useToast } from '@/hooks/use-toast'
import { Loader2 } from 'lucide-react'

export default function SeedPage() {
    const [loading, setLoading] = useState(false)
    const { toast } = useToast()

    async function handleSeed() {
        setLoading(true)
        try {
            const result = await seedAdminAccount()
            if (result.success) {
                toast({
                    title: 'Success',
                    description: result.message,
                })
            } else {
                toast({
                    title: 'Error',
                    description: result.error,
                    variant: 'destructive',
                })
            }
        } catch (error: any) {
            toast({
                title: 'Request Failed',
                description: error.message || 'Check terminal for details',
                variant: 'destructive',
            })
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="flex flex-col items-center justify-center min-h-screen gap-4">
            <h1 className="text-2xl font-bold">Database Seeding</h1>
            <p className="text-text-secondary">Click the button below to create the initial admin account.</p>
            
            <Button 
                onClick={handleSeed} 
                size="lg" 
                disabled={loading}
                className="min-w-[200px]"
            >
                {loading ? <Loader2 className="animate-spin mr-2" /> : null}
                {loading ? 'Seeding...' : 'Seed Admin Account'}
            </Button>

            <p className="text-xs text-text-secondary mt-10">
                Email: owner@tabletap.com | Password: Password123!
            </p>
        </div>
    )
}
