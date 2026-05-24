import React, { useState } from "react"
import type { CreateMenuPayload } from "../types"

interface AddMenuModalProps {
    isOpen: boolean
    onClose: () => void
    onSave: (payload: CreateMenuPayload) => Promise<void>
}

export default function AddMenuModal({ isOpen, onClose, onSave }: AddMenuModalProps) {
    const [name, setName] = useState("")
    const [category, setCategory] = useState("pizza")
    const [price, setPrice] = useState("")
    const [banglaInput, setBanglaInput] = useState("")
    const [active, setActive] = useState(true)
    
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    if (!isOpen) return null

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setError(null)

        const numericPrice = parseInt(price, 10)
        if (isNaN(numericPrice) || numericPrice <= 0) {
            setError("দয়া করে একটি সঠিক দাম (০ এর বেশি) লিখুন।")
            return
        }

        // Process bangla keywords: split by comma, trim, and filter out empty strings
        const banglaKeywords = banglaInput
            .split(",")
            .map((k) => k.trim())
            .filter((k) => k.length > 0)

        if (banglaKeywords.length === 0) {
            setError("দয়া করে কমপক্ষে একটি বাংলা কি-ওয়ার্ড লিখুন (যেমন: পিৎজা, চিকেন)।")
            return
        }

        const payload: CreateMenuPayload = {
            name: name.trim(),
            category: category.toLowerCase(),
            price: numericPrice,
            bangla: banglaKeywords,
            active: active ? 1 : 0
        }

        try {
            setLoading(true)
            await onSave(payload)
            // Reset fields
            setName("")
            setCategory("pizza")
            setPrice("")
            setBanglaInput("")
            setActive(true)
            onClose()
        } catch (err: any) {
            setError(err.response?.data?.detail || "আইটেমটি তৈরি করতে কোনো সমস্যা হয়েছে।")
        } finally {
            setLoading(false)
        }
    }

    const categories = [
        { id: "pizza", label: "🍕 Pizza" },
        { id: "burger", label: "🍔 Burger" },
        { id: "drinks", label: "🥤 Drinks" },
        { id: "others", label: "🍛 Others" }
    ]

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm transition-all duration-300 animate-fadeIn">
            {/* Modal Body */}
            <div 
                className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden text-slate-100 transform transition-all scale-100 duration-200"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div className="px-6 py-4 bg-slate-950/50 border-b border-slate-800 flex justify-between items-center">
                    <div>
                        <h3 className="font-bold text-lg text-amber-500">➕ নতুন খাবার যোগ করুন</h3>
                        <p className="text-xs text-slate-400 mt-0.5">নতুন মেনু আইটেম তৈরি করতে নিচের তথ্যগুলো পূরণ করুন।</p>
                    </div>
                    <button 
                        onClick={onClose}
                        className="text-slate-400 hover:text-white transition-colors p-1 rounded-lg hover:bg-slate-800"
                    >
                        ✕
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
                    {error && (
                        <div className="p-3 bg-red-950/60 border border-red-800 text-red-200 text-xs rounded-xl flex items-center gap-2">
                            <span>⚠️</span> {error}
                        </div>
                    )}

                    {/* Name */}
                    <div className="space-y-1.5">
                        <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                            খাবারের নাম (ইংরেজিতে)
                        </label>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/30 rounded-xl outline-none transition-all text-sm text-slate-100"
                            placeholder="যেমন: Classic Chicken Pizza"
                            required
                            disabled={loading}
                        />
                    </div>

                    {/* Category Selection */}
                    <div className="space-y-1.5">
                        <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 block mb-1">
                            ক্যাটাগরি
                        </label>
                        <div className="flex flex-wrap gap-2">
                            {categories.map((cat) => (
                                <button
                                    key={cat.id}
                                    type="button"
                                    onClick={() => setCategory(cat.id)}
                                    className={`px-4 py-2 rounded-xl text-xs font-medium border transition-all ${
                                        category === cat.id
                                            ? "bg-amber-500/20 text-amber-400 border-amber-500/40 shadow-inner"
                                            : "bg-slate-950 text-slate-400 border-slate-800 hover:bg-slate-800 hover:text-slate-200"
                                    }`}
                                >
                                    {cat.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Grid for Price and Active Toggle */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {/* Price */}
                        <div className="space-y-1.5">
                            <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                                দাম (৳ Taka)
                            </label>
                            <div className="relative">
                                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 text-sm">৳</span>
                                <input
                                    type="number"
                                    value={price}
                                    onChange={(e) => setPrice(e.target.value)}
                                    className="w-full pl-8 pr-4 py-2.5 bg-slate-950 border border-slate-800 focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/30 rounded-xl outline-none transition-all text-sm font-semibold text-slate-100"
                                    placeholder="0"
                                    required
                                    min="1"
                                    disabled={loading}
                                />
                            </div>
                        </div>

                        {/* Active / Hidden Status Toggle */}
                        <div className="space-y-1.5 flex flex-col justify-end">
                            <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 block mb-2">
                                দৃশ্যমানতা (Status)
                            </label>
                            <label className="flex items-center gap-3 cursor-pointer bg-slate-950 p-2.5 rounded-xl border border-slate-800 hover:border-slate-700 transition-all select-none">
                                <input
                                    type="checkbox"
                                    checked={active}
                                    onChange={(e) => setActive(e.target.checked)}
                                    className="sr-only peer"
                                    disabled={loading}
                                />
                                <div className="relative w-10 h-6 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-500"></div>
                                <span className="text-xs font-medium text-slate-300">
                                    {active ? "🟢 Active (সবাই দেখবে)" : "🔴 Hidden (লুকানো থাকবে)"}
                                </span>
                            </label>
                        </div>
                    </div>

                    {/* Bangla Keywords */}
                    <div className="space-y-1.5">
                        <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex justify-between">
                            <span>বাংলা কি-ওয়ার্ডস (Bangla Keywords)</span>
                            <span className="text-[10px] text-slate-500 font-normal">কমা (,) দিয়ে আলাদা করুন</span>
                        </label>
                        <input
                            type="text"
                            value={banglaInput}
                            onChange={(e) => setBanglaInput(e.target.value)}
                            className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/30 rounded-xl outline-none transition-all text-sm text-slate-100"
                            placeholder="যেমন: চিকেন পিৎজা, বিবিকিউ পিৎজা, বারবিকিউ"
                            required
                            disabled={loading}
                        />
                        <p className="text-[10px] text-slate-500 leading-relaxed">
                            💡 এই বাংলা কি-ওয়ার্ডগুলো Telegram-এ কাস্টমার যখন বাংলা হরফে সার্চ করবে তখন খাবারটি খুঁজে পেতে সাহায্য করবে।
                        </p>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-3 pt-4 border-t border-slate-850">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 py-3 bg-slate-800 hover:bg-slate-750 text-slate-300 font-medium rounded-xl transition-all border border-slate-700 text-sm"
                            disabled={loading}
                        >
                            বাতিল
                        </button>
                        <button
                            type="submit"
                            className="flex-1 py-3 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-semibold rounded-xl transition-all shadow-lg shadow-amber-500/10 text-sm flex items-center justify-center gap-2"
                            disabled={loading}
                        >
                            {loading ? (
                                <>
                                    <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                    </svg>
                                    যোগ হচ্ছে...
                                </>
                            ) : (
                                "আইটেম যোগ করুন"
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}
