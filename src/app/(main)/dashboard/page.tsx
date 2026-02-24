'use client'

import { useState, useEffect } from 'react'
import { getDashboardStats } from '@/app/actions/dashboard'
import { Loader2, TrendingUp, Package, DollarSign, AlertCircle, Clock } from 'lucide-react'
import { format } from 'date-fns'
import Link from 'next/link'
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts'

const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-background-secondary border border-border p-3 rounded-xl shadow-2xl backdrop-blur-md">
        <p className="text-[10px] font-bold text-text-secondary uppercase tracking-widest mb-1">{payload[0].payload.date}</p>
        <p className="text-lg font-black text-accent-primary">${payload[0].value.toFixed(2)}</p>
      </div>
    )
  }
  return null
}

export default function DashboardPage() {
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  const fetchStats = async () => {
    setLoading(true)
    const result = await getDashboardStats()
    if (!result.error) {
      setData(result)
    }
    setLoading(false)
  }

  useEffect(() => {
    fetchStats()
  }, [])

  if (loading) {
    return (
      <div className="h-full flex flex-col items-center justify-center space-y-4">
        <Loader2 className="animate-spin text-accent-primary" size={40} />
        <p className="text-text-secondary animate-pulse">Analyzing restaurant performance...</p>
      </div>
    )
  }

  const statsList = [
    { 
      label: "Today's Revenue", 
      value: `$${data?.stats.revenue.toFixed(2)}`, 
      icon: <DollarSign className="text-status-green" size={20} />, 
      color: "border-status-green/20 bg-status-green/5" 
    },
    { 
      label: "Orders Today", 
      value: data?.stats.orders.toString(), 
      icon: <Package className="text-accent-primary" size={20} />, 
      color: "border-accent-primary/20 bg-accent-primary/5" 
    },
    { 
      label: "Avg. Sale", 
      value: `$${data?.stats.avgValue.toFixed(2)}`, 
      icon: <TrendingUp className="text-status-amber" size={20} />, 
      color: "border-status-amber/20 bg-status-amber/5" 
    },
    { 
      label: "Low Stock Alert", 
      value: data?.stats.lowStock.toString(), 
      icon: <AlertCircle className="text-status-red" size={20} />, 
      color: "border-status-red/20 bg-status-red/5" 
    },
  ]

  return (
    <div className="space-y-8 pb-10">
      <div>
        <h1 className="text-3xl font-bold text-text-primary tracking-tight">Overview</h1>
        <p className="text-text-secondary mt-1">Welcome back! Here's what's happening today.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {statsList.map((stat) => (
          <div key={stat.label} className={`border p-6 rounded-2xl shadow-sm transition-all hover:scale-[1.02] ${stat.color}`}>
            <div className="flex justify-between items-start mb-3">
              <span className="p-2 rounded-lg bg-background-secondary border border-border/50 shadow-sm">
                {stat.icon}
              </span>
            </div>
            <p className="text-xs font-bold text-text-secondary uppercase tracking-widest">{stat.label}</p>
            <h3 className="text-3xl font-black text-text-primary mt-1">{stat.value}</h3>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 bg-background-secondary border border-border rounded-[2rem] overflow-hidden shadow-sm flex flex-col">
          <div className="p-6 border-b border-border flex justify-between items-center bg-background-elevated/20">
            <h3 className="text-lg font-bold text-text-primary flex items-center gap-2">
              <Clock size={18} className="text-accent-primary" /> Weekly Performance
            </h3>
            <span className="text-[10px] font-black uppercase tracking-widest text-text-secondary bg-background-elevated px-3 py-1 rounded-full border border-border">
              Revenue (USD)
            </span>
          </div>
          <div className="p-6 h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data?.chartData}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#262626" />
                <XAxis 
                  dataKey="date" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fontWeight: 'bold', fill: '#737373' }} 
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fontWeight: 'bold', fill: '#737373' }}
                />
                <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#3b82f6', strokeWidth: 2 }} />
                <Area 
                  type="monotone" 
                  dataKey="revenue" 
                  stroke="#3b82f6" 
                  strokeWidth={4}
                  fillOpacity={1} 
                  fill="url(#colorRev)" 
                  animationDuration={1500}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
        
        <div className="bg-background-secondary border border-border rounded-[2rem] overflow-hidden shadow-sm flex flex-col">
          <div className="p-6 border-b border-border flex justify-between items-center bg-background-elevated/20">
            <h3 className="text-lg font-bold text-text-primary flex items-center gap-2">
              <Clock size={18} className="text-accent-primary" /> Recent Orders
            </h3>
            <Link 
              href="/orders" 
              className="text-[10px] font-black bg-accent-primary/10 text-accent-primary px-4 py-1.5 rounded-xl border border-accent-primary/20 hover:bg-accent-primary hover:text-white transition-all shadow-sm active:scale-95 flex items-center gap-2 uppercase tracking-widest"
            >
              Manage
            </Link>
          </div>
          <div className="divide-y divide-border overflow-y-auto max-h-[300px]">
            {data?.recentOrders.length > 0 ? (
              data.recentOrders.map((order: any) => (
                <div key={order.id} className="p-4 flex items-center justify-between hover:bg-background-elevated/30 transition-colors">
                  <div>
                    <p className="text-sm font-bold text-text-primary">{order.order_number}</p>
                    <p className="text-[10px] text-text-secondary font-mono">
                      {format(new Date(order.created_at), 'HH:mm • MMM dd')}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-black text-accent-primary font-mono">${Number(order.total_amount).toFixed(2)}</p>
                    <span className="text-[10px] font-black uppercase tracking-tighter px-2 py-0.5 rounded-md bg-status-green/10 text-status-green border border-status-green/20">
                      Paid
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div className="flex flex-col items-center justify-center h-[240px] text-center p-6">
                <p className="text-sm text-text-secondary italic">No sales recorded yet today.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
