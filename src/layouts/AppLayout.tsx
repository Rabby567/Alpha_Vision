/**
 * -------------------------------------------------------
 * Component Name : AppLayout
 * Description    : Top level application shell.
 * Author         : AlphaVision Team
 * -------------------------------------------------------
 */

import { useState } from "react";
import ChartsPage from "../pages/Charts/ChartsPage";

import {
  Circle,
  Database,
  Cpu,
  CloudUpload,
} from "lucide-react";

import Sidebar, {
  type NavKey,
} from "../components/Sidebar/Sidebar";

import Header, {
  type MarketSymbol,
} from "../components/Header/Header";

import Dashboard from "../components/Dashboard/Dashboard";

import MarketPage from "../pages/Market/MarketPage";

import "../styles/layout.css";

// ============================================
// App Layout
// ============================================

function AppLayout() {

  // ============================================
  // Current Active Page
  // ============================================
  // এই state-এর মাধ্যমে পুরো application-এর
  // কোন page বর্তমানে open আছে সেটা control হবে.
  // ============================================

  const [activePage, setActivePage] =
    useState<NavKey>("dashboard");

    const [selectedSymbol, setSelectedSymbol] =
  useState<MarketSymbol>({
    symbol: "BTCUSDT",
    name: "Bitcoin / Tether",
  });


  // ============================================
  // Page Renderer
  // ============================================
  // Sidebar থেকে page change হলে এখানে এসে
  // নির্দিষ্ট page render হবে.
  // ============================================

  const renderPage = () => {

    switch (activePage) {

      // ------------------------------------------
      // Dashboard
      // ------------------------------------------

      case "dashboard":
        return <Dashboard />;


      // ------------------------------------------
      // Market
      // ------------------------------------------

      case "market":
        return <MarketPage />;


      // ------------------------------------------
      // Future Pages
      // ------------------------------------------
      // এগুলো আমরা এক এক করে পরে তৈরি করব.
      // এখন placeholder রাখা হলো.
      // ------------------------------------------

 case "charts":
  return (
    <ChartsPage
      selectedSymbol={selectedSymbol.symbol}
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

      <p className="text-muted mt-2">
        This page will be designed later.
      </p>
    </div>
  );


      // ------------------------------------------
      // Fallback
      // ------------------------------------------

      default:
        return <Dashboard />;
    }
  };


  return (
    <div className="app-shell bg-background text-text font-sans">

      {/* ======================================
          Sidebar
      ====================================== */}

      <Sidebar
        activeItem={activePage}
        onNavigate={setActivePage}
      />


      {/* ======================================
          Header
      ====================================== */}

      <Header
  selectedSymbol={selectedSymbol}
  onSymbolChange={setSelectedSymbol}
/>


      {/* ======================================
          Main Scrollable Content
      ====================================== */}

      <main className="app-shell__main bg-background">
        {renderPage()}
      </main>


      {/* ======================================
          Bottom Status Bar
      ====================================== */}

      <footer className="app-shell__status bg-sidebar border-t border-border flex items-center justify-between px-6 text-xs text-muted">

        {/* --------------------------------------
            System Status
        -------------------------------------- */}

        <div className="flex items-center gap-2">

          <Circle
            size={7}
            className="text-success fill-success"
          />

          <span>
            Ready
          </span>

        </div>


        {/* --------------------------------------
            System Information
        -------------------------------------- */}

        <div className="flex items-center gap-6">

          <span className="flex items-center gap-1.5">
            <Database
              size={13}
              strokeWidth={2}
            />

            Database:

            <span className="text-success font-medium">
              Connected
            </span>
          </span>


          <span className="flex items-center gap-1.5">
            <Cpu
              size={13}
              strokeWidth={2}
            />

            AI Engine:

            <span className="text-success font-medium">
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


        {/* --------------------------------------
            App Version
        -------------------------------------- */}

        <span>
          v0.1.0
        </span>

      </footer>

    </div>
  );
}

export default AppLayout;