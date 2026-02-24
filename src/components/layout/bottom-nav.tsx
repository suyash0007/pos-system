'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { cn } from '@/lib/utils'
import { 
  LayoutDashboard, 
  UtensilsCrossed, 
  ClipboardList, 
  Package, 
  BarChart3,
  Bell
} from 'lucide-react'
import { CreateOrderModal } from '@/components/pos/create-order-modal'
import { usePersistentOrder } from '@/hooks/use-persistent-order'

export function BottomNav() {
  const pathname = usePathname()
  const router = useRouter()
  const [modalOpen, setModalOpen] = useState(false)
  const { activeOrder } = usePersistentOrder()
  
  const isOnCheckoutPage = pathname === '/checkout'
  const hasActiveOrder = !!activeOrder

  const leftNavItems = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Tables', href: '/tables', icon: UtensilsCrossed },
  ]

  const rightNavItems = [
    { name: 'Menu', href: '/menu', icon: ClipboardList },
    { name: 'Inventory', href: '/inventory', icon: Package },
    { name: 'Reports', href: '/reports', icon: BarChart3 },
  ]

  const handleOrderCreated = (data: any) => {
    // Keep modal open with loading state until checkout page is ready
    const params = new URLSearchParams({
      customerName: data.customerName,
      customerPhone: data.customerPhone,
      guestCount: data.guestCount.toString(),
      orderType: data.orderType,
      step: data.orderType === 'takeaway' ? 'ordering' : 'table'
    })
    router.push(`/checkout?${params.toString()}`)
  }

  const handleCenterButtonClick = () => {
    if (isOnCheckoutPage) return // Do nothing if already there
    
    if (hasActiveOrder) {
      router.push('/checkout')
    } else {
      setModalOpen(true)
    }
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 h-16 bg-[#121212]/95 backdrop-blur-md border-t border-white/5 z-50 px-2 pb-safe">
      <CreateOrderModal 
        open={modalOpen} 
        onOpenChange={setModalOpen} 
        onClose={handleOrderCreated} 
      />

      <div className="max-w-screen-xl mx-auto h-full flex items-center justify-between relative">
        {/* Left Nav Group */}
        <div className="flex flex-1 justify-around items-center px-1">
          {leftNavItems.map((item) => {
            const isActive = pathname.startsWith(item.href)
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex flex-col items-center gap-0.5 group transition-all min-w-[55px]",
                  isActive ? "text-accent-primary" : "text-gray-500 hover:text-gray-300"
                )}
              >
                <div className={cn(
                  "p-1.5 rounded-xl transition-all duration-300",
                  isActive ? "bg-accent-primary/10 scale-105 shadow-[0_0_15px_rgba(168,85,247,0.15)]" : "group-hover:bg-white/5"
                )}>
                  <item.icon className="h-4.5 w-4.5" />
                </div>
                <span className="text-[8px] font-bold uppercase tracking-wider">{item.name}</span>
              </Link>
            )
          })}
        </div>

        {/* Floating Bell Button Container - Center Offset */}
        <div className="w-20 relative">
          <div className="absolute -top-8 left-1/2 -translate-x-1/2">
            <button
              onClick={handleCenterButtonClick}
              className={cn(
                "w-16 h-16 rounded-full items-center justify-center flex border-[5px] border-[#0a0a0a] transition-all duration-300 group shadow-2xl relative",
                isOnCheckoutPage 
                  ? "bg-gray-800 cursor-default border-[#1a1a1a]" 
                  : hasActiveOrder
                    ? "bg-status-amber hover:scale-105 active:scale-95"
                    : "bg-accent-primary hover:scale-105 active:scale-95"
              )}
              title={isOnCheckoutPage ? "Order in Progress" : hasActiveOrder ? "Resume Order" : "New Order"}
            >
              <Bell className={cn(
                "h-8 w-8 transition-all",
                isOnCheckoutPage ? "text-gray-600 fill-none" : "text-white fill-white"
              )} />
              
              {hasActiveOrder && !isOnCheckoutPage && (
                <div className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-status-red text-[10px] font-bold text-white border-2 border-[#0a0a0a] animate-bounce">
                  !
                </div>
              )}
            </button>
          </div>
        </div>

        {/* Right Nav Group */}
        <div className="flex flex-1 justify-around items-center px-1">
          {rightNavItems.map((item) => {
            const isActive = pathname.startsWith(item.href)
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex flex-col items-center gap-0.5 group transition-all min-w-[55px]",
                  isActive ? "text-accent-primary" : "text-gray-500 hover:text-gray-300"
                )}
              >
                <div className={cn(
                  "p-1.5 rounded-xl transition-all duration-300",
                  isActive ? "bg-accent-primary/10 scale-105 shadow-[0_0_15px_rgba(168,85,247,0.15)]" : "group-hover:bg-white/5"
                )}>
                  <item.icon className="h-4.5 w-4.5" />
                </div>
                <span className="text-[8px] font-bold uppercase tracking-wider">{item.name}</span>
              </Link>
            )
          })}
        </div>
      </div>
    </div>
  )
}
