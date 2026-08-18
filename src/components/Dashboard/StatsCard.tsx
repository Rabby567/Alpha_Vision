/**
 * -------------------------------------------------------
 * Component Name : StatsCard
 * Description    : Single KPI tile used in the dashboard's
 *                   top stats row (Total Strategies, Backtests
 *                   Run, Win Rate, Total Profit). Shows an
 *                   icon, a label, a big value and a trend
 *                   delta versus last month.
 * Author         : AlphaVision Team
 * -------------------------------------------------------
 */
import { LucideIcon } from "lucide-react";
import Card from "../Common/Card";
import Badge from "../Common/Badge";

interface StatsCardProps {
  icon: LucideIcon;
  iconBgClass: string;
  label: string;
  value: string;
  changeLabel: string;
}

function StatsCard({ icon: Icon, iconBgClass, label, value, changeLabel }: StatsCardProps) {
  return (
    <Card className="flex flex-col gap-4">
      {/* ======================================
          Icon + Label
      ====================================== */}
      <div className="flex items-center gap-3">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${iconBgClass}`}>
          <Icon size={19} strokeWidth={2} className="text-white" />
        </div>
        <span className="text-sm text-muted">{label}</span>
      </div>

      {/* ======================================
          Value
      ====================================== */}
      <p className="text-2xl font-bold text-text">{value}</p>

      {/* ======================================
          Trend Delta
      ====================================== */}
      <div className="flex items-center gap-1.5 text-xs">
        <Badge label={changeLabel.split(" ")[0]} tone="success" trend="up" />
        <span className="text-muted">{changeLabel.split(" ").slice(1).join(" ")}</span>
      </div>
    </Card>
  );
}

export default StatsCard;
