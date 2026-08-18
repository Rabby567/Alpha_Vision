

// ============================================================
// MARKET CATEGORY TYPE
// ============================================================

export type MarketFilterCategory =
  | "All"
  | "Crypto"
  | "Forex"
  | "Stocks"
  | "Commodities"
  | "Favorites";

// ============================================================
// PROPS
// ============================================================

type MarketFiltersProps = {
  searchTerm: string;
  selectedCategory: MarketFilterCategory;

  onSearchChange: (value: string) => void;

  onCategoryChange: (
    category: MarketFilterCategory
  ) => void;
};

// ============================================================
// CATEGORY LIST
// ============================================================

const categories: MarketFilterCategory[] = [
  "All",
  "Crypto",
  "Forex",
  "Stocks",
  "Commodities",
  "Favorites",
];

// ============================================================
// MARKET FILTERS
// ============================================================

export default function MarketFilters({
  searchTerm,
  selectedCategory,
  onSearchChange,
  onCategoryChange,
}: MarketFiltersProps) {

  return (
    <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">

      {/* ======================================================
          SEARCH
      ======================================================= */}

      <div className="relative w-full lg:w-[320px]">

        {/* Search Icon */}

        <svg
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-4-4" />
        </svg>

        <input
          type="text"
          value={searchTerm}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search symbol..."
          className="h-11 w-full rounded-xl border border-slate-700 bg-transparent pl-10 pr-4 text-sm text-slate-200 outline-none placeholder:text-slate-500 transition-colors focus:border-blue-500"
        />

      </div>

      {/* ======================================================
          CATEGORY FILTERS
      ======================================================= */}

      <div className="flex flex-wrap items-center gap-2">

        {categories.map((category) => {

          const isActive = selectedCategory === category;

          return (
            <button
              key={category}
              type="button"
              onClick={() => onCategoryChange(category)}
              className={
                isActive
                  ? "rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors"
                  : "rounded-lg px-4 py-2 text-sm font-medium text-slate-400 transition-colors hover:bg-slate-800 hover:text-slate-200"
              }
            >
              {category}
            </button>
          );

        })}

      </div>

    </div>
  );
}