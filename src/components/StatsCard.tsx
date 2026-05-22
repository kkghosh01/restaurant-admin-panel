interface Props {
    title: string
    value: string | number
    icon: string
    color: string
}

export default function StatsCard({ title, value, icon, color }: Props) {
    return (
        <div className={`bg-white rounded-xl p-6 shadow-sm border-l-4 ${color}`}>
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-sm text-gray-500">{title}</p>
                    <p className="text-2xl font-bold text-gray-800 mt-1">{value}</p>
                </div>
                <span className="text-3xl">{icon}</span>
            </div>
        </div>
    )
}