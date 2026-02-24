'use client'

import { useState, useEffect, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { ShoppingCart, User, MapPin, Receipt, Trash2, Plus, Minus, ArrowLeft, Users, Loader2 } from 'lucide-react'
import { getTables, updateTableStatus } from '@/app/actions/tables'
import { getMenuData } from '@/app/actions/menu'
import { createOrder } from '@/app/actions/orders'
import type { Table, Category, MenuItem } from '@/types/pos'
import { cn } from '@/lib/utils'
import { useToast } from '@/hooks/use-toast'
import { SyncDataLoader } from '@/components/pos/sync-data-loader'
import { usePersistentOrder } from '@/hooks/use-persistent-order'

function CheckoutContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const { toast } = useToast()
  
  const {
    activeOrder,
    setActiveOrder,
    cart,
    setCart,
    step,
    setStep,
    clearOrder,
    startOrder,
    isInitialized,
    setIsDataLoading
  } = usePersistentOrder()

  const [category, setCategory] = useState('All')
  const [tables, setTables] = useState<Table[]>([])
  const [items, setItems] = useState<MenuItem[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [processing, setProcessing] = useState(false)

  const fetchData = async () => {
    setLoading(true)
    setIsDataLoading(true)
    const [tablesRes, menuRes] = await Promise.all([
      getTables(),
      getMenuData()
    ])

    if (!tablesRes.error) setTables(tablesRes.data || [])
    if (!menuRes.error) {
      setItems(menuRes.items || [])
      setCategories(menuRes.categories || [])
    }
    setLoading(false)
    setIsDataLoading(false)
  }

  useEffect(() => {
    fetchData()
  }, [])

  // Handle order initiation from Navbar/Modal
  useEffect(() => {
    if (!isInitialized) return

    const customerName = searchParams.get('customerName')
    if (customerName) {
      const orderType = searchParams.get('orderType') as 'dine_in' | 'takeaway' || 'dine_in'
      const stepParam = searchParams.get('step') as any
      
      startOrder({
        customerName: customerName,
        customerPhone: searchParams.get('customerPhone') || '',
        guestCount: parseInt(searchParams.get('guestCount') || '1'),
        tableId: null,
        orderType: orderType,
        orderNumber: `ORD-${new Date().getTime().toString().slice(-6)}`
      })
      if (stepParam) setStep(stepParam)
    }
  }, [searchParams, isInitialized])

  useEffect(() => {
    const hasOrderParams = searchParams.get('customerName')
    if (isInitialized && step === 'idle' && !hasOrderParams) {
      router.push('/dashboard')
    }
  }, [step, isInitialized, router, searchParams])

  const handleTableSelect = async (table: Table) => {
    setTables(prev => prev.map(t => t.id === table.id ? { ...t, status: 'occupied' } : t))
    await updateTableStatus(table.id, 'occupied')
    setActiveOrder(prev => prev ? { ...prev, tableId: table.id, tableName: table.label || `T${table.table_number}` } : null)
    setStep('ordering')
  }

  const addToCart = (item: MenuItem) => {
    setCart(prev => {
      const existing = prev.find(i => i.item.id === item.id)
      if (existing) {
        return prev.map(i => i.item.id === item.id ? { ...i, qty: i.qty + 1 } : i)
      }
      return [...prev, { item, qty: 1 }]
    })
  }

  const updateQty = (itemId: string, delta: number) => {
    setCart(prev => prev.map(i => {
      if (i.item.id === itemId) {
        const newQty = Math.max(1, i.qty + delta)
        return { ...i, qty: newQty }
      }
      return i
    }))
  }

  const removeFromCart = (itemId: string) => {
    setCart(prev => prev.filter(i => i.item.id !== itemId))
  }

  const subtotal = cart.reduce((acc, curr) => acc + (Number(curr.item.base_price) * curr.qty), 0)
  const tax = subtotal * 0.0825
  const total = subtotal + tax

  const handleCheckout = async () => {
    if (!activeOrder || cart.length === 0) return
    setProcessing(true)

    const payload = {
      order_number: activeOrder.orderNumber,
      order_type: (activeOrder.tableId ? 'dine_in' : 'takeaway') as 'dine_in' | 'takeaway',
      table_id: activeOrder.tableId,
      subtotal,
      tax_amount: tax,
      total_amount: total,
      payment_method: 'card' as const,
      items: cart.map(c => ({
        menu_item_id: c.item.id,
        item_name: c.item.name,
        quantity: c.qty,
        unit_price: Number(c.item.base_price),
        line_total: Number(c.item.base_price) * c.qty
      }))
    }

    const { success, error, orderId } = await createOrder(payload)

    if (success) {
      toast({ title: 'Order Placed', description: `Order ${activeOrder.orderNumber} successful.` })
      
      const params = new URLSearchParams({
        orderNumber: activeOrder.orderNumber,
        total: total.toString(),
        subtotal: subtotal.toString(),
        tax: tax.toString(),
        customerName: activeOrder.customerName,
        tableName: activeOrder.tableName || 'Takeaway',
        orderId: orderId || ''
      })
      
      // router.push handles the cleanup by moving to a new page
      router.push(`/checkout/thank-you?${params.toString()}`)
      return // Exit early so setProcessing(false) doesn't cause a flicker if not needed
    } else {
      toast({ title: 'Error', description: error || 'Failed to place order', variant: 'destructive' })
    }
    setProcessing(false)
  }

  if (loading || !isInitialized || step === 'idle') {
     return <SyncDataLoader />
  }

  if (step === 'table') {
    return (
      <div className="h-full max-w-6xl mx-auto py-4">
        <div className="flex items-center justify-between mb-8 px-4">
          <div>
            <h1 className="text-3xl font-bold text-text-primary tracking-tight">Assign Table</h1>
            <p className="text-text-secondary">Customer: <span className="text-accent-primary font-bold">{activeOrder?.customerName}</span> ({activeOrder?.guestCount} Guests)</p>
          </div>
          <div className="flex gap-4">
             <div className="flex items-center gap-2 bg-background-secondary border border-border px-3 py-1 rounded-full text-xs font-bold uppercase">
               <div className="w-2 h-2 rounded-full bg-status-green" /> {tables.filter(t => t.status === 'free').length} Available
             </div>
             <div className="flex items-center gap-2 bg-background-secondary border border-border px-3 py-1 rounded-full text-xs font-bold uppercase">
               <div className="w-2 h-2 rounded-full bg-status-amber" /> {tables.filter(t => t.status === 'occupied').length} Occupied
             </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6 p-4">
          {tables.length > 0 ? tables.map((t) => (
            <button
              key={t.id}
              onClick={() => t.status === 'free' && handleTableSelect(t)}
              className={cn(
                "group p-8 rounded-3xl border flex flex-col items-center justify-center transition-all shadow-sm active:scale-95",
                t.status === 'free' 
                  ? "bg-background-secondary border-border hover:border-accent-primary hover:bg-accent-primary/5 cursor-pointer" 
                  : "bg-status-amber/5 border-status-amber/20 cursor-not-allowed opacity-80"
              )}
            >
              <span className={cn(
                "text-4xl font-black mb-2 transition-colors",
                t.status === 'free' ? "text-text-primary group-hover:text-accent-primary" : "text-status-amber/50"
              )}>{t.label}</span>
              <span className={cn(
                  "text-[10px] font-bold uppercase tracking-widest",
                  t.status === 'free' ? 'text-status-green' : 'text-status-amber'
              )}>
                {t.status === 'free' ? 'Available' : 'Occupied'}
              </span>
            </button>
          )) : (
            <div className="col-span-full py-20 text-center bg-background-secondary border border-dashed border-border rounded-3xl">
              <p className="text-text-secondary italic">No tables configured. Please go to the Tables page to add some.</p>
            </div>
          )}
        </div>
      </div>
    )
  }

  const filteredItems = category === 'All' 
    ? items.filter(i => i.is_available)
    : items.filter(i => i.is_available && i.category_id === category)

  return (
    <div className="h-[calc(100vh-144px)] flex overflow-hidden border border-border rounded-xl bg-background-secondary shadow-lg">
      <div className="flex-1 flex flex-col p-6 overflow-y-auto bg-background">
        <div className="flex items-center justify-between mb-8">
           <div className="flex items-center gap-4">
             <button 
              onClick={() => {
                if (activeOrder?.orderType === 'dine_in') {
                  setStep('table')
                } else {
                  clearOrder()
                  router.push('/dashboard')
                }
              }} 
              className="w-8 h-8 rounded-full bg-background-elevated flex items-center justify-center hover:bg-background-elevated/80 transition-colors"
             >
               <ArrowLeft size={16} />
             </button>
             <div>
               <h1 className="text-2xl font-bold text-text-primary tracking-tight">Order Menu</h1>
               <div className="flex items-center gap-2 mt-1">
                 <span className="text-xs text-accent-primary font-bold flex items-center gap-1 bg-accent-primary/10 px-2 py-0.5 rounded">
                   <MapPin size={10} /> {activeOrder?.orderType === 'takeaway' ? 'Takeaway' : activeOrder?.tableName}
                 </span>
                 <span className="text-xs text-text-secondary">•</span>
                 <span className="text-xs text-text-secondary flex items-center gap-1">
                    <User size={12} /> {activeOrder?.customerName}
                 </span>
                 <span className="text-xs text-text-secondary">•</span>
                 <span className="text-xs text-text-secondary flex items-center gap-1">
                    <Users size={12} /> {activeOrder?.guestCount} Guests
                 </span>
               </div>
             </div>
           </div>
           
           <div className="flex gap-2">
              <button 
                onClick={() => setCategory('All')}
                className={cn(
                  "px-4 py-2 rounded-lg text-sm font-bold transition-all border",
                  category === 'All' 
                    ? "bg-accent-primary border-accent-primary text-white" 
                    : "bg-background-secondary border-border text-text-secondary hover:border-accent-primary/50"
                )}
              >
                All
              </button>
              {categories.map(cat => (
                <button 
                  key={cat.id} 
                  onClick={() => setCategory(cat.id)}
                  className={cn(
                    "px-4 py-2 rounded-lg text-sm font-bold transition-all border",
                    category === cat.id
                      ? "bg-accent-primary border-accent-primary text-white" 
                      : "bg-background-secondary border-border text-text-secondary hover:border-accent-primary/50"
                  )}
                >
                  {cat.name}
                </button>
              ))}
           </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 pb-8">
          {filteredItems.length > 0 ? (
            filteredItems.map((item) => (
              <button 
                key={item.id} 
                onClick={() => addToCart(item)}
                className="bg-background-secondary border border-border p-4 rounded-2xl transition-all flex flex-col items-center justify-between min-h-[160px] text-center active:scale-95 hover:bg-background-elevated hover:border-accent-primary group relative overflow-hidden"
              >
                <div className="w-full h-24 bg-background-elevated rounded-xl mb-3 flex items-center justify-center text-4xl group-hover:scale-105 transition-transform overflow-hidden">
                   {item.image_url ? (
                     <img src={item.image_url} alt={item.name} className="w-full h-full object-cover" />
                   ) : (
                     '🍽️'
                   )}
                </div>
                <div className="w-full">
                  <p className="text-sm font-bold text-text-primary truncate">{item.name}</p>
                  <p className="text-xs text-accent-primary font-mono mt-1 font-black">${Number(item.base_price).toFixed(2)}</p>
                </div>
              </button>
            ))
          ) : (
            <div className="col-span-full py-20 text-center bg-background border border-dashed border-border rounded-3xl">
              <p className="text-text-secondary italic">No items found in this category.</p>
            </div>
          )}
        </div>
      </div>

      <div className="w-[400px] bg-background-secondary border-l border-border flex flex-col shadow-2xl relative">
        <div className="p-6 border-b border-border bg-background-elevated/30">
          <div className="flex justify-between items-start">
            <h2 className="text-lg font-bold text-text-primary">Order Summary</h2>
            <button 
              onClick={() => {
                const confirmed = window.confirm('Are you sure you want to discard this order?')
                if (confirmed) {
                  clearOrder()
                  router.push('/dashboard')
                }
              }}
              className="text-xs text-status-red hover:underline font-medium"
            >
              Discard Order
            </button>
          </div>
          <p className="text-xs text-text-secondary mt-1 font-mono tracking-tighter opacity-70">REF: {activeOrder?.orderNumber}</p>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center opacity-30 select-none">
              <ShoppingCart className="w-16 h-16 mb-4 text-gray-500" />
              <p className="text-sm font-bold">Your cart is empty</p>
              <p className="text-xs">Start adding some items</p>
            </div>
          ) : (
            cart.map(({ item, qty }) => (
              <div key={item.id} className="bg-background/40 border border-border/50 p-4 rounded-2xl flex gap-4 group hover:bg-background/60 transition-colors">
                <div className="w-12 h-12 bg-background-elevated rounded-xl flex items-center justify-center text-2xl shrink-0 shadow-sm font-bold overflow-hidden">
                  {item.image_url ? (
                    <img src={item.image_url} alt={item.name} className="w-full h-full object-cover" />
                  ) : (
                    '🍽️'
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-start">
                    <p className="text-sm font-bold text-text-primary truncate">{item.name}</p>
                    <p className="text-sm font-mono font-bold text-text-primary">${(Number(item.base_price) * qty).toFixed(2)}</p>
                  </div>
                  <div className="flex justify-between items-center mt-3">
                    <div className="flex items-center bg-background-elevated rounded-xl px-1.5 py-1 border border-border">
                      <button onClick={() => updateQty(item.id, -1)} className="w-7 h-7 flex items-center justify-center text-text-secondary hover:text-accent-primary transition-colors">
                        <Minus size={14} />
                      </button>
                      <span className="text-sm font-bold text-text-primary w-8 text-center">{qty}</span>
                      <button onClick={() => updateQty(item.id, 1)} className="text-text-secondary w-7 h-7 flex items-center justify-center hover:text-accent-primary transition-colors">
                        <Plus size={14} />
                      </button>
                    </div>
                    <button onClick={() => removeFromCart(item.id)} className="text-text-secondary hover:text-status-red transition-colors opacity-0 group-hover:opacity-100 p-2">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="p-6 bg-background-elevated/50 border-t border-border space-y-4">
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
               <span className="text-text-secondary">Subtotal</span>
               <span className="text-text-primary font-mono font-bold">${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm">
               <span className="text-text-secondary">Tax (8.25%)</span>
               <span className="text-text-primary font-mono font-bold">${tax.toFixed(2)}</span>
            </div>
            <div className="h-px bg-border opacity-50 my-2" />
            <div className="flex justify-between text-xl font-bold pt-2">
               <span className="text-text-primary">Total Amount</span>
               <span className="text-accent-primary font-mono tracking-tight font-black">${total.toFixed(2)}</span>
            </div>
          </div>
          <button 
            onClick={handleCheckout}
            className="w-full bg-accent-primary hover:bg-accent-primary/90 text-white font-black py-5 rounded-2xl shadow-xl transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 text-lg"
            disabled={cart.length === 0 || processing}
          >
            {processing ? (
              <Loader2 size={22} className="animate-spin" />
            ) : (
              <Receipt size={22} strokeWidth={2.5} />
            )}
            {processing ? 'Processing...' : 'Place Order & Pay'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse text-text-secondary">Loading...</div>
      </div>
    }>
      <CheckoutContent />
    </Suspense>
  )
}