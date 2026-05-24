import { useState, useEffect } from "react"
import toast from "react-hot-toast"
import { 
    getMenuItems, 
    createMenuItem, 
    updateItemPrice, 
    toggleItemActive 
} from "../services/menuService"
import type { MenuItem, CreateMenuPayload } from "../types"
import MenuTable from "../components/MenuTable"
import AddMenuModal from "../components/AddMenuModal"
import EditPriceModal from "../components/EditPriceModal"

export default function MenuPage() {
    const [items, setItems] = useState<MenuItem[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    // Filter & Search States
    const [searchQuery, setSearchQuery] = useState("")
    const [debouncedQuery, setDebouncedQuery] = useState("")
    const [categoryFilter, setCategoryFilter] = useState("all")
    const [statusFilter, setStatusFilter] = useState("all") // all, active, hidden

    // Pagination
    const [currentPage, setCurrentPage] = useState(1)
    const itemsPerPage = 8

    // Modals
    const [isAddOpen, setIsAddOpen] = useState(false)
    const [isEditOpen, setIsEditOpen] = useState(false)
    const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null)

    // ─── Fetch Data ──────────────────────────────────────
    const fetchMenu = async (silent = false) => {
        if (!silent) setLoading(true)
        try {
            const data = await getMenuItems()
            setItems(data)
            setError(null)
        } catch (err: any) {
            console.error("❌ Failed to load menu:", err)
            setError("সার্ভার থেকে খাবার তালিকা লোড করা যায়নি। দয়া করে ইন্টারনেট সংযোগ চেক করে আবার চেষ্টা করুন।")
        } finally {
            if (!silent) setLoading(false)
        }
    }

    useEffect(() => {
        fetchMenu()
    }, [])

    // ─── Debounce Search Query ───────────────────────────
    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedQuery(searchQuery)
            setCurrentPage(1) // Reset to page 1 on search change
        }, 300) // 300ms debounce delay

        return () => clearTimeout(handler)
    }, [searchQuery])

    // Reset pagination when filters change
    const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setCategoryFilter(e.target.value)
        setCurrentPage(1)
    }

    const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setStatusFilter(e.target.value)
        setCurrentPage(1)
    }

    // ─── Create Item ─────────────────────────────────────
    const handleAddSave = async (payload: CreateMenuPayload) => {
        try {
            const newItem = await createMenuItem(payload)
            // Prepend new item to state
            setItems((prev) => [newItem, ...prev])
            toast.success(`🎉 "${newItem.name}" সফলভাবে যুক্ত করা হয়েছে!`, {
                style: {
                    background: "#0f172a",
                    color: "#f8fafc",
                    border: "1px solid #1e293b",
                },
                iconTheme: {
                    primary: "#f59e0b",
                    secondary: "#0f172a",
                },
            })
            setIsAddOpen(false)
        } catch (err: any) {
            console.error("Failed to add item:", err)
            throw err // Re-throw so modal form can handle errors internally
        }
    }

    // ─── Edit Price ──────────────────────────────────────
    const handleEditPriceSave = async (id: number, newPrice: number) => {
        // Optimistic UI update
        const previousItems = [...items]
        setItems((prev) =>
            prev.map((item) => (item.id === id ? { ...item, price: newPrice } : item))
        )

        try {
            const res = await updateItemPrice(id, newPrice)
            toast.success(`💰 দাম সফলভাবে আপডেট হয়েছে! (নতুন দাম: ৳${res.new_price})`, {
                style: {
                    background: "#0f172a",
                    color: "#f8fafc",
                    border: "1px solid #1e293b",
                },
            })
        } catch (err: any) {
            console.error("Failed to update price:", err)
            // Rollback optimistic update
            setItems(previousItems)
            toast.error("দাম পরিবর্তন করা যায়নি। আবার চেষ্টা করুন।")
            throw err
        }
    }

    // ─── Toggle Active (Soft Delete) ─────────────────────
    const handleToggleActive = async (id: number, currentActive: number) => {
        const nextActive = currentActive === 1 ? 0 : 1
        const previousItems = [...items]

        // Optimistic UI update
        setItems((prev) =>
            prev.map((item) => (item.id === id ? { ...item, active: nextActive } : item))
        )

        try {
            const res = await toggleItemActive(id, nextActive)
            const statusMsg = res.active === 1 ? "Active করা হয়েছে" : "Hidden করা হয়েছে"
            toast.success(`👁️ খাবারটি ${statusMsg}!`, {
                style: {
                    background: "#0f172a",
                    color: "#f8fafc",
                    border: "1px solid #1e293b",
                },
            })
        } catch (err: any) {
            console.error("Failed to toggle status:", err)
            // Rollback optimistic update
            setItems(previousItems)
            toast.error("স্ট্যাটাস পরিবর্তন করা যায়নি। আবার চেষ্টা করুন।")
        }
    }

    // Trigger Edit Price Modal
    const triggerEditPrice = (item: MenuItem) => {
        setSelectedItem(item)
        setIsEditOpen(true)
    }

    // ─── Filtering & Search Operations ────────────────────
    const filteredItems = items.filter((item) => {
        // Search filter (name or keywords matching)
        const nameMatch = item.name.toLowerCase().includes(debouncedQuery.toLowerCase())
        const keywordMatch = item.bangla.some((keyword) =>
            keyword.toLowerCase().includes(debouncedQuery.toLowerCase())
        )
        const searchMatches = nameMatch || keywordMatch

        // Category filter
        const categoryMatches =
            categoryFilter === "all" || item.category.toLowerCase() === categoryFilter.toLowerCase()

        // Status active/hidden filter
        const statusMatches =
            statusFilter === "all" ||
            (statusFilter === "active" && item.active === 1) ||
            (statusFilter === "hidden" && item.active === 0)

        return searchMatches && categoryMatches && statusMatches
    })

    // ─── Pagination Math ──────────────────────────────────
    const totalPages = Math.ceil(filteredItems.length / itemsPerPage)
    const paginatedItems = filteredItems.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    )

    // Handlers
    const nextPage = () => setCurrentPage((p) => Math.min(totalPages, p + 1))
    const prevPage = () => setCurrentPage((p) => Math.max(1, p - 1))

    return (
        <div className="min-h-screen bg-slate-950 text-slate-100 p-4 md:p-6 transition-all duration-300">
            {/* Header section (Sticky Topbar effect) */}
            <div className="sticky top-0 z-40 bg-slate-950/80 backdrop-blur-md pb-4 border-b border-slate-900 flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
                <div>
                    <div className="flex items-center gap-2">
                        <span className="text-2xl">📋</span>
                        <h1 className="text-2xl font-extrabold text-slate-100 tracking-tight">খাবার মেনু ব্যবস্থাপনা</h1>
                    </div>
                    <p className="text-slate-400 text-xs mt-1">
                        AI Restaurant Ordering System এর খাবারের তালিকা নিয়ন্ত্রণ ও দাম পরিবর্তন করুন।
                    </p>
                </div>

                <div className="flex gap-2">
                    <button
                        onClick={() => fetchMenu(false)}
                        className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-slate-300 font-semibold text-sm rounded-xl transition-all border border-slate-800 flex items-center gap-2 cursor-pointer shadow-sm shadow-slate-950/50"
                        title="তাত্ক্ষণিক রিফ্রেশ"
                    >
                        🔄 Refresh
                    </button>
                    <button
                        onClick={() => setIsAddOpen(true)}
                        className="px-4 py-2.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-slate-950 font-bold text-sm rounded-xl transition-all shadow-lg shadow-amber-500/10 cursor-pointer flex items-center gap-1.5"
                    >
                        <span>➕</span> খাবার যোগ করুন
                    </button>
                </div>
            </div>

            {/* Error UI */}
            {error && (
                <div className="mb-6 p-6 bg-red-950/50 border border-red-900 rounded-2xl flex flex-col items-center justify-center text-center gap-3">
                    <span className="text-4xl">⚠️</span>
                    <h4 className="text-lg font-bold text-red-200">সার্ভার সংযোগে ত্রুটি!</h4>
                    <p className="text-xs text-red-300/80 max-w-md">{error}</p>
                    <button
                        onClick={() => fetchMenu()}
                        className="px-5 py-2 mt-2 bg-red-800 hover:bg-red-700 text-white font-bold rounded-xl text-xs transition-all border border-red-700 cursor-pointer"
                    >
                        আবার চেষ্টা করুন
                    </button>
                </div>
            )}

            {/* Filter controls card */}
            <div className="bg-slate-900/60 border border-slate-900 rounded-2xl p-5 mb-6 shadow-xl backdrop-blur-sm grid grid-cols-1 sm:grid-cols-3 gap-4">
                {/* Search */}
                <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 text-sm">🔍</span>
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-800/80 focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/20 rounded-xl outline-none transition-all text-xs text-slate-100 placeholder-slate-500 font-medium"
                        placeholder="নাম বা কি-ওয়ার্ড দিয়ে খুঁজুন..."
                    />
                    {searchQuery && (
                        <button
                            onClick={() => setSearchQuery("")}
                            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white text-xs bg-slate-850 p-0.5 rounded-full hover:bg-slate-800"
                        >
                            ✕
                        </button>
                    )}
                </div>

                {/* Category dropdown */}
                <div>
                    <select
                        value={categoryFilter}
                        onChange={handleCategoryChange}
                        className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800/80 focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/20 rounded-xl outline-none transition-all text-xs text-slate-300 font-medium cursor-pointer"
                    >
                        <option value="all">🍕 সব ক্যাটাগরি (All Categories)</option>
                        <option value="pizza">🍕 Pizza</option>
                        <option value="burger">🍔 Burger</option>
                        <option value="drinks">🥤 Drinks</option>
                        <option value="others">🍛 Others</option>
                    </select>
                </div>

                {/* Active status filter */}
                <div>
                    <select
                        value={statusFilter}
                        onChange={handleStatusChange}
                        className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800/80 focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/20 rounded-xl outline-none transition-all text-xs text-slate-300 font-medium cursor-pointer"
                    >
                        <option value="all">👁️ সব খাবার (All Items)</option>
                        <option value="active">🟢 শুধুমাত্র Active</option>
                        <option value="hidden">🔴 শুধুমাত্র Hidden</option>
                    </select>
                </div>
            </div>

            {/* Table / Grid Area with Skeleton Loading */}
            {loading ? (
                <div className="space-y-4">
                    {/* Skeleton Desktop Table */}
                    <div className="hidden md:block overflow-hidden bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6">
                        <div className="animate-pulse space-y-4">
                            <div className="h-6 bg-slate-850 rounded-lg w-1/4 mb-4"></div>
                            <div className="grid grid-cols-5 gap-4 border-b border-slate-800 pb-4">
                                <div className="h-4 bg-slate-850 rounded-lg"></div>
                                <div className="h-4 bg-slate-850 rounded-lg"></div>
                                <div className="h-4 bg-slate-850 rounded-lg"></div>
                                <div className="h-4 bg-slate-850 rounded-lg"></div>
                                <div className="h-4 bg-slate-850 rounded-lg"></div>
                            </div>
                            {[1, 2, 3, 4].map((i) => (
                                <div key={i} className="grid grid-cols-5 gap-4 pt-2">
                                    <div className="h-8 bg-slate-850 rounded-xl w-3/4"></div>
                                    <div className="h-8 bg-slate-850 rounded-xl w-1/2"></div>
                                    <div className="h-8 bg-slate-850 rounded-xl w-1/3"></div>
                                    <div className="h-8 bg-slate-850 rounded-xl w-4/5"></div>
                                    <div className="h-8 bg-slate-850 rounded-xl w-1/2 justify-self-end"></div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Skeleton Mobile Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:hidden">
                        {[1, 2, 3, 4].map((i) => (
                            <div key={i} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 animate-pulse">
                                <div className="flex justify-between items-start">
                                    <div className="w-1/2 space-y-2">
                                        <div className="h-3 bg-slate-850 rounded-lg w-1/3"></div>
                                        <div className="h-5 bg-slate-850 rounded-lg w-3/4"></div>
                                    </div>
                                    <div className="h-6 bg-slate-850 rounded-full w-20"></div>
                                </div>
                                <div className="h-10 bg-slate-950 rounded-xl"></div>
                                <div className="h-8 bg-slate-850 rounded-xl"></div>
                            </div>
                        ))}
                    </div>
                </div>
            ) : (
                <div className="space-y-6">
                    {/* Render the unified Table */}
                    <MenuTable
                        items={paginatedItems}
                        onEditPrice={triggerEditPrice}
                        onToggleActive={handleToggleActive}
                    />

                    {/* Pagination Bar */}
                    {totalPages > 1 && (
                        <div className="flex items-center justify-between bg-slate-900/40 border border-slate-900 px-6 py-4 rounded-2xl shadow-lg shadow-slate-950/20 select-none">
                            <span className="text-xs text-slate-400 font-medium">
                                Showing {(currentPage - 1) * itemsPerPage + 1} to{" "}
                                {Math.min(currentPage * itemsPerPage, filteredItems.length)} of{" "}
                                {filteredItems.length} items
                            </span>

                            <div className="flex items-center gap-2">
                                <button
                                    onClick={prevPage}
                                    disabled={currentPage === 1}
                                    className={`px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                                        currentPage === 1
                                            ? "opacity-45 bg-slate-950 text-slate-500 border-slate-900"
                                            : "bg-slate-850 hover:bg-slate-800 text-slate-200 border-slate-800"
                                    }`}
                                >
                                    ◀ Prev
                                </button>
                                <span className="text-xs font-bold text-slate-300 px-2">
                                    Page {currentPage} of {totalPages}
                                </span>
                                <button
                                    onClick={nextPage}
                                    disabled={currentPage === totalPages}
                                    className={`px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                                        currentPage === totalPages
                                            ? "opacity-45 bg-slate-950 text-slate-500 border-slate-900"
                                            : "bg-slate-850 hover:bg-slate-800 text-slate-200 border-slate-800"
                                    }`}
                                >
                                    Next ▶
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* Modals Container */}
            <AddMenuModal
                isOpen={isAddOpen}
                onClose={() => setIsAddOpen(false)}
                onSave={handleAddSave}
            />

            <EditPriceModal
                item={selectedItem}
                isOpen={isEditOpen}
                onClose={() => {
                    setIsEditOpen(false)
                    setSelectedItem(null)
                }}
                onSave={handleEditPriceSave}
            />
        </div>
    )
}
