/**
 * -------------------------------------------------------
 * Component Name : MarketChart
 * Description    : "Performance Overview" panel. Renders a
 *                   30-day cumulative profit area chart with
 *                   a hover tooltip, a range dropdown, and a
 *                   summary stats row (net profit, trades,
 *                   win/loss counts, profit factor).
 * Author         : AlphaVision Team
 * -------------------------------------------------------
 */
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  TooltipProps,
} from "recharts";
import { Info, ChevronDown } from "lucide-react";
import Card from "../Common/Card";
import SectionTitle from "../Common/SectionTitle";

/**
 * Sample 30-day performance series. Shape approximates the
 * source design: a dip near the start, a mid-range rally,
 * a pullback around May 15-20, then a strong close into
 * May 25 at the current total profit figure.
 */
const performanceData = [
  { date: "Apr 25", profit: -400 },
  { date: "Apr 27", profit: 200 },
  { date: "Apr 29", profit: 3600 },
  { date: "May 1", profit: 2400 },
  { date: "May 3", profit: 3100 },
  { date: "May 5", profit: 4300 },
  { date: "May 7", profit: 6600 },
  { date: "May 9", profit: 5800 },
  { date: "May 11", profit: 7100 },
  { date: "May 13", profit: 6200 },
  { date: "May 15", profit: 4600 },
  { date: "May 17", profit: 2600 },
  { date: "May 19", profit: 3400 },
  { date: "May 20", profit: 2100 },
  { date: "May 22", profit: 5200 },
  { date: "May 23", profit: 8300 },
  { date: "May 24", profit: 10600 },
  { date: "May 25", profit: 12458.75 },
];

const summaryStats = [
  { label: "Net Profit", value: "$12,458.75", valueClass: "text-success" },
  { label: "Total Trades", value: "528", valueClass: "text-text" },
  { label: "Profitable Trades", value: "335 (63.42%)", valueClass: "text-success" },
  { label: "Loss Trades", value: "193 (36.58%)", valueClass: "text-danger" },
  { label: "Profit Factor", value: "1.85", valueClass: "text-primary" },
];

/**
 * Custom tooltip matching the source design's floating
 * date + profit callout card.
 */
function ChartTooltip({ active, payload }: TooltipProps<number, string>) {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="bg-card border border-border rounded-lg px-3 py-2 shadow-soft">
      <p className="text-xs text-muted">May 25, 2025</p>
      <p className="text-sm font-semibold text-text mt-0.5">
        Profit: ${Number(payload[0].value).toLocaleString("en-US", { minimumFractionDigits: 2 })}
      </p>
    </div>
  );
}

function MarketChart() {
  return (
    <Card>
      {/* ======================================
          Header
      ====================================== */}
      <SectionTitle
        title="Performance Overview"
        icon={<Info size={14} strokeWidth={2} className="text-muted" />}
        action={
          <button className="flex items-center gap-1.5 bg-background border border-border rounded-lg px-3 py-1.5 text-xs text-text">
            Last 30 Days
            <ChevronDown size={14} strokeWidth={2} className="text-muted" />
          </button>
        }
      />

      {/* ======================================
          Area Chart
      ====================================== */}
      <div className="h-[280px] -ml-2">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={performanceData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="profitFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3B82F6" stopOpacity={0.35} />
                <stop offset="100%" stopColor="#3B82F6" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="#334155" strokeDasharray="0" vertical={false} />
            <XAxis
              dataKey="date"
              tick={{ fill: "#94A3B8", fontSize: 11 }}
              axisLine={{ stroke: "#334155" }}
              tickLine={false}
              interval={2}
            />
            <YAxis
              tickFormatter={(v) => (v === 0 ? "$0" : `${v > 0 ? "$" : "-$"}${Math.abs(v) / 1000}K`)}
              domain={[-5000, 20000]}
              ticks={[-5000, 0, 5000, 10000, 15000, 20000]}
              tick={{ fill: "#94A3B8", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              width={44}
            />
            <Tooltip content={<ChartTooltip />} />
            <Area
              type="monotone"
              dataKey="profit"
              stroke="#3B82F6"
              strokeWidth={2}
              fill="url(#profitFill)"
              activeDot={{ r: 5, fill: "#3B82F6", stroke: "#0F172A", strokeWidth: 2 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* ======================================
          Summary Stats Row
      ====================================== */}
      <div className="grid grid-cols-5 gap-4 pt-5 mt-1 border-t border-border">
        {summaryStats.map((stat) => (
          <div key={stat.label}>
            <p className="text-xs text-muted mb-1">{stat.label}</p>
            <p className={`text-sm font-semibold ${stat.valueClass}`}>{stat.value}</p>
          </div>
        ))}
      </div>
    </Card>
  );
}

export default MarketChart;
