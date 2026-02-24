'use client'

import { useState, useEffect } from 'react'
import { getDashboardStats } from '@/app/actions/dashboard'
import { cn } from '@/lib/utils'
import { Loader2, TrendingUp, DollarSign, Package, Calendar } from 'lucide-react'
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts'

const categoryColors = ['#a855f7', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#6366f1']

const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-background-secondary border border-border p-3 rounded-xl shadow-2xl backdrop-blur-md">
        <p className="text-[10px] font-bold text-text-secondary uppercase tracking-widest mb-1">{payload[0].payload.name || payload[0].payload.date}</p>
        <p className="text-lg font-black text-accent-primary">${payload[0].value.toFixed(2)}</p>
      </div>
    )
  }
  return null
}

export default function ReportsPage() {
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [days, setDays] = useState(7)

  useEffect(() => {
    async function fetchData() {
      setLoading(true)
      const result = await getDashboardStats(days)
      if (!result.error) {
        setData(result)
      }
      setLoading(false)
    }
    fetchData()
  }, [days])

  if (loading && !data) {
    return (
      <div className="h-full flex flex-col items-center justify-center space-y-4">
        <Loader2 className="animate-spin text-accent-primary" size={40} />
        <p className="text-text-secondary animate-pulse">Generating reports...</p>
      </div>
    )
  }

  return (
    <div className="space-y-8 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-text-primary tracking-tight">Business Reports</h1>
          <p className="text-text-secondary mt-1">Detailed analysis of your restaurant's financial health.</p>
        </div>
        <div className="flex gap-2">
           <div className="px-4 py-2 bg-background-secondary border border-border rounded-xl flex items-center gap-2 text-xs font-bold text-text-secondary">
              <Calendar size={14} className="text-accent-primary" />
              Last {days} Days
           </div>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <div className="bg-background-secondary border border-border p-6 rounded-[2rem] shadow-sm">
           <div className="w-10 h-10 bg-status-green/10 border border-status-green/20 rounded-xl flex items-center justify-center text-status-green mb-4">
              <DollarSign size={20} />
           </div>
           <p className="text-xs font-bold text-text-secondary uppercase tracking-widest">{days}D Revenue</p>
           <h3 className="text-3xl font-black text-text-primary mt-1">
             ${data?.weeklyStats.revenue.toFixed(2)}
           </h3>
           <p className="text-[10px] text-status-green font-bold mt-2 flex items-center gap-1">
              <TrendingUp size={12} /> Positive Trend
           </p>
        </div>

        <div className="bg-background-secondary border border-border p-6 rounded-[2rem] shadow-sm">
           <div className="w-10 h-10 bg-accent-primary/10 border border-accent-primary/20 rounded-xl flex items-center justify-center text-accent-primary mb-4">
              <Package size={20} />
           </div>
           <p className="text-xs font-bold text-text-secondary uppercase tracking-widest">Total Orders</p>
           <h3 className="text-3xl font-black text-text-primary mt-1">
             {data?.weeklyStats.orders}
           </h3>
           <p className="text-[10px] text-text-secondary font-bold mt-2">Volume for {days} days</p>
        </div>

        <div className="bg-background-secondary border border-border p-6 rounded-[2rem] shadow-sm">
           <div className="w-10 h-10 bg-status-amber/10 border border-status-amber/20 rounded-xl flex items-center justify-center text-status-amber mb-4">
              <TrendingUp size={20} />
           </div>
           <p className="text-xs font-bold text-text-secondary uppercase tracking-widest">Avg Daily Sale</p>
           <h3 className="text-3xl font-black text-text-primary mt-1">
             ${data?.weeklyStats.avgDailyRevenue.toFixed(2)}
           </h3>
           <p className="text-[10px] text-text-secondary font-bold mt-2">Consistent performance</p>
        </div>
      </div>

      <div className="bg-background-secondary border border-border rounded-[2.5rem] overflow-hidden shadow-2xl relative">
        {loading && (
          <div className="absolute inset-0 bg-background/20 backdrop-blur-[2px] z-10 flex items-center justify-center rounded-[2.5rem]">
             <Loader2 className="animate-spin text-accent-primary" size={32} />
          </div>
        )}
        <div className="p-8 border-b border-border flex justify-between items-center bg-background-elevated/20">
           <div>
              <h3 className="text-xl font-black text-text-primary">Sales Analytics</h3>
              <p className="text-sm text-text-secondary">Revenue trends for the past {days} days</p>
           </div>
           <div className="flex gap-2 bg-background-elevated p-1 rounded-xl border border-border">
              <button 
                onClick={() => setDays(7)}
                className={cn(
                  "px-4 py-1.5 rounded-lg text-xs font-black transition-all uppercase tracking-widest",
                  days === 7 ? "bg-accent-primary text-white shadow-sm" : "text-text-secondary hover:text-text-primary"
                )}
              >
                Weekly
              </button>
              <button 
                onClick={() => setDays(30)}
                className={cn(
                  "px-4 py-1.5 rounded-lg text-xs font-black transition-all uppercase tracking-widest",
                  days === 30 ? "bg-accent-primary text-white shadow-sm" : "text-text-secondary hover:text-text-primary"
                )}
              >
                Monthly
              </button>
           </div>
        </div>
        <div className="p-8 h-[400px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data?.chartData}>
              <defs>
                <linearGradient id="colorReports" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#a855f7" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#a855f7" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#262626" />
              <XAxis 
                dataKey="date" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fontSize: 11, fontWeight: 'bold', fill: '#737373' }} 
                dy={10}
              />
              <YAxis 
                axisLine={false} 
                tickLine={false} 
                tick={{ fontSize: 11, fontWeight: 'bold', fill: '#737373' }}
              />
              <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#a855f7', strokeWidth: 2 }} />
              <Area 
                type="monotone" 
                dataKey="revenue" 
                stroke="#a855f7" 
                strokeWidth={4}
                fillOpacity={1} 
                fill="url(#colorReports)" 
                animationDuration={2000}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
         {/* Best Sellers Segment */}
         <div className="bg-background-secondary border border-border rounded-[2.5rem] p-8 shadow-sm">
            <h3 className="text-xl font-black text-text-primary mb-6">Best Selling Items</h3>
            <div className="space-y-4">
               {data?.bestSellers.map((item: any, idx: number) => (
                 <div key={idx} className="flex items-center justify-between p-4 bg-background border border-border/50 rounded-2xl hover:border-accent-primary/50 transition-all group">
                    <div className="flex items-center gap-4">
                       <div className="w-10 h-10 rounded-xl bg-background-elevated flex items-center justify-center text-lg font-black text-accent-primary">
                          {idx + 1}
                       </div>
                       <div>
                          <p className="font-bold text-text-primary group-hover:text-accent-primary transition-colors">{item.name}</p>
                          <p className="text-[10px] text-text-secondary uppercase tracking-widest font-black">{item.quantity} Sold</p>
                       </div>
                    </div>
                    <div className="text-right">
                       <p className="font-black text-text-primary">${Number(item.revenue).toFixed(2)}</p>
                       <p className="text-[10px] text-status-green font-bold uppercase">Trending</p>
                    </div>
                 </div>
               ))}
               {!data?.bestSellers?.length && (
                 <p className="text-center py-10 text-text-secondary italic">No sales data available yet.</p>
               )}
            </div>
         </div>

         {/* Category Breakdown segment */}
         <div className="bg-background-secondary border border-border rounded-[2.5rem] p-8 shadow-sm">
            <h3 className="text-xl font-black text-text-primary mb-6">Sales by Category</h3>
            <div className="h-[300px] w-full">
               <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                     <Pie
                        data={data?.categoryBreakdown}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={5}
                        dataKey="value"
                        animationDuration={1500}
                     >
                        {data?.categoryBreakdown.map((entry: any, index: number) => (
                           <Cell key={`cell-${index}`} fill={categoryColors[index % categoryColors.length]} stroke="rgba(0,0,0,0)" />
                        ))}
                     </Pie>
                     <Tooltip content={<CustomTooltip />} />
                     <Legend 
                        verticalAlign="bottom" 
                        height={36}
                        formatter={(value) => <span className="text-xs font-black text-text-secondary uppercase tracking-tighter mx-2">{value}</span>}
                     />
                  </PieChart>
               </ResponsiveContainer>
            </div>
         </div>
      </div>
    </div>
  )
}
