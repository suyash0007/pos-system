'use client'

import { useEffect, useState, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { CheckCircle2, Printer, LayoutDashboard, PlusCircle, Loader2 } from 'lucide-react'
import { getOrderDetails } from '@/app/actions/orders'
import { CreateOrderModal } from '@/components/pos/create-order-modal'
import { usePersistentOrder } from '@/hooks/use-persistent-order'

function ThankYouContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [order, setOrder] = useState<any>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const { clearOrder } = usePersistentOrder()

  const orderId = searchParams.get('orderId')
  const customerName = searchParams.get('customerName')
  const tableName = searchParams.get('tableName')

  useEffect(() => {
    // Clear the active cart immediately when reaching thank you
    clearOrder()
  }, [])

  useEffect(() => {
    async function fetchDetails() {
      if (!orderId) {
        router.push('/checkout')
        return
      }
      
      const { data, error } = await getOrderDetails(orderId)
      if (data) {
        setOrder(data)
      }
      setLoading(false)
    }
    fetchDetails()
  }, [orderId, router])

  const handlePrint = () => {
    window.print()
  }

  const handleNewOrder = (data: any) => {
    const params = new URLSearchParams({
      customerName: data.customerName,
      customerPhone: data.customerPhone,
      guestCount: data.guestCount.toString(),
      orderType: data.orderType,
      step: data.orderType === 'takeaway' ? 'ordering' : 'table'
    })
    router.push(`/checkout?${params.toString()}`)
  }

  if (loading) {
    return (
      <div className="h-full flex flex-col items-center justify-center space-y-4">
        <Loader2 className="animate-spin text-accent-primary" size={40} />
        <p className="text-text-secondary animate-pulse">Loading order details...</p>
      </div>
    )
  }

  return (
    <div className="h-full flex flex-col items-center justify-center text-center p-6 relative">
      <CreateOrderModal open={modalOpen} onOpenChange={setModalOpen} onClose={handleNewOrder} />
      
      {/* Printable Receipt */}
      <div className="hidden print:block fixed inset-0 bg-white text-black p-10 font-mono text-left z-[100]">
        <div className="text-center border-b-2 border-dashed border-black pb-6 mb-6">
          <h2 className="text-2xl font-black uppercase tracking-tighter">TableTap POS</h2>
          <p className="text-sm mt-1">123 Restaurant Row, Food City</p>
          <p className="text-xs text-gray-600 mt-2">{new Date(order?.paid_at).toLocaleString()}</p>
        </div>
        
        <div className="space-y-1 mb-6 text-sm">
          <div className="flex justify-between">
            <span className="font-bold">Order Number:</span>
            <span>#{order?.order_number}</span>
          </div>
          <div className="flex justify-between">
            <span className="font-bold">Customer:</span>
            <span>{customerName}</span>
          </div>
          <div className="flex justify-between">
            <span className="font-bold">Table:</span>
            <span>{tableName}</span>
          </div>
        </div>

        <div className="border-b-2 border-dashed border-black pb-4 mb-4">
          <div className="flex justify-between text-xs font-bold uppercase mb-2">
            <span className="w-1/2">Item</span>
            <span className="w-1/4 text-center">Qty</span>
            <span className="w-1/4 text-right">Price</span>
          </div>
          <div className="space-y-2">
            {order?.order_items?.map((item: any, idx: number) => (
              <div key={idx} className="flex justify-between text-sm">
                <span className="w-1/2 truncate">{item.item_name}</span>
                <span className="w-1/4 text-center">{item.quantity}</span>
                <span className="w-1/4 text-right">${Number(item.line_total).toFixed(2)}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-1 text-right text-sm">
          <div className="flex justify-between">
            <span>Subtotal:</span>
            <span>${Number(order?.subtotal).toFixed(2)}</span>
          </div>
          <div className="flex justify-between">
            <span>Tax (8.25%):</span>
            <span>${Number(order?.tax_amount).toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-lg font-black border-t border-black pt-2 mt-2">
            <span>TOTAL:</span>
            <span>${Number(order?.total_amount).toFixed(2)}</span>
          </div>
        </div>

        <div className="mt-12 text-center text-[10px] uppercase tracking-widest text-gray-500">
          <p>Thank you for dining with us!</p>
          <p className="mt-1">Visit us again soon</p>
        </div>
      </div>

      <div className="w-24 h-24 bg-status-green/10 rounded-full flex items-center justify-center text-status-green mb-6 animate-pulse shadow-inner">
        <CheckCircle2 size={52} strokeWidth={2.5} />
      </div>
      
      <h1 className="text-5xl font-black text-text-primary tracking-tighter mb-4">Payment Successful!</h1>
      
      <div className="bg-background-secondary border border-border p-8 rounded-[2.5rem] shadow-2xl mb-10 max-w-lg w-full">
         <div className="flex justify-between items-center mb-6 pb-6 border-b border-border/50">
            <div className="text-left">
               <p className="text-xs font-bold text-text-secondary uppercase tracking-widest">Order Number</p>
               <p className="text-xl font-black text-accent-primary">#{order?.order_number}</p>
            </div>
            <div className="text-right">
               <p className="text-xs font-bold text-text-secondary uppercase tracking-widest">Total Paid</p>
               <p className="text-2xl font-black text-text-primary">${Number(order?.total_amount).toFixed(2)}</p>
            </div>
         </div>
         <div className="grid grid-cols-2 gap-6 text-left">
            <div>
               <p className="text-xs font-bold text-text-secondary uppercase tracking-widest mb-1">Customer</p>
               <p className="font-bold text-text-primary">{customerName}</p>
            </div>
            <div>
               <p className="text-xs font-bold text-text-secondary uppercase tracking-widest mb-1">Table / Type</p>
               <p className="font-bold text-text-primary">{tableName}</p>
            </div>
         </div>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-5">
        <button 
          onClick={handlePrint}
          className="px-10 py-5 bg-background-elevated border-2 border-border text-text-primary font-black rounded-3xl flex items-center gap-3 hover:bg-background-elevated/80 transition-all active:scale-95 shadow-xl group"
        >
          <Printer size={24} className="group-hover:rotate-12 transition-transform" /> Print Receipt
        </button>
        
        <button 
          onClick={() => router.push('/dashboard')}
          className="px-10 py-5 bg-accent-primary text-white font-black rounded-3xl shadow-xl shadow-accent-primary/20 hover:bg-accent-primary/90 transition-all active:scale-95 flex items-center gap-3"
        >
          <LayoutDashboard size={24} /> Dashboard
        </button>
        
        <button 
          onClick={() => setModalOpen(true)}
          className="px-10 py-5 bg-background-secondary border-2 border-border text-text-secondary font-black rounded-3xl hover:border-accent-primary/50 hover:text-text-primary transition-all active:scale-95 flex items-center gap-3"
        >
          <PlusCircle size={24} /> New Order
        </button>
      </div>
    </div>
  )
}

export default function ThankYouPage() {
  return (
    <Suspense fallback={
      <div className="h-full flex flex-col items-center justify-center space-y-4">
        <Loader2 className="animate-spin text-accent-primary" size={40} />
        <p className="text-text-secondary animate-pulse">Loading...</p>
      </div>
    }>
      <ThankYouContent />
    </Suspense>
  )
}
