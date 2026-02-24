'use client'

import { useState, useEffect } from 'react'
import { usePathname } from 'next/navigation'
import { usePersistentOrder } from '@/hooks/use-persistent-order'
import {
  Dialog,
  DialogContent,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Plus, Minus, Utensils, ShoppingBag, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'
// SyncDataLoader import removed as it's no longer used in the modal

interface CreateOrderModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onClose: (data: any) => void
}

export function CreateOrderModal({ open, onOpenChange, onClose }: CreateOrderModalProps) {
  const pathname = usePathname()
  const { isDataLoading } = usePersistentOrder()
  const [customerName, setCustomerName] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [guestCount, setGuestCount] = useState(1)
  const [orderType, setOrderType] = useState<'dine_in' | 'takeaway'>('dine_in')
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Auto-close when reaching the ready state on checkout page
  useEffect(() => {
    if (open && pathname === '/checkout' && !isDataLoading) {
      onOpenChange(false)
    }
  }, [open, pathname, isDataLoading, onOpenChange])

  // Reset internal state when modal opens/closes
  useEffect(() => {
    if (!open) {
      setIsSubmitting(false)
      setCustomerName('')
      setCustomerPhone('')
      setGuestCount(1)
    }
  }, [open])

  const handleCreateOrder = () => {
    if (!customerName.trim()) {
      setCustomerName('Guest')
    }
    
    setIsSubmitting(true)
    
    // Pass data up to trigger navigation
    onClose({
      customerName: customerName.trim() || 'Guest',
      customerPhone: customerPhone || 'N/A',
      guestCount: guestCount,
      orderType: orderType,
    })
    
    // We don't reset isSubmitting here. The modal will be unmounted 
    // when navigation completes, or the user can close it.
    // However, if the navigation fails or is slow, we want the button 
    // to stay in loading state as requested.
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[450px] bg-background-secondary border-border shadow-2xl p-0 overflow-hidden rounded-3xl min-h-[500px]">
        <div className="p-8 w-full">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-2xl font-black text-text-primary tracking-tight">New Order</h2>
          </div>

          <div className={cn("space-y-6 transition-opacity duration-300", isSubmitting && "opacity-50 pointer-events-none")}>
            {/* Order Type Selection */}
            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => setOrderType('dine_in')}
                className={cn(
                  "flex flex-col items-center justify-center p-5 rounded-2xl border-2 transition-all gap-2 group",
                  orderType === 'dine_in' 
                    ? "bg-accent-primary/10 border-accent-primary text-accent-primary shadow-lg shadow-accent-primary/10" 
                    : "bg-background-elevated border-border text-text-secondary hover:border-border/80"
                )}
              >
                <Utensils size={28} className={cn(orderType === 'dine_in' ? "animate-pulse" : "")} />
                <span className="text-[10px] font-black uppercase tracking-widest">Dine In</span>
              </button>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => setOrderType('takeaway')}
                className={cn(
                  "flex flex-col items-center justify-center p-5 rounded-2xl border-2 transition-all gap-2 group",
                  orderType === 'takeaway' 
                ? "bg-accent-primary/10 border-accent-primary text-accent-primary shadow-lg shadow-accent-primary/10" 
                : "bg-background-elevated border-border text-text-secondary hover:border-border/80"
                )}
              >
                <ShoppingBag size={28} className={cn(orderType === 'takeaway' ? "animate-pulse" : "")} />
                <span className="text-[10px] font-black uppercase tracking-widest">Takeaway</span>
              </button>
            </div>

            {/* Customer Name */}
            <div className="space-y-2">
              <Label htmlFor="name" className="text-text-secondary text-xs font-black uppercase tracking-widest ml-1">Customer Name</Label>
              <Input
                id="name"
                disabled={isSubmitting}
                placeholder="e.g. John Doe"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="bg-background-elevated border-border text-text-primary h-14 rounded-2xl px-5 focus-visible:ring-2 focus-visible:ring-accent-primary font-bold"
              />
            </div>

            {/* Customer Phone */}
            <div className="space-y-2">
              <Label htmlFor="phone" className="text-text-secondary text-xs font-black uppercase tracking-widest ml-1">Customer Phone (Optional)</Label>
              <Input
                id="phone"
                type="tel"
                disabled={isSubmitting}
                placeholder="5550000000"
                value={customerPhone}
                onChange={(e) => {
                  const val = e.target.value.replace(/\D/g, '')
                  setCustomerPhone(val)
                }}
                className="bg-background-elevated border-border text-text-primary h-14 rounded-2xl px-5 focus-visible:ring-2 focus-visible:ring-accent-primary font-bold"
              />
            </div>

            {/* Guest Counter (Only for Dine-in) */}
            {orderType === 'dine_in' && (
              <div className="space-y-3">
                <Label className="text-text-secondary text-xs font-black uppercase tracking-widest ml-1">Guest Count (Max 5)</Label>
                <div className="flex items-center justify-between bg-background-elevated h-16 rounded-2xl px-5 border border-border group focus-within:border-accent-primary transition-colors">
                  <button 
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => setGuestCount(Math.max(1, guestCount - 1))}
                    className="w-10 h-10 flex items-center justify-center text-accent-primary hover:bg-accent-primary/20 rounded-xl transition-all active:scale-90"
                  >
                    <Minus size={20} strokeWidth={3} />
                  </button>
                  <div className="text-text-primary font-black text-xl tracking-tight">
                    {guestCount} {guestCount === 1 ? 'Person' : 'People'}
                  </div>
                  <button 
                    type="button"
                    disabled={isSubmitting || guestCount >= 5}
                    onClick={() => setGuestCount(Math.min(5, guestCount + 1))}
                    className={cn(
                      "w-10 h-10 flex items-center justify-center text-accent-primary hover:bg-accent-primary/20 rounded-xl transition-all active:scale-90",
                      guestCount >= 5 && "opacity-20 cursor-not-allowed"
                    )}
                  >
                    <Plus size={20} strokeWidth={3} />
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="mt-10">
            <Button 
              onClick={handleCreateOrder}
              disabled={isSubmitting}
              className="w-full bg-accent-primary hover:bg-accent-primary/90 text-white font-black h-16 rounded-2xl text-lg transition-all active:scale-[0.98] shadow-xl shadow-accent-primary/20 flex items-center justify-center gap-3"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="animate-spin" size={24} strokeWidth={3} />
                  Initializing Terminal...
                </>
              ) : (
                'Start Order'
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
