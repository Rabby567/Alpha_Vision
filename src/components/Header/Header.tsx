/**
 * ============================================================
 * HEADER
 * AlphaVision
 *
 * IMPORTANT:
 * Header does NOT keep its own selected symbol.
 * AppLayout owns the selected MarketInstrument and passes it here.
 * This keeps Header + ChartsPage synchronized.
 * ============================================================
 */

import { useEffect, useMemo, useState } from "react";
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
  Search,
} from "lucide-react";

import SearchInput from "../Common/SearchInput";
import {
  DEFAULT_MARKET,
  forexMarkets,
  getMarketCatalog,
  type MarketCategory,
  type MarketInstrument,
} from "../../services/marketCatalog";

type HeaderProps = {
  selectedMarket?: MarketInstrument;
  onMarketChange?: (market: MarketInstrument) => void;
};

type DragStyle = CSSProperties & {
  WebkitAppRegion?: "drag" | "no-drag";
};

export default function Header({
  selectedMarket = DEFAULT_MARKET,
  onMarketChange,
}: HeaderProps) {
  const [isMarketMenuOpen, setIsMarketMenuOpen] = useState(false);
  const [activeCategory, setActiveCategory] =
    useState<MarketCategory>("Crypto");
  const [searchTerm, setSearchTerm] = useState("");
  const [markets, setMarkets] =
    useState<MarketInstrument[]>([]);
  const [isLoadingMarkets, setIsLoadingMarkets] =
    useState(false);

  useEffect(() => {
    let cancelled = false;

    setIsLoadingMarkets(true);

    void getMarketCatalog()
      .then((catalog) => {
        if (!cancelled) {
          setMarkets(catalog);
        }
      })
      .catch((error) => {
        console.error(
          "AlphaVision → Market catalog failed:",
          error
        );

        if (!cancelled) {
          setMarkets(forexMarkets);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoadingMarkets(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const visibleMarkets = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    return markets.filter((market) => {
      if (market.category !== activeCategory) {
        return false;
      }

      if (!query) {
        return true;
      }

      return (
        market.symbol.toLowerCase().includes(query) ||
        market.name.toLowerCase().includes(query)
      );
    });
  }, [markets, activeCategory, searchTerm]);

  const handleCategoryChange = (
    category: MarketCategory
  ) => {
    setActiveCategory(category);
    setSearchTerm("");
  };

  const handleMarketSelect = (
    market: MarketInstrument
  ) => {
    // This is the important connection:
    // Header -> AppLayout -> ChartsPage.
    onMarketChange?.(market);
    setIsMarketMenuOpen(false);
    setSearchTerm("");
  };

  return (
    <header className="app-shell__header bg-background border-b border-border flex flex-col">
      {/* Window controls */}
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

      <div className="flex-1 flex items-center justify-between gap-6 px-6">
        {/* Left */}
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

        {/* Search */}
        <div className="flex-1 flex justify-center">
          <SearchInput />
        </div>

        {/* Right */}
        <div className="flex items-center gap-4 flex-shrink-0">
          {/* Shared market selector */}
          <div className="relative">
            <button
              type="button"
              onClick={() =>
                setIsMarketMenuOpen(
                  (previous) => !previous
                )
              }
              className="flex items-center gap-2 bg-card border border-border rounded-lg pl-2 pr-3 py-1.5 hover:border-blue-500 transition"
            >
              <span className="w-5 h-5 rounded-full bg-warning flex items-center justify-center">
                <Bitcoin
                  size={13}
                  strokeWidth={2.5}
                  className="text-white"
                />
              </span>

              <span className="text-sm font-medium text-text">
                {selectedMarket.symbol}
              </span>

              <ChevronDown
                size={14}
                strokeWidth={2}
                className={`text-muted transition-transform ${
                  isMarketMenuOpen
                    ? "rotate-180"
                    : ""
                }`}
              />
            </button>

            {isMarketMenuOpen && (
              <div className="absolute right-0 top-full mt-2 z-50 w-[340px] overflow-hidden rounded-xl border border-border bg-card shadow-xl">
                <div className="px-3 pt-3 pb-2 border-b border-border">
                  <p className="text-xs font-semibold text-text">
                    Select Market
                  </p>

                  {/* Category tabs */}
                  <div className="mt-2 grid grid-cols-2 gap-1 rounded-lg bg-slate-950/60 p-1">
                    {(["Crypto", "Forex"] as MarketCategory[]).map(
                      (category) => (
                        <button
                          key={category}
                          type="button"
                          onClick={() =>
                            handleCategoryChange(
                              category
                            )
                          }
                          className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${
                            activeCategory === category
                              ? "bg-blue-600 text-white"
                              : "text-slate-400 hover:bg-slate-800 hover:text-white"
                          }`}
                        >
                          {category}
                        </button>
                      )
                    )}
                  </div>

                  {/* Search */}
                  <div className="relative mt-2">
                    <Search
                      size={14}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
                    />

                    <input
                      value={searchTerm}
                      onChange={(event) =>
                        setSearchTerm(
                          event.target.value
                        )
                      }
                      placeholder={
                        activeCategory === "Crypto"
                          ? "Search crypto..."
                          : "Search forex..."
                      }
                      className="w-full rounded-md border border-slate-700 bg-slate-950 py-2 pl-9 pr-3 text-xs text-white outline-none placeholder:text-slate-600 focus:border-blue-500"
                    />
                  </div>
                </div>

                <div className="max-h-[430px] overflow-y-auto p-1.5">
                  {isLoadingMarkets &&
                  visibleMarkets.length === 0 ? (
                    <div className="px-3 py-8 text-center text-xs text-slate-500">
                      Loading {activeCategory.toLowerCase()} markets...
                    </div>
                  ) : visibleMarkets.length === 0 ? (
                    <div className="px-3 py-8 text-center text-xs text-slate-500">
                      No market found.
                    </div>
                  ) : (
                    visibleMarkets.map((market) => {
                      const isSelected =
                        market.id === selectedMarket.id;

                      return (
                        <button
                          key={market.id}
                          type="button"
                          onClick={() =>
                            handleMarketSelect(
                              market
                            )
                          }
                          className={`w-full flex items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left transition ${
                            isSelected
                              ? "bg-blue-600/15"
                              : "hover:bg-slate-700/50"
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="w-7 h-7 shrink-0 rounded-full bg-slate-700 flex items-center justify-center text-[10px] font-semibold text-white">
                              {market.baseAsset.slice(
                                0,
                                2
                              )}
                            </span>

                            <div className="min-w-0">
                              <div className="text-sm font-medium text-text">
                                {market.symbol}
                              </div>

                              <div className="text-[11px] text-muted truncate">
                                {market.name}
                              </div>
                            </div>
                          </div>

                          {isSelected && (
                            <Check
                              size={16}
                              className="shrink-0 text-blue-500"
                            />
                          )}
                        </button>
                      );
                    })
                  )}
                </div>

                {activeCategory === "Forex" && (
                  <div className="border-t border-border px-3 py-2 text-[10px] leading-4 text-slate-500">
                    Forex symbols are available in the
                    catalog. Live Forex candles require a
                    Forex market-data provider.
                  </div>
                )}
              </div>
            )}
          </div>

          <button
            type="button"
            className="relative text-muted hover:text-text"
          >
            <Bell size={19} strokeWidth={2} />

            <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-danger text-white text-[10px] font-semibold flex items-center justify-center">
              3
            </span>
          </button>

          <button
            type="button"
            className="text-muted hover:text-text"
          >
            <Settings
              size={19}
              strokeWidth={2}
            />
          </button>

          <div className="relative w-8 h-8 rounded-full bg-card border border-border flex items-center justify-center">
            <span className="text-xs font-semibold text-text">
              A
            </span>

            <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-success border-2 border-background" />
          </div>
        </div>
      </div>
    </header>
  );
}
