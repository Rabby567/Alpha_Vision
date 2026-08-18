/**
 * -------------------------------------------------------
 * Component Name : Sidebar
 * Description    : Left navigation panel.
 * Author         : AlphaVision Team
 * -------------------------------------------------------
 */

import {
  Activity,
  LayoutDashboard,
  BarChart3,
  LineChart,
  Share2,
  FlaskConical,
  SlidersHorizontal,
  Sparkles,
  FileText,
  Database,
  ScrollText,
  Settings,
} from "lucide-react";

import SidebarItem from "./SidebarItem";

// ============================================
// Navigation Keys
// ============================================

export type NavKey =
  | "dashboard"
  | "market"
  | "charts"
  | "strategies"
  | "backtest"
  | "optimizer"
  | "ai-assistant"
  | "reports"
  | "database"
  | "logs"
  | "settings";

// ============================================
// Sidebar Props
// ============================================

interface SidebarProps {
  activeItem: NavKey;
  onNavigate: (page: NavKey) => void;
}

// ============================================
// Sidebar Component
// ============================================

function Sidebar({ activeItem, onNavigate }: SidebarProps) {
  return (
    <aside className="app-shell__sidebar h-full bg-sidebar border-r border-border flex flex-col">

      {/* ======================================
          Brand Logo
      ====================================== */}

      <div className="h-16 flex items-center gap-2.5 px-5 border-b border-border">
        <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center flex-shrink-0">
          <Activity size={18} strokeWidth={2.5} className="text-white" />
        </div>

        <span className="text-[16px] font-bold text-text tracking-tight">
          AlphaVision
        </span>
      </div>

      {/* ======================================
          Navigation Groups
      ====================================== */}

      <nav className="flex-1 overflow-y-auto px-3 py-4 flex flex-col gap-1">

        {/* --------------------------------------
            Overview Group
        -------------------------------------- */}

        <SidebarItem
          icon={LayoutDashboard}
          label="Dashboard"
          active={activeItem === "dashboard"}
          onClick={() => onNavigate("dashboard")}
        />

        <SidebarItem
          icon={BarChart3}
          label="Market"
          active={activeItem === "market"}
          onClick={() => onNavigate("market")}
        />

        <SidebarItem
          icon={LineChart}
          label="Charts"
          active={activeItem === "charts"}
          onClick={() => onNavigate("charts")}
        />

        <div className="h-px bg-border my-3" />

        {/* --------------------------------------
            Research Group
        -------------------------------------- */}

        <SidebarItem
          icon={Share2}
          label="Strategies"
          active={activeItem === "strategies"}
          onClick={() => onNavigate("strategies")}
        />

        <SidebarItem
          icon={FlaskConical}
          label="Backtest"
          active={activeItem === "backtest"}
          onClick={() => onNavigate("backtest")}
        />

        <SidebarItem
          icon={SlidersHorizontal}
          label="Optimizer"
          active={activeItem === "optimizer"}
          onClick={() => onNavigate("optimizer")}
        />

        <div className="h-px bg-border my-3" />

        {/* --------------------------------------
            Assistant Group
        -------------------------------------- */}

        <SidebarItem
          icon={Sparkles}
          label="AI Assistant"
          active={activeItem === "ai-assistant"}
          onClick={() => onNavigate("ai-assistant")}
        />

        <SidebarItem
          icon={FileText}
          label="Reports"
          active={activeItem === "reports"}
          onClick={() => onNavigate("reports")}
        />

        <div className="h-px bg-border my-3" />

        {/* --------------------------------------
            System Group
        -------------------------------------- */}

        <SidebarItem
          icon={Database}
          label="Database"
          active={activeItem === "database"}
          onClick={() => onNavigate("database")}
        />

        <SidebarItem
          icon={ScrollText}
          label="Logs"
          active={activeItem === "logs"}
          onClick={() => onNavigate("logs")}
        />

      </nav>

      {/* ======================================
          Settings + Platform Info Card
      ====================================== */}

      <div className="px-3 pb-4 flex flex-col gap-4">

        <SidebarItem
          icon={Settings}
          label="Settings"
          active={activeItem === "settings"}
          onClick={() => onNavigate("settings")}
        />

        <div className="bg-background border border-border rounded-card p-4">
          <p className="text-sm font-semibold text-text">
            AlphaVision
          </p>

          <p className="text-xs text-muted mt-1">
            Trading Research Platform
          </p>

          {/* Decorative sparkline */}

          <svg
            viewBox="0 0 180 32"
            className="w-full h-8 mt-3"
            preserveAspectRatio="none"
          >
            <polyline
              points="0,24 20,20 40,26 60,14 80,18 100,8 120,16 140,6 160,12 180,4"
              fill="none"
              stroke="#3B82F6"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>

          <p className="text-[11px] text-muted mt-2">
            v0.1.0
          </p>
        </div>

      </div>

    </aside>
  );
}

export default Sidebar;