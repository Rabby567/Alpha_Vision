// ============================================================
// CHART TOOLBAR
// AlphaVision
// ============================================================

import type { MarketCategory } from "../../services/marketCatalog";

type ChartToolbarProps = {
  symbol: string;
  marketName: string;
  category: MarketCategory;
  timeframe: string;
  onTimeframeChange: (timeframe: string) => void;
  price: number | null;
  priceChangePercent: number | null;
};

export default function ChartToolbar({
  symbol,
  marketName,
  category,
  timeframe,
  onTimeframeChange,
  price,
  priceChangePercent,
}: ChartToolbarProps) {
  const timeframes = [
    "1m",
    "5m",
    "15m",
    "1H",
    "4H",
    "1D",
  ];

  const formattedPrice =
    price !== null
      ? `$${price.toLocaleString(undefined, {
          minimumFractionDigits:
            price < 1 ? 4 : 2,
          maximumFractionDigits:
            price < 1 ? 8 : 2,
        })}`
      : "—";

  const formattedChange =
    priceChangePercent !== null
      ? `${
          priceChangePercent >= 0
            ? "+"
            : ""
        }${priceChangePercent.toFixed(2)}%`
      : "--";

  return (
    <div className="flex items-center justify-between border-b border-slate-700 bg-slate-800/70 px-4 py-3">
      {/* Selected market */}
      <div className="flex items-center gap-3 min-w-0">
        <div
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold text-white ${
            category === "Crypto"
              ? "bg-amber-500"
              : "bg-blue-600"
          }`}
        >
          {category === "Crypto" ? "₿" : "$"}
        </div>

        <div className="min-w-0">
          <div className="text-sm font-semibold text-white">
            {symbol}
          </div>

          <div className="text-xs text-slate-400 truncate">
            {marketName}
          </div>
        </div>

        <div className="ml-4">
          <div className="text-sm font-semibold text-white">
            {formattedPrice}
          </div>

          <div
            className={`text-xs ${
              (priceChangePercent ?? 0) >= 0
                ? "text-emerald-400"
                : "text-red-400"
            }`}
          >
            {formattedChange}
          </div>
        </div>
      </div>

      {/* Timeframes */}
      <div className="flex items-center gap-1">
        {timeframes.map((item) => {
          const isActive =
            timeframe === item;

          return (
            <button
              key={item}
              type="button"
              onClick={() =>
                onTimeframeChange(item)
              }
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                isActive
                  ? "bg-blue-600 text-white"
                  : "text-slate-400 hover:bg-slate-700 hover:text-white"
              }`}
            >
              {item}
            </button>
          );
        })}
      </div>
    </div>
  );
}
