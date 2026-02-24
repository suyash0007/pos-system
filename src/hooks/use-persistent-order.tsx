'use client'

import React, { createContext, useContext, useState, useEffect } from 'react'
import { MenuItem } from '@/types/pos'

export interface OrderDetails {
    customerName: string
    customerPhone: string
    guestCount: number
    tableId: string | null
    tableName?: string
    orderType: 'dine_in' | 'takeaway'
    orderNumber: string
}

export interface CartItem {
    item: MenuItem
    qty: number
}

interface OrderContextType {
    activeOrder: OrderDetails | null
    setActiveOrder: React.Dispatch<React.SetStateAction<OrderDetails | null>>
    cart: CartItem[]
    setCart: React.Dispatch<React.SetStateAction<CartItem[]>>
    step: 'idle' | 'table' | 'ordering'
    setStep: React.Dispatch<React.SetStateAction<'idle' | 'table' | 'ordering'>>
    clearOrder: () => void
    startOrder: (details: OrderDetails) => void
    isInitialized: boolean
    isDataLoading: boolean
    setIsDataLoading: (loading: boolean) => void
}

const OrderContext = createContext<OrderContextType | undefined>(undefined)

const STORAGE_KEY = 'tabletap_active_order'

export function OrderProvider({ children }: { children: React.ReactNode }) {
    const [activeOrder, setActiveOrder] = useState<OrderDetails | null>(null)
    const [cart, setCart] = useState<CartItem[]>([])
    const [step, setStep] = useState<'idle' | 'table' | 'ordering'>('idle')
    const [isInitialized, setIsInitialized] = useState(false)
    const [isDataLoading, setIsDataLoading] = useState(false)

    // Load from localStorage on mount
    useEffect(() => {
        const saved = localStorage.getItem(STORAGE_KEY)
        if (saved) {
            try {
                const parsed = JSON.parse(saved)
                setActiveOrder(parsed.activeOrder)
                setCart(parsed.cart || [])
                setStep(parsed.step || 'idle')
            } catch (e) {
                console.error('Failed to parse saved order', e)
            }
        }
        setIsInitialized(true)
    }, [])

    // Save to localStorage whenever state changes
    useEffect(() => {
        if (isInitialized) {
            if (activeOrder || cart.length > 0) {
                localStorage.setItem(STORAGE_KEY, JSON.stringify({ activeOrder, cart, step }))
            } else {
                localStorage.removeItem(STORAGE_KEY)
            }
        }
    }, [activeOrder, cart, step, isInitialized])

    // Listen for storage events from other tabs/windows
    useEffect(() => {
        const handleStorageChange = (e: StorageEvent) => {
            if (e.key === STORAGE_KEY) {
                if (e.newValue) {
                    const parsed = JSON.parse(e.newValue)
                    setActiveOrder(parsed.activeOrder)
                    setCart(parsed.cart || [])
                    setStep(parsed.step || 'idle')
                } else {
                    setActiveOrder(null)
                    setCart([])
                    setStep('idle')
                }
            }
        }
        window.addEventListener('storage', handleStorageChange)
        return () => window.removeEventListener('storage', handleStorageChange)
    }, [])

    const clearOrder = () => {
        setActiveOrder(null)
        setCart([])
        setStep('idle')
        localStorage.removeItem(STORAGE_KEY)
    }

    const startOrder = (details: OrderDetails) => {
        setActiveOrder(details)
        setCart([])
        setStep(details.orderType === 'takeaway' ? 'ordering' : 'table')
    }

    const value = {
        activeOrder,
        setActiveOrder,
        cart,
        setCart,
        step,
        setStep,
        clearOrder,
        startOrder,
        isInitialized,
        isDataLoading,
        setIsDataLoading
    }

  return (
    <OrderContext.Provider value={value}>
      {children}
    </OrderContext.Provider>
  )
}

export function usePersistentOrder() {
    const context = useContext(OrderContext)
    if (context === undefined) {
        throw new Error('usePersistentOrder must be used within an OrderProvider')
    }
    return context
}
