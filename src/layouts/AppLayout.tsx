/**
 * ============================================================
 * APP LAYOUT
 * AlphaVision
 *
 * selectedMarket is intentionally kept here as the single source
 * of truth. Header and ChartsPage use the same object.
 * ============================================================
 */

import { useState } from "react";
import {
  Circle,
  Database,
  Cpu,
  CloudUpload,
} from "lucide-react";

import Sidebar, {
  type NavKey,
} from "../components/Sidebar/Sidebar";
import Header from "../components/Header/Header";
import Dashboard from "../components/Dashboard/Dashboard";
import MarketPage from "../pages/Market/MarketPage";
import ChartsPage from "../pages/Charts/ChartsPage";

import {
  DEFAULT_MARKET,
  type MarketInstrument,
} from "../services/marketCatalog";

import "../styles/layout.css";

function AppLayout() {
  const [activePage, setActivePage] =
    useState<NavKey>("dashboard");

  // Single source of truth.
  const [selectedMarket, setSelectedMarket] =
    useState<MarketInstrument>(DEFAULT_MARKET);

  const renderPage = () => {
    switch (activePage) {
      case "dashboard":
        return <Dashboard />;

      case "market":
        return <MarketPage />;

      case "charts":
        return (
          <ChartsPage
            selectedMarket={selectedMarket}
          />
        );

      case "strategies":
      case "backtest":
      case "optimizer":
      case "ai-assistant":
      case "reports":
      case "database":
      case "logs":
      case "settings":
        return (
          <div className="p-6">
            <h1 className="text-xl font-semibold text-text">
              {activePage}
            </h1>

            <p className="mt-2 text-muted">
              This page will be designed later.
            </p>
          </div>
        );

      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="app-shell bg-background font-sans text-text">
      <Sidebar
        activeItem={activePage}
        onNavigate={setActivePage}
      />

      <Header
        selectedMarket={selectedMarket}
        onMarketChange={setSelectedMarket}
      />

      <main className="app-shell__main bg-background">
        {renderPage()}
      </main>

      <footer className="app-shell__status flex items-center justify-between border-t border-border bg-sidebar px-6 text-xs text-muted">
        <div className="flex items-center gap-2">
          <Circle
            size={7}
            className="fill-success text-success"
          />
          <span>Ready</span>
        </div>

        <div className="flex items-center gap-6">
          <span className="flex items-center gap-1.5">
            <Database size={13} strokeWidth={2} />
            Database:
            <span className="font-medium text-success">
              Connected
            </span>
          </span>

          <span className="flex items-center gap-1.5">
            <Cpu size={13} strokeWidth={2} />
            AI Engine:
            <span className="font-medium text-success">
              Online
            </span>
          </span>

          <span className="flex items-center gap-1.5">
            <CloudUpload
              size={13}
              strokeWidth={2}
            />
            Last Backup: 10:15 AM
          </span>
        </div>

        <span>v0.1.0</span>
      </footer>
    </div>
  );
}

export default AppLayout;
