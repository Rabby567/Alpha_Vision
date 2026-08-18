/**
 * -------------------------------------------------------
 * Component Name : RecentSignals
 * Description    : "AI Insights" panel. Lists recent AI
 *                   generated trading signals with a category
 *                   icon, confidence score and timestamp, plus
 *                   a quick "Ask AI Assistant" entry point.
 * Author         : AlphaVision Team
 * -------------------------------------------------------
 */
import { TrendingUp, Activity, AlertTriangle, Sparkles, ChevronRight } from "lucide-react";
import { LucideIcon } from "lucide-react";
import Card from "../Common/Card";
import SectionTitle from "../Common/SectionTitle";

interface Insight {
  icon: LucideIcon;
  iconBgClass: string;
  title: string;
  confidence: number;
  timeAgo: string;
  dotClass: string;
}

const insights: Insight[] = [
  {
    icon: TrendingUp,
    iconBgClass: "bg-success/15 text-success",
    title: "BTCUSDT showing strong bullish momentum",
    confidence: 85,
    timeAgo: "2m ago",
    dotClass: "bg-success",
  },
  {
    icon: Activity,
    iconBgClass: "bg-primary/15 text-primary",
    title: "High volatility detected in ETHUSDT",
    confidence: 78,
    timeAgo: "15m ago",
    dotClass: "bg-primary",
  },
  {
    icon: AlertTriangle,
    iconBgClass: "bg-warning/15 text-warning",
    title: "RSI oversold in SOLUSDT - potential buy signal",
    confidence: 72,
    timeAgo: "32m ago",
    dotClass: "bg-warning",
  },
];

function RecentSignals() {
  return (
    <Card className="flex flex-col">
      {/* ======================================
          Header
      ====================================== */}
      <SectionTitle
        title="AI Insights"
        action={<button className="text-xs text-primary font-medium">View All</button>}
      />

      {/* ======================================
          Insight List
      ====================================== */}
      <div className="flex flex-col gap-3 flex-1">
        {insights.map((insight) => (
          <div
            key={insight.title}
            className="flex items-start gap-3 bg-background border border-border rounded-lg p-3"
          >
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${insight.iconBgClass}`}>
              <insight.icon size={16} strokeWidth={2} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm text-text leading-snug">{insight.title}</p>
              <p className="text-xs text-muted mt-1">Confidence: {insight.confidence}%</p>
            </div>
            <div className="flex flex-col items-end gap-2 flex-shrink-0">
              <span className="text-[11px] text-muted whitespace-nowrap">{insight.timeAgo}</span>
              <span className={`w-1.5 h-1.5 rounded-full ${insight.dotClass}`} />
            </div>
          </div>
        ))}
      </div>

      {/* ======================================
          Ask AI Assistant CTA
      ====================================== */}
      <button className="mt-4 flex items-center justify-between bg-primary/10 border border-primary/30 rounded-lg px-4 py-3 text-primary text-sm font-medium">
        <span className="flex items-center gap-2">
          <Sparkles size={16} strokeWidth={2} />
          Ask AI Assistant
        </span>
        <ChevronRight size={16} strokeWidth={2} />
      </button>
    </Card>
  );
}

export default RecentSignals;
