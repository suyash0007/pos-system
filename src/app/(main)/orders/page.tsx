'use client'

import { useState, useEffect } from 'react'
import { getPaginatedOrders } from '@/app/actions/orders'
import { 
  ChevronLeft, 
  ChevronRight, 
  Search, 
  Calendar as CalendarIcon, 
  Filter, 
  Receipt,
  Download,
  Loader2,
  ArrowLeft
} from 'lucide-react'
import { format } from 'date-fns'
import { cn } from '@/lib/utils'
import Link from 'next/link'

export default function OrdersPage() {
  const [orders, setOrders] = useState<any[]>([])
  const [metadata, setMetadata] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [isFilterVisible, setIsFilterVisible] = useState(false)

  const fetchOrders = async () => {
    setLoading(true)
    const result = await getPaginatedOrders({
      page,
      pageSize: 10,
      search,
      startDate: startDate ? new Date(startDate).toISOString() : undefined,
      endDate: endDate ? new Date(endDate).toISOString() : undefined
    })

    if (!result.error) {
      setOrders(result.data || [])
      setMetadata(result.metadata)
    }
    setLoading(false)
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      setPage(1)
      fetchOrders()
    }, 500)
    return () => clearTimeout(timer)
  }, [search])

  useEffect(() => {
    fetchOrders()
  }, [page, startDate, endDate])

  const handleReset = () => {
    setSearch('')
    setStartDate('')
    setEndDate('')
    setPage(1)
  }

  const handleExport = () => {
    if (orders.length === 0) return
    
    // Create CSV content
    const headers = ['Order Reference', 'Date', 'Time', 'Type', 'Status', 'Total Amount']
    const rows = orders.map(order => [
      order.order_number,
      format(new Date(order.created_at), 'MMM dd yyyy'),
      format(new Date(order.created_at), 'hh:mm a'),
      order.order_type,
      order.status,
      Number(order.total_amount).toFixed(2)
    ])
    
    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.join(','))
    ].join('\n')
    
    // Download trigger
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    const url = URL.createObjectURL(blob)
    link.setAttribute('href', url)
    link.setAttribute('download', `orders_export_${format(new Date(), 'yyyy-MM-dd')}.csv`)
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-20">
      <div className="flex flex-col gap-6 bg-background-elevated/10 p-6 rounded-3xl border border-border/50">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link href="/dashboard" className="w-10 h-10 rounded-2xl bg-background-secondary border border-border flex items-center justify-center hover:bg-background-elevated transition-colors shadow-sm">
              <ArrowLeft size={18} />
            </Link>
            <div>
              <h1 className="text-3xl font-black text-text-primary tracking-tight">Order Management</h1>
              <p className="text-text-secondary text-sm font-medium">Browse, filter and audit all transactions.</p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2 items-center">
            <div className="relative w-full sm:w-[300px]">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-text-secondary" size={18} />
              <input 
                type="text"
                placeholder="Search Order #..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full h-12 bg-background-secondary border border-border rounded-2xl pl-12 pr-5 text-text-primary focus:ring-2 focus:ring-accent-primary transition-all font-bold placeholder:font-medium placeholder:text-text-secondary/50 text-sm shadow-sm"
              />
            </div>
            <div className="flex gap-2 w-full sm:w-auto">
              <button 
                onClick={() => setIsFilterVisible(!isFilterVisible)}
                className={cn(
                  "h-12 px-6 rounded-2xl border flex items-center justify-center gap-2 font-bold transition-all shadow-sm flex-1 sm:flex-initial",
                  isFilterVisible ? "bg-accent-primary border-accent-primary text-white" : "bg-background-secondary border-border text-text-secondary hover:border-border/80"
                )}
              >
                <Filter size={18} /> Filters
              </button>
              <button 
                onClick={handleExport}
                disabled={orders.length === 0}
                className="h-12 px-6 rounded-2xl bg-background-secondary border border-border text-text-secondary hover:border-border/80 flex items-center justify-center gap-2 font-bold transition-all shadow-sm active:scale-95 flex-1 sm:flex-initial disabled:opacity-50"
              >
                <Download size={18} /> Export
              </button>
            </div>
          </div>
        </div>
      </div>

      {isFilterVisible && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-8 bg-background-secondary border border-border rounded-[2.5rem] shadow-xl animate-in fade-in slide-in-from-top-4 duration-300">
          <div className="space-y-3">
            <label className="text-[10px] font-black uppercase tracking-widest text-text-secondary ml-1">From Date</label>
            <div className="relative">
              <CalendarIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-text-secondary" size={18} />
              <input 
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full h-14 bg-background-elevated border border-border rounded-2xl pl-12 pr-5 text-text-primary focus:ring-2 focus:ring-accent-primary transition-all font-bold"
              />
            </div>
          </div>

          <div className="space-y-3">
            <label className="text-[10px] font-black uppercase tracking-widest text-text-secondary ml-1">To Date</label>
            <div className="relative flex items-center gap-3">
              <CalendarIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-text-secondary" size={18} />
              <input 
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full h-14 bg-background-elevated border border-border rounded-2xl pl-12 pr-5 text-text-primary focus:ring-2 focus:ring-accent-primary transition-all font-bold flex-1"
              />
              <button 
                onClick={handleReset}
                className="h-14 px-6 rounded-2xl border border-status-red/20 text-status-red hover:bg-status-red/5 font-bold transition-all text-sm shadow-sm"
              >
                Reset
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="bg-background-secondary border border-border rounded-[2.5rem] overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border bg-background-elevated/20">
                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-text-secondary">Order Reference</th>
                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-text-secondary">Timestamp</th>
                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-text-secondary">Type</th>
                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-text-secondary">Status</th>
                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-text-secondary text-right">Total Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td colSpan={5} className="px-8 py-6">
                      <div className="h-6 bg-background-elevated rounded-xl w-full opacity-50"></div>
                    </td>
                  </tr>
                ))
              ) : orders.length > 0 ? (
                orders.map((order) => (
                  <tr key={order.id} className="hover:bg-background-elevated/10 transition-colors group">
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-3">
                         <div className="w-10 h-10 bg-accent-primary/5 border border-accent-primary/10 rounded-xl flex items-center justify-center text-accent-primary">
                            <Receipt size={18} />
                         </div>
                         <span className="font-bold text-text-primary group-hover:text-accent-primary transition-colors">{order.order_number}</span>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex flex-col">
                        <span className="text-sm font-bold text-text-primary">{format(new Date(order.created_at), 'MMM dd, yyyy')}</span>
                        <span className="text-[10px] text-text-secondary font-mono uppercase">{format(new Date(order.created_at), 'hh:mm a')}</span>
                      </div>
                    </td>
                    <td className="px-8 py-6 uppercase">
                      <span className={cn(
                        "text-[10px] font-black px-3 py-1 rounded-lg border",
                        order.order_type === 'takeaway' ? "bg-status-amber/5 border-status-amber/20 text-status-amber" : "bg-status-blue/5 border-status-blue/20 text-status-blue"
                      )}>
                        {order.order_type}
                      </span>
                    </td>
                    <td className="px-8 py-6">
                      <span className="text-[10px] font-black px-3 py-1 rounded-lg bg-status-green/5 border border-status-green/20 text-status-green uppercase">
                        {order.status}
                      </span>
                    </td>
                    <td className="px-8 py-6 text-right">
                      <span className="text-lg font-black text-text-primary font-mono tracking-tighter">${Number(order.total_amount).toFixed(2)}</span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="px-8 py-32 text-center">
                    <div className="flex flex-col items-center justify-center space-y-4">
                      <div className="w-20 h-20 bg-background-elevated rounded-full flex items-center justify-center text-3xl">📭</div>
                      <div>
                        <p className="text-text-primary font-bold text-xl">No orders found</p>
                        <p className="text-text-secondary text-sm">Try adjusting your filters or search terms.</p>
                      </div>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {metadata && metadata.total > 0 && (
          <div className="px-8 py-6 border-t border-border bg-background-elevated/10 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-xs text-text-secondary font-bold">
              Showing <span className="text-text-primary">{(page - 1) * 10 + 1}</span> to <span className="text-text-primary">{Math.min(page * 10, metadata.total)}</span> of <span className="text-text-primary">{metadata.total}</span> entries
              <span className="ml-2 opacity-50">• 10 per page</span>
            </p>
            
            <div className="flex gap-2">
              <button 
                disabled={page === 1}
                onClick={() => setPage(page - 1)}
                className="h-10 px-4 rounded-xl bg-background-secondary border border-border flex items-center justify-center gap-2 disabled:opacity-30 hover:bg-background-elevated transition-colors shadow-sm text-xs font-bold text-text-secondary"
              >
                <ChevronLeft size={16} /> Previous
              </button>
              
              <div className="hidden sm:flex gap-2">
                {Array.from({ length: metadata.totalPages || 1 }).map((_, i) => {
                  const p = i + 1;
                  if (metadata.totalPages > 5 && Math.abs(p - page) > 2 && p !== 1 && p !== metadata.totalPages) return null;
                  
                  return (
                    <button 
                      key={p}
                      onClick={() => setPage(p)}
                      className={cn(
                        "w-10 h-10 rounded-xl border font-black text-xs transition-all shadow-sm",
                        page === p ? "bg-accent-primary border-accent-primary text-white scale-110" : "bg-background-secondary border-border text-text-secondary hover:bg-background-elevated"
                      )}
                    >
                      {p}
                    </button>
                  )
                })}
              </div>

              <button 
                disabled={page === (metadata.totalPages || 1)}
                onClick={() => setPage(page + 1)}
                className="h-10 px-4 rounded-xl bg-background-secondary border border-border flex items-center justify-center gap-2 disabled:opacity-30 hover:bg-background-elevated transition-colors shadow-sm text-xs font-bold text-text-secondary"
              >
                Next <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
