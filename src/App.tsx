import { useState } from "react"
import Dashboard from "./pages/Dashboard"
import Payments from "./pages/Payments"
import MenuPage from "./pages/MenuPage"
import { Toaster } from "react-hot-toast"

export default function App() {
    const [page, setPage] = useState<"dashboard" | "payments" | "menu">("dashboard")

    return (
        <div>
            {/* Nav */}
            <nav className="bg-white border-b px-6 py-3 flex gap-4">
                <button
                    onClick={() => setPage("dashboard")}
                    className={`text-sm font-medium px-4 py-2 rounded-lg ${page === "dashboard"
                        ? "bg-orange-500 text-white"
                        : "text-gray-600 hover:bg-gray-100"
                        }`}
                >
                    📊 Dashboard
                </button>
                <button
                    onClick={() => setPage("payments")}
                    className={`text-sm font-medium px-4 py-2 rounded-lg ${page === "payments"
                        ? "bg-orange-500 text-white"
                        : "text-gray-600 hover:bg-gray-100"
                        }`}
                >
                    💳 Payments
                </button>
                <button
                    onClick={() => setPage("menu")}
                    className={`text-sm font-medium px-4 py-2 rounded-lg ${page === "menu"
                        ? "bg-orange-500 text-white"
                        : "text-gray-600 hover:bg-gray-100"
                        }`}
                >
                    📋 Menu Management
                </button>
            </nav>

            {/* Page Router */}
            {page === "dashboard" && <Dashboard />}
            {page === "payments" && <Payments />}
            {page === "menu" && <MenuPage />}

            {/* Toast Container */}
            <Toaster 
                position="top-right"
                toastOptions={{
                    duration: 4000,
                    style: {
                        borderRadius: "12px",
                    }
                }}
            />
        </div>
    )
}