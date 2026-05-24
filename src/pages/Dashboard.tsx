import { useEffect, useState } from "react"
import { getStats, getOrders } from "../api/client"
import type { Order, RevenueStats } from "../types"
import StatsCard from "../components/StatsCard"
import OrderCard from "../components/OrderCard"

export default function Dashboard() {
    const [stats, setStats] = useState<RevenueStats | null>(null)
    const [orders, setOrders] = useState<Order[]>([])

    const fetchData = async () => {
        try {
            const s = await getStats()
            setStats(s)
        } catch (error) {
            console.error("❌ Failed to fetch revenue stats from API:", error)
        }

        try {
            const o = await getOrders()
            setOrders(o)
        } catch (error) {
            console.error("❌ Failed to fetch orders from API:", error)
        }
    }

    useEffect(() => {
        fetchData()
        // ✅ Auto refresh every 30 seconds
        const interval = setInterval(fetchData, 30000)
        return () => clearInterval(interval)
    }, [])

    const pendingOrders = orders.filter(o => o.status === "pending")
    const activeOrders = orders.filter(o => o.status === "preparing")

    return (
        <div className="min-h-screen bg-gray-50 p-6">
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-2xl font-bold text-gray-800">🍕 Spice Garden</h1>
                <p className="text-gray-500 text-sm">Admin Dashboard</p>
            </div>

            {/* Stats */}
            {stats && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                    <StatsCard
                        title="আজকের আয়"
                        value={`৳${stats.today_revenue}`}
                        icon="💰"
                        color="border-green-400"
                    />
                    <StatsCard
                        title="মোট আয়"
                        value={`৳${stats.total_revenue}`}
                        icon="📈"
                        color="border-blue-400"
                    />
                    <StatsCard
                        title="মোট Orders"
                        value={stats.total_orders}
                        icon="📦"
                        color="border-purple-400"
                    />
                    <StatsCard
                        title="Pending"
                        value={stats.pending_count}
                        icon="⏳"
                        color="border-yellow-400"
                    />
                </div>
            )}

            {/* Pending Orders */}
            {pendingOrders.length > 0 && (
                <div className="mb-8">
                    <h2 className="text-lg font-bold text-gray-700 mb-4">
                        ⏳ New Orders ({pendingOrders.length})
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {pendingOrders.map(order => (
                            <OrderCard key={order.id} order={order} onUpdate={fetchData} />
                        ))}
                    </div>
                </div>
            )}

            {/* Active Orders */}
            {activeOrders.length > 0 && (
                <div className="mb-8">
                    <h2 className="text-lg font-bold text-gray-700 mb-4">
                        👨‍🍳 Preparing ({activeOrders.length})
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {activeOrders.map(order => (
                            <OrderCard key={order.id} order={order} onUpdate={fetchData} />
                        ))}
                    </div>
                </div>
            )}

            {/* Empty state */}
            {pendingOrders.length === 0 && activeOrders.length === 0 && (
                <div className="text-center py-20 text-gray-400">
                    <p className="text-5xl mb-4">🍕</p>
                    <p className="text-lg">কোনো active order নেই</p>
                    <p className="text-sm">নতুন order আসলে এখানে দেখাবে</p>
                </div>
            )}

            {/* Refresh button */}
            <div className="fixed bottom-6 right-6">
                <button
                    onClick={fetchData}
                    className="bg-orange-500 text-white px-4 py-3 rounded-full shadow-lg hover:bg-orange-600"
                >
                    🔄 Refresh
                </button>
            </div>
        </div>
    )
}