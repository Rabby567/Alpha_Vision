/**
 * -------------------------------------------------------
 * Component Name : RecentBacktests
 * Description    : "Recent Strategies" panel. Tabular list of
 *                   the most recently backtested strategies
 *                   with their win rate and realized profit.
 * Author         : AlphaVision Team
 * -------------------------------------------------------
 */
import Card from "../Common/Card";
import SectionTitle from "../Common/SectionTitle";

interface StrategyRow {
  name: string;
  winRate: string;
  profit: string;
  dotClass: string;
}

const strategyRows: StrategyRow[] = [
  { name: "EMA Crossover", winRate: "68.42%", profit: "$2,354.75", dotClass: "bg-primary" },
  { name: "RSI Mean Reversion", winRate: "61.23%", profit: "$1,562.30", dotClass: "bg-[#A855F7]" },
  { name: "MACD Momentum", winRate: "72.18%", profit: "$3,245.60", dotClass: "bg-success" },
  { name: "Bollinger Breakout", winRate: "58.73%", profit: "$1,123.45", dotClass: "bg-warning" },
  { name: "VWAP Scalping", winRate: "65.31%", profit: "$2,172.65", dotClass: "bg-danger" },
];

function RecentBacktests() {
  return (
    <Card>
      {/* ======================================
          Header
      ====================================== */}
      <SectionTitle
        title="Recent Strategies"
        action={<button className="text-xs text-primary font-medium">View All</button>}
      />

      {/* ======================================
          Table
      ====================================== */}
      <table className="w-full">
        <thead>
          <tr className="text-left text-xs text-muted">
            <th className="font-medium pb-3">Strategy Name</th>
            <th className="font-medium pb-3">Win Rate</th>
            <th className="font-medium pb-3 text-right">Profit</th>
          </tr>
        </thead>
        <tbody>
          {strategyRows.map((row) => (
            <tr key={row.name} className="border-t border-border">
              <td className="py-3">
                <div className="flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full flex-shrink-0 ${row.dotClass}`} />
                  <span className="text-sm text-text">{row.name}</span>
                </div>
              </td>
              <td className="py-3 text-sm text-text">{row.winRate}</td>
              <td className="py-3 text-sm font-medium text-success text-right">{row.profit}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}

export default RecentBacktests;
