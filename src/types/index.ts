export interface OrderItem {
    id: number
    name: string
    price: number
    qty: number
}

export interface Order {
    id: number
    user_id: number
    address: string
    phone: string
    total: number
    status: "pending" | "preparing" | "delivered" | "cancelled"
    created_at: string
    items: OrderItem[]
}

export interface RevenueStats {
    today_revenue: number
    total_revenue: number
    total_orders: number
    pending_count: number
}