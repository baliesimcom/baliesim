"use client";

type FilterType = "ALL" | "ESIM" | "PHYSICAL";

interface FilterTabsProps {
    activeFilter: FilterType;
    onFilterChange: (filter: FilterType) => void;
}

export default function FilterTabs({
    activeFilter,
    onFilterChange,
}: FilterTabsProps) {
    const tabs: { value: FilterType; label: string; icon: string }[] = [
        { value: "ALL", label: "All Plans", icon: "📦" },
        { value: "ESIM", label: "eSIM", icon: "📱" },
        { value: "PHYSICAL", label: "Physical SIM", icon: "💳" },
    ];

    return (
        <div className="w-full max-w-md overflow-x-auto">
            <div className="inline-flex items-center bg-gray-100 rounded-2xl p-1.5 gap-1 min-w-max sm:min-w-0">
                {tabs.map((tab) => (
                    <button
                        key={tab.value}
                        onClick={() => onFilterChange(tab.value)}
                        className={`flex items-center gap-1.5 sm:gap-2 px-4 sm:px-5 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-all duration-300 whitespace-nowrap ${activeFilter === tab.value
                                ? "bg-white text-orange-600 shadow-md"
                                : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"
                            }`}
                    >
                        <span className="text-sm sm:text-base">{tab.icon}</span>
                        <span className="hidden sm:inline">{tab.label}</span>
                        <span className="sm:hidden">{tab.label === "All Plans" ? "All" : tab.label}</span>
                    </button>
                ))}
            </div>
        </div>
    );
}

export type { FilterType };
