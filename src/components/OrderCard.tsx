import type { Order } from "../types"
import { updateStatus } from "../api/client"
import { useState } from "react"

interface Props {
    order: Order
    onUpdate: () => void
}

const STATUS_COLORS: Record<string, string> = {
    pending: "bg-yellow-100 text-yellow-700",
    preparing: "bg-blue-100 text-blue-700",
    delivered: "bg-green-100 text-green-700",
    cancelled: "bg-red-100 text-red-700",
}

const STATUS_LABELS: Record<string, string> = {
    pending: "⏳ Pending",
    preparing: "👨‍🍳 Preparing",
    delivered: "✅ Delivered",
    cancelled: "❌ Cancelled",
}

export default function OrderCard({ order, onUpdate }: Props) {
    const [loading, setLoading] = useState(false)

    const handleStatus = async (status: string) => {
        setLoading(true)
        await updateStatus(order.id, status)
        onUpdate()
        setLoading(false)
    }

    const time = new Date(order.created_at).toLocaleTimeString("bn-BD", {
        hour: "2-digit", minute: "2-digit"
    })

    return (
        <div className="bg-white rounded-xl shadow-sm p-5 border border-gray-100">
            {/* Header */}
            <div className="flex items-center justify-between mb-3">
                <div>
                    <span className="font-bold text-gray-800">Order #{order.id}</span>
                    <span className="text-xs text-gray-400 ml-2">{time}</span>
                </div>
                <span className={`text-xs px-3 py-1 rounded-full font-medium ${STATUS_COLORS[order.status]}`}>
                    {STATUS_LABELS[order.status]}
                </span>
            </div>

            {/* Items */}
            <div className="space-y-1 mb-3">
                {order.items.map(item => (
                    <div key={item.id} className="flex justify-between text-sm text-gray-600">
                        <span>{item.name} x{item.qty}</span>
                        <span>৳{item.price * item.qty}</span>
                    </div>
                ))}
            </div>

            {/* Divider */}
            <div className="border-t pt-2 mb-3">
                <div className="flex justify-between font-bold text-gray-800">
                    <span>Total</span>
                    <span>৳{order.total}</span>
                </div>
            </div>

            {/* Info */}
            <div className="text-xs text-gray-500 space-y-1 mb-4">
                <p>📍 {order.address}</p>
                <p>📱 {order.phone}</p>
            </div>

            {/* Actions */}
            {order.status === "pending" && (
                <div className="flex gap-2">
                    <button
                        onClick={() => handleStatus("preparing")}
                        disabled={loading}
                        className="flex-1 bg-blue-500 text-white text-sm py-2 rounded-lg hover:bg-blue-600 disabled:opacity-50"
                    >
                        👨‍🍳 Prepare
                    </button>
                    <button
                        onClick={() => handleStatus("cancelled")}
                        disabled={loading}
                        className="flex-1 bg-red-100 text-red-600 text-sm py-2 rounded-lg hover:bg-red-200 disabled:opacity-50"
                    >
                        ❌ Cancel
                    </button>
                </div>
            )}

            {order.status === "preparing" && (
                <button
                    onClick={() => handleStatus("delivered")}
                    disabled={loading}
                    className="w-full bg-green-500 text-white text-sm py-2 rounded-lg hover:bg-green-600 disabled:opacity-50"
                >
                    ✅ Mark Delivered
                </button>
            )}
        </div>
    )
}