/**
 * -------------------------------------------------------
 * Component Name : Header
 * Description    : Top application bar.
 *                  Contains:
 *                  - Page title
 *                  - Global search
 *                  - Active trading pair selector
 *                  - Notifications
 *                  - Settings
 *                  - User avatar
 *
 *                  Symbol selector এখন functional।
 *                  পরবর্তী ধাপে selected symbol-কে
 *                  Binance chart data-এর সাথে connect করা হবে।
 *
 * Author         : AlphaVision Team
 * -------------------------------------------------------
 */

import { useState } from "react";
import type { CSSProperties } from "react";

import {
  Menu,
  Bell,
  Settings,
  Bitcoin,
  ChevronDown,
  Square,
  X,
  Check,
} from "lucide-react";

import SearchInput from "../Common/SearchInput";

// ============================================================
// ELECTRON DRAG STYLE
// ============================================================

type DragStyle = CSSProperties & {
  WebkitAppRegion?: "drag" | "no-drag";
};


// ============================================================
// MARKET SYMBOL TYPE
// ============================================================
//
// ভবিষ্যতে Binance API থেকে এই structure আরও বড় করা যাবে।
// ============================================================

export type MarketSymbol = {
  symbol: string;
  name: string;
};


// ============================================================
// AVAILABLE MARKET SYMBOLS
// ============================================================
//
// আপাতত static list।
// পরবর্তী ধাপে Binance data-এর সাথে connect করা হবে।
// ============================================================

const marketSymbols: MarketSymbol[] = [
  {
    symbol: "BTCUSDT",
    name: "Bitcoin / Tether",
  },

  {
    symbol: "ETHUSDT",
    name: "Ethereum / Tether",
  },

  {
    symbol: "BNBUSDT",
    name: "BNB / Tether",
  },

  {
    symbol: "SOLUSDT",
    name: "Solana / Tether",
  },

  {
    symbol: "XRPUSDT",
    name: "XRP / Tether",
  },

  {
    symbol: "ADAUSDT",
    name: "Cardano / Tether",
  },

  {
    symbol: "MATICUSDT",
    name: "Polygon / Tether",
  },
];


// ============================================================
// HEADER COMPONENT
// ============================================================

interface HeaderProps {
  selectedSymbol: MarketSymbol;
  onSymbolChange: (symbol: MarketSymbol) => void;
}

function Header({
  selectedSymbol,
  onSymbolChange,
}: HeaderProps) {

  // ==========================================================
  // SYMBOL DROPDOWN STATE
  // ==========================================================
  //
  // dropdown open / close control করবে।
  // ==========================================================

  const [isSymbolMenuOpen, setIsSymbolMenuOpen] =
    useState(false);




  // ==========================================================
  // SYMBOL SELECT HANDLER
  // ==========================================================
  //
  // User dropdown থেকে symbol select করলে:
  //
  // 1. selected symbol update হবে
  // 2. dropdown বন্ধ হবে
  //
  // পরবর্তী ধাপে এখান থেকেই global market state
  // update করা হবে।
  // ==========================================================

 const handleSymbolSelect = (symbol: MarketSymbol) => {

  onSymbolChange(symbol);

  setIsSymbolMenuOpen(false);

};


  // ==========================================================
  // HEADER UI
  // ==========================================================

  return (

    <header className="app-shell__header bg-background border-b border-border flex flex-col">

      {/* ======================================================
          FRAMELESS WINDOW CONTROL STRIP
      ======================================================= */}

      <div
        className="h-4 flex items-center justify-end gap-3 px-4"
        style={{
          WebkitAppRegion: "drag",
        } as DragStyle}
      >

        <Square
          size={11}
          strokeWidth={2}
          className="text-muted hover:text-text cursor-pointer"
          style={{
            WebkitAppRegion: "no-drag",
          } as DragStyle}
        />

        <X
          size={13}
          strokeWidth={2}
          className="text-muted hover:text-danger cursor-pointer"
          style={{
            WebkitAppRegion: "no-drag",
          } as DragStyle}
        />

      </div>


      {/* ======================================================
          MAIN HEADER ROW
      ======================================================= */}

      <div className="flex-1 flex items-center justify-between gap-6 px-6">


        {/* ====================================================
            LEFT SIDE
            Menu + Page Title
        ===================================================== */}

        <div className="flex items-center gap-3 flex-shrink-0">

          <Menu
            size={20}
            strokeWidth={2}
            className="text-muted cursor-pointer"
          />

          <h1 className="text-[16px] font-semibold text-text">
            Dashboard
          </h1>

        </div>


        {/* ====================================================
            CENTER
            GLOBAL SEARCH
        ===================================================== */}

        <div className="flex-1 flex justify-center">

          <SearchInput />

        </div>


        {/* ====================================================
            RIGHT SIDE
            Symbol Selector + Actions
        ===================================================== */}

        <div className="flex items-center gap-4 flex-shrink-0">


          {/* ==================================================
              SYMBOL SELECTOR
          ================================================== */}

          <div className="relative">


            {/* ================================================
                SELECTED SYMBOL BUTTON
            ================================================= */}

            <button
              type="button"
              onClick={() =>
                setIsSymbolMenuOpen(
                  (previous) => !previous
                )
              }
              className="
                flex items-center gap-2
                bg-card
                border border-border
                rounded-lg
                pl-2
                pr-3
                py-1.5
                hover:border-blue-500
                transition
              "
            >

              {/* Symbol Icon */}

              <span className="w-5 h-5 rounded-full bg-warning flex items-center justify-center">

                <Bitcoin
                  size={13}
                  strokeWidth={2.5}
                  className="text-white"
                />

              </span>


              {/* Selected Symbol */}

              <span className="text-sm font-medium text-text">

                {selectedSymbol.symbol}

              </span>


              {/* Dropdown Arrow */}

              <ChevronDown
                size={14}
                strokeWidth={2}
                className={`
                  text-muted
                  transition-transform
                  ${
                    isSymbolMenuOpen
                      ? "rotate-180"
                      : ""
                  }
                `}
              />

            </button>


            {/* =================================================
                SYMBOL DROPDOWN MENU
            ================================================= */}

            {isSymbolMenuOpen && (

              <div
                className="
                  absolute
                  right-0
                  top-full
                  mt-2
                  z-50
                  w-64
                  rounded-xl
                  border
                  border-border
                  bg-card
                  shadow-xl
                  overflow-hidden
                "
              >


                {/* ==========================================
                    DROPDOWN HEADER
                =========================================== */}

                <div className="px-4 py-3 border-b border-border">

                  <p className="text-xs font-medium text-muted">
                    Select Market
                  </p>

                </div>


                {/* ==========================================
                    SYMBOL LIST
                =========================================== */}

                <div className="p-1.5">


                  {marketSymbols.map((market) => {

                    const isSelected =
                      market.symbol ===
                      selectedSymbol.symbol;


                    return (

                      <button
                        key={market.symbol}
                        type="button"
                        onClick={() =>
                          handleSymbolSelect(market)
                        }
                        className={`
                          w-full
                          flex
                          items-center
                          justify-between
                          gap-3
                          rounded-lg
                          px-3
                          py-2.5
                          text-left
                          transition
                          ${
                            isSelected
                              ? "bg-blue-600/15"
                              : "hover:bg-slate-700/50"
                          }
                        `}
                      >


                        {/* ==================================
                            SYMBOL INFORMATION
                        =================================== */}

                        <div className="flex items-center gap-3">


                          {/* Coin Icon */}

                          <span
                            className="
                              w-7
                              h-7
                              rounded-full
                              bg-slate-700
                              flex
                              items-center
                              justify-center
                              text-xs
                              font-semibold
                              text-white
                            "
                          >
                            {market.symbol.charAt(0)}
                          </span>


                          {/* Name */}

                          <div>

                            <div className="text-sm font-medium text-text">

                              {market.symbol}

                            </div>

                            <div className="text-[11px] text-muted">

                              {market.name}

                            </div>

                          </div>

                        </div>


                        {/* ==================================
                            SELECTED CHECK
                        =================================== */}

                        {isSelected && (

                          <Check
                            size={16}
                            className="text-blue-500"
                          />

                        )}

                      </button>

                    );

                  })}

                </div>

              </div>

            )}

          </div>


          {/* ==================================================
              NOTIFICATIONS
          ================================================== */}

          <button
            type="button"
            className="relative text-muted hover:text-text"
          >

            <Bell
              size={19}
              strokeWidth={2}
            />

            <span
              className="
                absolute
                -top-1.5
                -right-1.5
                w-4
                h-4
                rounded-full
                bg-danger
                text-white
                text-[10px]
                font-semibold
                flex
                items-center
                justify-center
              "
            >
              3
            </span>

          </button>


          {/* ==================================================
              SETTINGS
          ================================================== */}

          <button
            type="button"
            className="text-muted hover:text-text"
          >

            <Settings
              size={19}
              strokeWidth={2}
            />

          </button>


          {/* ==================================================
              USER AVATAR
          ================================================== */}

          <div
            className="
              relative
              w-8
              h-8
              rounded-full
              bg-card
              border
              border-border
              flex
              items-center
              justify-center
            "
          >

            <span className="text-xs font-semibold text-text">
              A
            </span>

            <span
              className="
                absolute
                -bottom-0.5
                -right-0.5
                w-2.5
                h-2.5
                rounded-full
                bg-success
                border-2
                border-background
              "
            />

          </div>

        </div>

      </div>

    </header>

  );
}


// ============================================================
// EXPORT
// ============================================================

export default Header;