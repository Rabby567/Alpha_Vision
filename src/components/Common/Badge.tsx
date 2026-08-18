/**
 * -------------------------------------------------------
 * Component Name : Badge
 * Description    : Small inline indicator used for percentage
 *                   trend deltas (up / down) and colored status
 *                   dots throughout the dashboard.
 * Author         : AlphaVision Team
 * -------------------------------------------------------
 */
import { ArrowUp, ArrowDown } from "lucide-react";

export type BadgeTone = "success" | "danger" | "warning" | "primary" | "muted";

interface BadgeProps {
  label: string;
  tone?: BadgeTone;
  trend?: "up" | "down";
  className?: string;
}

const toneTextMap: Record<BadgeTone, string> = {
  success: "text-success",
  danger: "text-danger",
  warning: "text-warning",
  primary: "text-primary",
  muted: "text-muted",
};

/**
 * Renders a small trend label, e.g. "+12% vs last month",
 * with an arrow icon colored by tone.
 */
function Badge({ label, tone = "success", trend, className = "" }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 text-xs font-medium ${toneTextMap[tone]} ${className}`}
    >
      {trend === "up" && <ArrowUp size={12} strokeWidth={2.5} />}
      {trend === "down" && <ArrowDown size={12} strokeWidth={2.5} />}
      {label}
    </span>
  );
}

export default Badge;
