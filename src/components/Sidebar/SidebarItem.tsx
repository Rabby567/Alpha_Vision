/**
 * -------------------------------------------------------
 * Component Name : SidebarItem
 * Description    : Single navigation entry in the left
 *                   sidebar. Renders an icon + label, and
 *                   applies the active (blue) highlight
 *                   style when selected.
 * Author         : AlphaVision Team
 * -------------------------------------------------------
 */
import { LucideIcon } from "lucide-react";

interface SidebarItemProps {
  icon: LucideIcon;
  label: string;
  active?: boolean;
  onClick?: () => void;
}

function SidebarItem({ icon: Icon, label, active = false, onClick }: SidebarItemProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-150 ${
        active
          ? "bg-primary text-white"
          : "text-muted hover:text-text hover:bg-white/5"
      }`}
    >
      <Icon size={18} strokeWidth={2} />
      <span>{label}</span>
    </button>
  );
}

export default SidebarItem;
