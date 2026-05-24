import { useEffect, useState } from "react"
import axios from "axios"

interface Payment {
    id: number
    order_id: number
    trx_id: string
    phone_last4: string
    amount: number
    status: string
    created_at: string
}

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || "http://localhost:8000"
})

export default function Payments() {
    const [payments, setPayments] = useState<Payment[]>([])

    const fetchPayments = async () => {
        const res = await api.get("/payments/pending")
        setPayments(res.data)
    }

    const verify = async (id: number) => {
        await api.patch(`/payments/${id}/verify`)
        fetchPayments()
    }

    const reject = async (id: number) => {
        await api.patch(`/payments/${id}/reject`)
        fetchPayments()
    }

    useEffect(() => {
        fetchPayments()
        const interval = setInterval(fetchPayments, 15000)
        return () => clearInterval(interval)
    }, [])

    return (
        <div className="min-h-screen bg-gray-50 p-6">
            <h1 className="text-2xl font-bold text-gray-800 mb-6">
                💳 Pending Payments ({payments.length})
            </h1>

            {payments.length === 0 ? (
                <div className="text-center py-20 text-gray-400">
                    <p className="text-5xl mb-4">💳</p>
                    <p>কোনো pending payment নেই</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {payments.map(p => (
                        <div key={p.id} className="bg-white rounded-xl shadow-sm p-5 border border-gray-100">
                            <div className="flex justify-between mb-3">
                                <span className="font-bold">ORDER-{String(p.order_id).padStart(4, "0")}</span>
                                <span className="bg-yellow-100 text-yellow-700 text-xs px-2 py-1 rounded-full">
                                    ⏳ Pending
                                </span>
                            </div>

                            <div className="space-y-2 text-sm text-gray-600 mb-4">
                                <p>💰 Amount: <strong>৳{p.amount}</strong></p>
                                <p>🔑 TRX ID: <strong>{p.trx_id}</strong></p>
                                <p>📱 Last 4: <strong>****{p.phone_last4}</strong></p>
                                <p>🕐 {new Date(p.created_at).toLocaleTimeString()}</p>
                            </div>

                            <div className="flex gap-2">
                                <button
                                    onClick={() => verify(p.id)}
                                    className="flex-1 bg-green-500 text-white py-2 rounded-lg text-sm hover:bg-green-600"
                                >
                                    ✅ Verify
                                </button>
                                <button
                                    onClick={() => reject(p.id)}
                                    className="flex-1 bg-red-100 text-red-600 py-2 rounded-lg text-sm hover:bg-red-200"
                                >
                                    ❌ Reject
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}