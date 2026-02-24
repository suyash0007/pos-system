'use server'

import { createClient } from '@/utils/supabase/server'

export async function getDashboardStats(days: number = 7) {
    const supabase = createClient()
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const startDate = new Date()
    startDate.setDate(startDate.getDate() - (days - 1))
    startDate.setHours(0, 0, 0, 0)

    // 1. Fetch Orders for the requested period
    const { data: allOrders, error: ordersError } = await supabase
        .from('orders')
        .select('*')
        .gte('created_at', startDate.toISOString())
        .order('created_at', { ascending: true })

    if (ordersError) return { error: ordersError.message }

    // 2. Filter for Today's Stats
    const todayStr = today.toISOString().split('T')[0]
    const todayOrders = allOrders?.filter(o => o.created_at.startsWith(todayStr)) || []

    // 3. Group by Date for Chart
    const performanceData: Record<string, number> = {}
    for (let i = 0; i < days; i++) {
        const d = new Date()
        d.setDate(d.getDate() - i)
        performanceData[d.toISOString().split('T')[0]] = 0
    }

    allOrders?.forEach(order => {
        const date = order.created_at.split('T')[0]
        if (performanceData[date] !== undefined) {
            performanceData[date] += Number(order.total_amount)
        }
    })

    const chartData = Object.entries(performanceData)
        .map(([date, revenue]) => ({
            date: days <= 7
                ? new Date(date).toLocaleDateString('en-US', { weekday: 'short' })
                : new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
            revenue,
            rawDate: date
        }))
        .sort((a, b) => a.rawDate.localeCompare(b.rawDate))

    // 4. Fetch Low Stock Ingredients
    const { data: ingredients } = await supabase
        .from('ingredients')
        .select('*')
    const lowStockCount = ingredients?.filter(i => i.current_stock <= i.reorder_threshold).length || 0

    // 5. Fetch Recent Orders (Absolute Latest 5)
    const { data: recentOrders } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(5)

    // 6. Fetch Order Items (Always last 7 days for Best Sellers/Category trends)
    const sevenDaysAgo = new Date()
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6)
    const { data: orderItemsData } = await supabase
        .from('order_items')
        .select(`
            quantity,
            line_total,
            item_name,
            menu_item_id,
            menu_items (category_id, categories (name))
        `)
        .gte('created_at', sevenDaysAgo.toISOString())

    // 7. Calculate Best Sellers
    const itemSales: Record<string, { name: string, quantity: number, revenue: number }> = {}
    orderItemsData?.forEach(item => {
        if (!itemSales[item.menu_item_id]) {
            itemSales[item.menu_item_id] = { name: item.item_name, quantity: 0, revenue: 0 }
        }
        const s = itemSales[item.menu_item_id]
        if (s) {
            s.quantity += item.quantity
            s.revenue += Number(item.line_total)
        }
    })
    const bestSellers = Object.values(itemSales).sort((a, b) => b.quantity - a.quantity).slice(0, 5)

    // 8. Calculate Category Breakdown
    const categorySales: Record<string, number> = {}
    orderItemsData?.forEach(item => {
        const catName = (item.menu_items as any)?.categories?.name || 'Uncategorized'
        categorySales[catName] = (categorySales[catName] || 0) + Number(item.line_total)
    })
    const categoryBreakdown = Object.entries(categorySales).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value)

    const ordersCountToday = todayOrders.length
    const totalRevenueToday = todayOrders.reduce((acc, curr) => acc + Number(curr.total_amount), 0)
    const avgOrderValueToday = ordersCountToday > 0 ? totalRevenueToday / ordersCountToday : 0
    const totalRevenuePeriod = allOrders?.reduce((acc, curr) => acc + Number(curr.total_amount), 0) || 0

    return {
        stats: {
            revenue: totalRevenueToday,
            orders: ordersCountToday,
            avgValue: avgOrderValueToday,
            lowStock: lowStockCount
        },
        weeklyStats: {
            revenue: totalRevenuePeriod,
            orders: allOrders?.length || 0,
            avgDailyRevenue: totalRevenuePeriod / days
        },
        recentOrders: recentOrders || [],
        bestSellers,
        categoryBreakdown,
        chartData
    }
}
