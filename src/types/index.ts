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

// ─── Menu Types ─────────────────────────────────────
export interface MenuItem {
    id: number
    category: string
    name: string
    bangla: string[]
    aliases?: string[]
    price: number
    active: number // 1 = active, 0 = hidden
}

export interface CreateMenuPayload {
    name: string
    category: string
    price: number
    bangla: string[]
    active: number
}

export interface UpdatePricePayload {
    price: number
}