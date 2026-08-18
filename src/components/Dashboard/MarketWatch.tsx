/**
 * -------------------------------------------------------
 * Component Name : MarketWatch
 * Description    : "Market Watch" panel. Displays a live-style
 *                   watchlist of trading pairs with current
 *                   price and 24h percentage change. Rendered
 *                   alongside the Performance Overview chart.
 * Author         : AlphaVision Team
 * -------------------------------------------------------
 */
import Card from "../Common/Card";
import SectionTitle from "../Common/SectionTitle";

interface WatchRow {
  symbol: string;
  price: string;
  change: string;
  isPositive: boolean;
  iconBgClass: string;
  iconLetter: string;
}

const watchRows: WatchRow[] = [
  { symbol: "BTCUSDT", price: "69,745.32", change: "+2.35%", isPositive: true, iconBgClass: "bg-warning", iconLetter: "B" },
  { symbol: "ETHUSDT", price: "3,805.21", change: "+1.72%", isPositive: true, iconBgClass: "bg-primary", iconLetter: "E" },
  { symbol: "BNBUSDT", price: "611.43", change: "+0.98%", isPositive: true, iconBgClass: "bg-warning", iconLetter: "B" },
  { symbol: "SOLUSDT", price: "175.24", change: "+3.21%", isPositive: true, iconBgClass: "bg-text", iconLetter: "S" },
  { symbol: "XRPUSDT", price: "0.5286", change: "-0.45%", isPositive: false, iconBgClass: "bg-muted", iconLetter: "X" },
  { symbol: "ADAUSDT", price: "0.4621", change: "+0.67%", isPositive: true, iconBgClass: "bg-primary", iconLetter: "A" },
  { symbol: "MATICUSDT", price: "0.7345", change: "+1.12%", isPositive: true, iconBgClass: "bg-[#A855F7]", iconLetter: "M" },
];

function MarketWatch() {
  return (
    <Card>
      {/* ======================================
          Header
      ====================================== */}
      <SectionTitle
        title="Market Watch"
        action={<button className="text-xs text-primary font-medium">View All</button>}
      />

      {/* ======================================
          Column Labels
      ====================================== */}
      <div className="flex items-center justify-between text-xs text-muted mb-2 px-1">
        <span>Symbol</span>
        <div className="flex items-center gap-6">
          <span>Price</span>
          <span>24h Change</span>
        </div>
      </div>

      {/* ======================================
          Symbol Rows
      ====================================== */}
      <div className="flex flex-col">
        {watchRows.map((row) => (
          <div
            key={row.symbol}
            className="flex items-center justify-between py-2.5 border-t border-border first:border-t-0"
          >
            <div className="flex items-center gap-2.5">
              <span
                className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold text-white flex-shrink-0 ${row.iconBgClass}`}
              >
                {row.iconLetter}
              </span>
              <span className="text-sm text-text">{row.symbol}</span>
            </div>
            <div className="flex items-center gap-6">
              <span className="text-sm text-text tabular-nums">{row.price}</span>
              <span
                className={`text-sm font-medium tabular-nums w-16 text-right ${
                  row.isPositive ? "text-success" : "text-danger"
                }`}
              >
                {row.change}
              </span>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

export default MarketWatch;
