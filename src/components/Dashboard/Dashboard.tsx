/**
 * -------------------------------------------------------
 * Component Name : Dashboard
 * Description    : Main dashboard page. Composes the welcome
 *                   banner, the top KPI stats row, the
 *                   performance chart + market watch row, and
 *                   the recent strategies / backtest summary /
 *                   AI insights row.
 * Author         : AlphaVision Team
 * -------------------------------------------------------
 */
import { LineChart as LineChartIcon, PlayCircle, Target, Briefcase, Calendar, Clock } from "lucide-react";
import StatsCard from "./StatsCard";
import MarketChart from "./MarketChart";
import MarketWatch from "./MarketWatch";
import RecentBacktests from "./RecentBacktests";
import AISummary from "./AISummary";
import RecentSignals from "./RecentSignals";

const statsConfig = [
  {
    icon: LineChartIcon,
    iconBgClass: "bg-primary",
    label: "Total Strategies",
    value: "24",
    changeLabel: "+12% vs last month",
  },
  {
    icon: PlayCircle,
    iconBgClass: "bg-[#A855F7]",
    label: "Backtests Run",
    value: "156",
    changeLabel: "+18% vs last month",
  },
  {
    icon: Target,
    iconBgClass: "bg-success",
    label: "Win Rate",
    value: "63.42%",
    changeLabel: "+5.4% vs last month",
  },
  {
    icon: Briefcase,
    iconBgClass: "bg-warning",
    label: "Total Profit",
    value: "$12,458.75",
    changeLabel: "+8.7% vs last month",
  },
];

function Dashboard() {
  return (
    <div className="px-6 py-6 flex flex-col gap-6">
      {/* ======================================
          Welcome Banner
      ====================================== */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[22px] font-bold text-text">Welcome back, Alpha! 👋</h1>
          <p className="text-sm text-muted mt-1">
            Here&apos;s what&apos;s happening with your trading research today.
          </p>
        </div>
        <div className="flex items-center gap-4 text-sm text-muted flex-shrink-0">
          <span className="flex items-center gap-1.5">
            <Calendar size={15} strokeWidth={2} />
            May 25, 2025
          </span>
          <span className="flex items-center gap-1.5">
            <Clock size={15} strokeWidth={2} />
            10:24:30 AM
          </span>
        </div>
      </div>

      {/* ======================================
          KPI Stats Row
      ====================================== */}
      <div className="grid grid-cols-4 gap-5">
        {statsConfig.map((stat) => (
          <StatsCard key={stat.label} {...stat} />
        ))}
      </div>

      {/* ======================================
          Performance Chart + Market Watch
      ====================================== */}
      <div className="grid grid-cols-3 gap-5">
        <div className="col-span-2">
          <MarketChart />
        </div>
        <div className="col-span-1">
          <MarketWatch />
        </div>
      </div>

      {/* ======================================
          Recent Strategies + Backtest Summary + AI Insights
      ====================================== */}
      <div className="grid grid-cols-3 gap-5 pb-2">
        <RecentBacktests />
        <AISummary />
        <RecentSignals />
      </div>
    </div>
  );
}

export default Dashboard;
