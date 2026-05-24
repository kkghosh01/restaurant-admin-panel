import type { MenuItem } from "../types"

interface MenuTableProps {
    items: MenuItem[]
    onEditPrice: (item: MenuItem) => void
    onToggleActive: (id: number, currentActive: number) => Promise<void>
}

export default function MenuTable({ items, onEditPrice, onToggleActive }: MenuTableProps) {
    
    const getCategoryBadge = (category: string) => {
        const cat = category.toLowerCase()
        if (cat === "pizza") {
            return (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                    🍕 Pizza
                </span>
            )
        }
        if (cat === "burger") {
            return (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-orange-500/10 text-orange-400 border border-orange-500/20">
                    🍔 Burger
                </span>
            )
        }
        if (cat === "drinks") {
            return (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                    🥤 Drinks
                </span>
            )
        }
        return (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-slate-500/10 text-slate-400 border border-slate-500/20">
                🍛 Others
            </span>
        )
    }

    if (items.length === 0) {
        return (
            <div className="text-center py-16 bg-slate-900 border border-slate-800 rounded-2xl p-8">
                <p className="text-5xl mb-4 text-slate-650">🍽️</p>
                <h4 className="text-lg font-bold text-slate-300">কোনো খাবার পাওয়া যায়নি</h4>
                <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">
                    আপনার সার্চ বা ফিল্টার পরিবর্তন করে দেখুন অথবা "খাবার যোগ করুন" বাটনে ক্লিক করে নতুন খাবার যুক্ত করুন।
                </p>
            </div>
        )
    }

    return (
        <div className="w-full">
            {/* Desktop View */}
            <div className="hidden md:block overflow-hidden bg-slate-900 border border-slate-800 rounded-2xl shadow-xl">
                <table className="w-full text-left border-collapse text-slate-200">
                    <thead>
                        <tr className="bg-slate-950/70 border-b border-slate-800 text-slate-400 text-xs font-semibold uppercase tracking-wider">
                            <th className="py-4 px-6">খাবারের নাম (Name)</th>
                            <th className="py-4 px-6">ক্যাটাগরি</th>
                            <th className="py-4 px-6">মূল্য (Price)</th>
                            <th className="py-4 px-6">বাংলা কি-ওয়ার্ডস</th>
                            <th className="py-4 px-6">স্ট্যাটাস (Visibility)</th>
                            <th className="py-4 px-6 text-right">অ্যাকশন</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60">
                        {items.map((item) => (
                            <tr 
                                key={item.id} 
                                className={`hover:bg-slate-850/50 transition-all duration-150 group ${
                                    item.active === 0 ? "opacity-70" : ""
                                }`}
                            >
                                {/* Name */}
                                <td className="py-4 px-6">
                                    <div className="font-semibold text-slate-100 group-hover:text-amber-500 transition-colors">
                                        {item.name}
                                    </div>
                                    <span className="text-[10px] text-slate-500 block mt-0.5">ID: #{String(item.id).padStart(3, "0")}</span>
                                </td>

                                {/* Category */}
                                <td className="py-4 px-6">{getCategoryBadge(item.category)}</td>

                                {/* Price */}
                                <td className="py-4 px-6">
                                    <span className="text-base font-bold text-slate-100">৳{item.price}</span>
                                </td>

                                {/* Bangla Keywords */}
                                <td className="py-4 px-6">
                                    <div className="flex flex-wrap gap-1 max-w-xs">
                                        {item.bangla.map((tag, idx) => (
                                            <span 
                                                key={idx}
                                                className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700/50 hover:border-slate-600 transition-colors"
                                            >
                                                {tag}
                                            </span>
                                        ))}
                                    </div>
                                </td>

                                {/* Status Active / Hidden */}
                                <td className="py-4 px-6">
                                    <button
                                        onClick={() => onToggleActive(item.id, item.active)}
                                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border outline-none cursor-pointer ${
                                            item.active === 1
                                                ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/20 shadow-sm"
                                                : "bg-slate-850 text-slate-400 border-slate-800 hover:bg-slate-800"
                                        }`}
                                    >
                                        <span className={`w-2 h-2 rounded-full ${item.active === 1 ? "bg-emerald-400 animate-pulse" : "bg-slate-500"}`} />
                                        {item.active === 1 ? "Active" : "Hidden"}
                                    </button>
                                </td>

                                {/* Actions */}
                                <td className="py-4 px-6 text-right">
                                    <div className="flex gap-2 justify-end opacity-90 group-hover:opacity-100 transition-all">
                                        <button
                                            onClick={() => onEditPrice(item)}
                                            className="px-3 py-1.5 text-xs font-semibold bg-slate-800 hover:bg-amber-500 hover:text-slate-950 text-amber-400 rounded-xl transition-all border border-slate-750/70 hover:border-amber-400"
                                        >
                                            ✏️ দাম পরিবর্তন
                                        </button>
                                        <button
                                            onClick={() => onToggleActive(item.id, item.active)}
                                            className={`px-3 py-1.5 text-xs font-semibold rounded-xl transition-all border ${
                                                item.active === 1
                                                    ? "bg-slate-800 hover:bg-red-500/15 text-red-400 border-slate-750/70 hover:border-red-500/40"
                                                    : "bg-amber-500/15 text-amber-400 border-amber-500/30 hover:bg-amber-500 hover:text-slate-950"
                                            }`}
                                        >
                                            {item.active === 1 ? "👁️ Hide" : "👁️ Show"}
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Mobile Card Grid View */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:hidden">
                {items.map((item) => (
                    <div 
                        key={item.id} 
                        className={`bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-lg transition-all relative overflow-hidden ${
                            item.active === 0 ? "opacity-75 border-slate-850" : ""
                        }`}
                    >
                        {/* Top Info */}
                        <div className="flex justify-between items-start">
                            <div>
                                <span className="text-[10px] font-mono text-slate-500 block">ID: #{String(item.id).padStart(3, "0")}</span>
                                <h4 className="font-bold text-slate-100 text-lg group-hover:text-amber-500 mt-0.5">{item.name}</h4>
                            </div>
                            {getCategoryBadge(item.category)}
                        </div>

                        {/* Middle Info (Price + Tags) */}
                        <div className="space-y-3">
                            <div className="flex justify-between items-center bg-slate-950/60 p-3 rounded-xl border border-slate-850">
                                <span className="text-xs text-slate-400">মূল্য (Price):</span>
                                <span className="text-lg font-extrabold text-amber-400">৳{item.price}</span>
                            </div>

                            <div className="space-y-1">
                                <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">বাংলা কি-ওয়ার্ডস</span>
                                <div className="flex flex-wrap gap-1">
                                    {item.bangla.map((tag, idx) => (
                                        <span 
                                            key={idx}
                                            className="text-[10px] px-2 py-0.5 rounded bg-slate-850 text-slate-400 border border-slate-800"
                                        >
                                            {tag}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Bottom Actions */}
                        <div className="flex gap-2 pt-3 border-t border-slate-850">
                            <button
                                onClick={() => onEditPrice(item)}
                                className="flex-1 py-2 text-xs font-semibold bg-slate-800 hover:bg-amber-500 hover:text-slate-950 text-amber-400 rounded-xl transition-all border border-slate-700/60 hover:border-amber-400 text-center"
                            >
                                ✏️ দাম পরিবর্তন
                            </button>
                            
                            <button
                                onClick={() => onToggleActive(item.id, item.active)}
                                className={`flex-1 py-2 text-xs font-semibold rounded-xl transition-all border text-center ${
                                    item.active === 1
                                        ? "bg-slate-850 text-red-400 border-slate-850 hover:bg-red-500/10 hover:border-red-500/20"
                                        : "bg-amber-500/10 text-amber-400 border-amber-500/20 hover:bg-amber-500 hover:text-slate-950"
                                }`}
                            >
                                {item.active === 1 ? "👁️ Hide" : "👁️ Show"}
                            </button>
                        </div>

                        {/* Floating Status Badge for Mobile */}
                        <div className="absolute top-0 right-0 w-2.5 h-2.5">
                            <span className={`absolute top-2 right-2 w-2 h-2 rounded-full ${item.active === 1 ? "bg-emerald-400 animate-pulse" : "bg-slate-500"}`} />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}
