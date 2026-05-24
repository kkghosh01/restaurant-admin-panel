import React, { useState, useEffect } from "react"
import type { MenuItem } from "../types"

interface EditPriceModalProps {
    item: MenuItem | null
    isOpen: boolean
    onClose: () => void
    onSave: (id: number, newPrice: number) => Promise<void>
}

export default function EditPriceModal({ item, isOpen, onClose, onSave }: EditPriceModalProps) {
    const [price, setPrice] = useState<string>("")
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        if (item) {
            setPrice(item.price.toString())
            setError(null)
        }
    }, [item, isOpen])

    if (!isOpen || !item) return null

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        const numericPrice = parseInt(price, 10)
        if (isNaN(numericPrice) || numericPrice <= 0) {
            setError("দয়া করে একটি সঠিক দাম (০ এর বেশি) লিখুন।")
            return
        }

        try {
            setLoading(true)
            setError(null)
            await onSave(item.id, numericPrice)
            onClose()
        } catch (err: any) {
            setError(err.response?.data?.detail || "দাম আপডেট করতে সমস্যা হয়েছে।")
        } finally {
            setLoading(false)
        }
    }

    const adjustPrice = (amount: number) => {
        const current = parseInt(price, 10) || 0
        const updated = Math.max(0, current + amount)
        setPrice(updated.toString())
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm transition-all duration-300 animate-fadeIn">
            {/* Modal Body */}
            <div 
                className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden text-slate-100 transform transition-all scale-100 duration-200"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div className="px-6 py-4 bg-slate-950/50 border-b border-slate-800 flex justify-between items-center">
                    <div>
                        <h3 className="font-bold text-lg text-amber-500">💰 দাম পরিবর্তন করুন</h3>
                        <p className="text-xs text-slate-400 mt-0.5">{item.name}</p>
                    </div>
                    <button 
                        onClick={onClose}
                        className="text-slate-400 hover:text-white transition-colors p-1 rounded-lg hover:bg-slate-800"
                    >
                        ✕
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    {error && (
                        <div className="p-3 bg-red-950/60 border border-red-800 text-red-200 text-xs rounded-xl flex items-center gap-2">
                            <span>⚠️</span> {error}
                        </div>
                    )}

                    <div className="space-y-2">
                        <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                            নতুন দাম (৳ Taka)
                        </label>
                        <div className="relative">
                            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 font-medium">৳</span>
                            <input
                                type="number"
                                value={price}
                                onChange={(e) => setPrice(e.target.value)}
                                className="w-full pl-9 pr-4 py-3 bg-slate-950 border border-slate-800 focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/30 rounded-xl outline-none transition-all text-lg font-bold text-slate-100"
                                placeholder="0"
                                required
                                min="1"
                                disabled={loading}
                            />
                        </div>
                    </div>

                    {/* Quick Adjustments */}
                    <div className="space-y-1.5">
                        <span className="text-[11px] uppercase tracking-wider text-slate-500">
                            সহজে দাম পরিবর্তন করুন
                        </span>
                        <div className="flex gap-2">
                            <button
                                type="button"
                                onClick={() => adjustPrice(10)}
                                className="flex-1 py-1.5 text-xs font-medium bg-slate-800 hover:bg-amber-500/10 hover:text-amber-400 border border-slate-700/60 hover:border-amber-500/30 rounded-lg transition-all"
                            >
                                +৳১০
                            </button>
                            <button
                                type="button"
                                onClick={() => adjustPrice(50)}
                                className="flex-1 py-1.5 text-xs font-medium bg-slate-800 hover:bg-amber-500/10 hover:text-amber-400 border border-slate-700/60 hover:border-amber-500/30 rounded-lg transition-all"
                            >
                                +৳৫০
                            </button>
                            <button
                                type="button"
                                onClick={() => adjustPrice(100)}
                                className="flex-1 py-1.5 text-xs font-medium bg-slate-800 hover:bg-amber-500/10 hover:text-amber-400 border border-slate-700/60 hover:border-amber-500/30 rounded-lg transition-all"
                            >
                                +৳১০০
                            </button>
                            <button
                                type="button"
                                onClick={() => adjustPrice(-50)}
                                className="flex-1 py-1.5 text-xs font-medium bg-slate-800 hover:bg-red-500/10 hover:text-red-400 border border-slate-700/60 hover:border-red-500/30 rounded-lg transition-all"
                            >
                                -৳৫০
                            </button>
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-3 pt-2">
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
                                    সংরক্ষণ হচ্ছে...
                                </>
                            ) : (
                                "আপডেট করুন"
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}
