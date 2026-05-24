import axios from "axios"
import type { Order, RevenueStats } from "../types"

export const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || "http://localhost:8000",
})

// ─── Orders ──────────────────────────────────────────
export const getOrders = () =>
    api.get<Order[]>("/orders/").then(r => r.data)

export const getOrder = (id: number) =>
    api.get<Order>(`/orders/${id}`).then(r => r.data)

export const updateStatus = (id: number, status: string) =>
    api.patch<Order>(`/orders/${id}/status`, { status }).then(r => r.data)

export const getStats = () =>
    api.get<RevenueStats>("/orders/stats/revenue").then(r => r.data)

